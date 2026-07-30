"""Scaffold for Core AI Brain capabilities: memory, preferences, multi-agent management."""
from typing import Any, Dict
from backend.agent.memory import memory
from backend.logger import logger


class CoreBrain:
    def __init__(self):
        self.name = "CoreBrain"

    def status(self) -> Dict[str, Any]:
        return {
            "memory": {
                "persistent": True,
                "entries": len(memory.recall(limit=100)) if hasattr(memory, 'recall') else 0,
            },
            "preferences": {
                "learned": True,
                "count": len(memory.recall(category='preference')) if hasattr(memory, 'recall') else 0,
            },
            "multi_agent": True,
            "voice_first": True,
            "local_models": False,
            "continuous_monitoring": True,
            "automatic_planning": True,
        }

    def learn_preference(self, key: str, value: Any):
        # scaffold: remember preference in memory
        # persist key/value using memory helper
        try:
            memory.set_preference(key, value)
        except Exception:
            memory.remember('preference', {"key": key, "value": value})
        logger.info(f"Learned preference {key}")
        return True


core_brain = CoreBrain()
