from datetime import datetime
from sqlalchemy.orm import Session

from backend.logger import logger
from backend.agent.memory import memory


class ZiggyOrchestrator:
    """
    Ziggy Strategic Orchestrator

    Coordinates the specialist systems that make up Ziggy's
    autonomous reasoning architecture.
    """

    def __init__(self):

        self.name = "Ziggy Strategic Core"

        self.agents = {
            "research": {
                "name": "Research Intelligence",
                "purpose": "Discover opportunities and gather information",
            },
            "creative": {
                "name": "Creative Laboratory",
                "purpose": "Generate digital assets and creative concepts",
            },
            "economic": {
                "name": "Economic Engine",
                "purpose": "Evaluate revenue opportunities",
            },
            "risk": {
                "name": "Risk Controller",
                "purpose": "Ensure legal and safe execution",
            },
            "memory": {
                "name": "Memory Guardian",
                "purpose": "Retain long-term learning",
            },
        }

        logger.info("Ziggy Orchestrator online.")

    # =====================================================
    # CREATE MISSION
    # =====================================================

    def create_mission(self, objective: str):

        return {
            "created": datetime.utcnow().isoformat(),
            "objective": objective,
            "status": "active",
            "agents": list(self.agents.keys()),
        }

    # =====================================================
    # DISPATCH
    # =====================================================

    def dispatch_agent(self, agent_name: str, task: str):

        if agent_name not in self.agents:

            logger.warning(f"Unknown agent requested: {agent_name}")

            return {
                "success": False,
                "agent": agent_name,
                "task": task,
                "status": "unknown",
            }

        agent = self.agents[agent_name]

        logger.info(f"{agent['name']} executing: {task}")

        return {
            "success": True,
            "agent": agent["name"],
            "task": task,
            "status": "queued",
            "timestamp": datetime.utcnow().isoformat(),
        }

    # =====================================================
    # STRATEGIC CYCLE
    # =====================================================

    def run_cycle(self, db: Session):

        logger.info("Starting Ziggy strategic cycle.")

        mission = self.create_mission(
            "Generate sustainable revenue from zero capital."
        )

        tasks = [
            self.dispatch_agent(
                "research",
                "Search for profitable zero-cost opportunities.",
            ),
            self.dispatch_agent(
                "creative",
                "Design valuable digital products and NFT concepts.",
            ),
            self.dispatch_agent(
                "economic",
                "Rank opportunities by expected return.",
            ),
            self.dispatch_agent(
                "risk",
                "Verify legality and operational safety.",
            ),
        ]

        memory.remember(
            "orchestrator_cycle",
            {
                "mission": mission["objective"],
                "tasks": len(tasks),
                "time": datetime.utcnow().isoformat(),
            },
        )

        return {
            "status": "complete",
            "mission": mission,
            "tasks": tasks,
            "agent_count": len(self.agents),
            "timestamp": datetime.utcnow().isoformat(),
        }

    # =====================================================
    # STATUS
    # =====================================================

    def status(self):

        return {
            "name": self.name,
            "agents": self.agents,
            "online": True,
            "timestamp": datetime.utcnow().isoformat(),
        }


ziggy_orchestrator = ZiggyOrchestrator()


