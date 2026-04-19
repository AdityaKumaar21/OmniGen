#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "Starting OmniGen..."

# Start Rust backend in its own subshell so cwd is correct for the DB file
(cd "$SCRIPT_DIR/backend" && cargo run) &
BACKEND_PID=$!

# Start Next.js frontend
(cd "$SCRIPT_DIR/frontend" && npm run dev) &
FRONTEND_PID=$!

echo ""
echo "OmniGen is starting up:"
echo "  Shop:   http://localhost:3000"
echo "  Admin:  http://localhost:3000/admin"
echo "  API:    http://localhost:8080"
echo ""
echo "Admin credentials are set via ADMIN_EMAIL / ADMIN_PASSWORD in backend/.env"
echo ""
echo "Press Ctrl+C to stop both servers."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM
wait
