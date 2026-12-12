@echo off
setlocal
pushd "%~dp0"
if errorlevel 1 (
  echo Failed to move to folder: %~dp0
  pause
  exit /b 1
)

echo ===============================================
echo   First-time setup for customer-karte
echo   (connects this folder to the existing GitHub repository)
echo   Folder: %cd%
echo ===============================================
echo.

if exist ".git" (
  echo This folder is already set up. Use the normal update bat from now on.
  pause
  popd
  exit /b 0
)

git init
if errorlevel 1 goto :failed
git symbolic-ref HEAD refs/heads/main
git remote add origin https://github.com/kitazume3432/customer-karte.git
if errorlevel 1 goto :failed
echo.
echo Reading the current files from GitHub...
git fetch origin main
if errorlevel 1 goto :failed
rem Keep the files in this folder (newer) and build on top of GitHub's history
git reset origin/main
if errorlevel 1 goto :failed
git branch --set-upstream-to=origin/main main
git add -A
git commit -m "update from folder"
if errorlevel 1 goto :nochange
echo.
echo Uploading to GitHub...
git push
if errorlevel 1 goto :failed
goto :done

:nochange
echo.
echo The files in this folder are the same as GitHub. Nothing to upload.

:done
echo.
echo Setup completed successfully.
echo From now on, use the normal update bat in this folder.
echo.
pause
popd
exit /b 0

:failed
echo.
echo [ERROR] Setup stopped. Please send a screenshot of this window to Claude.
echo.
pause
popd
exit /b 1
