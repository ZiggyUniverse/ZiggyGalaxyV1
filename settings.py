import os
import json
from datetime import datetime
import platform
import socket
import subprocess

from fastapi import (
    FastAPI,
    BackgroundTasks,
    Depends,
    HTTPException,
    Body
)

from models import model, processor
from fastapi.middleware.cors import CORSMiddleware

from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from sqlalchemy import text, inspect
from sqlalchemy.orm import Session


from backend.config import settings

from backend.database import (
    get_db,
    SessionLocal,
    Base,
    engine
)

from backend.logger import logger


from backend.scheduler import (
    start_scheduler,
    shutdown_scheduler,
    specialist_agent_tick,
)


from backend.agent import agent_core
from backend.agent.economy import economy_agent

from backend.agent.conversation import (
    ziggy_conversation
)

from backend.agent.engineer import (
    ziggy_engineer
)

from backend.agent.optimizer import (
    ziggy_optimizer
)

from backend.agent.memory import (
    memory
)

from backend.agent.cognitive_state import (
    cognitive_state
)


from backend.agent.mission import (
    mission_engine
)
from backend.agent.autonomy import autonomy_manager
from backend.agent.installer import installer
from backend.features.core_brain import core_brain
from backend.features.business_ops import business_ops
from backend.features.finance import finance
from backend.features.autofinance import autofinance
from backend.features.coding import coding
from backend.features.self_improvement import self_improvement
from backend.features.research import research
from backend.features.assistant import assistant
from backend.blockchain.alchemy_client import blockchain_client


from backend.models import (
    AgentStateModel,
    ThoughtLogModel,
    TransactionModel,
    BlockchainStateModel,
    WalletConfigModel,
    TaskExecutionModel,
    SpecialistAgentStateModel,
)


from backend.settings import settings_engine
from backend.security import require_operator
from backend.agent.task_engine import task_engine, SPECIALIST_AGENTS
from backend.agent.orchestrator import ziggy_orchestrator
from backend.integrations import integration_status, improvement_policy
from backend.voice import voice_engine
from fastapi.responses import StreamingResponse




# ============================================================
# DATABASE INIT
# ============================================================


def ensure_agent_state_schema():
    try:
        inspector = inspect(engine)
        with engine.begin() as connection:
            if inspector.has_table("agent_state"):
                columns = {col["name"] for col in inspector.get_columns("agent_state")}
                if "autonomy_level" not in columns:
                    connection.execute(text("ALTER TABLE agent_state ADD COLUMN autonomy_level INTEGER DEFAULT 1"))
                if "last_self_heal" not in columns:
                    connection.execute(text("ALTER TABLE agent_state ADD COLUMN last_self_heal TIMESTAMP NULL"))

            if inspector.has_table("specialist_agent_state"):
                columns = {col["name"] for col in inspector.get_columns("specialist_agent_state")}
                if "retry_count" not in columns:
                    connection.execute(text("ALTER TABLE specialist_agent_state ADD COLUMN retry_count INTEGER DEFAULT 0"))
                if "backoff_seconds" not in columns:
                    connection.execute(text("ALTER TABLE specialist_agent_state ADD COLUMN backoff_seconds INTEGER DEFAULT 0"))
                if "backoff_until" not in columns:
                    connection.execute(text("ALTER TABLE specialist_agent_state ADD COLUMN backoff_until TIMESTAMP NULL"))
                if "last_error" not in columns:
                    connection.execute(text("ALTER TABLE specialist_agent_state ADD COLUMN last_error TEXT NULL"))
    except Exception as e:
        logger.warning(f"Agent state schema update skipped or failed: {e}")


try:

    Base.metadata.create_all(
        bind=engine
    )
    ensure_agent_state_schema()

    logger.info(
        "Database initialized."
    )


except Exception as e:

    logger.error(
        f"Database init failed: {e}"
    )






# ============================================================
# APPLICATION
# ============================================================


app = FastAPI(

    title=
    "ZiggyMax Autonomous Economic Agent",

    description=
    "OpenAI powered autonomous economic intelligence system",

    version=
    "4.0.0"

)





allowed_origins = [origin.strip() for origin in settings.CORS_ORIGINS.split(",") if origin.strip()]
app.add_middleware(

    CORSMiddleware,

    allow_origins=allowed_origins,
    
    allow_credentials=False,

    allow_methods=["*"],

    allow_headers=["*"]

)






# ============================================================
# START / STOP
# ============================================================


@app.on_event("startup")
def startup():

    try:

        db = SessionLocal()
        try:
            state = agent_core.get_or_create_state(db)
            if not state.is_running:
                state.is_running = True
                db.commit()
        finally:
            db.close()

        start_scheduler()


        logger.info(
            "ZiggyMax engine online."
        )


    except Exception as e:

        logger.error(
            f"Startup failure: {e}"
        )





@app.on_event("shutdown")
def shutdown():

    try:

        shutdown_scheduler()


        logger.info(
            "ZiggyMax shutdown."
        )


    except Exception as e:

        logger.error(
            f"Shutdown error: {e}"
        )







