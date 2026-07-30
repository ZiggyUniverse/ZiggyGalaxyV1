from datetime import datetime

from backend.logger import logger
from backend.models import PreferenceModel
from backend.database import SessionLocal


class AgentMemory:
    def __init__(self, db=None):
        # db is a SQLAlchemy session factory
        self.db = db or SessionLocal

        # in-memory short-term cache
        self.short_term = []
        self.long_term = []

    def remember(self, category, key=None, content=None):
        """
        Universal memory interface.

        If category == 'preference', persist to DB using PreferenceModel.
        """
        # Compatibility mode
        if content is None and key is not None:
            content = key
            key = category

        memory_item = {
            "category": category,
            "key": key,
            "content": content,
            "timestamp": datetime.utcnow().isoformat(),
        }

        # store in short-term memory
        self.short_term.append(memory_item)

        # persist preferences
        if category == 'preference' and key is not None:
            session = self.db()
            try:
                pref = session.query(PreferenceModel).get(key)
                if pref:
                    pref.value = str(content)
                else:
                    pref = PreferenceModel(key=key, value=str(content))
                    session.add(pref)
                session.commit()
                logger.info(f"Preference persisted: {key}")
            except Exception:
                session.rollback()
                logger.exception("Failed to persist preference")
            finally:
                session.close()

        logger.info(f"Memory stored: {category}")
        return memory_item

    def recall(self, category=None, limit=None):
        """
        Retrieve memories. If category == 'preference', read persisted prefs.
        """
        if category == 'preference':
            session = self.db()
            try:
                prefs = session.query(PreferenceModel).all()
                return [
                    {"key": p.key, "value": p.value, "updated_at": p.updated_at.isoformat() if p.updated_at else None}
                    for p in prefs
                ]
            finally:
                session.close()

        memories = self.short_term
        if category:
            memories = [m for m in memories if m.get("category") == category]
        if limit:
            memories = memories[-limit:]
        return memories

    def get_preference(self, key, default=None):
        session = self.db()
        try:
            pref = session.query(PreferenceModel).get(key)
            if pref:
                return pref.value
            return default
        finally:
            session.close()

    def set_preference(self, key, value):
        return self.remember("preference", key=key, content=value)

    def summary(self):
        return {"total": len(self.short_term), "recent": self.short_term[-10:]}


# Global memory instance
memory = AgentMemory()
