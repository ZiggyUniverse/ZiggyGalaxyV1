# ZiggyMax Deployment Guide - Render.com

## Prerequisites

1. **GitHub Account** - Repository must be connected to Render
2. **Render Account** - Free tier available at https://render.com
3. **API Keys** (required):
   - OpenAI API key (https://platform.openai.com/api-keys)
   - Eleven Labs API key (https://www.elevenlabs.io/app/api-keys)
   - Alchemy RPC URL (https://www.alchemy.com/)

## Deployment Steps

### 1. Create GitHub Repository

```bash
git init
git add .
git commit -m "Initial ZiggyMax v3.1.1 deployment"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ziggymax.git
git push -u origin main
```

### 2. Connect to Render

1. Go to https://render.com/dashboard
2. Click **New +** → **Web Service**
3. Select **Deploy an existing GitHub repository**
4. Search for and connect your `ziggymax` repository
5. Configure the following settings:

**Basic Settings:**
- **Name:** `ziggymax-cognitive-agent`
- **Runtime:** `Docker`
- **Region:** `Oregon (US West)` (closest to most users)
- **Plan:** `Free` (for testing) or `Starter` (for production)

**Build Settings:**
- **Build Command:** (leave empty - uses Dockerfile)
- **Start Command:** (leave empty - uses Dockerfile)

### 3. Configure Environment Variables

In Render Dashboard, go to **Environment**:

```
ENVIRONMENT=production
PORT=3000
HOST=0.0.0.0
DATABASE_URL=postgresql://...  # Render provides this
OPENAI_API_KEY=sk-proj-...
ELEVENLABS_API_KEY=sk_...
ALCHEMY_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/...
WALLET_ADDRESS=0x...
ADMIN_TOKEN=generate-a-secure-random-token
CORS_ORIGINS=https://ziggymax-cognitive-agent.onrender.com
```

### 4. Add PostgreSQL Database

1. In Render Dashboard, click **New +** → **PostgreSQL**
2. Configure:
   - **Name:** `ziggymax-relational-db`
   - **Database:** `ziggymax_db`
   - **User:** (auto-generated)
   - **Region:** Same as web service
   - **Plan:** `Free` (for testing)

3. Copy the connection string and add to web service environment:
   ```
   DATABASE_URL=postgres://user:password@localhost:5432/ziggymax_db
   ```

### 5. Deploy

1. Click **Create Web Service**
2. Render will automatically:
   - Build the Docker image
   - Deploy the service
   - Create a public URL

The deployment is complete when you see the green **"Live"** indicator.

## Production Checklist

- [ ] All environment variables are set (no dummy values)
- [ ] ADMIN_TOKEN is a strong random string
- [ ] Database is connected and tables are created
- [ ] API keys have proper permissions
- [ ] CORS_ORIGINS points to your domain
- [ ] SSL/TLS is enabled (automatic with Render)
- [ ] Logs show no errors on startup

## Accessing ZiggyMax

Once deployed, access at: `https://ziggymax-cognitive-agent.onrender.com`

### Health Check

```bash
curl https://ziggymax-cognitive-agent.onrender.com/health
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

### Testing API

```bash
# Get status
curl https://ziggymax-cognitive-agent.onrender.com/api/ziggy/status

# Wake Ziggy (requires ADMIN_TOKEN)
curl -X POST \
  -H "X-Ziggy-Token: YOUR_ADMIN_TOKEN" \
  https://ziggymax-cognitive-agent.onrender.com/api/agent/wake
```

## Monitoring

### Logs
- View in Render Dashboard: **Logs** tab
- Real-time streaming of all agent activity

### Performance
- Check **Metrics** tab for:
  - CPU usage
  - Memory consumption
  - Request latency
  - Error rates

### Scaling
- For high traffic: Upgrade to **Starter** plan ($7/month)
- Enables: Persistent disk, better CPU, load balancing

## Troubleshooting

### Service won't start
1. Check logs for error messages
2. Verify all environment variables are set
3. Ensure database connection string is correct
4. Check Docker build logs

### Voice not working
- Verify ELEVENLABS_API_KEY is valid
- Check API rate limits on Eleven Labs dashboard

### Blockchain telemetry failing
- Verify ALCHEMY_RPC_URL is correct format
- Check Alchemy dashboard for rate limits
- Ensure wallet address is valid Ethereum address

### Database errors
- Verify DATABASE_URL is correct
- Check PostgreSQL is accessible
- Run migrations manually if needed

## Cost Optimization

**Render Free Tier:**
- Web Service: Free (sleeps after 15 min inactivity)
- PostgreSQL: Free (shared, limited storage)
- Total: $0

**Render Starter Tier:**
- Web Service: $7/month (always running)
- PostgreSQL: $12/month (dedicated)
- Total: ~$19/month

**Estimated Monthly Costs (at scale):**
- OpenAI API: $10-50/month (depends on usage)
- Eleven Labs: $10-100/month (depends on voice usage)
- Alchemy: Free (up to 1M requests/day)
- Render: $19-100+/month (based on plan)
- **Total: $40-250+/month**

## Rollback

To revert to a previous deployment:

1. Go to **Deploys** tab in Render
2. Click the deployment you want to restore
3. Click **Deploy** to rollback

## Production Tips

1. **Uptime**: Set up Render alerts for downtime
2. **Backups**: Enable PostgreSQL automated backups
3. **Monitoring**: Use Render logs + external monitoring (DataDog, Sentry)
4. **Auto-scaling**: Set up webhooks for usage spikes
5. **Security**: Rotate ADMIN_TOKEN regularly
6. **Updates**: Test updates in development first

## Support

- Render Docs: https://render.com/docs
- ZiggyMax Issues: https://github.com/your_username/ziggymax/issues
- OpenAI Support: https://help.openai.com
- Eleven Labs Support: https://support.elevenlabs.io


