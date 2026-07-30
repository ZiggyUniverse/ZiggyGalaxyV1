# ZiggyMax Deployment Guide - Railway.app

## Prerequisites

1. **GitHub Account** - Repository must be connected to Railway
2. **Railway Account** - Free tier available at https://railway.app
3. **API Keys** (required):
   - OpenAI API key (https://platform.openai.com/api-keys)
   - Eleven Labs API key (https://www.elevenlabs.io/app/api-keys)
   - Alchemy RPC URL (https://www.alchemy.com/)

## Quick Start (5 minutes)

### 1. Connect GitHub Repository

```bash
# Initialize git if not done
git init
git add .
git commit -m "ZiggyMax v3.1.1 - Initial deployment"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ziggymax.git
git push -u origin main
```

### 2. Deploy on Railway

**Option A: Via Railway CLI (Recommended)**

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login to Railway
railway login

# Start deployment
railway init

# When prompted:
# - Select "Create a new project"
# - Project name: "ziggymax"
# - Environment: "production"

# Link GitHub repo
railway link <project-id>

# Deploy
railway up
```

**Option B: Via Railway Dashboard**

1. Go to https://railway.app/dashboard
2. Click **New Project** → **Deploy from GitHub repo**
3. Search for and select your `ziggymax` repository
4. Railway auto-detects `railway.json` and `Dockerfile`
5. Click **Deploy**

---

## Environment Variables Setup

### Via Railway Dashboard

1. Go to **Project** → **Variables**
2. Add the following variables:

```
ENVIRONMENT=production
OPENAI_API_KEY=sk-proj-...
ELEVENLABS_API_KEY=sk_...
ALCHEMY_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/...
WALLET_ADDRESS=0x...
ADMIN_TOKEN=generate-secure-random-token
```

### Via Railway CLI

```bash
railway variables set ENVIRONMENT=production
railway variables set OPENAI_API_KEY=sk-proj-YOUR_KEY
railway variables set ELEVENLABS_API_KEY=sk_YOUR_KEY
railway variables set ALCHEMY_RPC_URL=https://...
railway variables set WALLET_ADDRESS=0x...
railway variables set ADMIN_TOKEN=YOUR_SECURE_TOKEN
```

---

## Database Setup

Railway provides PostgreSQL plugin. Two options:

### Option 1: Add PostgreSQL Plugin (Recommended)

```bash
railway add
```

Select **PostgreSQL** from the list. Railway will:
- Create a PostgreSQL instance
- Auto-populate `DATABASE_URL` environment variable
- Handle all backups automatically

### Option 2: Use External PostgreSQL

If you prefer an external database:

```bash
railway variables set DATABASE_URL=postgresql://user:password@host:port/dbname
```

---

## Deployment Verification

### Check Deployment Status

```bash
# View logs
railway logs

# View deployment status
railway status

# View running processes
railway ps
```

### Health Check

```bash
# Get your Railway URL (shown in dashboard)
curl https://ziggymax-RANDOMID.up.railway.app/health
```

Expected response:
```json
{
  "status": "healthy",
  "database": "connected",
  "reasoning_engine": "available",
  "voice_engine": "available"
}
```

### Test API Endpoints

```bash
# Get Ziggy status
curl https://ziggymax-RANDOMID.up.railway.app/api/ziggy/status

# Wake Ziggy (requires ADMIN_TOKEN)
curl -X POST \
  -H "X-Ziggy-Token: YOUR_ADMIN_TOKEN" \
  https://ziggymax-RANDOMID.up.railway.app/api/agent/wake

# Get voice engine status
curl https://ziggymax-RANDOMID.up.railway.app/api/voice/status
```

---

## Configuration Details

### Dockerfile Execution

Railway automatically:
1. Reads `Dockerfile` from root
2. Builds Docker image
3. Pushes to Railway registry
4. Deploys container
5. Assigns public URL
6. Sets up SSL/TLS (automatic)

### Port Configuration

- FastAPI runs on **PORT=3000** (default)
- React frontend served from same port
- All traffic auto-routed through Railway's edge network

### Health Checks

Railway uses endpoints to monitor service:
- **Liveness**: `/health` - Restart if fails
- **Readiness**: `/api` - Traffic directed if healthy

---

## Production Checklist

- [ ] All environment variables set (no placeholder values)
- [ ] ADMIN_TOKEN is cryptographically secure (32+ characters)
- [ ] PostgreSQL database is connected and working
- [ ] All API keys have correct permissions
- [ ] CORS_ORIGINS points to your Railway URL
- [ ] SSL/TLS is enabled (automatic)
- [ ] Service is responding to health checks
- [ ] Logs show no errors on startup
- [ ] Can make successful API calls with token

---

## Monitoring & Observability

### View Logs

```bash
# Real-time logs
railway logs --follow

# Last 100 lines
railway logs --lines 100

# Filter by service
railway logs --service web
```

### View Metrics

In Railway Dashboard:
- **CPU Usage** - Normalized to % of container limit
- **Memory Usage** - Peak memory consumption
- **Network I/O** - Data in/out per second
- **Request Rate** - Requests per second
- **Error Rate** - Failed requests %

### Set Up Alerts

1. Go to **Project Settings** → **Alerts**
2. Configure triggers:
   - High CPU usage (>80%)
   - High memory (>512MB)
   - Error rate (>5%)
   - Service down (unhealthy)

---

## Scaling & Performance

### Vertical Scaling

```bash
# View current plan
railway status

# Upgrade plan (via dashboard)
# Settings → Plan → Choose tier
```

**Tier Comparison:**
| Feature | Free | Hobby | Pro |
|---------|------|-------|-----|
| Monthly Credits | $5 | $20 | $100+ |
| CPU | Shared | Shared | Dedicated |
| Memory | 512MB | 2GB | 4GB+ |
| Uptime | ~99% | ~99.5% | ~99.9% |
| Cost | Free | $5/mo | $25/mo |

### Horizontal Scaling

```bash
# Deploy multiple replicas
railway variables set REPLICAS=3
```

Railway will load-balance traffic across instances.

---

## Cost Optimization

**Estimated Monthly Usage:**

```
Base infrastructure:
  - Railway compute (Hobby): $20
  - PostgreSQL (Shared): $20
  - Networking (included): $0

API Costs:
  - OpenAI (gpt-4-turbo): $10-50/mo
  - Eleven Labs (voice): $10-100/mo
  - Alchemy (free tier): $0

TOTAL: $40-170/month
```

**Cost Reduction Tips:**

1. Use `gpt-3.5-turbo` instead of `gpt-4-turbo` (60% cheaper)
2. Reduce `AGENT_CYCLE_SECONDS` to lower reasoning calls
3. Cache voice responses to reduce TTS calls
4. Use Railway's free tier with auto-pause (non-production)

---

## Troubleshooting

### Service Won't Start

```bash
# Check logs for error
railway logs

# Common issues:
# - Missing environment variables → Add via dashboard
# - Database connection failed → Check DATABASE_URL format
# - Port conflict → Railway handles this automatically
```

### High Memory Usage

```bash
# Check memory metrics
railway status

# Solutions:
# - Upgrade to higher tier
# - Reduce database cache size
# - Enable agent cycle throttling
```

### API Requests Slow

```bash
# Check network latency in logs
railway logs

# Solutions:
# - Upgrade to Pro tier for dedicated CPU
# - Enable Redis caching (optional)
# - Check OpenAI API status
```

### Database Connection Failed

```bash
# Verify DATABASE_URL is set
railway variables list | grep DATABASE_URL

# Check PostgreSQL service status
railway status

# Restart PostgreSQL
railway variables set RESTART_DB=true
```

### Voice Synthesis Not Working

```bash
# Verify Eleven Labs API key
railway variables list | grep ELEVENLABS

# Check API key permissions
curl -H "xi-api-key: YOUR_KEY" https://api.elevenlabs.io/v1/voices

# Common fix: Regenerate API key on Eleven Labs dashboard
```

---

## Continuous Deployment

Railway automatically deploys on GitHub push:

```bash
# Push code changes
git add .
git commit -m "Fix: optimize reasoning cycle"
git push origin main

# Railway automatically:
# 1. Detects push
# 2. Builds new Docker image
# 3. Runs tests (if configured)
# 4. Deploys new version
# 5. Performs health checks
# 6. Routes traffic to new version
```

### Rollback

```bash
# View deployment history
railway deployments

# Rollback to previous version
railway rollback <deployment-id>
```

---

## Local Development vs Production

### Run Locally

```bash
# Install dependencies
pip install -r backend/requirements.txt
npm install

# Build frontend
npm run build

# Set environment (use .env file)
cp .env.example .env
# Edit .env with actual keys

# Start backend
uvicorn backend.main:app --reload --port 3000
```

### Deploy to Production

```bash
# Push to GitHub
git push origin main

# Railway detects push and automatically deploys
# Monitor at: https://railway.app/dashboard
```

---

## Advanced Configuration

### Custom Domain

1. Go to **Project Settings** → **Domain**
2. Add custom domain (e.g., `ziggymax.yourdomain.com`)
3. Update DNS records as shown
4. SSL/TLS auto-configured

### Environment-Specific Variables

```bash
# Production environment
railway variables set --environment production REASONING_MODEL=gpt-4-turbo

# Staging environment
railway variables set --environment staging REASONING_MODEL=gpt-3.5-turbo
```

### Private GitHub Repository

Railway supports private repos. Authentication is automatic via your GitHub account.

---

## Support & Resources

- **Railway Docs**: https://docs.railway.app
- **Railway Dashboard**: https://railway.app/dashboard
- **Railway CLI**: https://github.com/railwayapp/cli
- **ZiggyMax Issues**: https://github.com/YOUR_USERNAME/ziggymax/issues
- **OpenAI Support**: https://help.openai.com
- **Eleven Labs Support**: https://support.elevenlabs.io

---

## Common Commands

```bash
# Login to Railway
railway login

# Create new project
railway init

# Add service (PostgreSQL, Redis, etc.)
railway add

# List all variables
railway variables

# Set variable
railway variables set KEY=value

# View logs (real-time)
railway logs -f

# Deploy current project
railway deploy

# View deployments
railway deployments

# View service status
railway status

# Open dashboard
railway open

# Logout
railway logout
```

---

## Security Best Practices

1. **Never commit `.env` file** - Keep in `.gitignore`
2. **Rotate ADMIN_TOKEN** regularly
3. **Use strong API keys** (32+ characters)
4. **Enable 2FA** on Railway account
5. **Audit logs** regularly for suspicious activity
6. **Update dependencies** weekly
7. **Use private GitHub repository** for production
8. **Enable branch protection** on main branch

---

## Next Steps

1. ✅ Deploy to Railway
2. ✅ Verify health checks passing
3. ✅ Test voice synthesis
4. ✅ Monitor logs for 24 hours
5. ✅ Set up alerts
6. ✅ Configure custom domain
7. ✅ Document any custom configurations

You're now live on Railway! 🚀


