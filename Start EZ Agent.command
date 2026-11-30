#!/bin/bash
set -e
cd "$(dirname "$0")"
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
echo "EZ Agent Secretary"
echo
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js was not found. Double-click Install EZ Agent.command first."
  read -r -p "Press Return to close. "
  exit 1
fi
if [ ! -d node_modules ]; then
  echo "Packages are not installed yet. Double-click Install EZ Agent.command first."
  read -r -p "Press Return to close. "
  exit 1
fi
if [ ! -f .env.local ]; then
  npm run setup
fi
echo "Starting the app..."
npm run dev &
DEV_PID=$!
echo "Waiting for http://localhost:3000 ..."
for i in $(seq 1 45); do
  if curl -fs http://localhost:3000 >/dev/null 2>&1; then
    break
  fi
  sleep 2
done
open "http://localhost:3000"
echo "The app should open in your browser. Keep this window open while you use it."
wait "$DEV_PID"
