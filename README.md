# 🤖 ZiggyMax Production Autonomous AI Agent (v3.0)

ZiggyMax is an autonomous cognitive trade-maximizer daemon and web dashboard designed to operate on real-world decentralized markets. Built using **React + Vite** for the analytics dashboard, and **Python FastAPI + APScheduler** for the high-performance background daemon.

This repository is optimized for instant deployment to production servers (e.g., **Render**, **Railway**) and local environments using **Docker Compose** or native execution.

---

## 🎨 Architectural Design Philosophy

```
               [ React + Vite Client Dashboard ]
                             │
                             ▼  (Port 3000 REST APIs)
                  [ Python FastAPI Server ]
                             │
       ┌─────────────────────┼──────────────────────┬──────────────┐
       ▼                     ▼                      ▼              ▼
[ Long-term Memory ]  [ Task Scheduler ]    [ Cognitive AI ]  [ Voice Engine ]
(PostgreSQL/SQLite)     (APScheduler)       (GPT-4 Turbo)   (Eleven Labs TTS)
       │                     │                      │              │
       └──────────────┬──────┴──────────────────────┴──────────────┘
                      ▼
            [ Decentralized EVM ]
          (Alchemy RPC / Web3 Node)
```

1. **Production Architecture**: Decoupled full-stack structure. FastAPI handles database persistence, background worker scheduling, RPC queries, and professional voice synthesis, while React provides high-fidelity metrics rendering.
2. **Explicit Background Scheduler**: Using `APScheduler`, the background thread performs periodic node health syncs, triggers the cognitive loop, and updates wallet statuses in the background.
3. **Professional Voice Engine**: Eleven Labs TTS integration with natural pauses, breathing sounds, and trustworthy tone for real-time voice feedback.
4. **Structured Logging**: Standard JSON-formatted streams optimized for cloud metrics dashboards.
5. **Alchemy evm Integration**: Pulls live gas fees, block numbers, and balance trackers to inform the agent's trade decisions.
6. **Dual Persistence Layer**: Seamlessly migrates from local development SQLite files to full production-ready PostgreSQL databases automatically via environment connection strings.

---

## 🚀 Deployment Instructions

### Option 1: Deploying to Render.com (Recommended)

**See detailed guide: [RAILWAY_DEPLOYMENT.md](RAILWAY_DEPLOYMENT.md)**

Quick start:
1. Create account on [Railway.app](https://railway.app).
2. Connect your GitHub repository.
3. Railway auto-detects `railway.json` and provisions:
   - Secure **PostgreSQL Database**
   - **Docker Web Service** with FastAPI backend
4. Set environment variables:
   - `OPENAI_API_KEY` (from https://platform.openai.com/api-keys)
   - `ELEVENLABS_API_KEY` (from https://www.elevenlabs.io/app/api-keys)
   - `ALCHEMY_RPC_URL` (from https://www.alchemy.com/)
5. Deploy and access at your Railway URL

**Benefits:**
- ✅ One-click PostgreSQL database
- ✅ Automatic SSL/TLS
- ✅ Real-time logs and monitoring
- ✅ Easy rollback
- ✅ Free tier available
- ✅ $5/month hobby tier with generous credits

---

### Option 2: Run via Docker Compose (Multi-container Local Stack)
Run the entire production stack (FastAPI web server + PostgreSQL database) locally with a single command:

```bash
docker-compose up --build
```

The system will:
1. Compile the React Vite app into highly compressed static assets (`/dist`).
2. Pull and start a persistent PostgreSQL instance.
3. Serve the web application and API layer on [http://localhost:3000](http://localhost:3000).

---

### Option 3: Manual Local Development

#### 1. Compile the React Frontend:
```bash
npm install
npm run build
```

#### 2. Install Python Backend:
```bash
python3 -m venv venv
source venv/bin/activate
pip install -r backend/requirements.txt
```

#### 3. Create .env file:
```bash
cp .env.example .env
# Edit .env with your actual API keys
```

#### 4. Start the FastAPI Service:
```bash
uvicorn backend.main:app --reload --port 3000
```

---

## ✅ System Health Check

Validate all functions and connections:

```bash
python test_health.py
```

This will test:
- Configuration loading
- OpenAI reasoning engine
- Eleven Labs voice synthesis
- Alchemy RPC blockchain telemetry
- Memory system
- Task engine
- Cognitive state management
- Integration status
- Engineering systems

---

## 🧩 Supported AI Tools ("reason", "plan", "execute")

The agent core implements structured tools designed to execute clean cognitive steps:

- **`reason`**: Queries Alchemy Web3 nodes for gas prices, synced heights, and active wallet balances to form contextual network awareness.
- **`plan`**: Compares current GBP reserves, crypto assets, and market demands to formulate optimal transaction plans.
- **`execute`**: Submits trade orders, mints new algorithmic ArtChain NFT nodes, or sweeps excess sterling reserves directly into secure USDT vaults.

---

## 📁 Repository Structure

- `/src` - React frontend analytics dashboard.
- `/backend` - Python FastAPI REST API server, DB configurations, Web3 and scheduling tasks.
- `/Dockerfile` - Multi-stage deployment build (Node -> Python).
- `/docker-compose.yml` - Multi-container setup.
- `/render.yaml` - Blueprints for Render.com deployment.
- `/.github/workflows/deploy.yml` - CI pipelines testing typescript and python.
- `.env.example` - Template config for API keys.


