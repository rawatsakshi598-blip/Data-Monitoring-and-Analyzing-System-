#!/bin/bash
# Start both services: Python backend (port 3001) + Next.js frontend (port 3000)
# Works from any clone location — paths are derived from this script's directory.
set -e

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# --- Backend ---
cd "$ROOT/mini-services/backend"
if [ -f venv/bin/activate ]; then
  # shellcheck disable=SC1091
  source venv/bin/activate
fi
python3 -m uvicorn index:app --host 0.0.0.0 --port 3001 --log-level info &
BACKEND_PID=$!
echo "$BACKEND_PID" > "$ROOT/backend.pid"
echo "Backend started (PID $BACKEND_PID) — http://localhost:3001"

# --- Frontend ---
cd "$ROOT"
if command -v bun >/dev/null 2>&1; then
  bun run dev &
else
  npx next dev -p 3000 &
fi
FRONTEND_PID=$!
echo "$FRONTEND_PID" > "$ROOT/frontend.pid"
echo "Frontend started (PID $FRONTEND_PID) — http://localhost:3000"

# Wait for either process to exit
set +e
wait -n "$BACKEND_PID" "$FRONTEND_PID"
echo "A service exited — shutting down."
kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null
