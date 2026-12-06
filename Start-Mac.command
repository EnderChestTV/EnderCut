#!/bin/bash
# EnderCut starten (Mac): Doppelklick bzw. Rechtsklick > Oeffnen
cd "$(dirname "$0")"
if ! command -v python3 >/dev/null; then echo "Python 3 fehlt. Im Terminal: xcode-select --install"; read -r; exit 1; fi
exec python3 serve.py
