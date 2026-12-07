@echo off
rem 构建正式站点到 public\
setlocal
set "HUGO=hugo"
where hugo >nul 2>nul
if errorlevel 1 set "HUGO=%~dp0..\.tools\hugo-bin\hugo.exe"
"%HUGO%" --minify --cleanDestinationDir
if errorlevel 1 (
  echo 构建失败。
  exit /b 1
)
echo 完成：%~dp0public\
endlocal
