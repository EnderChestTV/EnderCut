#!/bin/bash
# EnderCut starten (Linux)
cd "$(dirname "$0")"
command -v python3 >/dev/null || { echo "Python 3 fehlt (z. B. sudo apt install python3)."; exit 1; }
exec python3 serve.py "$@"
