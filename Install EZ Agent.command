#!/bin/bash
set -e
cd "$(dirname "$0")"
echo "EZ Agent Secretary"
echo "Made by EZTeck"
echo
echo "This installer checks for Node.js, runs setup, installs packages,"
echo "starts the app, and opens it in your browser."
echo

export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"

need_node() {
  echo "Node.js was not found."
  if command -v brew >/dev/null 2>&1; then
    echo "This script can install Node.js 22 with Homebrew."
    echo "You may be asked to approve the install."
    echo
    read -r -p "Press Return to continue, or close this window to cancel. "
    if brew install node@22; then
      brew link --overwrite --force node@22 >/dev/null 2>&1 || true
    else
      brew install node
    fi
  else
    echo "Opening the official Node.js download page."
    echo "Install the LTS package (version 22 or newer), then run this file again."
    open "https://nodejs.org"
    read -r -p "Press Return to close. "
    exit 1
  fi
}

if ! command -v node >/dev/null 2>&1; then
  need_node
  export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
fi

MAJOR="$(node -p "process.versions.node.split('.')[0]")"
if [ "$MAJOR" -lt 22 ]; then
  echo "This app needs Node.js 22 or later. You have $(node -v)."
  need_node
fi

echo "Found Node.js $(node -v)"
echo
npm run setup
echo
echo "Installing packages. This can take a minute the first time."
npm install
echo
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
echo
echo "The app should open in your browser."
echo "Keep this window open while you use it."
echo "Next time, you can double-click Start EZ Agent.command"
wait "$DEV_PID"
