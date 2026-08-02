import React, { useCallback, useEffect, useState } from 'react';
import TabDeck, { TabConfig } from './TabDeck';
import HUDPanels from './HUDPanels';
import SpeechControls from './SpeechControls';
import HieroglyphButton from './HieroglyphButton';

/* ── Tab definitions ──────────────────────────────────────── */
const LEFT_TABS: TabConfig[] = [
  { id: 'overview', icon: '◆', label: 'Overview',   side: 'left' },
  { id: 'agents',   icon: '⬢', label: 'Agents',     side: 'left' },
  { id: 'repair',   icon: '🔧', label: 'Self-Repair',side: 'left' },
  { id: 'economy',  icon: '◈', label: 'Economy',    side: 'left' },
];

const RIGHT_TABS: TabConfig[] = [
  { id: 'telemetry', icon: '📊', label: 'Telemetry', side: 'right' },
  { id: 'logs',      icon: '📋', label: 'Logs',      side: 'right' },
  { id: 'features',  icon: '✦', label: 'Features',  side: 'right' },
  { id: 'deploy',    icon: '→', label: 'Deploy',    side: 'right' },
];

const ALL_TABS = [...LEFT_TABS, ...RIGHT_TABS];

/* ── HUD Shell ────────────────────────────────────────────── */
export default function ZiggyHUD() {
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [agentCount, setAgentCount] = useState(0);
  const [agentStatus, setAgentStatus] = useState('Checking…');
  const [isRunning, setIsRunning] = useState(false);
  const [systemStatus, setSystemStatus] = useState('healthy');

  /* Poll for system status every 5s */
  useEffect(() => {
    let mounted = true;
    const poll = async () => {
      try {
        const [agentsRes, stateRes] = await Promise.all([
          fetch('/api/agents'),
          fetch('/api/agent/state'),
        ]);
        if (!mounted) return;
        if (agentsRes.ok) {
          const j = await agentsRes.json();
          const list = Array.isArray(j) ? j : (j.agents || []);
          setAgentCount(list.length);
          const active = list.filter((a: any) => ['active','running'].includes((a.status || '').toLowerCase())).length;
          setAgentStatus(`${active}/${list.length} active`);
        }
        if (stateRes.ok) {
          const j = await stateRes.json();
          setIsRunning(!!j.isAgentRunning);
        }
      } catch { /* ignore */ }
    };
    poll();
    const t = setInterval(poll, 5000);
    return () => { mounted = false; clearInterval(t); };
  }, []);

  /* Listen for tab-switch events */
  useEffect(() => {
    const h = (e: any) => { if (e.detail) setActiveTab(e.detail); };
    window.addEventListener('ziggy:open-tab', h as EventListener);
    return () => window.removeEventListener('ziggy:open-tab', h as EventListener);
  }, []);

  const handleTabClick = useCallback((id: string) => {
    setActiveTab(prev => prev === id ? null : id);
  }, []);

  const activeTabConfig = ALL_TABS.find(t => t.id === activeTab);
  const panelSide: 'left' | 'right' = activeTabConfig?.side ?? 'left';

  const agentStatusText = isRunning ? 'ACTIVE' : 'PAUSED';

  return (
    <div className="ziggy-hud">
      {/* ── Topbar ──────────────────────────────────────────── */}
      <header className="hud-topbar">
        <div className="hud-topbar-left">
          <span className="hud-brand">ZIGGY</span>
          <span className="hud-version">v4.1.0</span>
          <div className="live-badge">
            <span className="live-dot" />
            LIVE
          </div>
        </div>
        <div className="hud-topbar-center">
          UNIVERSE HUD ◈ AUTONOMOUS ECONOMIC INTELLIGENCE
        </div>
        <div className="hud-topbar-right">
          <span className={`status-chip${isRunning ? ' active' : ''}`}>
            {agentStatusText}
          </span>
          <span className="status-chip">{agentStatus}</span>
          <HieroglyphButton
            label="Wake"
            icon="⚡"
            size="sm"
            variant="gold"
            onClick={() => fetch('/api/agent/wake', { method: 'POST' }).catch(() => {})}
          />
          <HieroglyphButton
            label="Tick"
            icon="🧠"
            size="sm"
            onClick={() => fetch('/api/agent/tick', { method: 'POST' }).catch(() => {})}
          />
        </div>
      </header>

      {/* ── Left Deck ───────────────────────────────────────── */}
      <TabDeck
        tabs={ALL_TABS}
        activeTab={activeTab}
        onTabClick={handleTabClick}
        side="left"
      />

      {/* ── Center Canvas ───────────────────────────────────── */}
      <div className="hud-center-canvas">
        {/* ambient glow when no panel open */}
        {!activeTab && (
          <div className="hud-home-view">
            <div className="entity-glow" />
          </div>
        )}

        {/* panel opens from side */}
        {activeTab && (
          <HUDPanels
            tab={activeTab}
            onClose={() => setActiveTab(null)}
            side={panelSide}
            agentCount={agentCount}
          />
        )}
      </div>

      {/* ── Right Deck ──────────────────────────────────────── */}
      <TabDeck
        tabs={ALL_TABS}
        activeTab={activeTab}
        onTabClick={handleTabClick}
        side="right"
      />

      {/* ── Bottom Bar ──────────────────────────────────────── */}
      <footer className="hud-bottom-bar">
        <div className="bottom-left">
          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
            <HieroglyphButton label="Logs" icon="📋" size="sm" onClick={() => handleTabClick('logs')} />
            <HieroglyphButton label="Agents" icon="⬢" size="sm" onClick={() => handleTabClick('agents')} />
            <HieroglyphButton label="Repair" icon="🔧" size="sm" variant="gold" onClick={() => handleTabClick('repair')} />
          </div>
          <div style={{ fontSize: 10, color: 'rgba(226,232,240,.3)' }}>
            ◈ Overview · Agents · Repair · Economy | Telemetry · Logs · Features · Deploy
          </div>
        </div>

        <SpeechControls />

        <div className="bottom-right">
          <div className="row" style={{ gap: 6, justifyContent: 'flex-end' }}>
            <HieroglyphButton label="Telemetry" icon="📊" size="sm" onClick={() => handleTabClick('telemetry')} variant="teal" />
            <HieroglyphButton label="Deploy"    icon="→"  size="sm" onClick={() => handleTabClick('deploy')} />
          </div>
          <div style={{ fontSize: 10, color: 'rgba(226,232,240,.3)', textAlign: 'right' }}>
            ZIGGY UNIVERSE HUD · {new Date().getFullYear()}
          </div>
        </div>
      </footer>
    </div>
  );
}