# =====================================================
# ZIGGY CONVERSATION API
# =====================================================


@app.post("/api/ziggy/chat")
async def ziggy_chat(
    payload: dict
):


    message = payload.get(
        "message",
        ""
    )


    if not message:


        return {

            "response":
            "No message received."

        }




    try:


        result = (
            ziggy_conversation
            .chat(message)
        )





        # Force JSON-safe response

        if isinstance(
            result,
            dict
        ):

            return {

                "response":
                result

            }



        else:

            return {

                "response":
                str(result)

            }





    except Exception as e:


        logger.error(

            f"Ziggy chat failure: {e}"

        )


        return {

            "response":
            "Ziggy communication core error.",


            "error":
            str(e)

        }







# =====================================================
# ZIGGY STATUS
# =====================================================


@app.get("/api/ziggy/status")
def ziggy_status():

    return {


        "conversation":
        True,


        "engineer":
        ziggy_engineer.status(),


        "optimizer":
        ziggy_optimizer.status(),


        "memory":
        memory.summary(),

        "economy":
        economy_agent.status()


    }


@app.get("/api/economy/status")
def economy_status():
    """Return outbound API request counts and their one-pence cost."""
    return economy_agent.status()





# =====================================================
# COGNITIVE STATE
# =====================================================


@app.get("/api/agent/cognitive-state")
def get_cognitive_state():


    return cognitive_state.get()

  # ============================================================
# ROOT
# ============================================================


@app.get("/api")
def root():

    return {

        "name":
        "ZiggyMax",

        "version":
        "4.0.0",

        "status":
        "online",

        "engine":
        "OpenAI reasoning core",

        "dashboard":
        "/api/agent/state"

    }





# ============================================================
# HEALTH
# ============================================================


@app.get("/health")
def health(
    db:Session = Depends(get_db)
):


    database=False


    try:

        db.execute(
            text("SELECT 1")
        )

        database=True


    except Exception as e:

        logger.error(e)



    return {


        "status":

        "healthy"
        if database
        else
        "degraded",



        "database":

        database,



        "openai":

        bool(
            settings.OPENAI_API_KEY
        ),



        "alchemy":

        bool(
            getattr(
                settings,
                "ALCHEMY_RPC_URL",
                None
            )
        ),



        "environment":

        getattr(
            settings,
            "ENVIRONMENT",
            "unknown"
        )


    }


@app.get("/api/system/integrations")
def system_integrations():
    return {"integrations": integration_status(), "improvementPolicy": improvement_policy()}


@app.get("/api/system/health")
def system_health(db: Session = Depends(get_db)):
    database = True
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        database = False
    return {
        "status": "healthy" if database else "degraded",
        "database": database,
        "integrations": integration_status(),
        "recovery": "Transient API faults are retried on the next scheduled telemetry or agent cycle.",
    }







# ============================================================
# SETTINGS
# ============================================================


@app.get("/api/settings")
def get_settings(
    db:Session = Depends(get_db)
):


    current = (
        settings_engine
        .get(db)
    )


    return (
        settings_engine
        .to_dict(current)
    )





@app.post("/api/settings")
def save_settings(

    payload:dict = Body(...),

    db:Session = Depends(get_db),
    _: None = Depends(require_operator)

):


    current = (
        settings_engine
        .update(
            db,
            payload
        )
    )


    return {


        "success":
        True,


        "settings":

        settings_engine
        .to_dict(current)

    }









# ============================================================
# AGENT STATE
# ============================================================


@app.get("/api/agent/state")
def agent_state(
    db:Session = Depends(get_db)
):


    state = (

        agent_core
        .get_or_create_state(db)

    )




    thoughts = (

        db.query(
            ThoughtLogModel
        )

        .order_by(
            ThoughtLogModel.timestamp.desc()
        )

        .limit(50)

        .all()

    )





    transactions = (

        db.query(
            TransactionModel
        )

        .order_by(
            TransactionModel.timestamp.desc()
        )

        .limit(50)

        .all()

    )





    telemetry = (

        db.query(
            BlockchainStateModel
        )

        .filter(
            BlockchainStateModel.id
            ==
            "ethereum_mainnet"
        )

        .first()

    )






    try:

        inventory = json.loads(
            state.inventory_json
        )


    except:

        inventory={}







    return {


        "balanceGBP":

        state.balance_gbp,



        "dailyEarnings":

        state.daily_earnings,



        "dailyTarget":

        state.daily_target,



        "sweptTotalGBP":

        state.swept_total_gbp,



        "uptimeSeconds":

        state.uptime_seconds,



        "totalDeals":

        state.total_deals,



        "isAgentRunning":

        state.is_running,



        "walletAddress":

        state.wallet_address,



        "inventory":

        inventory,



        "mission":

        mission_engine
        .mission_snapshot(db),




        "activeStrategies":

        [

            "AI Opportunity Discovery",

            "Autonomous Service Creation",

            "Economic Intelligence",

            "Blockchain Market Analysis"

        ],





        "riskProfile":

        "adaptive",




        "status":

        "active"
        if state.is_running
        else
        "paused",





        "thoughts":

        [

            {

                "id":
                t.id,

                "timestamp":
                t.timestamp.isoformat(),

                "phase":
                t.phase,

                "thought":
                t.thought,

                "intensity":
                t.intensity

            }

            for t in thoughts

        ],






        "transactions":

        [

            {

                "id":
                tx.id,

                "timestamp":
                tx.timestamp.isoformat(),

                "market_id":
                tx.market_id,

                "market_name":
                tx.market_name,

                "type":
                tx.type,

                "description":
                tx.description,

                "amountGBP":
                tx.amount_gbp,

                "status":
                tx.status,

                "tx_hash":
                tx.tx_hash

            }

            for tx in transactions

        ],






        "alchemyTelemetry":

        {


            "blockNumber":

            telemetry.last_block_number

            if telemetry

            else 0,



            "gasPriceGwei":

            telemetry.gas_price_gwei

            if telemetry

            else 0,



            "walletBalanceEth":

            telemetry.wallet_balance_eth

            if telemetry

            else 0,



            "active":

            bool(telemetry)

        },




        "aiAvailable": bool(settings.OPENAI_API_KEY),
        "telemetryAvailable": bool(telemetry)

    }

