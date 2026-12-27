#!/usr/bin/env bash
# Fresh private, socket-only cluster on a disposable hosted runner.
set -euo pipefail
export PATH="$(pg_config --bindir):$PATH"
export PGHOST="$(mktemp -d)" PGDATABASE=postgres PGUSER="$(id -un)"
initdb -D "$PGHOST/db" --encoding=UTF8 --locale=C.UTF-8 > /dev/null
pg_ctl -D "$PGHOST/db" -l "$PGHOST/log" -o "-k $PGHOST -h ''" start
trap 'pg_ctl -D "$PGHOST/db" stop' EXIT
export PGOPTIONS='-c client_min_messages=warning'
run_sql(){ psql -X -q -v ON_ERROR_STOP=1 "$@"; }
run_sql <<'SQL'
create role anon;
create role authenticated;
create role service_role;
create schema auth;
create table auth.users(id uuid primary key, email text);
grant usage on schema auth to authenticated, anon, service_role;
create function auth.uid() returns uuid language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.sub',true),''),nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub')::uuid $$;
create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims',true),'')::jsonb $$;
SQL
cd online
declare -A cases=([002]=catalog [003]=nickname [008]=guard [009]=world [010]=realm [011]=saga [012]=age [019]=exchange113 [020]='trade more' [021]=legacy [022]=port [023]=art [024]=metrics [025]=raid [026]=profiles118 [038]=shadow131 [039]=clans132 [040]=clans134 [041]=presence136 [042]=estate137 [043]=atlas138 [044]='ocean138 test chat social market legend crown')
failures=0
exercise(){
  if run_sql -f "$1" > "$PGHOST/case.log" 2>&1; then echo "PASS $1"
  else echo "FAILED $1"; head -c 900 "$PGHOST/case.log"; echo; failures=$((failures+1)); fi
}
for file in 0??_*.sql; do
  n="${file:0:3}"
  if [[ $n == 015 ]]; then echo 'Skipped pg_cron schedule on local PostgreSQL'; continue; fi
  echo "Install $file"
  run_sql -f "$file" > /dev/null
  for suite in ${cases[$n]-}; do
    if [[ $suite == test ]]; then exercise test.sql; else exercise "$suite-test.sql"; fi
  done
done
for file in *-test.cjs; do
  [[ $file == account-test.cjs ]] && continue
  node "$file" > "$PGHOST/$file.sql"
  exercise "$PGHOST/$file.sql"
done
exit "$failures"
