# ZiggyMax Quick Start Guide

## 30-Second Deploy to Railway

### Prerequisites
- GitHub account with ZiggyMax repository
- API keys:
  - OpenAI: https://platform.openai.com/api-keys
  - Eleven Labs: https://www.elevenlabs.io/app/api-keys  
  - Alchemy: https://www.alchemy.com/

### Steps

1. **Go to Railway.app**
   ```
   https://railway.app
   ```

2. **Login with GitHub**
   - Click "Login with GitHub"
   - Authorize Railway

3. **New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Search for `ziggymax`
   - Click to deploy

4. **Set Environment Variables**
   - Go to Project → Variables
   - Add:
     ```
     OPENAI_API_KEY=sk-proj-YOUR_KEY_HERE
     ELEVENLABS_API_KEY=sk_YOUR_KEY_HERE
     ALCHEMY_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY_HERE
     WALLET_ADDRESS=0xYOUR_ETHEREUM_ADDRESS
     ADMIN_TOKEN=ANY_SECURE_RANDOM_STRING
     ```

5. **Deploy**
   - Railway auto-detects `railway.json`
   - Builds Docker image
   - Deploys automatically
   - You get a public URL

6. **Test**
   ```bash
   # Replace XXXXX with your Railway URL
   curl https://ziggymax-XXXXX.up.railway.app/health
   ```

**Done! 🚀 Your ZiggyMax is live.**

---

## What Happens During Deployment

```
1. GitHub Push (main branch)
   ↓
2. Railway detects change
   ↓
3. Builds Docker image
   ├─ Compiles React frontend
   └─ Installs Python backend
   ↓
4. Creates PostgreSQL database
   ↓
5. Deploys container
   ├─ Runs health checks
   └─ Routes traffic
   ↓
6. Your app is LIVE
   └─ Public URL assigned
```

---

## Troubleshooting

**"Build Failed"**
- Check logs: Railway Dashboard → Logs
- Verify all environment variables are set
- Ensure API keys are valid

**"Service Unhealthy"**
- Wait 2-3 minutes for startup
- Check logs for errors
- Verify database is connected

**"503 Error"**
- Service may be starting
- Check Railway dashboard status
- Try again in 30 seconds

---

## Next Steps

1. Read [RAILWAY_DEPLOYMENT.md](RAILWAY_DEPLOYMENT.md) for advanced config
2. Check [DEPLOYMENT_ARCHITECTURE.md](DEPLOYMENT_ARCHITECTURE.md) for details
3. Monitor logs: `railway logs --follow`
4. Set up custom domain in Railway dashboard

---

## Commands Reference

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# View status
railway status

# View logs
railway logs --follow

# Set variable
railway variables set KEY=value

# View all variables
railway variables

# Rollback to previous version
railway deployments
railway rollback <deployment-id>

# Open dashboard
railway open
```

---

## Important Notes

- ✅ Never commit `.env` file with real API keys
- ✅ Generate a strong ADMIN_TOKEN (30+ random characters)
- ✅ API keys auto-loaded from Railway environment
- ✅ PostgreSQL database auto-provisioned
- ✅ SSL/TLS enabled automatically
- ✅ Logs are real-time and searchable

---

**Questions?** Check [RAILWAY_DEPLOYMENT.md](RAILWAY_DEPLOYMENT.md) or Railway docs at https://docs.railway.app


