#!/bin/bash
set -e

# Start FastAPI backend
cd /app/backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 &

# Start frontend (Vite/React)
cd /app/frontend
npm run dev -- --host 0.0.0.0 --port 5173 &

# Wait for any process to exit (keeps container alive)
wait -n
