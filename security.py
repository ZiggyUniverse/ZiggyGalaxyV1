import logging
import sys
import json
from datetime import datetime

class StructuredJSONFormatter(logging.Formatter):
    def format(self, record):
        log_record = {
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }
        if record.exc_info:
            log_record["exception"] = self.formatException(record.exc_info)
        return json.dumps(log_record)

def setup_logger(name: str = "production_agent", level: int = logging.INFO) -> logging.Logger:
    logger = logging.getLogger(name)
    logger.setLevel(level)
    logger.handlers.clear()

    # Standard out handler
    stdout_handler = logging.StreamHandler(sys.stdout)
    
    # Use standard format in development, JSON format in production environments
    formatter = logging.Formatter(
        fmt="%(asctime)s [%(levelname)s] (%(name)s) %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S"
    )
    stdout_handler.setFormatter(formatter)
    logger.addHandler(stdout_handler)
    
    # Ensure logs aren't propagated twice to root
    logger.propagate = False
    return logger

logger = setup_logger()


