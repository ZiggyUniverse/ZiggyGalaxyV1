"""Human-approved lifecycle for externally sourced tasks and opportunities."""
from __future__ import annotations

from datetime import datetime
from uuid import uuid4
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from sqlalchemy.orm import Session


SPECIALIST_AGENTS = {
    "scout": "Opportunity Scout",
    "research": "Research Analyst",
    "builder": "Product Builder",
    "outreach": "Outreach Coordinator",
    "risk": "Risk Guardian",
    "finance": "Finance Controller",
    "operations": "Operations Conductor",
    "quality": "Quality Sentinel",
    "growth": "Growth Strategist",
    "installer": "Installer Manager",
    "devops": "DevOps Engineer",
    "security": "Security Auditor",
    "ux": "UX Designer",
    "qa": "QA Analyst",
    "updater": "Updater Agent",
}


class TaskEngine:
    def __init__(self) -> None:
        self._tasks: dict[str, dict] = {}

    @staticmethod
    def _now_iso() -> str:
        return datetime.utcnow().isoformat() + "Z"

    @staticmethod
    def _normalize_status(status: str) -> str:
        value = (status or "proposed").strip().lower()
        aliases = {
            "accepted": "pending_execution",
            "pending": "pending_execution",
            "in_progress": "executing",
            "done": "completed",
        }
        return aliases.get(value, value)

    def _serialize_db_task(self, task) -> dict:
        return {
            "id": task.id,
            "title": task.title,
            "details": task.details or "",
            "owner": task.owner,
            "ownerName": SPECIALIST_AGENTS.get(task.owner, SPECIALIST_AGENTS["scout"]),
            "valueGBP": float(task.value_gbp or 0.0),
            "status": self._normalize_status(task.status),
            "createdAt": (task.created_at or datetime.utcnow()).isoformat() + "Z",
            "updatedAt": (task.updated_at or task.created_at or datetime.utcnow()).isoformat() + "Z",
            "lastError": task.last_error,
        }

    @staticmethod
    def _can_transition(current: str, nxt: str) -> bool:
        graph = {
            "proposed": {"pending_execution", "rejected"},
            "pending_execution": {"executing", "rejected", "pending_execution"},
            "executing": {"completed", "failed", "blocked"},
            "blocked": {"pending_execution", "rejected"},
            "failed": {"pending_execution", "rejected"},
            "completed": set(),
            "rejected": set(),
        }
        if current == nxt:
            return True
        return nxt in graph.get(current, set())

    def _set_status_db(self, task, nxt: str, *, error: str | None = None) -> None:
        current = self._normalize_status(task.status)
        target = self._normalize_status(nxt)
        if not self._can_transition(current, target):
            raise ValueError(f"Illegal task transition: {current} -> {target}")
        task.status = target
        task.last_error = (error or "")[:2000] if error else None

    def create(
        self,
        title: str,
        details: str = "",
        owner: str = "scout",
        value_gbp: float = 0,
        db: Session | None = None,
    ) -> dict:
        if owner not in SPECIALIST_AGENTS:
            owner = "scout"
        task = {
            "id": f"task-{uuid4().hex[:10]}",
            "title": title.strip()[:180] or "Untitled mission",
            "details": details.strip()[:1000],
            "owner": owner,
            "ownerName": SPECIALIST_AGENTS[owner],
            "valueGBP": max(0, min(float(value_gbp or 0), 100000)),
            "status": "proposed",
            "createdAt": self._now_iso(),
            "updatedAt": self._now_iso(),
            "lastError": None,
        }

        if db is not None:
            from backend.models import TaskModel

            row = TaskModel(
                id=task["id"],
                title=task["title"],
                details=task["details"],
                owner=task["owner"],
                value_gbp=task["valueGBP"],
                status="proposed",
            )
            db.add(row)
            db.commit()
            db.refresh(row)
            return self._serialize_db_task(row)

        self._tasks[task["id"]] = task
        return task

    def list(
        self,
        db: Session | None = None,
        statuses: set[str] | None = None,
        owner: str | None = None,
    ) -> list[dict]:
        if db is not None:
            from backend.models import TaskModel

            q = db.query(TaskModel)
            if statuses:
                normalized = {self._normalize_status(s) for s in statuses}
                q = q.filter(TaskModel.status.in_(normalized))
            if owner and owner in SPECIALIST_AGENTS:
                q = q.filter(TaskModel.owner == owner)
            rows = q.order_by(TaskModel.updated_at.desc()).all()
            return [self._serialize_db_task(row) for row in rows]

        items = self._tasks.values()
        if statuses:
            normalized = {self._normalize_status(s) for s in statuses}
            items = [item for item in items if self._normalize_status(item.get("status", "")) in normalized]
        if owner and owner in SPECIALIST_AGENTS:
            items = [item for item in items if item.get("owner") == owner]
        return sorted(items, key=lambda item: item["updatedAt"], reverse=True)

    def decide(self, task_id: str, accepted: bool, db: Session | None = None) -> dict | None:
        target = "pending_execution" if accepted else "rejected"
        if db is not None:
            from backend.models import TaskModel

            row = db.query(TaskModel).filter(TaskModel.id == task_id).first()
            if not row:
                return None
            self._set_status_db(row, target)
            db.commit()
            db.refresh(row)
            return self._serialize_db_task(row)

        task = self._tasks.get(task_id)
        if not task:
            return None
        task["status"] = target
        task["updatedAt"] = self._now_iso()
        return task

    def claim_next_pending(self, db: Session, owner: str | None = None):
        from backend.models import TaskModel

        q = db.query(TaskModel).filter(TaskModel.status.in_(["pending_execution", "accepted"]))
        if owner and owner in SPECIALIST_AGENTS:
            q = q.filter(TaskModel.owner == owner)
        row = q.order_by(TaskModel.created_at.asc()).first()
        if not row:
            return None

        self._set_status_db(row, "executing")
        db.commit()
        db.refresh(row)
        return row

    def complete_execution(
        self,
        db: Session,
        task_id: str,
        *,
        action: str,
        result: dict,
        status: str,
    ) -> dict | None:
        from backend.models import TaskModel, TaskExecutionModel

        row = db.query(TaskModel).filter(TaskModel.id == task_id).first()
        if not row:
            return None

        normalized = self._normalize_status(status)
        if normalized not in {"completed", "failed", "blocked"}:
            normalized = "failed"

        self._set_status_db(row, normalized, error=result.get("reason") if isinstance(result, dict) else None)

        execution = TaskExecutionModel(
            id=f"exec-{uuid4().hex[:12]}",
            task_id=task_id,
            action=action,
            status=normalized,
            decision_json=str(result.get("decision")) if isinstance(result, dict) and result.get("decision") is not None else None,
            result_json=str(result),
            error=(result.get("reason") if isinstance(result, dict) else None),
            started_at=datetime.utcnow(),
            ended_at=datetime.utcnow(),
        )
        db.add(execution)
        db.commit()
        db.refresh(row)
        return self._serialize_db_task(row)

task_engine = TaskEngine()


