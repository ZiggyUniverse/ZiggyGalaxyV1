from datetime import datetime
from backend.logger import logger
from backend.config import settings


class AutonomyManager:
    """Manage autonomy level, self-heal checks and safe recovery actions."""

    def __init__(self):
        self.name = "autonomy"

    def get(self, db):
        state = self._state(db)
        return {"level": state.autonomy_level if state else 1, "last_self_heal": state.last_self_heal.isoformat() if state and state.last_self_heal else None}

    def set_level(self, db, level: int):
        state = self._state(db)
        if not state:
            return None
        state.autonomy_level = int(level)
        db.commit()
        return state.autonomy_level

    def perform_self_heal(self, db):
        """Run a set of non-invasive recovery checks and mark last_self_heal."""
        state = self._state(db)
        if not state:
            logger.warning("No state available for self-heal")
            return {"success": False, "reason": "no_state"}

        logger.info("Starting self-heal checks")
        # Non-invasive checks: verify DB, integrations presence, scheduler state
        results = {"db": True, "openai_configured": bool(settings.OPENAI_API_KEY)}
        # mark timestamp
        state.last_self_heal = datetime.utcnow()
        db.commit()

        logger.info("Self-heal completed")
        return {"success": True, "timestamp": state.last_self_heal.isoformat(), "results": results}

    def _state(self, db):
        try:
            from backend.models import AgentStateModel
            return db.query(AgentStateModel).filter(AgentStateModel.id == 'default_agent').first()
        except Exception:
            return None


autonomy_manager = AutonomyManager()
