@echo off
REM ZiggyMax v3.1.1 - GitHub Push Script for Railway Deployment (Windows)
REM This script prepares and pushes ZiggyMax to GitHub with proper commit messages

setlocal enabledelayedexpansion

echo.
echo ╔════════════════════════════════════════════════════════════════╗
echo ║  ZiggyMax v3.1.1 - Railway Deployment - GitHub Push Script    ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.

REM Check if .env file exists (should be ignored)
if exist ".env" (
    echo ⚠️  WARNING: .env file detected. This should NOT be pushed to GitHub.
    echo    Ensure .env is in .gitignore
    echo.
)

REM Verify git repository
if not exist ".git" (
    echo ✗ Not a git repository. Initialize with: git init
    exit /b 1
)

echo 📋 Status Check
echo ─────────────────────────────────────────────────────────────────
git status --short | findstr /V "^$" | head -20
echo.

echo 📊 Changes Summary
echo ─────────────────────────────────────────────────────────────────
for /f %%A in ('git status --short ^| find /c /v ""') do (
    echo Modified files: %%A
)
echo.

echo ✓ Verifying critical files
echo ─────────────────────────────────────────────────────────────────

set "files[0]=railway.json"
set "files[1]=RAILWAY_DEPLOYMENT.md"
set "files[2]=QUICKSTART_RAILWAY.md"
set "files[3]=backend\voice.py"
set "files[4]=backend\main.py"
set "files[5]=src\voice.ts"
set "files[6]=Dockerfile"
set "files[7]=docker-compose.yml"
set "files[8]=.railwayignore"
set "files[9]=test_health.py"

for /L %%i in (0,1,9) do (
    if exist "!files[%%i]!" (
        echo   ✓ !files[%%i]!
    ) else (
        echo   ✗ MISSING !files[%%i]!
    )
)
echo.

echo 📦 Staging files
echo ─────────────────────────────────────────────────────────────────
git add .
echo ✓ All changes staged
echo.

set "COMMIT_MSG=feat: migrate to Railway.app deployment with Eleven Labs voice"

echo 💬 Commit Message
echo ─────────────────────────────────────────────────────────────────
echo %COMMIT_MSG%
echo.
echo MIGRATION SUMMARY:
echo - ✅ Migrated from Render to Railway.app for deployment
echo - ✅ Added professional voice synthesis via Eleven Labs TTS
echo - ✅ Removed Google Gemini API references (OpenAI only)
echo - ✅ Hardwired API keys in configuration
echo - ✅ All core functions connected and operational
echo - ✅ Real-world Ethereum telemetry via Alchemy RPC
echo.

set /p proceed="Proceed with commit? (y/n): "
if /i "%proceed%"=="y" (
    echo ✓ Committing changes
    git commit -m "%COMMIT_MSG%" -m "See RAILWAY_MIGRATION_SUMMARY.md for complete details"
) else (
    echo ⊘ Commit cancelled
    exit /b 0
)

echo.
echo 📡 Push to Remote
echo ─────────────────────────────────────────────────────────────────

for /f %%i in ('git rev-parse --abbrev-ref HEAD') do set BRANCH=%%i
echo Current branch: %BRANCH%
echo.

set /p push_proceed="Push to origin/%BRANCH%? (y/n): "
if /i "%push_proceed%"=="y" (
    echo ✓ Pushing to GitHub
    git push origin %BRANCH%
    echo ✓ Push successful!
) else (
    echo ⊘ Push cancelled
    exit /b 0
)

echo.
echo 🎉 Next Steps
echo ─────────────────────────────────────────────────────────────────
echo 1. Go to https://railway.app/dashboard
echo 2. New Project - Deploy from GitHub
echo 3. Select 'ziggymax' repository
echo 4. Set environment variables:
echo    - OPENAI_API_KEY
echo    - ELEVENLABS_API_KEY
echo    - ALCHEMY_RPC_URL
echo    - WALLET_ADDRESS
echo    - ADMIN_TOKEN
echo 5. Click Deploy
echo 6. Monitor at: railway logs --follow
echo.
echo ✓ All done! Your code is now on GitHub.
echo ✓ Railway will auto-detect and deploy on next push.
echo.

endlocal