# ============================================================
# ZIGGY BRAIN / MEMORY SYSTEM
# ============================================================


@app.get("/api/brain/memory")
def get_brain_memory(
    db:Session = Depends(get_db)
):


    memories = memory.recall(
        db,
        limit=100
    )


    return {


        "total":

        len(memories),



        "memories":

        [

            {

                "id":
                m.id,


                "time":
                m.timestamp.isoformat(),


                "category":
                m.category,


                "title":
                m.title,


                "content":
                m.content,


                "importance":
                m.importance,


                "tags":
                m.tags

            }

            for m in memories

        ]

    }







@app.get("/api/brain/search")
def search_brain(

    q:str,

    db:Session = Depends(get_db)

):


    results = memory.search(
        db,
        q
    )


    return {


        "query":

        q,


        "results":

        [

            {

                "category":
                r.category,


                "title":
                r.title,


                "content":
                r.content,


                "importance":
                r.importance

            }

            for r in results

        ]

    }







@app.get("/api/brain/summary")
def brain_summary(

    db:Session = Depends(get_db)

):


    memories = memory.recall(
        db,
        limit=500
    )


    categories={}


    for item in memories:


        if item.category not in categories:

            categories[item.category]=0


        categories[item.category]+=1



    return {


        "total_memories":

        len(memories),



        "categories":

        categories,



        "latest":

        memories[0].content

        if memories

        else None

    }









# ============================================================
# CONTROLS
# ============================================================


@app.post("/api/agent/toggle-running")
def toggle(

    db:Session = Depends(get_db),
    _: None = Depends(require_operator)

):


    state = (
        agent_core
        .get_or_create_state(db)
    )


    state.is_running = (
        not state.is_running
    )


    db.commit()



    return {


        "success":

        True,


        "isAgentRunning":

        state.is_running

    }







@app.post("/api/agent/wake")
def wake(

    db:Session = Depends(get_db),
    _: None = Depends(require_operator)

):


    state = (
        agent_core
        .get_or_create_state(db)
    )


    state.is_running=True


    db.commit()



    result = (
        agent_core
        .run_autonomous_cycle(db)
    )


    return {


        "status":

        "cycle_complete",


        "result":

        result

    }


@app.post("/api/agent/tick")
def tick(db: Session = Depends(get_db), _: None = Depends(require_operator)):
    """Run one explicitly requested reasoning cycle."""
    return {"status": "cycle_complete", "result": agent_core.run_autonomous_cycle(db)}


@app.post("/api/agents/{agent_id}/cycle")
def cycle_specialist(agent_id: str, _: None = Depends(require_operator)):
    if agent_id not in SPECIALIST_AGENTS:
        raise HTTPException(status_code=404, detail="Unknown specialist agent")
    specialist_agent_tick(agent_id)
    return {"status": "cycle_complete", "agent": agent_id}


@app.post("/api/agents/{agent_id}/command")
def command_specialist(agent_id: str, payload: dict, _: None = Depends(require_operator)):
    if agent_id not in SPECIALIST_AGENTS:
        raise HTTPException(status_code=404, detail="Unknown specialist agent")
    task = str(payload.get("task", "")).strip()
    if not task:
        raise HTTPException(status_code=400, detail="A direct agent command is required")
    return ziggy_orchestrator.dispatch_agent(agent_id, task)


@app.post("/api/agents/{agent_id}/pause")
def pause_specialist(agent_id: str, db: Session = Depends(get_db), _: None = Depends(require_operator)):
    if agent_id not in SPECIALIST_AGENTS:
        raise HTTPException(status_code=404, detail="Unknown specialist agent")

    row = db.query(SpecialistAgentStateModel).filter(SpecialistAgentStateModel.agent_id == agent_id).first()
    if not row:
        row = SpecialistAgentStateModel(agent_id=agent_id, agent_name=SPECIALIST_AGENTS[agent_id], is_active=False)
        db.add(row)
    else:
        row.is_active = False
    db.commit()
    return {"status": "paused", "agent": agent_id}


