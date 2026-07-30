import requests

from backend.config import settings
from backend.logger import logger
from backend.agent.economy import economy_agent


class AlchemyClient:

    def __init__(self):

        self.api_key = settings.ALCHEMY_API_KEY

        self.network = getattr(
            settings,
            "ALCHEMY_NETWORK",
            "eth-mainnet"
        )

        # Prefer an explicit endpoint. This supports both Alchemy URLs and
        # private RPC gateways without extracting secrets from the URL.
        self.base_url = settings.ALCHEMY_RPC_URL or (
            f"https://{self.network}.g.alchemy.com/v2/{self.api_key}" if self.api_key else None
        )

        if self.base_url:

            logger.info(
                "Alchemy blockchain connection online"
            )

        else:

            logger.warning(
                "Alchemy endpoint is not configured."
            )

    # --------------------------------------------------
    # Helpers
    # --------------------------------------------------

    def _rpc(self, method, params=None):

        if not self.base_url:
            return None

        try:

            response = economy_agent.request('POST',

                self.base_url,

                json={
                    "jsonrpc": "2.0",
                    "method": method,
                    "params": params or [],
                    "id": 1,
                },

                timeout=15,

            )

            return response.json()

        except Exception as e:

            logger.error(
                f"Alchemy RPC error: {e}"
            )

            return None

    # --------------------------------------------------
    # Current Block
    # --------------------------------------------------

    def get_block_number(self):

        data = self._rpc("eth_blockNumber")

        if not data:
            return 0

        try:
            return int(data["result"], 16)

        except Exception:
            return 0

    # --------------------------------------------------
    # Wallet Balance
    # --------------------------------------------------

    def get_wallet_balance(self, wallet):

        if not wallet:
            return 0

        data = self._rpc(
            "eth_getBalance",
            [wallet, "latest"]
        )

        if not data:
            return 0

        try:

            wei = int(data["result"], 16)

            return wei / 10**18

        except Exception:

            return 0

    # --------------------------------------------------
    # Gas Price
    # --------------------------------------------------

    def get_gas_price(self):

        data = self._rpc("eth_gasPrice")

        if not data:
            return 0

        try:

            wei = int(data["result"], 16)

            return round(wei / 1e9, 2)

        except Exception:

            return 0

    # --------------------------------------------------
    # Dashboard Telemetry
    # --------------------------------------------------

    def telemetry(
        self,
        wallet=None
    ):

        if not self.base_url:
            return {
                "active": False,
                "blockNumber": 0,
                "block_number": 0,
                "walletBalanceEth": 0,
                "wallet_balance": 0,
                "wallet_balance_eth": 0,
                "gasPriceGwei": None,
                "gas_price_gwei": None,
            }

        calls = [
            {"jsonrpc": "2.0", "method": "eth_blockNumber", "params": [], "id": 1},
            {"jsonrpc": "2.0", "method": "eth_gasPrice", "params": [], "id": 2},
        ]
        if wallet:
            calls.append({"jsonrpc": "2.0", "method": "eth_getBalance", "params": [wallet, "latest"], "id": 3})
        try:
            response = economy_agent.request('POST', self.base_url, service='alchemy', json=calls, timeout=15)
            payload = {item.get("id"): item.get("result") for item in response.json()}
            block = int(payload.get(1, "0x0"), 16)
            gas_price = round(int(payload.get(2, "0x0"), 16) / 1e9, 2)
            balance = int(payload.get(3, "0x0"), 16) / 10**18 if wallet else 0
        except Exception as error:
            logger.error(f"Alchemy telemetry error: {error}")
            block, gas_price, balance = 0, 0, 0
        return {

        "active":
            bool(self.api_key),

        "blockNumber":
            block,

        "block_number":
            block,

        "walletBalanceEth":
            balance,

        "wallet_balance":
            balance

        ,"wallet_balance_eth": balance
        ,"gasPriceGwei": gas_price
        ,"gas_price_gwei": gas_price

    }

    # --------------------------------------------------
    # Scheduler Compatibility
    # --------------------------------------------------

    def fetch_live_telemetry(self, wallet=None):
        """
        Legacy compatibility function used by scheduler.py.
        """

        return self.telemetry(wallet)


# Singleton

blockchain_client = AlchemyClient()

alchemy = blockchain_client


