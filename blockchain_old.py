"""Model-agnostic AI provider adapters and local-first failover routing."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Protocol

import requests

from backend.config import settings
from backend.logger import logger


class AIProvider(Protocol):
    name: str

    def health(self) -> bool: ...

    def generate(self, prompt: str, max_output_tokens: int) -> str: ...


@dataclass
class ProviderStatus:
    name: str
    available: bool
    reason: str = ""


class OllamaProvider:
    name = "ollama"

    def __init__(self) -> None:
        self.base_url = settings.OLLAMA_BASE_URL.rstrip("/")
        self.model = settings.OLLAMA_MODEL

    def health(self) -> bool:
        if not self.model:
            return False
        try:
            response = requests.get(f"{self.base_url}/api/tags", timeout=settings.AI_HEALTH_TIMEOUT_SECONDS)
            if not response.ok:
                return False
            models = response.json().get("models", [])
            return any(item.get("name") == self.model or item.get("name", "").split(":")[0] == self.model for item in models)
        except (OSError, ValueError, requests.RequestException):
            return False

    def generate(self, prompt: str, max_output_tokens: int) -> str:
        if not self.model:
            raise RuntimeError("OLLAMA_MODEL is not configured")
        response = requests.post(
            f"{self.base_url}/api/generate",
            json={"model": self.model, "prompt": prompt, "stream": False, "options": {"num_predict": max_output_tokens}},
            timeout=settings.AI_REQUEST_TIMEOUT_SECONDS,
        )
        response.raise_for_status()
        return str(response.json().get("response", "")).strip()


class OpenAIProvider:
    name = "openai"

    def __init__(self) -> None:
        self.model = settings.OPENAI_MODEL or settings.REASONING_MODEL or "gpt-4o-mini"
        self.client: Any = None
        try:
            from openai import OpenAI

            if settings.OPENAI_API_KEY and self.model:
                kwargs: dict[str, Any] = {"api_key": settings.OPENAI_API_KEY, "timeout": settings.AI_REQUEST_TIMEOUT_SECONDS}
                if settings.OPENAI_BASE_URL:
                    kwargs["base_url"] = settings.OPENAI_BASE_URL
                self.client = OpenAI(**kwargs)
        except (ImportError, OSError):
            self.client = None

    def health(self) -> bool:
        if not self.client or not self.model:
            return False
        try:
            self.client.models.retrieve(self.model)
            return True
        except Exception:
            return False

    def generate(self, prompt: str, max_output_tokens: int) -> str:
        if not self.client or not self.model:
            raise RuntimeError("OpenAI credentials or model are not configured")
        response = self.client.responses.create(model=self.model, input=prompt, max_output_tokens=max_output_tokens)
        return str(response.output_text or "").strip()


class GeminiProvider:
    name = "gemini"

    def __init__(self) -> None:
        self.base_url = settings.GEMINI_BASE_URL.rstrip("/")
        self.model = settings.GEMINI_MODEL
        self.api_key = settings.GEMINI_API_KEY

    def health(self) -> bool:
        if not self.api_key or not self.model:
            return False
        try:
            response = requests.get(
                f"{self.base_url}/models/{self.model}",
                params={"key": self.api_key},
                timeout=settings.AI_HEALTH_TIMEOUT_SECONDS,
            )
            return response.ok
        except (OSError, requests.RequestException):
            return False

    def generate(self, prompt: str, max_output_tokens: int) -> str:
        if not self.api_key or not self.model:
            raise RuntimeError("Gemini credentials or model are not configured")
        response = requests.post(
            f"{self.base_url}/models/{self.model}:generateContent",
            params={"key": self.api_key},
            json={"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"maxOutputTokens": max_output_tokens}},
            timeout=settings.AI_REQUEST_TIMEOUT_SECONDS,
        )
        response.raise_for_status()
        parts = response.json().get("candidates", [{}])[0].get("content", {}).get("parts", [])
        return "".join(str(part.get("text", "")) for part in parts).strip()


class ProviderRouter:
    """Select local AI first, then configured cloud AI, with per-request failover."""

    def __init__(self, providers: dict[str, AIProvider] | None = None) -> None:
        self.providers = providers or {"ollama": OllamaProvider(), "openai": OpenAIProvider(), "gemini": GeminiProvider()}
        self.local_name = settings.AI_LOCAL_PROVIDER.lower()
        self.cloud_name = settings.AI_CLOUD_PROVIDER.lower()

    def statuses(self) -> list[ProviderStatus]:
        result = []
        for name, provider in self.providers.items():
            try:
                result.append(ProviderStatus(name, provider.health()))
            except Exception as error:
                result.append(ProviderStatus(name, False, str(error)))
        return result

    def generate(self, prompt: str, max_output_tokens: int) -> tuple[str, str]:
        configured_cloud = bool(settings.OPENAI_API_KEY) and self.cloud_name == "openai"
        order = list(dict.fromkeys(([self.cloud_name, self.local_name] if configured_cloud else [self.local_name, self.cloud_name])))
        failures: list[str] = []
        for name in order:
            provider = self.providers.get(name)
            if not provider:
                failures.append(f"{name}: not configured")
                continue
            try:
                if not provider.health():
                    failures.append(f"{name}: unhealthy")
                    continue
                result = provider.generate(prompt, max_output_tokens)
                if result:
                    return result, name
                failures.append(f"{name}: empty response")
            except Exception as error:
                failures.append(f"{name}: {error}")
                logger.warning("AI provider %s failed; trying next provider", name)
        raise RuntimeError("No healthy AI provider available: " + "; ".join(failures))


provider_router = ProviderRouter()