@app.post("/api/agents/{agent_id}/resume")
def resume_specialist(agent_id: str, db: Session = Depends(get_db), _: None = Depends(require_operator)):
    if agent_id not in SPECIALIST_AGENTS:
        raise HTTPException(status_code=404, detail="Unknown specialist agent")

    row = db.query(SpecialistAgentStateModel).filter(SpecialistAgentStateModel.agent_id == agent_id).first()
    if not row:
        row = SpecialistAgentStateModel(agent_id=agent_id, agent_name=SPECIALIST_AGENTS[agent_id], is_active=True)
        db.add(row)
    else:
        row.is_active = True
    db.commit()
    return {"status": "active", "agent": agent_id}


# ============================================================
# TASKS, AGENTS, AND VOICE COMMANDS
# ============================================================

@app.get("/api/agents")
def agents():
    return {"agents": [{"id": key, "name": name, "status": "ready"} for key, name in SPECIALIST_AGENTS.items()]}


@app.get("/api/features/summary")
def features_summary():
    """Return a summary of available feature categories and their statuses."""
    try:
        from backend.settings import settings as _settings
        integrations_active = _settings.get_active_integrations() if hasattr(_settings, 'get_active_integrations') else []
    except Exception:
        integrations_active = []

    return {
        "core": {
            "brain": True,
            "memory": True,
            "reasoning": True,
            "orchestrator": True,
        },
        "agents": list(SPECIALIST_AGENTS.keys()),
        "integrations": {
            "youtube": False,
            "discord": False,
            "github": True,
            "stripe": False,
            "blockchain": True,
        },
        "voice": {
            "tts": True,
            "stt": True,
            "wake_word": False,
        },
        "finance": {
            "wallet": True,
            "ledger": True,
            "autofinance": True,
            "crypto_monitor": True,
        },
        "deploy": {
            "installer": True,
            "apk_builder": False,
            "usb_imaging": False,
        },
    }


@app.get("/api/agents/telemetry")
def agents_telemetry(db: Session = Depends(get_db)):
    state = agent_core.get_or_create_state(db)
    rows = []
    db_rows = {row.agent_id: row for row in db.query(SpecialistAgentStateModel).all()}
    active_count = 0

    for key, name in SPECIALIST_AGENTS.items():
        row = db_rows.get(key)
        status = "idle"
        load = 0
        last_update = None
        if row:
            status = "active" if state.is_running and bool(row.is_active) else "paused"
            if status == "active":
                active_count += 1
            load = min(100, max(0, int(row.cycle_count or 0) % 100))
            last_update = row.last_cycle_at.isoformat() + "Z" if row.last_cycle_at else None
        rows.append({
            "id": key,
            "name": name,
            "status": status,
            "load": load,
            "lastUpdate": last_update,
            "nextCycleAt": row.next_cycle_at.isoformat() + "Z" if row and row.next_cycle_at else None,
            "cycleCount": int(row.cycle_count or 0) if row else 0,
            "retryCount": int(row.retry_count or 0) if row else 0,
            "backoffSeconds": int(row.backoff_seconds or 0) if row else 0,
            "backoffUntil": row.backoff_until.isoformat() + "Z" if row and row.backoff_until else None,
            "lastError": row.last_error if row else None,
            "autonomyLevel": int(state.autonomy_level or 1),
        })

    return {
        "active": active_count,
        "total": len(rows),
        "isAgentRunning": bool(state.is_running),
        "agents": rows,
    }


@app.get("/api/tasks")
def tasks(db: Session = Depends(get_db)):
    return {"tasks": task_engine.list(db=db)}


@app.post("/api/tasks")
def create_task(payload: dict, db: Session = Depends(get_db), _: None = Depends(require_operator)):
    return {"task": task_engine.create(
        title=str(payload.get("title", "")),
        details=str(payload.get("details", "")),
        owner=str(payload.get("owner", "scout")),
        value_gbp=payload.get("valueGBP", 0),
        db=db,
    )}


@app.post("/api/tasks/{task_id}/decision")
def decide_task(task_id: str, payload: dict, background_tasks: BackgroundTasks, db: Session = Depends(get_db), _: None = Depends(require_operator)):
    task = task_engine.decide(task_id, bool(payload.get("accepted")), db=db)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    if bool(payload.get("accepted")):
        background_tasks.add_task(specialist_agent_tick, task["owner"])
    return {"task": task}


