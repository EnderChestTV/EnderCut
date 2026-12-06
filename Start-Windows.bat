@echo off
title EnderCut
cd /d "%~dp0"
rem Bevorzugt Python (schneller, mehrere Anfragen gleichzeitig), sonst PowerShell.
where py >nul 2>nul && (py -3 serve.py & goto :eof)
where python >nul 2>nul && (python serve.py & goto :eof)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-windows.ps1"
