#!/bin/bash
# Start the Python FastAPI backend on port 3001 (only).
set -e
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT/mini-services/backend"
if [ -f venv/bin/activate ]; then
  # shellcheck disable=SC1091
  source venv/bin/activate
fi
exec python3 -m uvicorn index:app --host 0.0.0.0 --port 3001 --log-level info