@app.get("/api/tasks/{task_id}/history")
def task_history(task_id: str, db: Session = Depends(get_db)):
    rows = (
        db.query(TaskExecutionModel)
        .filter(TaskExecutionModel.task_id == task_id)
        .order_by(TaskExecutionModel.created_at.desc())
        .all()
    )
    return {
        "taskId": task_id,
        "history": [
            {
                "id": row.id,
                "taskId": row.task_id,
                "action": row.action,
                "status": row.status,
                "decision": row.decision_json,
                "result": row.result_json,
                "error": row.error,
                "startedAt": row.started_at.isoformat() + "Z" if row.started_at else None,
                "endedAt": row.ended_at.isoformat() + "Z" if row.ended_at else None,
                "createdAt": row.created_at.isoformat() + "Z" if row.created_at else None,
            }
            for row in rows
        ],
    }


def execute_intent(intent: str, payload: dict, db: Session):
    normalized = str(intent or "").lower().strip()
    if normalized == "status":
        return {"reply": "Core telemetry is refreshed and ready for review.", "state": agent_state(db)}
    if normalized == "wake":
        return wake(db)
    if normalized == "pause":
        state = agent_core.get_or_create_state(db)
        state.is_running = False
        db.commit()
        return {"reply": "Autonomous cycles are paused."}
    if normalized == "tick":
        return tick(db)
    if normalized in {"accept_task", "reject_task"}:
        task_id = str(payload.get("taskId", ""))
        task = task_engine.decide(task_id, normalized == "accept_task", db=db)
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")
        return {"reply": f"Task {task['status']}: {task['title']}", "task": task}
    raise HTTPException(status_code=400, detail="Unknown voice command")


def infer_intent_from_text(text: str) -> str | None:
    t = (text or "").lower()
    if "wake" in t or ("start" in t and "agent" in t):
        return "wake"
    if "pause" in t or ("stop" in t and "agent" in t):
        return "pause"
    if "think" in t or "tick" in t or "analyze" in t or "analyse" in t:
        return "tick"
    if "status" in t or "telemetry" in t:
        return "status"
    return None


@app.post("/api/command/execute")
def execute_text_command(payload: dict, db: Session = Depends(get_db), _: None = Depends(require_operator)):
    text = str(payload.get("text", "")).strip()
    explicit_intent = str(payload.get("intent", "")).strip().lower()
    intent = explicit_intent or infer_intent_from_text(text)
    if not intent:
        ai_result = ziggy_conversation.chat(text)
        if isinstance(ai_result, dict):
            return {"reply": str(ai_result.get("reply") or ai_result.get("response") or json.dumps(ai_result))}
        return {"reply": str(ai_result)}
    result = execute_intent(intent, payload, db)
    if isinstance(result, dict) and "reply" not in result:
        result["reply"] = f"Command completed: {intent}."
    return result


@app.post("/api/voice/command")
def voice_command(payload: dict, db: Session = Depends(get_db), _: None = Depends(require_operator)):
    """Execute a small, auditable vocabulary of explicit voice intents."""
    intent = str(payload.get("intent", "")).lower()
    return execute_intent(intent, payload, db)


@app.get('/api/agent/autonomy')
def get_autonomy(db: Session = Depends(get_db)):
    return autonomy_manager.get(db)


@app.post('/api/agent/autonomy')
def set_autonomy(payload: dict, db: Session = Depends(get_db), _: None = Depends(require_operator)):
    level = int(payload.get('level', 1))
    new = autonomy_manager.set_level(db, level)
    return {'level': new}


@app.get('/api/preferences')
def get_preferences():
    """Return persisted preferences and timestamps."""
    prefs = memory.recall(category='preference')
    return {"preferences": prefs}


@app.post('/api/preferences')
def set_preferences(payload: dict = Body(...)):
    """Set one or more preferences. Body: { key: value, ... }"""
    if not isinstance(payload, dict):
        raise HTTPException(status_code=400, detail='Expected JSON object')
    for k, v in payload.items():
        memory.set_preference(k, v)
    return {"status": "ok"}


@app.post('/api/agent/self-heal')
def self_heal(db: Session = Depends(get_db)):
    state = agent_core.get_or_create_state(db)
    # Allow autonomous self-heal only if autonomy level >=2 and agent running
    if state.autonomy_level >= 2 and state.is_running:
        result = autonomy_manager.perform_self_heal(db)
        return result
    # Otherwise require operator
    raise HTTPException(status_code=403, detail='Self-heal requires autonomy level >=2 and active agent or operator approval')


@app.post('/api/agent/install')
def prepare_install(payload: dict = Body(...), db: Session = Depends(get_db)):
    package = str(payload.get('package', ''))
    reason = str(payload.get('reason', ''))
    if not package:
        raise HTTPException(status_code=400, detail='package required')
    entry = installer.prepare(package, reason, db=db)
    # Auto-apply flow: if allowed by settings and autonomy state, schedule perform after delay
    try:
        state = agent_core.get_or_create_state(db)
        auto_ok = settings.AUTO_INSTALLS_ENABLED and state.autonomy_level >= 2 and state.is_running
        if auto_ok:
            # schedule a perform job after configured delay
            from backend.scheduler import scheduler
            from datetime import datetime, timedelta
            delay = int(getattr(settings, 'AUTO_INSTALL_DELAY_SECONDS', 30) or 30)
            run_at = datetime.utcnow() + timedelta(seconds=delay)
            job_id = f"auto_install_{package}_{int(datetime.utcnow().timestamp())}"
            scheduler.add_job(installer.perform, 'date', args=[package], id=job_id, run_date=run_at, replace_existing=False)
            # Record auto-scheduled metadata
            entry['auto_scheduled'] = True
            entry['auto_delay_seconds'] = delay
            entry['auto_job_id'] = job_id
    except Exception:
        pass

    return {'prepared': entry}


