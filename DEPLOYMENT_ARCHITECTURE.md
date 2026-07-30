# ZiggyMax Deployment Architecture

This document explains the deployment configuration and platform choices.

## Current Deployment Platform: Railway.app

We have selected **Railway.app** as the primary deployment platform for ZiggyMax v3.1.1.

### Why Railway over Alternatives?

| Feature | Railway | Render | Heroku | AWS |
|---------|---------|--------|--------|-----|
| **Setup Complexity** | ⭐⭐ Easy | ⭐⭐ Easy | ⭐⭐⭐ Medium | ⭐⭐⭐⭐⭐ Complex |
| **Pricing** | 💰 $5-20/mo | 💰 $7-12/mo | 💰 $50+/mo | 💰 $0-1000+/mo |
| **PostgreSQL** | ✅ Included | ✅ Included | ✅ Included | ✅ Available |
| **Docker Support** | ✅ Native | ✅ Native | ⚠️ Limited | ✅ Full |
| **GitHub Integration** | ✅ Auto-deploy | ✅ Auto-deploy | ✅ Auto-deploy | ⚠️ Manual |
| **Logging** | ✅ Real-time | ✅ Real-time | ⚠️ Limited | ✅ CloudWatch |
| **Rollback** | ✅ One-click | ✅ One-click | ⚠️ Manual | ⚠️ Complex |
| **CLI Experience** | ✅ Excellent | ⚠️ Good | ✅ Good | ⚠️ AWS CLI |
| **Free Tier** | ✅ Yes ($5/mo) | ❌ No ($7/mo min) | ❌ No ($50/mo min) | ✅ Limited |

**Railway wins on:**
- ✅ Lowest barrier to entry ($5 starter credit/month)
- ✅ Best CLI experience
- ✅ Fastest deployment (2-3 minutes)
- ✅ Most developer-friendly pricing
- ✅ Built-in observability

---

## Deployment Configuration

### Files

- **`railway.json`** - Railway deployment manifest (health checks, replicas, etc.)
- **`Dockerfile`** - Multi-stage Docker build (compiles frontend, runs backend)
- **`.railwayignore`** - Files excluded from Railway deployment
- **`RAILWAY_DEPLOYMENT.md`** - Detailed deployment guide

### Environment Variables

Railway loads variables from `.env` file (local) or Railway dashboard (production).

**Critical Variables:**
```
ENVIRONMENT=production
OPENAI_API_KEY=sk-proj-...
ELEVENLABS_API_KEY=sk_...
ALCHEMY_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/...
WALLET_ADDRESS=0x...
ADMIN_TOKEN=secure-random-token
```

**Optional Variables:**
```
DATABASE_URL=... (auto-set by Railway PostgreSQL)
CORS_ORIGINS=https://ziggymax-XXXX.up.railway.app
REASONING_MODEL=gpt-4-turbo
VOICE_MODEL=eleven_turbo_v2
AGENT_CYCLE_SECONDS=300
```

---

## Local Development

### Prerequisites

```bash
# Python 3.9+
python --version

# Node.js 18+
node --version

# Docker (for testing production build)
docker --version
```

### Setup

```bash
# 1. Clone and enter directory
git clone https://github.com/YOUR_USERNAME/ziggymax.git
cd ziggymax

# 2. Create Python virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# 3. Install Python dependencies
pip install -r backend/requirements.txt

# 4. Install Node dependencies
npm install

# 5. Create .env from example
cp .env.example .env
# Edit .env with your API keys

# 6. Build frontend
npm run build

# 7. Start backend
uvicorn backend.main:app --reload --port 3000
```

Access at: http://localhost:3000

### Docker Local Testing

Test the exact production build locally:

```bash
# Build Docker image
docker build -t ziggymax:test .

# Run container
docker run -p 3000:3000 \
  -e OPENAI_API_KEY=your_key \
  -e ELEVENLABS_API_KEY=your_key \
  -e ALCHEMY_RPC_URL=your_url \
  ziggymax:test
```

---

## Deployment Process

### 1. Push to GitHub

```bash
git add .
git commit -m "feat: ziggy voice enhancement"
git push origin main
```

### 2. Railway Automatic Deployment

Railway automatically:
1. Detects push on `main` branch
2. Triggers build pipeline
3. Runs health checks
4. Deploys new version (zero downtime)
5. Updates DNS to new service

**No manual deployment step required!**

### 3. Verify Deployment

```bash
# Check Railway dashboard
open https://railway.app/dashboard

# Or via Railway CLI
railway status
railway logs --follow
```

---

## Monitoring & Observability

### Logs

```bash
# Real-time logs (Railway CLI)
railway logs --follow

# Filter by service
railway logs --service web

# Last N lines
railway logs --lines 50
```

