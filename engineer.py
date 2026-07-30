from backend.ai.openai_client import openai_reasoner

from backend.agent.memory import memory
from backend.agent.risk import risk_engine
from backend.agent.tools import tools
from backend.agent.mission import mission_engine
from backend.agent.orchestrator import ziggy_orchestrator
from backend.agent.installer import installer
from backend.agent.task_engine import task_engine
from backend.features.finance import finance
from backend.features.research import research
from backend.features.business_ops import business_ops
from backend.features.autofinance import autofinance

from backend.logger import logger


class ZiggyAgent:

    def __init__(self):

        self.name = "Ziggy"

        self.version = "4.0"

        self.mode = "autonomous"

        logger.info(
            "Ziggy Cognitive Core online."
        )

    # =====================================================
    # DATABASE STATE
    # =====================================================

    def get_or_create_state(
        self,
        db
    ):

        from backend.models import AgentStateModel

        state = (

            db.query(
                AgentStateModel
            )

            .filter(
                AgentStateModel.id == "default_agent"
            )

            .first()

        )

        if state:

            return state

        state = AgentStateModel(

            id="default_agent",

            balance_gbp=0.0,

            daily_earnings=0.0,

            daily_target=200.0,

            swept_total_gbp=0.0,

            total_deals=0,

            is_running=True,

            wallet_address="",

            inventory_json="{}"

        )

        db.add(state)

        db.commit()

        db.refresh(state)

        logger.info(
            "Created default Ziggy state."
        )

        return state

    # =====================================================
    # THOUGHT LOGGING
    # =====================================================

    def save_thought(
        self,
        db,
        phase,
        thought,
        intensity="medium"
    ):

        from backend.models import ThoughtLogModel

        entry = ThoughtLogModel(

            phase=phase,

            thought=str(thought),

            intensity=intensity

        )

        db.add(entry)

        db.commit()

    # =====================================================
    # AUTONOMOUS LOOP
    # =====================================================

    def run_autonomous_cycle(
        self,
        db,
        owner: str | None = None,
    ):

        logger.info(
            "Running autonomous cycle..."
        )

        self.save_thought(

            db,

            "cycle",

            f"Ziggy autonomous cycle started{f' ({owner})' if owner else ''}",

            "high"

        )

        try:

            result = self.cycle(db, owner=owner)

            self.save_thought(

                db,

                "complete",

                str(result),

                "medium"

            )

            return result

        except Exception as e:

            logger.exception(e)

            self.save_thought(

                db,

                "error",

                str(e),

                "high"

            )

            raise

    # =====================================================
    # COGNITIVE REASONING ENGINE
    # =====================================================

    def cycle(
        self,
        db,
        owner: str | None = None,
    ):

        logger.info(
            "Ziggy reasoning cycle active"
        )

        #
        # Ensure state exists
        #

        state = self.get_or_create_state(db)

        #
        # Current mission
        #

        mission = mission_engine.get_current_mission(db)

        #
        # Recent memory
        #

        memories = memory.recall(limit=20)

        #
        # Agent network
        #

        orchestration = ziggy_orchestrator.run_cycle(db)

        finance_report = finance.quick_report()
        research_signals = research.discover_opportunities()
        ops_signals = business_ops.discover_opportunities(research_signals)
        auto_finance_signals = autofinance.discover_opportunities([])
        live_opportunities = (finance.discover_opportunities() + research_signals + ops_signals + auto_finance_signals)[:20]

        # Human-approved tasks are first-class context for autonomous execution.
        pending_tasks = task_engine.list(
            db=db,
            statuses={"pending_execution", "accepted"},
            owner=owner,
        )

        #
        # Build reasoning context
        #

        context = {

            "mission": mission,

            "memory": memories,

            "network": orchestration,

            "pending_tasks": pending_tasks[:8],

            "specialist_owner": owner,

            "finance_report": finance_report,

            "live_opportunities": live_opportunities,

            "wallet": state.wallet_address,

            "balance": state.balance_gbp,

            "daily_target": state.daily_target,

            "daily_earnings": state.daily_earnings

        }

        #
        # Ask OpenAI
        #

        decision = openai_reasoner.reason(

            "Economic opportunity analysis",

            context

        )

        logger.info(
            f"Decision: {decision}"
        )

        # If the reasoner recommends an install/update, prepare it as an operator task
        try:
            action_suggested = decision.get('action', '').lower() if isinstance(decision, dict) else ''
            if action_suggested in ('install', 'update', 'upgrade'):
                pkg = decision.get('package', 'unknown-package') if isinstance(decision, dict) else 'unknown-package'
                reason = decision.get('reason', 'Autonomous install proposal') if isinstance(decision, dict) else ''
                installer.prepare(pkg, reason, db=db)
        except Exception:
            pass

        #
        # Remember decision
        #

        memory.remember(

            "decision",

            decision

        )

        #
        # Risk evaluation
        #

        approval = risk_engine.check(
            decision
        )

        if not approval["approved"]:

            memory.remember(

                "risk_block",

                approval

            )

            logger.warning(
                approval["reason"]
            )

            blocked_task = task_engine.claim_next_pending(db, owner=owner)
            if blocked_task:
                task_engine.complete_execution(
                    db,
                    blocked_task.id,
                    action="risk_block",
                    result={
                        "decision": decision,
                        "status": "blocked",
                        "reason": approval.get("reason", "Risk policy blocked execution."),
                    },
                    status="blocked",
                )

            return approval

        #
        # Determine action
        #

        action = decision.get(

            "action",

            "observe"

        ).lower()

        # Global cycle is supervisory and non-executing; specialist cycles perform actions.
        if owner is None and action != "observe":
            return {
                "status": "supervisor_observe",
                "decision": decision,
                "reason": "Supervisor cycle records opportunities and policies; specialists execute actions.",
            }

        claimed_task = None
        if owner and action != "observe":
            claimed_task = task_engine.claim_next_pending(db, owner=owner)

        def persist_task_outcome(result: dict | None) -> None:
            if not claimed_task:
                return
            outcome = "completed"
            if isinstance(result, dict):
                result_status = str(result.get("status", "")).lower()
                if result_status in {"blocked", "failed"}:
                    outcome = result_status
                elif result.get("error"):
                    outcome = "failed"
            task_engine.complete_execution(
                db,
                claimed_task.id,
                action=action,
                result={
                    "decision": decision,
                    "result": result,
                    "reason": (result.get("reason") if isinstance(result, dict) else None),
                },
                status=outcome,
            )

        #
        # Observe
        #

        if action == "observe":

            logger.info(
                "Observation cycle complete."
            )

            return decision

        #
        # Execute trade
        #

        if action == "trade":

            result = tools.execute_trade(

                decision.get(
                    "market",
                    "unknown"
                ),

                decision.get(
                    "amount",
                    0
                )

            )

            memory.remember(

                "trade",

                result

            )

            persist_task_outcome(result)

            return result

        #
        # Create digital asset
        #

        if action == "create_asset":

            result = tools.create_digital_asset(

                decision.get(
                    "concept",
                    "Untitled Asset"
                ),

                decision.get(
                    "quantity",
                    1
                )

            )

            memory.remember(

                "asset",

                result

            )

            persist_task_outcome(result)

            return result

        #
        # Launch experiment
        #

        if action == "experiment":

            result = tools.create_experiment(

                decision.get(
                    "name",
                    "Experiment"
                ),

                decision.get(
                    "hypothesis",
                    decision.get(
                        "reason",
                        ""
                    )
                )

            )

            memory.remember(

                "experiment",

                result

            )

            persist_task_outcome(result)

            return result

        #
        # Connect service
        #

        if action == "connect_service":

            result = tools.connect_service(

                decision.get(
                    "service",
                    "Unknown"
                )

            )

            memory.remember(

                "service",

                result

            )

            persist_task_outcome(result)

            return result

        #
        # Unknown action
        #

        logger.info(
            f"No executor for action '{action}'."
        )

        return decision

    # =====================================================
    # OBSERVATION STATE
    # =====================================================

    def observe(self):

        return {

            "agent":
                self.name,

            "version":
                self.version,

            "mode":
                self.mode,

            "objective":
                "Earn money for the user from zero starting funds through autonomous intelligence",

            "capabilities":

                [

                    "research",

                    "economic analysis",

                    "digital asset creation",

                    "experimentation",

                    "risk management",

                    "automation",

                    "memory"

                ],

            "status":
                "online"

        }


    # =====================================================
    # MEMORY SNAPSHOT
    # =====================================================

    def memory_snapshot(self):

        return {

            "total":
                len(memory.short_term),

            "recent":
                memory.recall(
                    limit=10
                )

        }


    # =====================================================
    # FULL SYSTEM STATUS
    # =====================================================

    def status(
        self
    ):

        return {

            "agent":
                self.observe(),

            "orchestrator":
                ziggy_orchestrator.status(),

            "memory":
                self.memory_snapshot(),

            "timestamp":
                __import__(
                    "datetime"
                )
                .datetime
                .utcnow()
                .isoformat()

        }



# =====================================================
# GLOBAL INSTANCE
# =====================================================

agent_core = ZiggyAgent()


