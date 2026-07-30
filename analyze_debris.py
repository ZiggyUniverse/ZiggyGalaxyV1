import unittest
from types import SimpleNamespace
from unittest.mock import patch

from backend.ai.openai_client import OpenAIReasoner


class FakeResponses:
    def __init__(self):
        self.calls = []

    def create(self, **kwargs):
        self.calls.append(kwargs)
        return SimpleNamespace(output_text="Ziggy is listening.")


class TestZiggyReasoner(unittest.TestCase):
    def test_conversation_injects_identity_and_reuses_duplicate_request(self):
        reasoner = OpenAIReasoner()
        responses = FakeResponses()
        reasoner.enabled = True
        reasoner.client = SimpleNamespace(responses=responses)

        with patch("backend.ai.openai_client.economy_agent.record") as record:
            first = reasoner.converse("What should we build?", {"mission": "create value"})
            second = reasoner.converse("What should we build?", {"mission": "create value"})

        self.assertEqual(first, second)
        self.assertEqual(len(responses.calls), 1)
        self.assertEqual(record.call_count, 1)
        prompt = responses.calls[0]["input"]
        self.assertIn("You are Ziggy.", prompt)
        self.assertIn("create value", prompt)
        self.assertEqual(responses.calls[0]["max_output_tokens"], 350)


if __name__ == "__main__":
    unittest.main()