#!/usr/bin/env bash
# Runs every migration in supabase/migrations against a throwaway local PostgreSQL server,
# then runs the RLS / constraint test suite. Needs PostgreSQL 15+ server binaries.
# Usage: npm run test:db
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PG_BIN="${PG_BIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}"
[ -x "$PG_BIN/initdb" ] || { echo "PostgreSQL server binaries not found (set PG_BIN)"; exit 1; }

RUN_AS=()
if [ "$(id -u)" = "0" ]; then RUN_AS=(runuser -u postgres --); fi

WORK="$(mktemp -d)"
chmod 777 "$WORK"
PORT="${PG_TEST_PORT:-54329}"
cleanup() { "${RUN_AS[@]}" "$PG_BIN/pg_ctl" -D "$WORK/data" stop -m immediate >/dev/null 2>&1 || true; rm -rf "$WORK"; }
trap cleanup EXIT

"${RUN_AS[@]}" "$PG_BIN/initdb" -D "$WORK/data" -U postgres --auth=trust >/dev/null
"${RUN_AS[@]}" "$PG_BIN/pg_ctl" -D "$WORK/data" -o "-p $PORT -k $WORK -c listen_addresses=''" -l "$WORK/log" start >/dev/null

# Each *.test.sql file gets a fresh database with all migrations applied.
n=0
for t in "$ROOT"/supabase/tests/*.test.sql; do
  n=$((n + 1))
  DB="nuvio_test_$n"
  "${RUN_AS[@]}" psql -h "$WORK" -p "$PORT" -U postgres -d postgres -q -c "create database $DB" >/dev/null
  PSQL=("${RUN_AS[@]}" psql -h "$WORK" -p "$PORT" -U postgres -d "$DB" -v ON_ERROR_STOP=1 -q)
  echo "== $(basename "$t")"
  "${PSQL[@]}" -f "$ROOT/supabase/tests/supabase_shim.sql" >/dev/null
  for f in "$ROOT"/supabase/migrations/*.sql; do
    "${PSQL[@]}" -f "$f" >/dev/null
  done
  "${PSQL[@]}" -f "$t" 2>&1 | sed 's/^psql:[^ ]* NOTICE:  /  /'
  [ "${PIPESTATUS[0]}" -eq 0 ] || { echo "FAILED: $(basename "$t")"; exit 1; }
done