@app.post('/api/agent/perform-install')
def perform_install(payload: dict = Body(...), db: Session = Depends(get_db), _: None = Depends(require_operator)):
    package = str(payload.get('package', ''))
    if not package:
        raise HTTPException(status_code=400, detail='package required')
    entry = installer.perform(package)
    return {'performed': entry}


@app.post('/api/agent/rollback-install')
def rollback_install(payload: dict = Body(...), db: Session = Depends(get_db), _: None = Depends(require_operator)):
    package = str(payload.get('package', ''))
    if not package:
        raise HTTPException(status_code=400, detail='package required')
    entry = installer.rollback(package)
    return {'rolled_back': entry}


@app.get('/api/telemetry')
def telemetry(db: Session = Depends(get_db)):
    """Provide additional telemetry (CPU temp/load simulated if not available)."""
    try:
        import psutil
        cpu_percent = psutil.cpu_percent(interval=0.1)
        try:
            temps = psutil.sensors_temperatures()
            cpu_temp = None
            if temps:
                for k in temps:
                    cpu_temp = temps[k][0].current
                    break
        except Exception:
            cpu_temp = None
    except Exception:
        cpu_percent = 5.0
        cpu_temp = 40.0

    return {"cpuLoad": cpu_percent / 100.0, "cpuTemp": cpu_temp or 40.0}


@app.get('/api/crypto')
def crypto(db: Session = Depends(get_db)):
    """Return live market prices alongside the current on-chain gas reading."""
    report = finance.quick_report()
    prices = report.get('prices') or {}
    chain = blockchain_client.fetch_live_telemetry()
    markets = []
    for coin_id, symbol in (('bitcoin', 'BTC'), ('ethereum', 'ETH'), ('solana', 'SOL')):
        quote = prices.get(coin_id)
        if not isinstance(quote, dict) or quote.get('usd') is None:
            continue
        markets.append({
            'symbol': symbol,
            'priceUSD': quote.get('usd'),
            'change24h': quote.get('usd_24h_change', 0),
            'source': 'coingecko',
        })
    gas_gwei = float(chain.get('gas_price_gwei') or 0)
    return {
        'eth': next((market for market in markets if market['symbol'] == 'ETH'), {'symbol': 'ETH', 'priceUSD': 0, 'change24h': 0, 'source': 'unavailable'}),
        'gasGwei': gas_gwei,
        'markets': markets,
        'live': bool(markets),
        'generatedAt': report.get('generatedAt'),
    }


@app.get('/api/opportunities/live')
def live_opportunities():
    finance_report = finance.quick_report()
    research_signals = research.discover_opportunities()
    ops_signals = business_ops.discover_opportunities(research_signals)
    autofinance_signals = autofinance.discover_opportunities([])
    finance_signals = finance.discover_opportunities()

    rows = (finance_signals + research_signals + ops_signals + autofinance_signals)[:50]
    return {
        'live': bool(rows),
        'count': len(rows),
        'sources': {
            'finance': finance.status(),
            'research': research.status(),
            'businessOps': business_ops.status(),
            'autofinance': autofinance.status(),
        },
        'financeReport': finance_report,
        'opportunities': rows,
    }


@app.post('/api/connections/bluetooth')
def connect_bluetooth(_: dict = Body(...)):
    data = bluetooth_devices()
    if data.get('available'):
        return {'status': 'ready', 'detail': 'Bluetooth devices discovered. Choose output to activate.', 'devices': data}
    return {'status': 'unavailable', 'detail': 'No Bluetooth devices detected on this host right now.', 'devices': data}


def _windows_bluetooth_outputs() -> list[dict]:
    outputs = []
    try:
        cmd = (
            "Get-CimInstance Win32_SoundDevice | "
            "Where-Object { $_.Name -match 'Bluetooth' } | "
            "Select-Object Name,DeviceID,Status | ConvertTo-Json"
        )
        proc = subprocess.run(["powershell", "-NoProfile", "-Command", cmd], capture_output=True, text=True, timeout=8)
        if proc.returncode == 0 and proc.stdout.strip():
            payload = json.loads(proc.stdout)
            rows = payload if isinstance(payload, list) else [payload]
            for row in rows:
                outputs.append({
                    "name": row.get("Name", "Unknown Bluetooth Audio"),
                    "deviceId": row.get("DeviceID", ""),
                    "status": row.get("Status", "Unknown"),
                })
    except Exception:
        pass
    return outputs


