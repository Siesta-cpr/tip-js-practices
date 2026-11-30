#!/bin/sh
set -eu
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
PG_BIN=${PG_BIN:-/opt/homebrew/opt/postgresql@17/bin}
PG_DATA="$ROOT/control-04/.local/postgres"
DB_NAME=kr4_tasks
mkdir -p "$ROOT/control-04/.local"
if [ ! -f "$PG_DATA/PG_VERSION" ]; then
  "$PG_BIN/initdb" -D "$PG_DATA" -A trust --locale=en_US.UTF-8 -E UTF8
fi
if ! "$PG_BIN/pg_ctl" -D "$PG_DATA" status >/dev/null 2>&1; then
  "$PG_BIN/pg_ctl" -D "$PG_DATA" -l "$ROOT/control-04/.local/postgres.log" -o '-p 5544 -h 127.0.0.1 -k /private/tmp' start
fi
if ! "$PG_BIN/psql" -X -h 127.0.0.1 -p 5544 -d postgres -Atc "SELECT datname FROM pg_database WHERE datname = 'kr4_tasks'" | grep -qx kr4_tasks; then
  "$PG_BIN/createdb" -h 127.0.0.1 -p 5544 "$DB_NAME"
fi
if [ "$("$PG_BIN/psql" -X -h 127.0.0.1 -p 5544 -d "$DB_NAME" -Atc "SELECT to_regclass('public.tasks') IS NOT NULL")" = f ]; then
  "$PG_BIN/psql" -X -h 127.0.0.1 -p 5544 -d "$DB_NAME" -v ON_ERROR_STOP=1 -1 -f "$ROOT/practice-11/sql/01_schema.sql" -f "$ROOT/practice-11/sql/02_seed.sql"
fi
printf 'PostgreSQL готова: 127.0.0.1:5544/%s\n' "$DB_NAME"
