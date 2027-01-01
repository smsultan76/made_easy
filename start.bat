@echo off
title Voucher Generator - Made Easy by Sultan
color 0B

echo ================================================
echo    সহজ ভাউচার জেনারেটর
echo    Made Easy by Sultan
echo ================================================
echo.

REM ---- Check Python ----
where python >nul 2>nul
if %errorlevel%==0 (
    set "SERVER_CMD=python -m http.server 8000"
    set "SERVER_NAME=Python"
    goto :start
)

REM ---- Check Python3 ----
where python3 >nul 2>nul
if %errorlevel%==0 (
    set "SERVER_CMD=python3 -m http.server 8000"
    set "SERVER_NAME=Python3"
    goto :start
)

REM ---- Check Node (npx serve) ----
where npx >nul 2>nul
if %errorlevel%==0 (
    set "SERVER_CMD=npx --yes serve -l 8000"
    set "SERVER_NAME=Node/npx"
    goto :start
)

REM ---- Check PHP ----
where php >nul 2>nul
if %errorlevel%==0 (
    set "SERVER_CMD=php -S localhost:8000"
    set "SERVER_NAME=PHP"
    goto :start
)

echo [ERROR] কোনো সার্ভার টুল পাওয়া যায়নি!
echo.
echo অনুগ্রহ করে নিচের যেকোনো একটি ইনস্টল করুন:
echo   - Python  https://www.python.org/downloads/
echo   - Node.js https://nodejs.org/
echo   - PHP     https://www.php.net/downloads
echo.
pause
exit /b 1

:start
echo [OK] %SERVER_NAME% সার্ভার ব্যবহার করা হবে
echo [..] সার্ভার চালু হচ্ছে... http://localhost:8000
echo.
echo ------------------------------------------------
echo    ব্রাউজার বন্ধ করলে এই উইন্ডো বন্ধ করুন
echo ------------------------------------------------
echo.

REM ---- Open browser after short delay ----
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8000"

REM ---- Start server ----
%SERVER_CMD%

pause