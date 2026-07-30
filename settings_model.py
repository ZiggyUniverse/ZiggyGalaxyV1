import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, Integer, Boolean, Text, DateTime
from datetime import datetime
from backend.database import Base
from transformers import AutoProcessor, AutoModelForMultimodalLM

class MissionModel(Base):
    """
    Persistent autonomous mission state.
    Ziggy uses this to remember objectives between reasoning cycles.
    """

    __tablename__ = "missions"

    id = Column(String, primary_key=True, default="primary_mission")

    objective = Column(String, default="Generate profit from zero capital")

    category = Column(
        String,
        default="digital_asset_creation"
    )

    status = Column(
        String,
        default="planning"
    )

    progress = Column(
        Float,
        default=0.0
    )

    current_task = Column(
        String,
        default="Analyze opportunities"
    )

    next_action = Column(
        String,
        default="Research profitable digital assets"
    )

    estimated_profit = Column(
        Float,
        default=0.0
    )

    confidence = Column(
        Float,
        default=0.0
    )

    reasoning = Column(
        Text,
        default=""
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )
class AgentStateModel(Base):
    __tablename__ = "agent_state"

    id = Column(String(50), primary_key=True, default="default_agent")
    balance_gbp = Column(Float, default=120.00)
    daily_earnings = Column(Float, default=0.00)
    daily_target = Column(Float, default=200.00)
    swept_total_gbp = Column(Float, default=0.00)
    uptime_seconds = Column(Integer, default=0)
    total_deals = Column(Integer, default=0)
    is_running = Column(Boolean, default=True)
    wallet_address = Column(String(255), default="0x742d35Cc6634C0532925a3b844Bc454e4438f44e")
    inventory_json = Column(Text, default='{"Algorithmic NFT Nodes": 0, "Compute Credits": 0, "Staked ETH (mETH)": 0.0, "Intel Bandwidth": 0}')
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    autonomy_level = Column(Integer, default=1)
    last_self_heal = Column(DateTime, nullable=True)


class ThoughtLogModel(Base):
    __tablename__ = "thought_logs"

    id = Column(String(50), primary_key=True, default=lambda: f"th-{int(datetime.utcnow().timestamp() * 1000)}")
    timestamp = Column(DateTime, default=datetime.utcnow)
    phase = Column(String(50))  # "reason" | "plan" | "execute" | "analysis" | "idle"
    thought = Column(Text)
    intensity = Column(String(20), default="medium")  # "low" | "medium" | "high"


class TransactionModel(Base):
    __tablename__ = "transactions"

    id = Column(String(50), primary_key=True, default=lambda: f"tx-{int(datetime.utcnow().timestamp() * 1000)}")
    timestamp = Column(DateTime, default=datetime.utcnow)
    market_id = Column(String(50))
    market_name = Column(String(255))
    type = Column(String(50))  # "mint" | "trade" | "settlement" | "sweep"
    description = Column(Text)
    amount_gbp = Column(Float)
    status = Column(String(50), default="success")  # "success" | "failed" | "pending"
    tx_hash = Column(String(255), nullable=True)


class BlockchainStateModel(Base):
    __tablename__ = "blockchain_state"

    id = Column(String(50), primary_key=True, default="ethereum_mainnet")
    last_block_number = Column(Integer, default=0)
    gas_price_gwei = Column(Float, default=0.0)
    wallet_balance_eth = Column(Float, default=0.0)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    DateTime,
    Text
)

from datetime import datetime

class BrainMemoryModel(Base):
    __tablename__ = "brain_memory"

    id = Column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    timestamp = Column(
        DateTime,
        default=datetime.utcnow
    )

    category = Column(
        String(60),
        index=True
    )

    importance = Column(
        Float,
        default=0.5
    )

    title = Column(
        String(255)
    )

    content = Column(
        Text
    )

    source = Column(
        String(100),
        default="ziggy"
    )

    tags = Column(
        Text,
        default=""
    )
# ============================================================
# WALLET CONFIGURATION
# ============================================================


class WalletConfigModel(Base):

    __tablename__ = "wallet_config"


    id = Column(
        String,
        primary_key=True
    )


    wallet_address = Column(
        String,
        default=""
    )


    network = Column(
        String,
        default="ethereum"
    )


    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )


    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )


class PreferenceModel(Base):
    __tablename__ = 'preferences'
    key = Column(String(255), primary_key=True)
    value = Column(Text)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class TaskModel(Base):
    __tablename__ = "tasks"

    id = Column(String(50), primary_key=True)
    title = Column(String(180), nullable=False)
    details = Column(Text, default="")
    owner = Column(String(50), default="scout")
    value_gbp = Column(Float, default=0.0)
    status = Column(String(40), default="proposed")
    last_error = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class TaskExecutionModel(Base):
    __tablename__ = "task_executions"

    id = Column(String(50), primary_key=True)
    task_id = Column(String(50), nullable=False, index=True)
    action = Column(String(80), default="observe")
    status = Column(String(40), default="executing")
    decision_json = Column(Text, nullable=True)
    result_json = Column(Text, nullable=True)
    error = Column(Text, nullable=True)
    started_at = Column(DateTime, default=datetime.utcnow)
    ended_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class SpecialistAgentStateModel(Base):
    __tablename__ = "specialist_agent_state"

    agent_id = Column(String(50), primary_key=True)
    agent_name = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True)
    cycle_count = Column(Integer, default=0)
    last_cycle_at = Column(DateTime, nullable=True)
    next_cycle_at = Column(DateTime, nullable=True)
    recent_action = Column(String(80), nullable=True)
    recent_status = Column(String(40), nullable=True)
    recent_result = Column(Text, nullable=True)
    retry_count = Column(Integer, default=0)
    backoff_seconds = Column(Integer, default=0)
    backoff_until = Column(DateTime, nullable=True)
    last_error = Column(Text, nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    processor = AutoProcessor.from_pretrained("google/gemma-4-E2B-it")
    model = AutoModelForMultimodalLM.from_pretrained("google/gemma-4-E2B-it", device_map="auto")


