@echo off
cd /d "%~dp0"
echo This removes build leftovers (node_modules and dist\win-unpacked) to free disk space.
echo Your installer in "dist" and your notes are NOT touched.
if exist node_modules rmdir /s /q node_modules
if exist "dist\win-unpacked" rmdir /s /q "dist\win-unpacked"
del /q "dist\builder-debug.yml" "dist\builder-effective-config.yaml" "dist\*.blockmap" 2>nul
echo.
choice /m "Also clear the Electron and builder download caches (about 300-500 MB, downloaded again on the next build)"
if errorlevel 2 goto end
if exist "%LOCALAPPDATA%\electron\Cache" rmdir /s /q "%LOCALAPPDATA%\electron\Cache"
if exist "%LOCALAPPDATA%\electron-builder\Cache" rmdir /s /q "%LOCALAPPDATA%\electron-builder\Cache"
:end
echo Done.
pause
