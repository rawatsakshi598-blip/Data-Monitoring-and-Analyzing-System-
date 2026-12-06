#!/bin/bash
# Start the Next.js frontend on port 3000 (only).
set -e
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"
if command -v bun >/dev/null 2>&1; then
  exec bun run dev
else
  exec npx next dev -p 3000
fi
