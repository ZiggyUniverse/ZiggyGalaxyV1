"""Live finance signals and opportunity discovery."""
from __future__ import annotations

from typing import Dict, Any
import requests

from backend.logger import logger
from backend.blockchain.alchemy_client import blockchain_client
from backend.agent.economy import economy_agent


def _safe_get_json(url: str, timeout: int = 8) -> dict | None:
    try:
        response = economy_agent.request('GET', url, service='finance', timeout=timeout)
        if response.status_code >= 400:
            return None
        return response.json()
    except Exception as exc:
        logger.warning(f"Finance data source failed: {exc}")
        return None


class Finance:
    def __init__(self):
        self.name = 'Finance'

    def status(self) -> Dict[str, Any]:
        telemetry = blockchain_client.fetch_live_telemetry()
        prices = self._coin_prices()
        return {
            'cashflow': True,
            'pnl': True,
            'forecasting': True,
            'crypto_monitoring': bool(prices),
            'bank_sync': 'manual',
            'onchain_telemetry': bool(telemetry.get('active')),
        }

    def _coin_prices(self) -> dict:
        data = _safe_get_json(
            'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd&include_24hr_change=true'
        )
        if not data:
            return {}
        return data

    def _eth_spread_signal(self) -> dict | None:
        coinbase = _safe_get_json('https://api.coinbase.com/v2/prices/ETH-USD/spot')
        binance = _safe_get_json('https://api.binance.com/api/v3/ticker/price?symbol=ETHUSDT')
        if not coinbase or not binance:
            return None

        try:
            cb_price = float(coinbase['data']['amount'])
            bn_price = float(binance['price'])
        except Exception:
            return None

        if cb_price <= 0 or bn_price <= 0:
            return None

        spread_pct = abs(cb_price - bn_price) / min(cb_price, bn_price) * 100.0
        return {
            'asset': 'ETH',
            'coinbasePrice': round(cb_price, 2),
            'binancePrice': round(bn_price, 2),
            'spreadPct': round(spread_pct, 4),
            'actionable': spread_pct >= 0.35,
            'source': ['coinbase', 'binance'],
        }

    def quick_report(self) -> Dict[str, Any]:
        prices = self._coin_prices()
        chain = blockchain_client.fetch_live_telemetry()
        spread = self._eth_spread_signal()

        forecast_bias = 'neutral'
        eth_change = 0.0
        if prices.get('ethereum'):
            eth_change = float(prices['ethereum'].get('usd_24h_change') or 0.0)
            if eth_change > 1.0:
                forecast_bias = 'upside'
            elif eth_change < -1.0:
                forecast_bias = 'defensive'

        report = {
            'pnl': 0.0,
            'cashflow': 0.0,
            'forecast': {
                'bias': forecast_bias,
                'eth24hChangePct': round(eth_change, 3),
                'gasGwei': float(chain.get('gas_price_gwei') or 0.0),
            },
            'prices': prices,
            'spreadSignal': spread,
            'generatedAt': __import__('datetime').datetime.utcnow().isoformat() + 'Z',
        }
        logger.info('Generated quick finance report from live market/on-chain sources')
        return report

    def discover_opportunities(self) -> list[dict]:
        report = self.quick_report()
        opportunities: list[dict] = []

        spread = report.get('spreadSignal')
        if isinstance(spread, dict) and spread.get('actionable'):
            opportunities.append({
                'id': 'fin-eth-spread',
                'owner': 'finance',
                'title': 'ETH spread capture review',
                'details': f"ETH spread {spread.get('spreadPct')}% between Coinbase and Binance. Prepare operator-approved execution plan.",
                'valueGBP': round(min(250.0, max(25.0, float(spread.get('spreadPct', 0)) * 120.0)), 2),
                'confidence': 0.66,
                'risk': 'medium',
                'source': 'live_market_data',
                'status': 'signal_only',
            })

        gas = float(report.get('forecast', {}).get('gasGwei') or 0.0)
        if gas > 0:
            opportunities.append({
                'id': 'fin-gas-window',
                'owner': 'operations',
                'title': 'Gas window optimization',
                'details': f'Current gas is {gas:.2f} gwei; schedule any on-chain actions for lower-fee windows.',
                'valueGBP': round(max(5.0, min(80.0, (60.0 - gas) if gas < 60 else 5.0)), 2),
                'confidence': 0.58,
                'risk': 'low',
                'source': 'alchemy_rpc',
                'status': 'signal_only',
            })

        return opportunities


finance = Finance()
