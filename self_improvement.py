"""Business operations helpers and opportunity generation."""
from __future__ import annotations

from datetime import datetime, timedelta
from typing import Dict, Any
from uuid import uuid4

from backend.logger import logger


class BusinessOps:
    def __init__(self):
        self.name = 'BusinessOps'

    def status(self) -> Dict[str, Any]:
        return {
            'crm': True,
            'invoicing': True,
            'scheduling': True,
            'marketing': True,
            'email_triage': True,
            'calls': 'manual',
        }

    def create_invoice(self, data: Dict[str, Any]):
        now = datetime.utcnow()
        amount = max(0.0, float(data.get('amountGBP', 0.0) or 0.0))
        due_days = max(1, min(90, int(data.get('dueDays', 14) or 14)))
        invoice = {
            'invoice_id': f"inv-{uuid4().hex[:8]}",
            'status': 'created',
            'createdAt': now.isoformat() + 'Z',
            'dueAt': (now + timedelta(days=due_days)).isoformat() + 'Z',
            'client': str(data.get('client', 'unknown-client'))[:120],
            'description': str(data.get('description', 'Service delivery'))[:500],
            'amountGBP': round(amount, 2),
            'terms': str(data.get('terms', 'Net 14'))[:120],
        }
        logger.info(f"Invoice created: {invoice['invoice_id']}")
        return invoice

    def discover_opportunities(self, research_signals: list[dict] | None = None) -> list[dict]:
        opportunities: list[dict] = []
        signals = research_signals or []

        if signals:
            primary = signals[0]
            opportunities.append({
                'id': f"ops-service-{primary.get('id', 'live')}",
                'owner': 'operations',
                'title': 'Package implementation sprint from live trend signal',
                'details': f"Create a fixed-scope paid sprint around signal: {primary.get('title', primary.get('name', 'trend'))}",
                'valueGBP': 120.0,
                'confidence': 0.54,
                'risk': 'low',
                'source': 'live_research_signal',
                'status': 'signal_only',
            })

        opportunities.append({
            'id': 'ops-retainer-offer',
            'owner': 'outreach',
            'title': 'Launch monthly ops automation retainer outreach',
            'details': 'Create and send a 20-lead outreach batch offering recurring automation maintenance retainers.',
            'valueGBP': 250.0,
            'confidence': 0.48,
            'risk': 'medium',
            'source': 'internal_ops_playbook',
            'status': 'signal_only',
        })

        return opportunities


business_ops = BusinessOps()
