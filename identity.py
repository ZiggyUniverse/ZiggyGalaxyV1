"""Request economy controls for external API usage."""
from __future__ import annotations

from collections import OrderedDict
from datetime import datetime, timedelta
from threading import Lock
from typing import Any

import requests

from backend.logger import logger


API_REQUEST_COST_GBP = 0.01
REQUEST_BATCH_SECONDS = 30


class EconomyAgent:
    """Minimise, meter, and report outbound API requests.

    GET responses are cached for one request window. This deliberately does not
    cache POSTs because they may have side effects.
    """

    def __init__(self, cache_seconds: int = REQUEST_BATCH_SECONDS):
        self.cache_seconds = cache_seconds
        self._cache: OrderedDict[str, tuple[datetime, requests.Response]] = OrderedDict()
        self._lock = Lock()
        self._requests_sent = 0
        self._total_cost_gbp = 0.0
        self._by_service: dict[str, int] = {}

    def _cache_key(self, method: str, url: str, kwargs: dict[str, Any]) -> str:
        return f"{method.upper()}:{url}:{kwargs.get('params')}:{kwargs.get('json')}"

    def request(self, method: str, url: str, *, service: str = "external", cache: bool | None = None, **kwargs: Any) -> requests.Response:
        method = method.upper()
        use_cache = method == "GET" if cache is None else cache
        key = self._cache_key(method, url, kwargs)
        now = datetime.utcnow()

        if use_cache:
            with self._lock:
                cached = self._cache.get(key)
                if cached and now - cached[0] < timedelta(seconds=self.cache_seconds):
                    return cached[1]

        response = requests.request(method, url, **kwargs)
        with self._lock:
            self._requests_sent += 1
            self._total_cost_gbp += API_REQUEST_COST_GBP
            self._by_service[service] = self._by_service.get(service, 0) + 1
            if use_cache:
                self._cache[key] = (now, response)
                self._cache.move_to_end(key)
                while len(self._cache) > 256:
                    self._cache.popitem(last=False)
        return response

    def record(self, service: str, *, count: int = 1) -> None:
        """Record a request made by a client that cannot use requests.request."""
        with self._lock:
            self._requests_sent += count
            self._total_cost_gbp += API_REQUEST_COST_GBP * count
            self._by_service[service] = self._by_service.get(service, 0) + count

    def status(self) -> dict[str, Any]:
        with self._lock:
            return {
                "windowSeconds": self.cache_seconds,
                "requestCostPence": 1,
                "requestsSent": self._requests_sent,
                "costGbp": round(self._total_cost_gbp, 2),
                "byService": dict(self._by_service),
                "cachedResponses": len(self._cache),
            }


economy_agent = EconomyAgent()