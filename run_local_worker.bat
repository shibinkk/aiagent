@echo off
title CareerFlow Local Dev Server (http://localhost:8787)
echo.
echo  Starting CareerFlow locally with instant hot reload...
echo  Open: http://localhost:8787
echo  Demo login: demo@local.dev / password123
echo.
wrangler dev --local --port 8787
pause
