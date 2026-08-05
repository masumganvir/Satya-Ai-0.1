@echo off
title Satya AI - Auto Launcher & Installer
cd /d "%~dp0"

echo ===================================================
echo               SATYA AI - LAUNCHER
echo ===================================================
echo.
echo Checking system requirements...
echo.

:: Check winget
winget --version >nul 2>&1
set WINGET_AVAILABLE=%errorlevel%

:: 1. Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] Node.js is NOT installed!
    if %WINGET_AVAILABLE% equ 0 (
        echo [!] Installing Node.js LTS automatically via winget...
        winget install --id OpenJS.NodeJS.LTS --silent --accept-source-agreements --accept-package-agreements
        if %errorlevel% equ 0 (
            echo [+] Node.js installed successfully.
            echo [!] Please restart this script to continue.
            pause
            exit
        )
    )
    echo [-] Failed to install Node.js automatically.
    echo Please download and install it manually from: https://nodejs.org/
    pause
    exit
) else (
    echo [+] Node.js is installed.
)

:: 2. Check PostgreSQL
sc query postgresql-x64-16 >nul 2>&1
if %errorlevel% neq 0 (
    sc query postgresql-x64-15 >nul 2>&1
    if %errorlevel% neq 0 (
        echo [!] PostgreSQL service not found.
        if %WINGET_AVAILABLE% equ 0 (
            echo [!] Installing PostgreSQL automatically via winget...
            winget install --id PostgreSQL.PostgreSQL --silent --accept-source-agreements --accept-package-agreements
            if %errorlevel% equ 0 (
                echo [+] PostgreSQL installed successfully.
                net start postgresql-x64-16 >nul 2>&1
            ) else (
                echo [-] Automated PostgreSQL installation failed.
                echo Please install PostgreSQL manually from: https://www.postgresql.org/download/windows/
                pause
                exit
            )
        ) else (
            echo [-] Please install PostgreSQL manually.
            pause
            exit
        )
    ) else (
        echo [+] PostgreSQL service is installed.
    )
) else (
    echo [+] PostgreSQL service is installed.
)

:: 3. Check Redis
sc query redis >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] Redis service not found.
    if %WINGET_AVAILABLE% equ 0 (
        echo [!] Installing Redis automatically via winget...
        winget install --id tporadowski.Redis --silent --accept-source-agreements --accept-package-agreements
        if %errorlevel% equ 0 (
            echo [+] Redis installed successfully.
            net start redis >nul 2>&1
        ) else (
            echo [-] Automated Redis installation failed.
            echo Please install Redis for Windows manually.
            pause
            exit
        )
    ) else (
        echo [-] Please install Redis for Windows manually.
        pause
        exit
    )
) else (
    echo [+] Redis service is installed.
)

echo.
echo [+] System environment check passed!
echo ===================================================
echo.

:: 4. Setup Environment Files
echo Setting up local configuration files (.env)...
if not exist .env (
    echo # AI Shield - Frontend Local Dev> .env
    echo NODE_ENV=development>> .env
    echo PORT=4000>> .env
    echo [+] Created root .env
)
if not exist server\.env (
    if exist server\.env.example (
        copy server\.env.example server\.env >nul
        echo [+] Created server .env from template
    ) else (
        echo NODE_ENV=development> server\.env
        echo PORT=4000>> server\.env
        echo DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ai_shield?schema=public>> server\.env
        echo REDIS_URL=redis://localhost:6379>> server\.env
        echo JWT_ACCESS_SECRET=dev-access-secret-change-in-production-32chars>> server\.env
        echo JWT_REFRESH_SECRET=dev-refresh-secret-change-in-production-32chars>> server\.env
        echo [+] Created default server .env
    )
)

:: 5. Install Dependencies and setup DB
echo.
echo Installing project dependencies (1/4)...
call npm install

echo Installing server dependencies (2/4)...
call npm install --prefix server

echo Generating database client (3/4)...
call npx --prefix server prisma generate

echo Checking and running database migrations (4/4)...
call npx --prefix server prisma migrate dev --name init

echo.
echo ===================================================
echo [+] SETUP COMPLETE! Starting Satya AI...
echo ===================================================
echo.
call npm run dev:all
pause
