import React, { useCallback, useEffect, useState } from 'react';
import HieroglyphButton from './HieroglyphButton';

interface Agent {
  id: string;
  name: string;
  status: string;
  last_tick?: string;
}

function dotClass(status: string) {
  const s = (status || '').toLowerCase();
  if (s === 'active' || s === 'running') return 'active';
  if (s === 'paused') return 'paused';
  if (s === 'stopped' || s === 'error') return 'stopped';
  return 'idle';
}

export default function AgentControlPanel() {
  const [agents, setAgents]   = useState<Agent[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg]         = useState('');

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/agents');
      if (!r.ok) return;
      const j = await r.json();
      setAgents(Array.isArray(j) ? j : (j.agents || []));
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);

  const cmd = useCallback(async (path: string, body: object = {}) => {
    setLoading(true); setMsg('');
    try {
      const r = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const j = await r.json().catch(() => ({}));
      setMsg(j.reply || j.message || (r.ok ? 'Done' : 'Failed'));
      load();
    } catch (e: any) {
      setMsg(`Error: ${e.message}`);
    }
    setLoading(false);
  }, [load]);

  const agentCmd = useCallback(async (agentId: string, action: 'pause' | 'resume' | 'cycle') => {
    await cmd(`/api/agents/${encodeURIComponent(agentId)}/${action}`);
  }, [cmd]);

  return (
    <div className="col" style={{ gap: 10 }}>
      {/* Global controls */}
      <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
        <HieroglyphButton label="Wake Ziggy" icon="⚡" onClick={() => cmd('/api/agent/wake')} disabled={loading} variant="gold" />
        <HieroglyphButton label="Think Now"  icon="🧠" onClick={() => cmd('/api/agent/tick')} disabled={loading} />
        <HieroglyphButton label="Toggle Cycle" onClick={() => cmd('/api/agent/toggle-running')} disabled={loading} />
      </div>

      {msg && (
        <div style={{ fontSize: 11, color: '#06b6d4', padding: '4px 8px', borderRadius: 6, background: 'rgba(6,182,212,.08)' }}>
          {msg}
        </div>
      )}

      {/* Agent list */}
      <div className="agent-list">
        {agents.length === 0 && (
          <div style={{ color: 'rgba(226,232,240,.3)', fontSize: 12, textAlign: 'center', padding: 12 }}>
            Loading agents…
          </div>
        )}
        {agents.map(agent => (
          <div key={agent.id} className="agent-row">
            <div className={`agent-dot ${dotClass(agent.status)}`} />
            <div className="agent-name">{agent.name || agent.id}</div>
            <div className="agent-status-text">{agent.status}</div>
            <div className="agent-actions">
              <HieroglyphButton label="▶" size="sm" title="Resume/Cycle" onClick={() => agentCmd(agent.id, 'cycle')} disabled={loading} />
              <HieroglyphButton label="⏸" size="sm" title="Pause" variant="gold" onClick={() => agentCmd(agent.id, 'pause')} disabled={loading} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