def _windows_bluetooth_radios() -> list[dict]:
    devices = []
    try:
        cmd = (
            "Get-PnpDevice -Class Bluetooth | "
            "Where-Object { $_.Status -eq 'OK' } | "
            "Select-Object FriendlyName,InstanceId,Status | ConvertTo-Json"
        )
        proc = subprocess.run(["powershell", "-NoProfile", "-Command", cmd], capture_output=True, text=True, timeout=8)
        if proc.returncode == 0 and proc.stdout.strip():
            payload = json.loads(proc.stdout)
            rows = payload if isinstance(payload, list) else [payload]
            for row in rows:
                devices.append({
                    "name": row.get("FriendlyName", "Bluetooth Device"),
                    "instanceId": row.get("InstanceId", ""),
                    "status": row.get("Status", "Unknown"),
                })
    except Exception:
        pass
    return devices


@app.get('/api/connections/bluetooth/devices')
def bluetooth_devices():
    system = platform.system().lower()
    outputs = []
    radios = []
    if system == 'windows':
        outputs = _windows_bluetooth_outputs()
        radios = _windows_bluetooth_radios()

    selected = str(memory.get_preference('selectedBluetoothOutput', '') or '')
    return {
        'system': system,
        'selectedOutput': selected,
        'outputs': outputs,
        'radios': radios,
        'available': bool(outputs or radios),
    }


@app.post('/api/connections/bluetooth/select')
def bluetooth_select(payload: dict = Body(...), _: None = Depends(require_operator)):
    output_name = str(payload.get('outputName', '')).strip()
    if not output_name:
        raise HTTPException(status_code=400, detail='outputName required')

    memory.set_preference('selectedBluetoothOutput', output_name)

    switched = False
    detail = 'Selection saved. System output switch command not available on this host.'
    if platform.system().lower() == 'windows':
        try:
            cmd = (
                "if (Get-Command Set-AudioDevice -ErrorAction SilentlyContinue) "
                "{ Set-AudioDevice -Name \"" + output_name.replace('"', '\\"') + "\"; Write-Output 'ok' } "
                "else { Write-Output 'missing' }"
            )
            proc = subprocess.run(["powershell", "-NoProfile", "-Command", cmd], capture_output=True, text=True, timeout=8)
            if 'ok' in (proc.stdout or '').lower():
                switched = True
                detail = f'Bluetooth output switched to {output_name}.'
            else:
                detail = 'Selection saved. Install AudioDeviceCmdlets to apply output switching automatically.'
        except Exception:
            detail = 'Selection saved. Automatic switch unavailable; apply from OS sound settings.'

    return {'selectedOutput': output_name, 'switched': switched, 'detail': detail}


@app.post('/api/connections/nfc')
def connect_nfc(_: dict = Body(...)):
    return {'status': 'limited', 'detail': 'NFC access depends on host hardware/service support. Status channel is active.'}


@app.post('/api/connections/peer')
def connect_peer(_: dict = Body(...)):
    return {'status': 'ready', 'detail': 'Peer-to-peer Ziggy discovery request queued.'}


@app.get('/api/system/device/diagnostics')
def device_diagnostics():
    host = socket.gethostname()
    ips = []
    try:
        ips = list({addr[-1][0] for addr in socket.getaddrinfo(host, None) if addr and addr[-1]})
    except Exception:
        pass

    diagnostics = {
        'hostname': host,
        'platform': platform.platform(),
        'python': platform.python_version(),
        'ipAddresses': ips,
        'timestamp': datetime.utcnow().isoformat() + 'Z',
    }
    try:
        import psutil
        diagnostics['cpuPercent'] = psutil.cpu_percent(interval=0.1)
        diagnostics['memoryPercent'] = psutil.virtual_memory().percent
        diagnostics['diskPercent'] = psutil.disk_usage('/').percent
    except Exception:
        diagnostics['cpuPercent'] = 0.0
    return diagnostics


@app.post('/api/system/device/repair')
def device_repair(_: dict = Body(...), db: Session = Depends(get_db), __: None = Depends(require_operator)):
    diag = device_diagnostics()
    checks = [
        {'name': 'CPU health', 'ok': float(diag.get('cpuPercent', 0)) < 90, 'value': diag.get('cpuPercent')},
        {'name': 'Memory health', 'ok': float(diag.get('memoryPercent', 0)) < 92, 'value': diag.get('memoryPercent')},
        {'name': 'Disk health', 'ok': float(diag.get('diskPercent', 0)) < 95, 'value': diag.get('diskPercent')},
    ]
    task_engine.create(
        title='System repair and upgrade pass',
        details='Review diagnostics, clear pressure points, and validate service health.',
        owner='devops',
        value_gbp=0,
        db=db,
    )
    db.add(ThoughtLogModel(phase='analysis', thought='Repair cycle executed: diagnostics and remediation task queued.', intensity='medium'))
    db.commit()
    return {'status': 'complete', 'checks': checks, 'detail': 'Repair workflow executed and follow-up task created.'}


