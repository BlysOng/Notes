@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js LTS from https://nodejs.org first, then run this again. & pause & exit /b 1)

echo === Step 1 of 2: building CyberNote ===
call npm install || goto fail
call npm run dist || goto fail
if exist "dist\win-unpacked" rmdir /s /q "dist\win-unpacked"
del /q "dist\builder-debug.yml" "dist\builder-effective-config.yaml" "dist\*.blockmap" 2>nul

set "INST="
for /f "delims=" %%f in ('dir /b /o-d "dist\CyberNote Setup *.exe" 2^>nul') do if not defined INST set "INST=dist\%%f"
if not defined INST goto fail
set "VER="
for /f "usebackq delims=" %%v in (`node -p "require('./package.json').version"`) do set "VER=%%v"

echo.
echo === Step 2 of 2: installing or updating CyberNote ===
echo Your notes are kept. If CyberNote is open it will be closed now.
taskkill /im CyberNote.exe >nul 2>nul
timeout /t 3 /nobreak >nul
taskkill /f /im CyberNote.exe >nul 2>nul
start /wait "" "%INST%" /S
if errorlevel 1 goto installfail

set "LNK=%APPDATA%\Microsoft\Windows\Start Menu\Programs\CyberNote.lnk"
if not exist "%LNK%" set "LNK=%ProgramData%\Microsoft\Windows\Start Menu\Programs\CyberNote.lnk"
if exist "%LNK%" start "" "%LNK%"

echo.
echo Done! CyberNote %VER% is installed and up to date. The installer is also kept in the dist folder.
echo You can delete this whole folder now - the installed app does not need it.
echo.
choice /m "Also delete node_modules now to free about 400 MB, the next update downloads it again"
if errorlevel 2 goto end
rmdir /s /q node_modules
:end
pause
exit /b 0

:installfail
echo.
echo The build worked but the automatic install did not finish.
echo Run this file yourself to install: %INST%
pause
exit /b 1

:fail
echo.
echo Build failed. If you saw a symbolic link error, right-click build.bat and Run as administrator.
pause
exit /b 1
