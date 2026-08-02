import React, { useCallback, useEffect, useState } from 'react';
import HieroglyphButton from './HieroglyphButton';

interface RepairEntry { ts: string; msg: string; level?: string; }
interface RepairStatus {
  status: 'healthy' | 'degraded' | 'repairing' | string;
  paused_agents?: string[];
  last_repair?: string;
  log?: RepairEntry[];
}

export default function SelfRepairPanel() {
  const [status, setStatus]  = useState<RepairStatus>({ status: 'healthy' });
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState('');

  const loadStatus = useCallback(async () => {
    try {
      const r = await fetch('/api/ziggy/self-repair/status');
      if (r.ok) { const j = await r.json(); setStatus(j); }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    loadStatus();
    const t = setInterval(loadStatus, 6000);
    return () => clearInterval(t);
  }, [loadStatus]);

  const reconnect = useCallback(async () => {
    setWorking(true); setMessage('');
    try {
      const r = await fetch('/api/ziggy/reconnect-mind', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const j = await r.json().catch(() => ({}));
      setMessage(j.message || j.reply || (r.ok ? 'Mind reconnected.' : 'Reconnect failed.'));
      loadStatus();
    } catch (e: any) {
      setMessage(`Error: ${e.message}`);
    }
    setWorking(false);
  }, [loadStatus]);

  const triggerRepair = useCallback(async () => {
    setWorking(true); setMessage('');
    try {
      const r = await fetch('/api/ziggy/self-repair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'operator-initiated' }),
      });
      const j = await r.json().catch(() => ({}));
      setMessage(j.message || j.reply || (r.ok ? 'Repair initiated.' : 'Repair failed.'));
      loadStatus();
    } catch (e: any) {
      setMessage(`Error: ${e.message}`);
    }
    setWorking(false);
  }, [loadStatus]);

  const s = (status.status || 'healthy').toLowerCase() as 'healthy' | 'degraded' | 'repairing';
  const badgeClass = s === 'healthy' ? 'healthy' : s === 'degraded' ? 'degraded' : 'repairing';
  const badgeLabel = { healthy: '✔ Healthy', degraded: '⚠ Degraded', repairing: '⟳ Repairing…' }[badgeClass] ?? status.status;

  const logs: RepairEntry[] = status.log || [];

  return (
    <div className="repair-panel">
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <span className={`repair-status-badge ${badgeClass}`}>{badgeLabel}</span>
        <div className="row" style={{ gap: 6 }}>
          <HieroglyphButton label="Reconnect Mind" icon="⟳" onClick={reconnect} disabled={working} variant="teal" size="sm" />
          <HieroglyphButton label="Self-Repair"     icon="🔧" onClick={triggerRepair} disabled={working} variant="gold" size="sm" />
        </div>
      </div>

      {message && (
        <div style={{ fontSize: 11, padding: '4px 8px', borderRadius: 6, background: 'rgba(6,182,212,.08)', color: '#06b6d4' }}>
          {message}
        </div>
      )}

      {status.paused_agents && status.paused_agents.length > 0 && (
        <div style={{ fontSize: 11 }}>
          <span style={{ color: 'rgba(226,232,240,.55)' }}>Paused agents: </span>
          <span style={{ color: '#fbbf24' }}>{status.paused_agents.join(', ')}</span>
        </div>
      )}

      {logs.length > 0 && (
        <div className="repair-log-list" style={{ maxHeight: 140, overflow: 'auto' }}>
          {logs.slice(-10).reverse().map((entry, i) => (
            <div key={i} className="repair-log-entry">
              <span className="ts">{new Date(entry.ts).toLocaleTimeString()} </span>
              <span className="msg">{entry.msg}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
