"""Run only on synthetic data in a newly initialized Unix-socket cluster."""
import os, json, shutil, subprocess as sp, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

bin_dir=Path(sys.argv[1]).resolve()
here=Path(__file__).resolve().parent
env={k:v for k,v in os.environ.items() if not k.startswith("PG")}
env["LC_ALL"]="C"
def run(name,*args,**kwargs):
    return sp.run([str(bin_dir/name),*map(str,args)],env=env,text=True,timeout=30,**kwargs)

with tempfile.TemporaryDirectory(prefix="bodyquest-arena-per-set-v2-") as directory:
    base=Path(directory); data=base/"data"; sock=base/"socket"; sock.mkdir()
    run("initdb","-D",data,"--no-locale","-E","UTF8","--auth=trust","-U","postgres",check=True,stdout=sp.DEVNULL)
    try:
        run("pg_ctl","-D",data,"-l",base/"postgres.log","-o",f"-h '' -p 51493 -k {sock}","-w","start",check=True,stdout=sp.DEVNULL)
        args=["-qXAt","-v","ON_ERROR_STOP=1","-h",str(sock),"-p","51493","-U","postgres","-d","postgres"]
        def sql(query,err=None):
            p=run("psql",*args,input=query,capture_output=True)
            if err:
                assert p.returncode and err in p.stderr,p.stderr
                return
            assert not p.returncode,p.stderr
            return p.stdout.strip()
        a,b,c,d=[f"00000000-0000-4000-8000-00000000000{i}" for i in range(1,5)]
        x,y=[f"00000000-0000-4000-8000-00000000001{i}" for i in range(2)]
        sql(f"""create role anon;
create role authenticated;
create schema auth;
create function auth.uid() returns uuid language sql stable set search_path = '' as $$
 select nullif(pg_catalog.current_setting('bq_arena_fixture.uid',true),'')::uuid
$$;
create table public.profiles(id uuid primary key, onboarding_done boolean, level integer);
insert into public.profiles values ('{a}',true,4),('{b}',true,2),('{c}',true,5),('{d}',false,2);
create table public.xp_transactions(id int);
insert into public.xp_transactions values (123);""")
        # Explicit trusted v1 SQL file from the exact already-published compatibility commit.
        sql(Path(sys.argv[2]).read_text())
        old='[{"slug":"bench-press","sets":2,"weight_kg":35}]'
        actual='[{"slug":"bench-press","sets":[{"reps":12,"weight_kg":32.5},{"reps":9,"weight_kg":35}]},{"slug":"plank","sets":[{"seconds":45},{}]}]'
        def claims(owner):
            return f"set role authenticated;set bq_arena_fixture.uid='{owner}';"
        def v1(data=old, attempt=x):
            return f"select public.arena_complete_session('{data}','{attempt}');"
        def v2(data=actual, attempt=y, owner=a):
            return f"select public.arena_complete_session_v2('{data}','{attempt}','{owner}');"
        old_ack=json.loads(sql(claims(a)+v1()))
        sql((here/"per-set-v2.sql").read_text())
        assert json.loads(sql(claims(a)+v1()))==old_ack
        assert sql(claims(a)+"select set_details is null from public.arena_sessions;")=="t"
        sql(claims(a)+v2(attempt=x),"already saved as summary")
        print("PASS 1 — Legacy two-argument retry and exact old data preserved; v2 cannot retrofit a legacy attempt")
        query=claims(a)+v2()
        command=[*([shutil.which("stdbuf"),"-oL"] if shutil.which("stdbuf") else []),str(bin_dir/"psql"),*args]
        with sp.Popen(command,env=env,text=True,stdin=sp.PIPE,stdout=sp.PIPE,stderr=sp.PIPE) as first:
            first.stdin.write(f"begin;{query}\n\\echo pending_insert\nselect pg_sleep(2);\ncommit;\n");first.stdin.close()
            line=first.stdout.readline()
            assert line,first.stderr.read()
            ack=json.loads(line)
            assert first.stdout.readline().strip()=="pending_insert"
            with ThreadPoolExecutor(1) as pool:
                second=pool.submit(sql,query)
                assert first.wait(timeout=10)==0,first.stderr.read()
                assert json.loads(second.result(timeout=10))==ack
        assert ack["owner_id"]==a and ack["attempt_id"]==y and ack["session_id"]==ack["id"]
        assert ack["saved"] is True and ack["exercise_count"]==2 and ack["xp_awarded"]==0 and ack["completed_at"]
        assert ack["detail_version"]==2 and ack["set_count"]==4
        assert json.loads(sql(query))==ack
        print("PASS 2 — Parallel/repeated v2 finalize returns one identical complete receipt")
        assert json.loads(sql(claims(a)+f"select set_details from public.arena_sessions where attempt_id='{y}';"))==json.loads(actual)
        normalized=actual.replace('{"seconds":45}', '{"seconds":45,"reps":null}')
        assert json.loads(sql(claims(a)+v2(data=normalized)))==ack
        sql(claims(a)+v2(actual.replace("32.5","34.5")),"Workout attempt already saved with other set observations")
        assert sql(claims(a)+f"select exercise_summary->0->>'weight_kg' from public.arena_sessions where attempt_id='{y}';")=="35"
        print("PASS 3 — Ordered reps, varying weights, timed and unrecorded set remain honest; conflicting replay rejected")
        assert sql(claims(b)+"select count(*) from public.arena_sessions where set_details is not null;")=="0"
        sql(claims(b)+v2(),"Workout account mismatch")
        sql("set role anon;"+v2(),"permission denied")
        sql("set role anon;select set_details from public.arena_sessions;","permission denied")
        own_b=json.loads(sql(claims(b)+v2(owner=b)))
        assert own_b["session_id"]!=ack["session_id"] and own_b["owner_id"]==b
        print("PASS 4 — Owner-only details, anonymous denied and stale identity rejected")
        for mutation in ("insert into public.arena_sessions default values;","update public.arena_sessions set set_details='[]';","delete from public.arena_sessions;"):
            sql(claims(a)+mutation,"permission denied")
        print("PASS 5 — No direct member writes")
        z="00000000-0000-4000-8000-000000000022"
        for body,msg in (
          ('[{"slug":"bench-press","sets":[]}]',"Invalid completed set count"),
          ('[{"slug":"bench-press","sets":[{"reps":0}]}]',"Invalid recorded"),
          ('[{"slug":"bench-press","sets":[{"weight_kg":"30"}]}]',"Invalid set fields"),
          ('[{"slug":"plank","sets":[{"seconds":-1}]}]',"Invalid recorded"),
          ('[{"slug":"bench-press","sets":[{"reps":10,"notes":"forbidden"}]}]',"Invalid set fields"),
          ('[{"slug":"bench-press","sets":[{}]},{"slug":"bench-press","sets":[{}]}]',"Invalid exercise")):
            sql(claims(a)+v2(body,z),msg)
        print("PASS 6 — Bad input does not save or invent values")
        sql(claims(c)+v2(attempt=z,owner=c),"Arena completion not enabled")
        sql(claims(d)+v2(attempt=z,owner=d),"Arena completion not enabled")
        sql(f"update public.profiles set level=5 where id='{a}';")
        assert json.loads(sql(query))==ack
        sql(claims(a)+v2(attempt=z),"Arena completion not enabled")
        print("PASS 7 — Unverified premium fails closed; own committed retry stays safe")
        assert sql("select count(*) from public.arena_sessions;")=="3"
        assert sql("select id from public.xp_transactions;")=="123"
        print("PASS 8 — No existing XP writes or duplicate history")
    finally:
        run("pg_ctl","-D",data,"-m","immediate","stop",stdout=sp.DEVNULL,stderr=sp.DEVNULL)
