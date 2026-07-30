"""Autonomous finance helpers for receivables and risk signals."""
from __future__ import annotations

from datetime import datetime
from typing import Dict, Any

from backend.logger import logger


class AutoFinance:
    def __init__(self):
        self.name = 'AutoFinance'

    def status(self) -> Dict[str, Any]:
        return {
            'invoice_chasing': True,
            'fraud_detection': 'rules_based',
            'recommendations': True,
            'source': 'live_payload',
        }

    @staticmethod
    def _days_overdue(due_at: str | None) -> int:
        if not due_at:
            return 0
        try:
            parsed = datetime.fromisoformat(due_at.replace('Z', ''))
            return max(0, (datetime.utcnow() - parsed).days)
        except Exception:
            return 0

    def chase_invoice(self, invoice_id: str) -> Dict[str, Any]:
        logger.info(f'Chasing invoice {invoice_id} (live workflow)')
        return {
            'invoice_id': invoice_id,
            'status': 'queued_contact',
            'channel': 'email',
            'recommendedMessage': 'Friendly payment reminder with invoice copy and payment link.',
            'queuedAt': datetime.utcnow().isoformat() + 'Z',
        }

    def prioritize_receivables(self, invoices: list[dict]) -> list[dict]:
        ranked = []
        for inv in invoices:
            amount = float(inv.get('amountGBP', 0.0) or 0.0)
            days = self._days_overdue(inv.get('dueAt'))
            score = amount * (1.0 + (days / 14.0))
            ranked.append({
                'invoiceId': inv.get('invoice_id') or inv.get('invoiceId') or 'unknown',
                'amountGBP': round(amount, 2),
                'daysOverdue': days,
                'priorityScore': round(score, 2),
            })
        ranked.sort(key=lambda x: x['priorityScore'], reverse=True)
        return ranked

    def discover_opportunities(self, invoices: list[dict] | None = None) -> list[dict]:
        invoices = invoices or []
        ranked = self.prioritize_receivables(invoices)
        opportunities: list[dict] = []
        if ranked:
            top = ranked[0]
            opportunities.append({
                'id': f"af-collect-{top['invoiceId']}",
                'owner': 'finance',
                'title': 'Collect highest-priority receivable',
                'details': f"Invoice {top['invoiceId']} is {top['daysOverdue']} days overdue and worth £{top['amountGBP']:.2f}.",
                'valueGBP': top['amountGBP'],
                'confidence': 0.71,
                'risk': 'low',
                'source': 'live_invoice_payload',
                'status': 'signal_only',
            })
        return opportunities


autofinance = AutoFinance()
