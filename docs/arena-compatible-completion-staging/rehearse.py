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

with tempfile.TemporaryDirectory(prefix="bodyquest-arena-recovery-") as directory:
    base=Path(directory); data=base/"data"; sock=base/"socket"; sock.mkdir()
    run("initdb","-D",data,"--no-locale","-E","UTF8","--auth=trust","-U","postgres",check=True,stdout=sp.DEVNULL)
    try:
        run("pg_ctl","-D",data,"-l",base/"postgres.log","-o",f"-h '' -p 51492 -k {sock}","-w","start",check=True,stdout=sp.DEVNULL)
        args=["-qXAt","-v","ON_ERROR_STOP=1","-h",str(sock),"-p","51492","-U","postgres","-d","postgres"]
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
        sql((here/"compatibility.sql").read_text())
        def role(uid):
            return f"set role authenticated;set bq_arena_fixture.uid='{uid}';"
        p='[{"slug":"bench-press","sets":2,"weight_kg":32.5},{"slug":"wall-sit","sets":1},{"slug":"untouched","sets":0}]'
        def req(body=p,attempt=x,owner=None):
            extra="" if owner is None else f",'{owner}'"
            return f"select public.arena_complete_session('{body}','{attempt}'{extra});"
        assert sql(role(a)+"select count(*) from public.arena_sessions;")=="0"
        print("PASS 1 — Before explicit finalize no history")
        query=role(a)+req(owner=a)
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
        assert ack["owner_id"]==a and ack["attempt_id"]==x and ack["session_id"]==ack["id"]
        assert ack["saved"] is True and ack["exercise_count"]==2 and ack["xp_awarded"]==0 and ack["completed_at"]
        assert json.loads(sql(role(a)+req()))==ack
        print("PASS 2 — Parallel/repeated finalize returns one identical compatible receipt")
        assert json.loads(sql(role(a)+"select exercise_summary from public.arena_sessions;"))==[
            {"slug":"bench-press","sets":2,"weight_kg":32.5},{"slug":"wall-sit","sets":1,"weight_kg":None}]
        sql(role(a)+req(p.replace("32.5","34.5")),"Workout attempt already saved with other content")
        print("PASS 3 — Untouched omitted, completed exercise summaries retained, conflict rejected")
        assert sql(role(b)+f"select count(*) from public.arena_sessions where user_id='{a}';")=="0"
        sql(role(b)+req(owner=a),"Workout account mismatch")
        sql("set role anon;"+req(),"permission denied")
        sql("set role anon;select * from public.arena_sessions;","permission denied")
        own_b=json.loads(sql(role(b)+req()))
        assert own_b["session_id"]!=ack["session_id"] and own_b["owner_id"]==b
        print("PASS 4 — Owner-only history, anonymous denied and stale identity rejected")
        for mutation in ("insert into public.arena_sessions default values;","update public.arena_sessions set xp_awarded=1;","delete from public.arena_sessions;"):
            sql(role(a)+mutation,"permission denied")
        print("PASS 5 — No direct member writes")
        for body,msg in (
          ('[{"slug":"bench-press","sets":0}]',"No completed sets"),
          ('[{"slug":"bench-press","sets":-1}]',"Invalid completed"),
          ('[{"slug":"bench-press","sets":1,"weight_kg":"30"}]',"Invalid exercise"),
          ('[{"slug":"bench-press","sets":1,"reps":10}]',"Invalid exercise"),
          ('[{"slug":"bench-press","sets":1},{"slug":"bench-press","sets":2}]',"Invalid exercise")):
            sql(role(a)+req(body,y),msg)
        print("PASS 6 — Bad input does not save or invent values")
        sql(role(c)+req(attempt=y),"Arena completion not enabled")
        sql(role(d)+req(attempt=y),"Arena completion not enabled")
        sql(f"update public.profiles set level=5 where id='{a}';")
        assert json.loads(sql(role(a)+req()))==ack
        sql(role(a)+req(attempt=y),"Arena completion not enabled")
        print("PASS 7 — Unverified premium fails closed; prior saved retry stays safe")
        assert sql("select count(*) from public.arena_sessions;")=="2"
        assert sql("select id from public.xp_transactions;")=="123"
        print("PASS 8 — No existing XP writes")
    finally:
        run("pg_ctl","-D",data,"-m","immediate","stop",stdout=sp.DEVNULL,stderr=sp.DEVNULL)
