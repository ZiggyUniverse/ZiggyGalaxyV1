import React from 'react';
import TelemetryGrid from './TelemetryGrid';
import GraphWidgets from './GraphWidgets';
import ThoughtInspector from './ThoughtInspector';
import AgentControlPanel from './AgentControlPanel';
import SelfRepairPanel from './SelfRepairPanel';
import HieroglyphButton from './HieroglyphButton';

interface PanelProps {
  tab: string;
  onClose: () => void;
  side: 'left' | 'right';
  agentCount?: number;
}

function PanelShell({ title, onClose, side, children }: {
  title: string; onClose: () => void; side: 'left' | 'right'; children: React.ReactNode;
}) {
  const animClass = `deck-panel-enter-${side}`;
  return (
    <div className={`center-panel ${animClass}`}>
      <div className="center-panel-header">
        <h2>{title}</h2>
        <button className="panel-close" onClick={onClose} type="button" aria-label="Close panel">✕</button>
      </div>
      <div className="center-panel-body">
        {children}
      </div>
    </div>
  );
}

/* ── Panel content by tab ID ──────────────────────────────── */

function OverviewPanel({ onClose }: { onClose: () => void }) {
  return (
    <PanelShell title="System Overview" onClose={onClose} side="left">
      <TelemetryGrid />
    </PanelShell>
  );
}

function AgentsPanel({ onClose }: { onClose: () => void }) {
  return (
    <PanelShell title="Agent Control" onClose={onClose} side="left">
      <AgentControlPanel />
    </PanelShell>
  );
}

function RepairPanel({ onClose }: { onClose: () => void }) {
  return (
    <PanelShell title="Self-Repair & Health" onClose={onClose} side="left">
      <SelfRepairPanel />
    </PanelShell>
  );
}

function EconomyPanel({ onClose }: { onClose: () => void }) {
  return (
    <PanelShell title="Economy Engine" onClose={onClose} side="left">
      <div className="col" style={{ gap: 10 }}>
        <div className="section-header">
          <span className="section-title">Wallet Balances</span>
        </div>
        <div className="stat-row"><span>ETH Wallet</span><strong style={{ color: '#fbbf24' }}>$4,820</strong></div>
        <div className="stat-row"><span>USDT Reserve</span><strong style={{ color: '#34d399' }}>$1,200</strong></div>
        <div className="stat-row"><span>Pending Payouts</span><strong>$680</strong></div>
        <div className="hud-divider" />
        <div className="section-header"><span className="section-title">Actions</span></div>
        <div className="row">
          <HieroglyphButton label="Optimize Gas" icon="⛽" onClick={() => window.dispatchEvent(new CustomEvent('ziggy:payments-optimize'))} variant="gold" />
          <HieroglyphButton label="Export Ledger" icon="📋" onClick={() => window.dispatchEvent(new CustomEvent('ziggy:export-ledger'))} />
        </div>
      </div>
    </PanelShell>
  );
}

function TelemetryPanel({ onClose, agentCount }: { onClose: () => void; agentCount?: number }) {
  return (
    <PanelShell title="Live Telemetry" onClose={onClose} side="right">
      <GraphWidgets agentCount={agentCount} />
    </PanelShell>
  );
}

function LogsPanel({ onClose }: { onClose: () => void }) {
  return (
    <PanelShell title="Runtime Logs — Thought→Plan→Act→Verify" onClose={onClose} side="right">
      <div style={{ height: '100%', minHeight: 300 }}>
        <ThoughtInspector />
      </div>
    </PanelShell>
  );
}

function FeaturesPanel({ onClose }: { onClose: () => void }) {
  const [features, setFeatures] = React.useState<any>(null);
  React.useEffect(() => {
    fetch('/api/features/summary').then(r => r.ok ? r.json() : null).then(j => { if (j) setFeatures(j); }).catch(() => {});
  }, []);

  const entries = features
    ? Object.entries(features).flatMap(([cat, items]: [string, any]) =>
        Array.isArray(items)
          ? items.map(n => ({ cat, name: n, ok: true }))
          : Object.entries(items).map(([k, v]) => ({ cat, name: k, ok: !!v }))
      )
    : [];

  return (
    <PanelShell title="Feature Summary" onClose={onClose} side="right">
      {!features && <div style={{ color: 'rgba(226,232,240,.4)', fontSize:12, padding:16, textAlign:'center' }}>Loading features…</div>}
      <div style={{ display:'flex', flexDirection:'column', gap:3 }}>
        {entries.map((e, i) => (
          <div key={i} style={{ display:'flex', alignItems:'center', gap:8, padding:'4px 0', borderBottom:'1px solid rgba(255,255,255,.03)' }}>
            <span style={{ fontSize:11, color: e.ok ? '#34d399' : '#f87171' }}>{e.ok ? '✔' : '✘'}</span>
            <span style={{ fontSize:11, color:'rgba(226,232,240,.5)', width:80 }}>{e.cat}</span>
            <span style={{ fontSize:12 }}>{e.name}</span>
          </div>
        ))}
      </div>
    </PanelShell>
  );
}

function DeployPanel({ onClose }: { onClose: () => void }) {
  return (
    <PanelShell title="Deployment & Packaging" onClose={onClose} side="right">
      <div className="col" style={{ gap: 10 }}>
        <p style={{ fontSize: 12, color: 'rgba(226,232,240,.65)' }}>Build installers, APKs, and deploy packages.</p>
        <div className="row">
          <HieroglyphButton label="Build Installer" icon="📦" onClick={() => window.dispatchEvent(new CustomEvent('ziggy:build-installer'))} />
          <HieroglyphButton label="Create APK" icon="📱" onClick={() => window.dispatchEvent(new CustomEvent('ziggy:create-apk'))} />
        </div>
        <div className="hud-divider" />
        <div className="section-header"><span className="section-title">Self-Improvement</span></div>
        <p style={{ fontSize: 12, color: 'rgba(226,232,240,.55)' }}>Continuous refinement, dataset curation, fine-tuning.</p>
        <HieroglyphButton label="Run Optimizer" icon="⚙" onClick={() => window.dispatchEvent(new CustomEvent('ziggy:run-optimizer'))} variant="gold" />
      </div>
    </PanelShell>
  );
}

/* ── Main HUDPanels router ────────────────────────────────── */
export default function HUDPanels({ tab, onClose, side, agentCount }: PanelProps) {
  switch (tab) {
    case 'overview':   return <OverviewPanel onClose={onClose} />;
    case 'agents':     return <AgentsPanel onClose={onClose} />;
    case 'repair':     return <RepairPanel onClose={onClose} />;
    case 'economy':    return <EconomyPanel onClose={onClose} />;
    case 'telemetry':  return <TelemetryPanel onClose={onClose} agentCount={agentCount} />;
    case 'logs':       return <LogsPanel onClose={onClose} />;
    case 'features':   return <FeaturesPanel onClose={onClose} />;
    case 'deploy':     return <DeployPanel onClose={onClose} />;
    default:           return null;
  }
}
