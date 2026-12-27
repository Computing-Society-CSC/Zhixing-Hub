@echo off
cd /d "%~dp0"
echo Zhixing Hub preview - http://127.0.0.1:3100
echo Keep this window open while using the preview.
set NEXT_TELEMETRY_DISABLED=1
node node_modules\next\dist\bin\next dev --hostname 127.0.0.1 --port 3100
pause
