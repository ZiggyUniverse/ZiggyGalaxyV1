from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from backend.config import settings
from backend.logger import logger

# Configure SQLite thread safety flags if using SQLite
connect_args = {}
if settings.DATABASE_URL.startswith("sqlite"):
    connect_args["check_same_thread"] = False

logger.info(f"Initializing database with URL scheme: {settings.DATABASE_URL.split('://')[0]}")

try:
    engine = create_engine(
        settings.DATABASE_URL,
        connect_args=connect_args,
        pool_pre_ping=True  # Detects dead connections immediately
    )
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
except Exception as e:
    logger.error(f"Database engine creation failed: {e}")
    raise e

Base = declarative_base()

def get_db():
    """FastAPI Dependency for request-response database sessions."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