### Metrics

Railway dashboard shows:
- CPU usage (%)
- Memory usage (MB)
- Network I/O
- Request latency
- Error rate

### Health Checks

Railway automatically monitors:
- **Liveness**: Service is running (`/health` endpoint)
- **Readiness**: Service is ready for traffic (`/api` endpoint)

If checks fail: Service auto-restarts (up to 5 times)

---

## Scaling

### Vertical Scaling (Add Resources)

```bash
# Via Railway dashboard: Settings → Plan
# Upgrade from Free ($0) → Hobby ($5/mo) → Pro ($25/mo)
```

### Horizontal Scaling (Multiple Replicas)

```bash
# Via Railway dashboard or CLI
railway variables set REPLICAS=3
```

Railway load-balances traffic across replicas automatically.

---

## Cost Breakdown

**Example Monthly Bill (Hobby Tier):**

```
Infrastructure:
  - Railway compute (Hobby): $5
  - PostgreSQL (Shared): included
  - Networking: included

API Usage:
  - OpenAI (gpt-4-turbo @ 1000 requests/day): $15
  - Eleven Labs (TTS @ 100 requests/day): $10
  - Alchemy (free tier): $0

TOTAL MONTHLY: ~$30
```

**Cost Optimization:**
- Use `gpt-3.5-turbo` instead of `gpt-4-turbo` (-60%)
- Reduce `AGENT_CYCLE_SECONDS` (-voice overhead)
- Cache voice responses (-TTS calls)

---

## Troubleshooting

### Service Won't Start

```bash
railway logs
# Look for error messages in logs
# Common causes:
# - Missing environment variables
# - Database connection failed
# - Python module import error
```

**Solution:** Check and set all required environment variables in Railway dashboard.

### High Memory Usage

```bash
railway status
# If memory > 512MB:
# Option 1: Upgrade to Pro tier (4GB RAM)
# Option 2: Reduce database connection pool
```

### Slow Response Times

Check logs for:
- OpenAI API delays
- Alchemy RPC timeouts
- Database query slow-down

**Solutions:**
- Upgrade Railway plan for dedicated CPU
- Optimize database queries
- Add Redis caching (optional)

### Database Connection Issues

```bash
railway variables list
# Verify DATABASE_URL is set and valid format
# Format: postgresql://user:password@host:5432/dbname
```

---

## Continuous Deployment

Railway enables **GitOps workflow**:

```bash
# Local development
git checkout -b feature/new-feature
# Make changes
git add .
git commit -m "feat: new feature"

# Push to GitHub
git push origin feature/new-feature
# Create Pull Request

# Code review → Merge to main
# Railway auto-deploys to production
```

### Rollback

```bash
railway deployments
# Select previous deployment
railway rollback <deployment-id>
```

---

## Security

### Secrets Management

Never commit secrets to Git:

```bash
# These are safe (not containing secrets)
.env.example
.railwayignore
railway.json

# These must be in .gitignore
.env
.env.local
.env.production
```

Railway dashboard variables are **encrypted at rest**.

### Best Practices

1. ✅ Use strong ADMIN_TOKEN (32+ chars, random)
2. ✅ Rotate API keys quarterly
3. ✅ Monitor logs for suspicious activity
4. ✅ Enable 2FA on GitHub and Railway accounts
5. ✅ Keep dependencies updated
6. ✅ Use private GitHub repository for production

---

## Alternative Platforms (Reference)

If you need to switch platforms:

### To Render.com

Use `RENDER_DEPLOYMENT.md` guide and `render.yaml` config.

**Command:**
```bash
railway down  # Stop Railway deployment
# Then follow Render setup
```

### To Self-Hosted (Docker)

```bash
docker build -t ziggymax:latest .
docker run -p 3000:3000 \
  -e DATABASE_URL=postgresql://... \
  -e OPENAI_API_KEY=... \
  ziggymax:latest
```

### To AWS/GCP/Azure

Dockerfile is cloud-agnostic - works with:
- AWS ECS (Elastic Container Service)
- Google Cloud Run
- Azure Container Instances

---

## Version History

| Version | Platform | Status | Notes |
|---------|----------|--------|-------|
| 3.0.0 | Custom | Deprecated | Initial version |
| 3.1.0 | Render | Deprecated | Added voice support |
| 3.1.1 | Railway | Current | Optimized for Railway, Eleven Labs TTS |

---

## Next Steps

1. ✅ Read [RAILWAY_DEPLOYMENT.md](RAILWAY_DEPLOYMENT.md)
2. ✅ Create Railway account
3. ✅ Connect GitHub repository
4. ✅ Set environment variables
5. ✅ Deploy and test
6. ✅ Monitor logs and metrics
7. ✅ Set up alerts

**Happy deploying! 🚀**


