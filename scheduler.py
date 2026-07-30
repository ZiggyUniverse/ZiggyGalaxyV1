"""Reviewed integration registry and deployment health visibility."""
from backend.config import settings


def integration_status() -> list[dict]:
    return [
        {"id": "openai", "name": "OpenAI Responses API", "configured": bool(settings.OPENAI_API_KEY), "capability": "reasoning and structured task proposals"},
        {"id": "alchemy", "name": "Alchemy RPC", "configured": bool(settings.ALCHEMY_RPC_URL or settings.ALCHEMY_API_KEY), "capability": "Ethereum block, gas, and wallet telemetry"},
        {"id": "mcp", "name": "Model Context Protocol", "configured": False, "capability": "operator-approved external tools", "note": "Configure servers in the deployment environment; never accept server URLs from chat input."},
    ]


def improvement_policy() -> dict:
    return {"automaticCodeChanges": False, "automaticPackageInstall": False, "operatorApprovalRequired": True, "reason": "Deployment changes require review, tests, and a controlled release."}


