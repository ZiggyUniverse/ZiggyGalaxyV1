import unittest
from datetime import datetime, timedelta

from backend.database import SessionLocal, Base, engine
from backend.agent.task_engine import task_engine
from backend.scheduler import specialist_agent_tick
from backend.models import TaskModel, TaskExecutionModel, SpecialistAgentStateModel, AgentStateModel


class TestAutonomyIntegration(unittest.TestCase):
    def setUp(self):
        Base.metadata.create_all(bind=engine)
        self.db = SessionLocal()
        self._ensure_global_running()

    def tearDown(self):
        try:
            self.db.query(TaskExecutionModel).filter(TaskExecutionModel.task_id.like("task-test-%")).delete(synchronize_session=False)
            self.db.query(TaskModel).filter(TaskModel.id.like("task-test-%")).delete(synchronize_session=False)
            self.db.query(SpecialistAgentStateModel).filter(SpecialistAgentStateModel.agent_id.like("test-%")).delete(synchronize_session=False)
            self.db.commit()
        finally:
            self.db.close()

    def _ensure_global_running(self):
        state = self.db.query(AgentStateModel).filter(AgentStateModel.id == "default_agent").first()
        if not state:
            state = AgentStateModel(id="default_agent", is_running=True)
            self.db.add(state)
        state.is_running = True
        self.db.commit()

    def test_task_lifecycle_persistence_and_execution_log(self):
        task = task_engine.create(
            title="test lifecycle task",
            details="integration",
            owner="scout",
            value_gbp=10,
            db=self.db,
        )
        # Force predictable id prefix for cleanup and assertions.
        row = self.db.query(TaskModel).filter(TaskModel.id == task["id"]).first()
        self.assertIsNotNone(row)
        row.id = row.id.replace("task-", "task-test-", 1)
        self.db.commit()
        self.db.refresh(row)

        decided = task_engine.decide(row.id, True, db=self.db)
        self.assertEqual(decided["status"], "pending_execution")

        claimed = task_engine.claim_next_pending(self.db, owner="scout")
        self.assertIsNotNone(claimed)
        self.assertEqual(claimed.id, row.id)
        self.assertEqual(claimed.status, "executing")

        completed = task_engine.complete_execution(
            self.db,
            row.id,
            action="experiment",
            result={"decision": {"action": "experiment"}, "status": "ok"},
            status="completed",
        )
        self.assertIsNotNone(completed)
        self.assertEqual(completed["status"], "completed")

        history = self.db.query(TaskExecutionModel).filter(TaskExecutionModel.task_id == row.id).all()
        self.assertGreaterEqual(len(history), 1)

    def test_specialist_retry_backoff_policy(self):
        agent_id = "test-scout"
        row = SpecialistAgentStateModel(agent_id=agent_id, agent_name="Test Scout", is_active=True)
        self.db.add(row)
        self.db.commit()

        import backend.scheduler as scheduler_module

        original_cycle = scheduler_module.agent_core.run_autonomous_cycle

        def _boom(db, owner=None):
            raise RuntimeError("forced cycle failure")

        scheduler_module.agent_core.run_autonomous_cycle = _boom
        try:
            specialist_agent_tick(agent_id)
        finally:
            scheduler_module.agent_core.run_autonomous_cycle = original_cycle

        updated = self.db.query(SpecialistAgentStateModel).filter(SpecialistAgentStateModel.agent_id == agent_id).first()
        self.assertIsNotNone(updated)
        self.assertEqual(updated.recent_status, "error")
        self.assertGreaterEqual(int(updated.retry_count or 0), 1)
        self.assertGreaterEqual(int(updated.backoff_seconds or 0), 1)
        self.assertIsNotNone(updated.backoff_until)
        self.assertGreater(updated.backoff_until, datetime.utcnow() - timedelta(seconds=2))


if __name__ == "__main__":
    unittest.main()
