import unittest
from unittest.mock import Mock, patch

from backend.agent.economy import EconomyAgent


class TestEconomyAgent(unittest.TestCase):
    @patch("backend.agent.economy.requests.request")
    def test_gets_are_cached_for_request_window_and_cost_one_pence(self, request):
        response = Mock()
        request.return_value = response
        economy = EconomyAgent(cache_seconds=30)

        first = economy.request("GET", "https://example.test/data", service="test")
        second = economy.request("GET", "https://example.test/data", service="test")

        self.assertIs(first, second)
        request.assert_called_once()
        self.assertEqual(economy.status()["requestsSent"], 1)
        self.assertEqual(economy.status()["requestCostPence"], 1)
        self.assertEqual(economy.status()["costGbp"], 0.01)

    @patch("backend.agent.economy.requests.request")
    def test_posts_are_never_cached(self, request):
        request.return_value = Mock()
        economy = EconomyAgent()

        economy.request("POST", "https://example.test/action", service="test", json={"value": 1})
        economy.request("POST", "https://example.test/action", service="test", json={"value": 1})

        self.assertEqual(request.call_count, 2)
        self.assertEqual(economy.status()["requestsSent"], 2)
        self.assertEqual(economy.status()["costGbp"], 0.02)


if __name__ == "__main__":
    unittest.main()