@echo off
rem 本地预览（含草稿），默认 http://localhost:1313
setlocal
set "HUGO=hugo"
where hugo >nul 2>nul
if errorlevel 1 set "HUGO=%~dp0..\.tools\hugo-bin\hugo.exe"
"%HUGO%" server -D --bind 127.0.0.1 --port 1313
endlocal