@app.post('/api/system/device/upgrade-plan')
def device_upgrade_plan(_: dict = Body(...), db: Session = Depends(get_db), __: None = Depends(require_operator)):
    plan = [
        {'area': 'Tooling', 'action': 'Evaluate free OSS build/test utilities', 'status': 'queued'},
        {'area': 'Reliability', 'action': 'Add regression validation pass before deploy', 'status': 'queued'},
        {'area': 'Performance', 'action': 'Capture CPU/memory trend telemetry for auto-tuning', 'status': 'queued'},
    ]
    task_engine.create(
        title='Self-improvement upgrade review',
        details='Validate upgrade plan, confirm benefit for user, and execute with approval path.',
        owner='updater',
        value_gbp=0,
        db=db,
    )
    db.add(ThoughtLogModel(phase='analysis', thought='Upgrade plan generated and submitted for operator review.', intensity='low'))
    db.commit()
    return {'status': 'ready', 'plan': plan}









# ============================================================
# WALLET COMMAND CENTRE
# ============================================================


@app.get("/api/wallet/state")
def wallet_state(

    db:Session = Depends(get_db)

):


    wallet = (

        db.query(
            WalletConfigModel
        )

        .filter(
            WalletConfigModel.id=="primary"
        )

        .first()

    )


    if not wallet:

        return {

            "wallet":"",
            "network":"ethereum",
            "balance":"0"

        }




    return {


        "wallet":

        wallet.wallet_address,


        "network":

        wallet.network,


        "balance":

        0

    }







@app.post("/api/wallet/update")
def update_wallet(

    data:dict,

    db:Session = Depends(get_db),
    _: None = Depends(require_operator)

):


    wallet = (

        db.query(
            WalletConfigModel
        )

        .filter(
            WalletConfigModel.id=="primary"
        )

        .first()

    )



    if not wallet:


        wallet = WalletConfigModel(
            id="primary"
        )


        db.add(wallet)




    wallet.wallet_address = data.get(
        "wallet",
        ""
    )


    wallet.network = data.get(
        "network",
        "ethereum"
    )

    # Keep the dashboard, autonomous context and telemetry on the same wallet.
    state = agent_core.get_or_create_state(db)
    state.wallet_address = wallet.wallet_address


    db.commit()



    return {


        "success":

        True,


        "wallet":

        wallet.wallet_address,


        "network":

        wallet.network

    }







# ============================================================
# VOICE ENGINE - PROFESSIONAL TTS WITH HUMAN CHARACTERISTICS
# ============================================================


@app.post("/api/voice/speak")
def voice_speak(
    payload: dict,
    _: None = Depends(require_operator)
):
    """
    Synthesize speech using Eleven Labs with natural pauses and human expressions.
    Returns audio stream for real-time playback.
    """
    text = str(payload.get("text", "")).strip()
    
    if not text:
        raise HTTPException(status_code=400, detail="Text content required")
    
    result = voice_engine.speak(text, profile="neo-m1")
    
    if "error" in result:
        raise HTTPException(status_code=500, detail=result.get("error"))
    
    # Return audio as stream for real-time playback
    return StreamingResponse(
        iter([result["audio_bytes"]]),
        media_type=result["content_type"],
        headers={"X-Ziggy-Timestamp": result["timestamp"]}
    )


@app.get("/api/voice/profiles")
def voice_profiles():
    active_profile = "neo-m1"
    return {
        "active": active_profile,
        "profiles": voice_engine.list_profiles(),
        "locked": True,
    }


@app.post("/api/voice/profile")
def set_voice_profile(payload: dict = Body(...), _: None = Depends(require_operator)):
    profile = str(payload.get("profile", "")).strip()
    if profile != "neo-m1":
        raise HTTPException(status_code=400, detail="Ziggy voice is locked to neo-m1")
    memory.set_preference("voiceProfile", "neo-m1")
    return {"status": "ok", "active": "neo-m1", "locked": True}


@app.get("/api/voice/status")
def voice_status():
    """Get voice engine status and capabilities."""
    return voice_engine.status()


@app.get("/api/voice/voices")
def voice_list_available(_: None = Depends(require_operator)):
    """List available voice options from Eleven Labs."""
    return voice_engine.get_available_voices()


# ============================================================
# REACT FRONTEND
# ============================================================


dist_folder=os.path.join(

    os.path.dirname(
        os.path.dirname(__file__)
    ),

    "dist"

)



if os.path.exists(dist_folder):


    assets=os.path.join(
        dist_folder,
        "assets"
    )



    if os.path.exists(assets):


        app.mount(

            "/assets",

            StaticFiles(
                directory=assets
            ),

            name="assets"

        )





    @app.get("/{path:path}")
    def frontend(path:str):


        if path.startswith("api"):

            raise HTTPException(
                status_code=404
            )

        requested_file = os.path.abspath(os.path.join(dist_folder, path))
        dist_root = os.path.abspath(dist_folder)
        if requested_file.startswith(dist_root + os.sep) and os.path.isfile(requested_file):
            return FileResponse(requested_file)


        return FileResponse(

            os.path.join(
                dist_folder,
                "index.html"
            )

        )



else:


    logger.warning(
        "Frontend dist missing."
    )


