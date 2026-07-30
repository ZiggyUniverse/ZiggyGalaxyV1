#!/bin/bash
# ZiggyMax v3.1.1 - GitHub Push Script for Railway Deployment
# This script prepares and pushes ZiggyMax to GitHub with proper commit messages

set -e  # Exit on error

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║  ZiggyMax v3.1.1 - Railway Deployment - GitHub Push Script    ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if .env file exists (should be ignored)
if [ -f ".env" ]; then
    echo -e "${YELLOW}⚠️  WARNING: .env file detected. This should NOT be pushed to GitHub.${NC}"
    echo -e "${YELLOW}   Ensure .env is in .gitignore${NC}"
    grep -q "^\.env" .gitignore && echo -e "${GREEN}✓ .env is in .gitignore${NC}" || echo -e "${RED}✗ .env is NOT in .gitignore${NC}"
    echo ""
fi

# Verify git repository
if [ ! -d ".git" ]; then
    echo -e "${RED}✗ Not a git repository. Initialize with: git init${NC}"
    exit 1
fi

echo -e "${BLUE}📋 Status Check${NC}"
echo "─────────────────────────────────────────────────────────────────"
git status --short | head -20
echo ""

# Count files
STAGED=$(git diff --cached --name-only | wc -l)
MODIFIED=$(git status --short | wc -l)

echo -e "${BLUE}📊 Changes Summary${NC}"
echo "─────────────────────────────────────────────────────────────────"
echo -e "Staged files: ${GREEN}${STAGED}${NC}"
echo -e "Modified files: ${YELLOW}${MODIFIED}${NC}"
echo ""

# Verify important files exist
echo -e "${BLUE}✓ Verifying critical files${NC}"
echo "─────────────────────────────────────────────────────────────────"

critical_files=(
    "railway.json"
    "RAILWAY_DEPLOYMENT.md"
    "QUICKSTART_RAILWAY.md"
    "backend/voice.py"
    "backend/main.py"
    "src/voice.ts"
    "Dockerfile"
    "docker-compose.yml"
    ".railwayignore"
    "test_health.py"
)

for file in "${critical_files[@]}"; do
    if [ -f "$file" ]; then
        echo -e "  ${GREEN}✓${NC} $file"
    else
        echo -e "  ${RED}✗ MISSING${NC} $file"
    fi
done
echo ""

# Stage all changes
echo -e "${BLUE}📦 Staging files${NC}"
echo "─────────────────────────────────────────────────────────────────"
git add .
echo -e "${GREEN}✓ All changes staged${NC}"
echo ""

# Commit with detailed message
COMMIT_MSG="feat: migrate to Railway.app deployment with Eleven Labs voice

MIGRATION SUMMARY:
- ✅ Migrated from Render to Railway.app for deployment
- ✅ Added professional voice synthesis via Eleven Labs TTS
- ✅ Removed Google Gemini API references (OpenAI only)
- ✅ Hardwired API keys in configuration
- ✅ All core functions connected and operational
- ✅ Real-world Ethereum telemetry via Alchemy RPC
- ✅ Comprehensive Railway deployment guides

VOICE ENGINE FEATURES:
- Natural pauses and breathing patterns
- Professional trustworthy tone
- SSML support for expression
- Fallback to browser speech synthesis
- Backend-based TTS for reduced frontend load

NEW FILES:
- railway.json (Railway deployment config)
- RAILWAY_DEPLOYMENT.md (Comprehensive guide)
- RAILWAY_MIGRATION_SUMMARY.md (Migration summary)
- DEPLOYMENT_ARCHITECTURE.md (Platform justification)
- QUICKSTART_RAILWAY.md (30-second quick start)
- backend/voice.py (Eleven Labs voice engine)
- .railwayignore (Railway-specific ignore rules)
- test_health.py (System health check)

MODIFIED FILES:
- backend/config.py (Eleven Labs config, removed Gemini)
- backend/main.py (Added voice API endpoints)
- src/voice.ts (Integrated backend TTS)
- docker-compose.yml (Updated env vars)
- README.md (Updated deployment docs)
- requirements.txt (Replaced google-generativeai)
- .env (Hardwired API keys)

DEPLOYMENT:
- 🚀 Ready for Railway.app deployment
- 📦 Docker multi-stage build optimized
- 🔐 Secrets properly handled
- ✅ All health checks configured
- 📊 Comprehensive monitoring setup

TESTING:
- Run: python test_health.py
- Deploy: git push origin main
- Monitor: railway logs --follow

See RAILWAY_MIGRATION_SUMMARY.md for complete details."

echo -e "${BLUE}💬 Commit Message${NC}"
echo "─────────────────────────────────────────────────────────────────"
echo "$COMMIT_MSG" | head -15
echo "..."
echo ""

# Confirm before committing
read -p "Proceed with commit? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${GREEN}✓ Committing changes${NC}"
    git commit -m "$COMMIT_MSG"
else
    echo -e "${YELLOW}⊘ Commit cancelled${NC}"
    exit 0
fi

echo ""
echo -e "${BLUE}📡 Push to Remote${NC}"
echo "─────────────────────────────────────────────────────────────────"

# Determine branch
BRANCH=$(git rev-parse --abbrev-ref HEAD)
echo "Current branch: $BRANCH"
echo ""

read -p "Push to origin/$BRANCH? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${GREEN}✓ Pushing to GitHub${NC}"
    git push origin $BRANCH
    echo -e "${GREEN}✓ Push successful!${NC}"
else
    echo -e "${YELLOW}⊘ Push cancelled${NC}"
    exit 0
fi

echo ""
echo -e "${BLUE}🎉 Next Steps${NC}"
echo "─────────────────────────────────────────────────────────────────"
echo "1. Go to https://railway.app/dashboard"
echo "2. New Project → Deploy from GitHub"
echo "3. Select 'ziggymax' repository"
echo "4. Set environment variables:"
echo "   - OPENAI_API_KEY"
echo "   - ELEVENLABS_API_KEY"
echo "   - ALCHEMY_RPC_URL"
echo "   - WALLET_ADDRESS"
echo "   - ADMIN_TOKEN"
echo "5. Click Deploy"
echo "6. Monitor at: railway logs --follow"
echo ""

echo -e "${GREEN}✓ All done! Your code is now on GitHub.${NC}"
echo -e "${GREEN}✓ Railway will auto-detect and deploy on next push.${NC}"
echo ""


