from datetime import datetime
from backend.logger import logger
from backend.agent.memory import memory
from backend.agent.task_engine import task_engine


class Installer:
    """Safe installer/upgrader scaffolding. Does not run privileged operations without operator approval."""

    def __init__(self):
        self.history = []

    def prepare(self, package: str, reason: str = '', db=None):
        entry = {
            'package': package,
            'reason': reason,
            'time': datetime.utcnow().isoformat(),
            'status': 'prepared'
        }
        self.history.append(entry)
        memory.remember('installer_prepare', entry)
        logger.info(f"Prepared installer for {package}")
        # Create an operator-approved task so the installer proposal can be reviewed
        try:
            task = task_engine.create(title=f"Install: {package}", details=reason, owner='installer', db=db)
            entry['task'] = task
        except Exception:
            task = None
        return entry

    def perform(self, package: str):
        # Scaffolded behavior: in real deployment this would run secure installers
        entry = {
            'package': package,
            'time': datetime.utcnow().isoformat(),
            'status': 'performed'
        }
        self.history.append(entry)
        memory.remember('installer_perform', entry)
        logger.info(f"Performed installer for {package} (scaffold)")
        return entry

    def rollback(self, package: str):
        entry = {
            'package': package,
            'time': datetime.utcnow().isoformat(),
            'status': 'rolled_back'
        }
        self.history.append(entry)
        memory.remember('installer_rollback', entry)
        logger.info(f"Rollback requested for {package} (scaffold)")
        return entry


installer = Installer()
