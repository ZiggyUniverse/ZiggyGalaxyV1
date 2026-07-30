from backend.ai.providers import ProviderRouter


class FakeProvider:
    def __init__(self, name, healthy=True, response="reply", error=None):
        self.name = name
        self.healthy = healthy
        self.response = response
        self.error = error
        self.calls = 0

    def health(self):
        return self.healthy

    def generate(self, prompt, max_output_tokens):
        self.calls += 1
        if self.error:
            raise self.error
        return self.response


def test_router_prefers_healthy_local_provider():
    local = FakeProvider("ollama", response="local answer")
    cloud = FakeProvider("openai", response="cloud answer")
    router = ProviderRouter({"ollama": local, "openai": cloud})
    router.local_name = "ollama"
    router.cloud_name = "openai"

    result, provider = router.generate("hello", 100)

    assert result == "local answer"
    assert provider == "ollama"
    assert local.calls == 1
    assert cloud.calls == 0


def test_router_fails_over_to_cloud_when_local_is_unhealthy():
    local = FakeProvider("ollama", healthy=False)
    cloud = FakeProvider("openai", response="cloud answer")
    router = ProviderRouter({"ollama": local, "openai": cloud})
    router.local_name = "ollama"
    router.cloud_name = "openai"

    result, provider = router.generate("hello", 100)

    assert result == "cloud answer"
    assert provider == "openai"
    assert local.calls == 0
    assert cloud.calls == 1


def test_router_fails_over_after_local_request_error():
    local = FakeProvider("ollama", error=RuntimeError("local server stopped"))
    cloud = FakeProvider("openai", response="cloud answer")
    router = ProviderRouter({"ollama": local, "openai": cloud})
    router.local_name = "ollama"
    router.cloud_name = "openai"

    result, provider = router.generate("hello", 100)

    assert result == "cloud answer"
    assert provider == "openai"
    assert local.calls == 1
    assert cloud.calls == 1
