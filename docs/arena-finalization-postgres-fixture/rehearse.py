"""Synthetic PostgreSQL only. No account data or remote network."""
import os, re, shutil, subprocess as sp, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

bin_dir = Path(sys.argv[1]).resolve()
here = Path(__file__).resolve().parent
env = {k:v for k,v in os.environ.items() if not k.startswith("PG")}
env["LC_ALL"] = "C"

def command(binary, *args, **kw):
    return sp.run([str(bin_dir / binary), *map(str,args)], text=True, env=env, timeout=30, **kw)

with tempfile.TemporaryDirectory(prefix="bodyquest-arena-contract-") as path:
    scratch = Path(path)
    data = scratch / "data"
    socket = scratch / "socket"
    socket.mkdir()
    port = 51491
    command("initdb","-D",data,"--no-locale","-E","UTF8","--auth=trust","-U","postgres",check=True,stdout=sp.DEVNULL)
    try:
        command("pg_ctl","-D",data,"-l",scratch/"db.log","-o",f"-h '' -p {port} -k {socket}","-w","start",check=True,stdout=sp.DEVNULL)
        args = ["-qXAt","-v","ON_ERROR_STOP=1","-h",str(socket),"-p",str(port),"-U","postgres","-d","postgres"]
        def sql(query, denied=None):
            p = command("psql",*args,input=query,capture_output=True)
            if denied is None:
                if p.returncode: raise RuntimeError(p.stderr)
                return p.stdout.strip()
            assert p.returncode != 0 and denied in p.stderr, p.stderr
        sql("""create role anon;
create role authenticated;
create schema auth;
-- Models a user claim injected by the trusted gateway; not production authentication.
create function auth.uid() returns uuid language sql stable set search_path = '' as $$
  select nullif(pg_catalog.current_setting('bq_arena_fixture.uid',true),'')::uuid
$$;
""")
        sql((here/"contract.sql").read_text())
        a="00000000-0000-4000-8000-000000000001"
        b="00000000-0000-4000-8000-000000000002"
        x="00000000-0000-4000-8000-000000000010"
        y="00000000-0000-4000-8000-000000000011"
        payload='[{"slug":"press","sets":[{"reps":12,"kg":32.5},{"reps":9,"kg":35}]},{"slug":"row","sets":[{"reps":10}]},{"slug":"plank","sets":[{"seconds":45}]}]'
        def claims(owner):
            return f"set role authenticated; set bq_arena_fixture.uid = '{owner}';"
        def request(owner, attempt=x, body=payload):
            return f"select session_id from bq_arena_contract.finalize('{owner}','{attempt}','{body}');"
        history="select count(*) from bq_arena_contract.completed_session;"
        assert sql(claims(a)+history) == sql(claims(b)+history) == "0"
        print("PASS: no history before explicit finalize")
        # Child 1 notifies after insert, holds the unique index entry, then commits.
        with sp.Popen([*([shutil.which("stdbuf"), "-oL"] if shutil.which("stdbuf") else []),str(bin_dir/"psql"),*args],text=True,env=env,stdin=sp.PIPE,stdout=sp.PIPE,stderr=sp.PIPE) as first:
            first.stdin.write(f"begin;{claims(a)}{request(a)}\n\\echo fixture_insert_open\nselect pg_sleep(2);\ncommit;\n");first.stdin.close()
            first_id=first.stdout.readline().strip()
            assert re.fullmatch(r"[a-f0-9-]{36}",first_id),first.stderr.read()
            assert first.stdout.readline().strip() == "fixture_insert_open"
            with ThreadPoolExecutor(1) as pool:
                second=pool.submit(sql,claims(a)+request(a))
                assert first.wait(timeout=10) == 0,first.stderr.read()
                assert second.result(timeout=10) == first_id
        assert sql(claims(a)+request(a)) == first_id
        assert sql(claims(a)+history) == "1"
        print("PASS: overlapping duplicate and later retry return one committed session")
        sql(claims(a)+request(a,body=payload.replace("32.5","33.5")),"Attempt already finalized with other observations")
        assert sql(claims(a)+f"select (payload='{payload}'::jsonb) from bq_arena_contract.completed_session;") == "t"
        print("PASS: changed payload rejected and exact entered sets retained")
        assert sql(claims(b)+history) == "0"
        sql(claims(b)+request(a),"Workout account mismatch")
        sql("set role anon;"+request(a),"permission denied")
        sql("set role anon;"+history,"permission denied")
        print("PASS: owner isolation and anonymous denial")
        for mutation in (f"insert into bq_arena_contract.completed_session(owner_id,attempt_id,payload) values ('{a}','{y}','[]');","update bq_arena_contract.completed_session set payload='[]';","delete from bq_arena_contract.completed_session;"):
            sql(claims(a)+mutation,"permission denied")
        print("PASS: no direct insert, update or delete grants")
        for invalid in ('[{"slug":"press","sets":[{"kg":10}]}]','[{"slug":"plank","sets":[{"seconds":30,"reps":8}]}]','[{"slug":"press","sets":[{"reps":8,"kg":"12"}]}]','[{"slug":"unknown","sets":[{"reps":8}]}]'):
            sql(claims(a)+request(a,y,invalid),"ERROR:")
        assert sql(claims(a)+history) == "1"
        print("PASS: invalid sets create no history")
        bid=sql(claims(b)+request(b))
        assert re.fullmatch(r"[a-f0-9-]{36}",bid) and bid != first_id
        assert sql(claims(b)+history) == sql(claims(a)+history) == "1"
        print("PASS: attempt key is owner-bound")
        assert sql(claims(a)+f"select saved and session_id='{first_id}' and attempt_id='{x}' and owner_id='{a}' and finalized_at is not null from bq_arena_contract.finalize('{a}','{x}','{payload}');") == "t"
        print("PASS: receipt identifies committed session, attempt, owner and time")
    finally:
        command("pg_ctl","-D",data,"-m","immediate","stop",stdout=sp.DEVNULL,stderr=sp.DEVNULL)
