from typing import Optional

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):

    # ==========================
    # System
    # ==========================
    ENVIRONMENT: str = "production"
    HOST: str = "0.0.0.0"
    PORT: int = 3000

    # ==========================
    # AI
    # ==========================
    OPENAI_API_KEY: Optional[str] = None
    OPENAI_BASE_URL: Optional[str] = None
    OPENAI_MODEL: Optional[str] = None
    OLLAMA_BASE_URL: str = "http://127.0.0.1:11434"
    OLLAMA_MODEL: Optional[str] = None
    GEMINI_API_KEY: Optional[str] = None
    GEMINI_BASE_URL: str = "https://generativelanguage.googleapis.com/v1beta"
    GEMINI_MODEL: Optional[str] = None
    AI_LOCAL_PROVIDER: str = "ollama"
    AI_CLOUD_PROVIDER: str = "openai"
    AI_HEALTH_TIMEOUT_SECONDS: float = 2.5
    AI_REQUEST_TIMEOUT_SECONDS: int = 30

    # Backward-compatible alias for deployments that still set REASONING_MODEL.
    REASONING_MODEL: Optional[str] = None
    
    # ==========================
    # Voice
    # ==========================
    ELEVENLABS_API_KEY: Optional[str] = None
    VOICE_MODEL: str = "eleven_multilingual_v2"
    VOICE_ID: str = "EXAVITQu4vr4xnSDxMaL"  # Premade mature male voice (trustworthy)
    OPENAI_TIMEOUT_SECONDS: int = 30
    AGENT_CYCLE_SECONDS: int = 30
    AUTO_RUN_AGENT: bool = False
    SPECIALIST_MAX_RETRIES: int = 5
    SPECIALIST_RETRY_BASE_SECONDS: int = 5
    SPECIALIST_RETRY_MAX_SECONDS: int = 300
    # Whether Ziggy is allowed to automatically perform prepared installs when autonomy permits
    AUTO_INSTALLS_ENABLED: bool = False
    AUTO_INSTALL_DELAY_SECONDS: int = 30

    # ==========================
    # Database
    # ==========================
    DATABASE_URL: str = "sqlite:///./real_world_agent.db"

    # ==========================
    # Blockchain
    # ==========================
    ALCHEMY_RPC_URL: Optional[str] = None
    ALCHEMY_API_KEY: Optional[str] = None
    ALCHEMY_NETWORK: str = "eth-mainnet"
    WALLET_ADDRESS: Optional[str] = None

    # Security / deployment
    ADMIN_TOKEN: Optional[str] = None
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"

    # ==========================
    # Revolut
    # ==========================
    REVOLUT_ACCOUNT_ID: Optional[str] = None
    REVOLUT_API_KEY: Optional[str] = None

    # ==========================
    # Configuration
    # ==========================
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()


