import React, { useEffect, useRef, useState } from 'react';

type Phase = 'thought' | 'plan' | 'act' | 'verify' | 'error' | 'info';

interface LogEntry {
  id: string;
  timestamp: string;
  phase: Phase;
  message: string;
  trace?: { thought?: string; plan?: string; act?: string; verify?: string; raw?: any };
}

function phaseFromEntry(entry: any): Phase {
  const s = (entry.phase || entry.type || entry.kind || '').toLowerCase();
  if (s.includes('think') || s.includes('thought')) return 'thought';
  if (s.includes('plan')) return 'plan';
  if (s.includes('act') || s.includes('exec')) return 'act';
  if (s.includes('verif') || s.includes('check')) return 'verify';
  if (s.includes('error') || s.includes('fail')) return 'error';
  return 'info';
}

function normalizeEntry(raw: any, idx: number): LogEntry {
  return {
    id: raw.id || raw.timestamp || String(idx),
    timestamp: raw.timestamp || raw.ts || new Date().toISOString(),
    phase: phaseFromEntry(raw),
    message: raw.content || raw.thought || raw.message || raw.msg || JSON.stringify(raw).slice(0, 140),
    trace: {
      thought: raw.thought || raw.content,
      plan:    raw.plan,
      act:     raw.act || raw.action,
      verify:  raw.verify || raw.result,
      raw,
    },
  };
}

const PHASE_LABELS: Record<Phase, string> = {
  thought: '💭 THOUGHT', plan: '📐 PLAN', act: '⚡ ACT',
  verify: '✅ VERIFY', error: '🔴 ERROR', info: '◈ INFO',
};

export default function ThoughtInspector() {
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [filter, setFilter] = useState<Phase | 'all'>('all');
  const [autoScroll, setAutoScroll] = useState(true);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [stateRes, logsRes] = await Promise.all([
          fetch('/api/agent/state'),
          fetch('/api/ziggy/runtime-logs'),
        ]);

        let raw: any[] = [];

        if (stateRes.ok) {
          const j = await stateRes.json();
          raw = [...raw, ...(j.thoughts || []).map((t: any) => ({ ...t, _src: 'thought' }))];
        }

        if (logsRes.ok) {
          const j = await logsRes.json();
          const logs: any[] = j.logs || j.entries || (Array.isArray(j) ? j : []);
          raw = [...raw, ...logs.map((l: any) => ({ ...l, _src: 'runtime' }))];

          /* pull self_repair sub-logs if present */
          if (j.self_repair) {
            raw = [...raw, ...j.self_repair.map((r: any) => ({
              ...r, phase: 'verify', message: r.msg || r.message, _src: 'repair',
            }))];
          }
        }

        if (mounted && raw.length) {
          setEntries(
            raw
              .slice(-60) // keep last 60 entries
              .map(normalizeEntry)
              .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
          );
        }
      } catch { /* ignore */ }
    };
    load();
    const t = setInterval(load, 3500);
    return () => { mounted = false; clearInterval(t); };
  }, []);

  /* auto-scroll to top (newest first) */
  useEffect(() => {
    if (autoScroll && listRef.current) {
      listRef.current.scrollTop = 0;
    }
  }, [entries, autoScroll]);

  const visible = filter === 'all' ? entries : entries.filter(e => e.phase === filter);

  const toggle = (id: string) =>
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="thought-inspector">
      {/* Controls */}
      <div className="thought-controls">
        {(['all', 'thought', 'plan', 'act', 'verify', 'error'] as const).map(p => (
          <button
            key={p}
            className={`thought-filter${filter === p ? ' active' : ''}`}
            onClick={() => setFilter(p)}
          >
            {p === 'all' ? 'All' : PHASE_LABELS[p as Phase].split(' ')[1]}
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <button
          className={`thought-filter${autoScroll ? ' active' : ''}`}
          onClick={() => setAutoScroll(s => !s)}
          title="Auto-scroll to new entries"
          style={{ marginLeft: 'auto' }}
        >
          ⟳ Live
        </button>
      </div>

      {/* Log list */}
      <div className="thought-list" ref={listRef}>
        {visible.length === 0 && (
          <div style={{ color: 'rgba(226,232,240,.35)', fontSize: 12, textAlign: 'center', padding: 20 }}>
            Waiting for agent activity…
          </div>
        )}
        {visible.map(entry => {
          const isOpen = expanded[entry.id];
          const trace = entry.trace;
          return (
            <div
              key={entry.id}
              className={`thought-entry${isOpen ? ' expanded' : ''}`}
              onClick={() => toggle(entry.id)}
            >
              <div className="thought-row">
                <span className={`thought-phase ${entry.phase}`}>
                  {PHASE_LABELS[entry.phase]}
                </span>
                <span className="thought-ts">
                  {new Date(entry.timestamp).toLocaleTimeString()}
                </span>
                <span className="thought-msg">{entry.message}</span>
                <span style={{ fontSize: 12, color: 'rgba(226,232,240,.3)', flexShrink: 0 }}>
                  {isOpen ? '▲' : '▼'}
                </span>
              </div>

              {isOpen && trace && (
                <div className="thought-detail">
                  <div className="trace-steps">
                    {trace.thought && (
                      <div className="trace-step">
                        <div className="trace-step-header">
                          <span className="trace-step-label" style={{ color: '#7c3aed' }}>💭 Thought</span>
                        </div>
                        <div className="trace-step-content">{trace.thought}</div>
                      </div>
                    )}
                    {trace.plan && (
                      <div className="trace-step">
                        <div className="trace-step-header">
                          <span className="trace-step-label" style={{ color: '#06b6d4' }}>📐 Plan</span>
                        </div>
                        <div className="trace-step-content">{trace.plan}</div>
                      </div>
                    )}
                    {trace.act && (
                      <div className="trace-step">
                        <div className="trace-step-header">
                          <span className="trace-step-label" style={{ color: '#fbbf24' }}>⚡ Act</span>
                        </div>
                        <div className="trace-step-content">{trace.act}</div>
                      </div>
                    )}
                    {trace.verify && (
                      <div className="trace-step">
                        <div className="trace-step-header">
                          <span className="trace-step-label" style={{ color: '#34d399' }}>✅ Verify</span>
                        </div>
                        <div className="trace-step-content">{trace.verify}</div>
                      </div>
                    )}
                    {!trace.thought && !trace.plan && !trace.act && !trace.verify && (
                      <div className="trace-step-content" style={{ whiteSpace: 'pre-wrap', maxHeight: 200, overflow: 'auto' }}>
                        {JSON.stringify(trace.raw, null, 2)}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
