#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

mkdir -p "$ROOT_DIR/.run"
BACKEND_PORT="${BACKEND_PORT:-8000}"

if [ -f "$ROOT_DIR/.venv/bin/python" ]; then
  PYTHON_BIN="$ROOT_DIR/.venv/bin/python"
else
  PYTHON_BIN="python3"
fi

# 1. Ensure local PostgreSQL container is running if port 5433 is closed
if ! pg_isready -h 127.0.0.1 -p 5433 >/dev/null 2>&1; then
  if command -v docker >/dev/null 2>&1 && docker ps -a --format '{{.Names}}' 2>/dev/null | grep -qx "sentinelflow-pg"; then
    echo "[dev] Starting sentinelflow-pg container..."
    docker start sentinelflow-pg >/dev/null
    for _ in $(seq 1 15); do
      if pg_isready -h 127.0.0.1 -p 5433 >/dev/null 2>&1; then
        break
      fi
      sleep 1
    done
  fi
fi

# 2. Ensure FastAPI backend is running on BACKEND_PORT
STARTED_BACKEND_PID=""
cleanup() {
  if [ -n "$STARTED_BACKEND_PID" ] && kill -0 "$STARTED_BACKEND_PID" 2>/dev/null; then
    kill "$STARTED_BACKEND_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

if ! curl -sf "http://127.0.0.1:${BACKEND_PORT}/api/v1/system/health" >/dev/null 2>&1; then
  echo "[dev] Starting FastAPI backend on port ${BACKEND_PORT}..."
  "$PYTHON_BIN" -m uvicorn backend.main:app --host 0.0.0.0 --port "$BACKEND_PORT" > "$ROOT_DIR/.run/backend.log" 2>&1 &
  STARTED_BACKEND_PID=$!
  echo "$STARTED_BACKEND_PID" > "$ROOT_DIR/.run/backend.pid"
  for _ in $(seq 1 20); do
    if curl -sf "http://127.0.0.1:${BACKEND_PORT}/docs" >/dev/null 2>&1; then
      break
    fi
    sleep 1
  done
fi

# 3. Run Next.js dev server in foreground
exec npm --prefix frontend run dev
