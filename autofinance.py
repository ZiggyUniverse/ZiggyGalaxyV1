import requests
from backend.agent.economy import economy_agent
from web3 import Web3
from backend.config import settings
from backend.logger import logger

class AlchemyBlockchainClient:
    def __init__(self):
        self.rpc_url = settings.ALCHEMY_RPC_URL
        self.wallet_address = settings.WALLET_ADDRESS

        logger.info(
    f"Monitoring wallet address: {self.wallet_address}"
)
        
        self.w3 = None
        self._initialize_web3()

    def _initialize_web3(self):
        if self.rpc_url:
            try:
                self.w3 = Web3(Web3.HTTPProvider(self.rpc_url))
                connected = self.w3.is_connected()
                logger.info(f"Alchemy Web3 connection initialized. Connected: {connected}")
            except Exception as e:
                logger.warning(f"Could not initialize native Web3 with Alchemy endpoint: {e}")

    def fetch_live_telemetry(self) -> dict:
        """
        Retrieves real-time Ethereum mainnet telemetry using the Alchemy JSON-RPC interface.
        Fetches current block height, standard gas fees (gwei), and public wallet balance (ETH).
        """
        result = {
            "active": False,
            "block_number": 0,
            "gas_price_gwei": 0.0,
            "wallet_balance_eth": 0.0
        }
        
        if not self.rpc_url:
            return result

        try:
            # 1. Fetch current block number
            block_payload = {"jsonrpc": "2.0", "method": "eth_blockNumber", "params": [], "id": 1}
            res_block = economy_agent.request("POST", self.rpc_url, service="alchemy", json=block_payload, headers={"Content-Type": "application/json"}, timeout=5)
            if res_block.status_code == 200:
                block_data = res_block.json()
                if "result" in block_data:
                    result["block_number"] = int(block_data["result"], 16)
                    result["active"] = True

            # 2. Fetch base gas price
            gas_payload = {"jsonrpc": "2.0", "method": "eth_gasPrice", "params": [], "id": 2}
            res_gas = economy_agent.request("POST", self.rpc_url, service="alchemy", json=gas_payload, headers={"Content-Type": "application/json"}, timeout=5)
            if res_gas.status_code == 200:
                gas_data = res_gas.json()
                if "result" in gas_data:
                    wei = int(gas_data["result"], 16)
                    result["gas_price_gwei"] = round(wei / 1e9, 2)

            # 3. Fetch Wallet balance (ETH)
            if self.wallet_address:
                balance_payload = {
                    "jsonrpc": "2.0",
                    "method": "eth_getBalance",
                    "params": [self.wallet_address, "latest"],
                    "id": 3
                }
                res_bal = economy_agent.request("POST", self.rpc_url, service="alchemy", json=balance_payload, headers={"Content-Type": "application/json"}, timeout=5)
                if res_bal.status_code == 200:
                    bal_data = res_bal.json()
                    if "result" in bal_data:
                        wei_bal = int(bal_data["result"], 16)
                        result["wallet_balance_eth"] = round(wei_bal / 1e18, 4)

            logger.info(
                f"Sync successful via Alchemy RPC | Block #{result['block_number']} | "
                f"Gas: {result['gas_price_gwei']} Gwei | Wallet Balance: {result['wallet_balance_eth']} ETH"
            )
        except Exception as e:
            logger.error(f"Alchemy RPC query exception: {e}")
            result["active"] = False

        return result

blockchain_client = AlchemyBlockchainClient()


