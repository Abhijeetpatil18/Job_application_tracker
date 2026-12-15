@echo off
title Job Tracker - Server (port 5000)
cd /d "%~dp0server"
echo Starting backend server on http://localhost:5000 ...
npm run dev
pause
