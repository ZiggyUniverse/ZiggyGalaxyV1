import React, { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { speak, touchSignal } from '../voice';
import { localCommand } from '../localReasoning';
import { quirkyResponse, spokenButtonLine } from '../quirky';
import AgentHeader from './AgentHeader';
import AgentControls from './AgentControls';
import StatsCards from './StatsCards';
import MissionControl from './MissionControl';
import OpportunityScanner from './OpportunityScanner';
import BlockchainPanel from './BlockchainPanel';
import WalletCommand from './WalletCommand';
import CognitiveConsole from './CognitiveConsole';
import SettingsPanel from './SettingsPanel';
import MemoryCore from './MemoryCore';
import RevenueEngine from './RevenueEngine';
import ProfitChart from './ProfitChart';
import AgentNetwork from './AgentNetwork';
import BrainPanel from './BrainPanel';
import CoreVisualization from './CoreVisualization';
import ZiggyEntity from './ZiggyEntity';
import MediaVaultPanel from './MediaVaultPanel';
import GlassReplies from './GlassReplies';
import './neo-dashboard.css';

type Task = { id: string; title: string; details: string; owner: string; ownerName: string; valueGBP: number; status: string };
type Agent = { id: string; name: string; status: string };

type FeatureMenu = { id: string; title: string; owner: string; sectionId: string; status: string };

const FEATURES: FeatureMenu[] = [
  { id: 'control', title: 'Agent Control Core', owner: 'operations', sectionId: 'feature-control', status: 'online' },
  { id: 'mission', title: 'Mission + Opportunity Grid', owner: 'scout', sectionId: 'feature-mission', status: 'online' },
  { id: 'finance', title: 'Revenue + Profit Matrix', owner: 'finance', sectionId: 'feature-finance', status: 'online' },
  { id: 'chain', title: 'Blockchain + Wallet Bay', owner: 'research', sectionId: 'feature-chain', status: 'online' },
  { id: 'mind', title: 'Brain + Memory Lattice', owner: 'builder', sectionId: 'feature-mind', status: 'online' },
  { id: 'network', title: 'Agent Network Telemetry', owner: 'devops', sectionId: 'feature-network', status: 'online' },
  { id: 'console', title: 'Operator Console', owner: 'assistant', sectionId: 'feature-console', status: 'online' },
];

export default function NeoDashboard() {
  const isFileMode = typeof window !== 'undefined' && window.location.protocol === 'file:';
  const [state, setState] = useState<any>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [agentTelemetry, setAgentTelemetry] = useState<any>(null);
  const [message, setMessage] = useState(isFileMode
    ? 'Local vessel open. Ziggy is ready between thought and action; connect the API for live systems.'
    : 'Ziggy is listening, learning, and ready to turn the next useful thought into action.');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDetails, setTaskDetails] = useState('');
  const [replies, setReplies] = useState<string[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);
  const [commandText, setCommandText] = useState('');
  const [runningCommand, setRunningCommand] = useState(false);
  const [listening, setListening] = useState(false);
  const [lastScanAt, setLastScanAt] = useState<string>('');
  const [taskPreview, setTaskPreview] = useState('');
  const [telemetry, setTelemetry] = useState<any>({ cpuLoad: 0.1, cpuTemp: 40 });
  const [bluetooth, setBluetooth] = useState<any>({ outputs: [], selectedOutput: '' });

  const liveThoughts = useMemo(() => Array.isArray(state?.thoughts) ? state.thoughts.slice(0, 50) : [], [state?.thoughts]);
  const thoughtPulse = useMemo(() => {
    const latest = liveThoughts[0];
    const token = String(latest?.timestamp || latest?.id || liveThoughts.length || '0');
    return token;
  }, [liveThoughts]);

  const apiHeaders = () => {
    const token = sessionStorage.getItem('ziggy_operator_token');
    return { 'Content-Type': 'application/json', ...(token ? { 'X-Ziggy-Token': token } : {}) };
  };

  const refresh = useCallback(async () => {
    if (isFileMode) return;
    try {
      const [stateResult, taskResult, agentResult, telemetryResult, cpuResult, btResult] = await Promise.all([
        fetch('/api/agent/state'),
        fetch('/api/tasks'),
        fetch('/api/agents'),
        fetch('/api/agents/telemetry'),
        fetch('/api/telemetry'),
        fetch('/api/connections/bluetooth/devices'),
      ]);
      if (stateResult.ok) setState(await stateResult.json());
      if (taskResult.ok) setTasks((await taskResult.json()).tasks || []);
      if (agentResult.ok) setAgents((await agentResult.json()).agents || []);
      if (telemetryResult.ok) setAgentTelemetry(await telemetryResult.json());
      if (cpuResult.ok) setTelemetry(await cpuResult.json());
      if (btResult.ok) setBluetooth(await btResult.json());
    } catch {
      setMessage('Ziggy is ready locally. Live telemetry will appear when the API is connected.');
    }
  }, [isFileMode]);

  useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, 8000);
    return () => clearInterval(timer);
  }, [refresh]);

  useEffect(() => {
    setLastScanAt(new Date().toLocaleTimeString());
  }, [state?.mission?.opportunities, tasks.length, agentTelemetry?.active]);

  const announce = (text: string) => {
    const voiced = spokenButtonLine(quirkyResponse(text, Date.now()), `neo:${text}`);
    setMessage(voiced);
    speak(voiced);
    setReplies(r => [voiced, ...r].slice(0, 7));
  };

  const respondToTouch = () => {
    touchSignal();
    setMessage('Signal felt.');
  };

  const runCommand = async (path: string, body: object = {}) => {
    if (isFileMode) {
      return { reply: localCommand(String((body as { text?: string }).text || path)) };
    }
    const result = await fetch(path, { method: 'POST', headers: apiHeaders(), body: JSON.stringify(body) });
    const data = await result.json().catch(() => ({}));
    if (!result.ok) throw new Error(data.detail || `Command failed (${result.status})`);
    await refresh();
    return data;
  };

  const invokeMenuTask = async (feature: FeatureMenu) => {
    try {
      const created = await runCommand('/api/tasks', {
        title: `Feature request: ${feature.title}`,
        details: `Operator requested an editable upgrade task for ${feature.title}.`,
        owner: feature.owner,
      });
      announce(`Task drafted for ${feature.title}. ${created?.task?.status || 'queued'}.`);
    } catch (error: any) {
      announce(`Could not create request for ${feature.title}: ${error.message}`);
    }
  };

  const executeCommandText = async (text: string) => {
    const normalized = text.trim();
    if (!normalized || runningCommand) return;
    setRunningCommand(true);
    try {
      if (isFileMode) {
        announce(localCommand(normalized));
        return;
      }
      const data = await runCommand('/api/command/execute', { text: normalized });
      if (data.reply) announce(data.reply);
      else announce('Signal received.');
    } catch {
      try {
        const fallback = await runCommand('/api/ziggy/chat', { message: normalized });
        const reply = typeof fallback.response === 'string' ? fallback.response : JSON.stringify(fallback.response || fallback);
        announce(reply);
      } catch (error: any) {
        announce(`I am still here locally. ${localCommand(normalized)}`);
      }
    } finally {
      setRunningCommand(false);
    }
  };

  const runTextCommand = async (event: FormEvent) => {
    event.preventDefault();
    const text = commandText;
    setCommandText('');
    await executeCommandText(text);
  };

  const startListening = () => {
    const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Recognition) {
      announce('Speech recognition is unavailable in this browser.');
      return;
    }

    const recognition = new Recognition();
    recognition.lang = 'en-GB';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => {
      setListening(false);
      announce('Voice capture failed. Please try again.');
    };
    recognition.onresult = (event: any) => {
      const transcript = String(event?.results?.[0]?.[0]?.transcript || '').trim();
      if (!transcript) return;
      setCommandText(transcript);
      executeCommandText(transcript);
    };

    recognition.start();
  };

  const createTask = async (event: FormEvent) => {
    event.preventDefault();
    if (!taskTitle.trim()) return;
    try {
      await runCommand('/api/tasks', { title: taskTitle, details: taskDetails, owner: 'scout' });
      setTaskTitle('');
      setTaskDetails('');
      announce('Task proposed and routed.');
    } catch (error: any) {
      announce(`Task create failed: ${error.message}`);
    }
  };

  const connectIntegration = async (type: 'bluetooth' | 'nfc' | 'peer') => {
    try {
      const data = await runCommand(`/api/connections/${type}`, {});
      announce(data.detail || `${type} connection flow triggered.`);
    } catch (error: any) {
      announce(`Connection fallback active for ${type}: ${error.message}`);
    }
  };

  const selectBluetoothOutput = async (outputName: string) => {
    try {
      const data = await runCommand('/api/connections/bluetooth/select', { outputName });
      announce(data.detail || `Output selected: ${outputName}`);
      await refresh();
    } catch (error: any) {
      announce(`Bluetooth select fallback: ${error.message}`);
    }
  };

  const runDeviceAction = async (mode: 'diagnostics' | 'repair' | 'upgrade-plan') => {
    try {
      const endpoint = mode === 'diagnostics' ? '/api/system/device/diagnostics' : `/api/system/device/${mode}`;
      const res = await fetch(endpoint, { method: mode === 'diagnostics' ? 'GET' : 'POST', headers: mode === 'diagnostics' ? undefined : apiHeaders(), body: mode === 'diagnostics' ? undefined : JSON.stringify({}) });
      const data = await res.json();
      announce(typeof data.detail === 'string' ? data.detail : `Device ${mode} complete.`);
    } catch (error: any) {
      announce(`Device ${mode} fallback executed: ${error.message}`);
    }
  };

  const decideOpportunity = async (item: any, accepted: boolean) => {
    const details = `${item?.description || 'Opportunity review'} | Next action: ${item?.action || 'Analyse'}`;
    try {
      const created = await runCommand('/api/tasks', {
        title: `Opportunity: ${item?.title || 'Untitled'}`,
        details,
        owner: 'scout',
      });
      const id = created?.task?.id;
      if (id) await runCommand(`/api/tasks/${id}/decision`, { accepted });
      announce(`${accepted ? 'Accepted' : 'Declined'} opportunity: ${item?.title || 'Untitled'}.`);
    } catch (error: any) {
      announce(`Opportunity action failed: ${error.message}`);
    }
  };

  const proposed = tasks.filter(task => task.status === 'proposed').length;
  const opportunities = Array.isArray(state?.mission?.opportunities) ? state.mission.opportunities : [];
  const acceptedTasks = tasks.filter(task => task.status === 'accepted').length;
  const declinedTasks = tasks.filter(task => task.status === 'rejected').length;
  const statusText = state?.isAgentRunning ? 'ACTIVE' : 'PAUSED';
  const agentStatus = useMemo(() => agents.length ? `${agents.length} specialist minds linked` : 'Syncing minds', [agents]);

  return <main className="neo-shell">
    <div className="neo-grid-overlay" />

    <header className="neo-topbar glass-panel">
      <div>
        <p className="micro">INTELLIGENCE BETWEEN THOUGHT AND ACTION</p>
        <h1>ZiggyMax</h1>
        <p className="subline">Observe. Remember. Engineer progress. Every capability is connected through one measured cognitive core.</p>
      </div>
      <div className="neo-status">
        <div><span className={`dot ${state?.aiAvailable ? 'dot-on' : 'dot-off'}`} /> {statusText}</div>
        <div>{agentStatus}</div>
        <button onClick={() => setShowSettings(s => !s)}>Global Settings</button>
      </div>
    </header>

    <section className="neo-menu-grid">
      {FEATURES.map(feature => (
        <article key={feature.id} className="glass-panel menu-card">
          <div className="menu-card-head">
            <h3>{feature.title}</h3>
            <span>{feature.status}</span>
          </div>
          <div className="menu-actions">
            <button onClick={() => document.getElementById(feature.sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>Access</button>
            <button onClick={() => setShowSettings(true)}>Settings</button>
            <button onClick={() => invokeMenuTask(feature)}>Request Task</button>
            <button onClick={() => setExpandedMenu(prev => prev === feature.id ? null : feature.id)}>Submenu</button>
          </div>
          {expandedMenu === feature.id && <div className="menu-submenu">
            <button onClick={() => invokeMenuTask(feature)}>Editable upgrade request</button>
            <button onClick={() => announce(`${feature.title} diagnostics scheduled.`)}>Run diagnostics</button>
            <button onClick={() => announce(`${feature.title} optimization sweep queued.`)}>Optimize module</button>
          </div>}
        </article>
      ))}
    </section>

    <section className="neo-core">
      <div className="neo-core-left glass-panel">
        <h2>Cognitive Wave</h2>
        <div className="mobile-entity-stage">
          <CoreVisualization state={state} speechText={message} cpuTemp={Number(telemetry?.cpuTemp || 40)} cpuLoad={Number(telemetry?.cpuLoad || 0.08)} featurePoles={proposed} thoughtPulse={thoughtPulse} />
          <ZiggyEntity mood={listening ? 'listening' : runningCommand ? 'creating' : 'observing'} onTouch={respondToTouch} />
        </div>
      </div>
      <div className="neo-core-right glass-panel">
        <h2>Ziggy control</h2>
        <p>{message}</p>
        <div className="core-row">
          <div>Pending approvals: <strong>{proposed}</strong></div>
          <div>Live minds: <strong>{agentTelemetry?.active ?? 0}/{agentTelemetry?.total ?? agents.length}</strong></div>
        </div>
        <div className="core-row">
          <button onClick={() => runCommand('/api/agent/wake').then(() => announce('Ziggy fully awake.')).catch((e) => announce(e.message))}>Wake</button>
          <button onClick={() => runCommand('/api/agent/tick').then(() => announce('Cycle complete.')).catch((e) => announce(e.message))}>Think</button>
          <button onClick={() => runCommand('/api/agent/toggle-running').then(() => announce('Run state toggled.')).catch((e) => announce(e.message))}>Toggle</button>
          <button onClick={() => refresh()}>Refresh</button>
        </div>
      </div>
    </section>

    <section className="neo-feature-row">
      <div className="glass-panel"><AgentHeader state={state} /></div>
      <div className="glass-panel"><StatsCards state={state} /></div>
    </section>

    <section id="feature-control" className="neo-feature-row">
      <div className="glass-panel control-stack-panel">
        <div className="panel-title">
          <div>
            <h2>ZiggyStream</h2>
            <span>Newest entry stays at the top</span>
          </div>
        </div>
        <div className="thought-stream-wrap compact-thoughts">
          {liveThoughts.length ? (
            liveThoughts.map((t: any) => (
              <div key={t?.id || t?.timestamp || `${t?.phase}-${t?.thought}`} className="thought-row">
                <strong>{t?.phase || 'analysis'}</strong>
                <span>{t?.thought || 'Cycle pulse active.'}</span>
              </div>
            ))
          ) : (
            <div className="opportunity-empty">No live thoughts recorded yet.</div>
          )}
        </div>
        <div className="small-control-label">Agent Controls</div>
        <AgentControls state={state} refresh={refresh} compact />
      </div>
      <div className="glass-panel" id="feature-network">
        <h2>Agent Telemetry</h2>
        <div className="telemetry-list">
          {(agentTelemetry?.agents || []).map((item: any) => (
            <div key={item.id} className="telemetry-item">
              <div><strong>{item.name}</strong><span>{item.id}</span></div>
              <div>{item.status.toUpperCase()} · load {item.load}% · L{item.autonomyLevel}</div>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section id="feature-mission" className="neo-feature-row">
      <div className="glass-panel"><MissionControl state={state} /></div>
      <div className="glass-panel"><OpportunityScanner state={state} onAcceptOpportunity={(item) => decideOpportunity(item, true)} onDeclineOpportunity={(item) => decideOpportunity(item, false)} /></div>
    </section>

    <section className="glass-panel opportunity-intel">
      <div className="panel-title">
        <div>
          <h2>Opportunity Intelligence</h2>
          <span>Constantly searching for financial gain pathways</span>
        </div>
        <div className="badge">SCAN {lastScanAt || 'SYNCING'}</div>
      </div>
      <div className="opportunity-intel-grid">
        <div><strong>{opportunities.length}</strong><span>Opportunities tracked</span></div>
        <div><strong>{acceptedTasks}</strong><span>Accepted actions</span></div>
        <div><strong>{declinedTasks}</strong><span>Declined actions</span></div>
        <div><strong>{state?.dailyEarnings?.toFixed ? `GBP ${state.dailyEarnings.toFixed(2)}` : 'GBP 0.00'}</strong><span>Daily outcome</span></div>
      </div>
      <div className="opportunity-intel-notes">
        <p>Targets: app micro-SaaS, digital asset licensing, workflow automation jobs, and low-risk market arbitrage scans.</p>
      </div>
    </section>

    <section id="feature-finance" className="neo-feature-row">
      <div className="glass-panel"><RevenueEngine state={state} /></div>
      <div className="glass-panel"><ProfitChart state={state} /></div>
    </section>

    <section id="feature-chain" className="neo-feature-row">
      <div className="glass-panel"><BlockchainPanel state={state} /></div>
      <div className="glass-panel"><WalletCommand /></div>
    </section>

    <section className="neo-feature-row">
      <div className="glass-panel" id="feature-engineering">
        <h2>Engineering Workbench</h2>
        <p>Create build/deploy jobs with mandatory review before submit.</p>
        <div className="core-row">
          <button onClick={() => { setTaskTitle('Build: new client application'); setTaskDetails('Build objective, architecture notes, expected outputs.'); }}>Draft Build Job</button>
          <button onClick={() => { setTaskTitle('Deploy: reviewed production update'); setTaskDetails('Deploy plan with rollback, smoke checks, and validation notes.'); }}>Draft Deploy Job</button>
          <button onClick={() => setTaskDetails('Review checklist: tests, static checks, diff preview, deploy notes')}>Insert Review Checklist</button>
          <button onClick={() => invokeMenuTask({ id: 'self-improve', title: 'Self improvement proposal', owner: 'updater', sectionId: 'feature-engineering', status: 'online' })}>Request Self-Improvement Plan</button>
        </div>
        <div className="task-preview">
          <label>Pre-submit preview</label>
          <textarea value={taskPreview || `${taskTitle}\n${taskDetails}`} onChange={(e) => setTaskPreview(e.target.value)} rows={5} />
        </div>
      </div>
      <div className="glass-panel"><MediaVaultPanel state={state} /></div>
    </section>

    <section className="glass-panel">
      <div className="panel-title">
        <div>
          <h2>Device + Internet Integrations</h2>
          <span>Direct control channels and enhancement pathways</span>
        </div>
      </div>
      <div className="core-row">
        <button onClick={() => connectIntegration('bluetooth')}>Control Bluetooth Devices</button>
        <button onClick={() => connectIntegration('nfc')}>Control NFC Devices</button>
        <button onClick={() => connectIntegration('peer')}>Connect Ziggy-to-Ziggy</button>
        <button onClick={() => runDeviceAction('diagnostics')}>Run Device Diagnostics</button>
        <button onClick={() => runDeviceAction('repair')}>Run Repair Workflow</button>
        <button onClick={() => runDeviceAction('upgrade-plan')}>Generate Upgrade Plan</button>
        <button onClick={() => invokeMenuTask({ id: 'plugins', title: 'Open-source plugin expansion', owner: 'installer', sectionId: 'feature-engineering', status: 'online' })}>Request Plugin Expansion</button>
      </div>
      <div className="bluetooth-grid">
        {(bluetooth?.outputs || []).length ? (bluetooth.outputs as any[]).map((out: any, idx: number) => (
          <button key={`${out?.name || 'output'}-${idx}`} onClick={() => selectBluetoothOutput(out?.name)}>
            {out?.name}{bluetooth?.selectedOutput === out?.name ? ' (selected)' : ''}
          </button>
        )) : <span>No Bluetooth outputs discovered yet.</span>}
      </div>
    </section>

    <section id="feature-mind" className="neo-feature-row">
      <div className="glass-panel"><MemoryCore state={state} /></div>
      <div className="glass-panel"><BrainPanel /></div>
    </section>

    <section className="neo-feature-row">
      <div className="glass-panel"><AgentNetwork state={state} /></div>
      <div className="glass-panel" id="feature-console"><CognitiveConsole /></div>
    </section>

    <section className="glass-panel task-stack">
      <h2>Task Operations</h2>
      <form onSubmit={createTask} className="task-form">
        <input value={taskTitle} onChange={event => setTaskTitle(event.target.value)} placeholder="Task title" />
        <input value={taskDetails} onChange={event => setTaskDetails(event.target.value)} placeholder="Editable task details / request" />
        <button>Propose</button>
      </form>
      <div className="task-list">
        {tasks.map(task => <div className="task" key={task.id}><div><strong>{task.title}</strong><small>{task.ownerName} · {task.status}</small></div>{task.status === 'proposed' && <div className="task-action-buttons"><button onClick={() => runCommand(`/api/tasks/${task.id}/decision`, { accepted: true }).then(() => announce('Task accepted.'))}>Accept</button><button onClick={() => runCommand(`/api/tasks/${task.id}/decision`, { accepted: false }).then(() => announce('Task declined.'))}>Decline</button></div>}</div>)}
      </div>
    </section>

    {showSettings && <div className="settings-container"><SettingsPanel onClose={() => setShowSettings(false)} /></div>}

    <form className="glass-command" onSubmit={runTextCommand}>
      <input value={commandText} onChange={e => setCommandText(e.target.value)} placeholder="Type to Ziggy: commands and chat both work here..." />
      <button type="button" className={`voice-button ${listening ? 'listening' : ''}`} onClick={startListening} disabled={runningCommand}>
        {listening ? 'Listening…' : 'Speak'}
      </button>
      <button disabled={runningCommand}>{runningCommand ? '...' : 'Send'}</button>
    </form>

    <GlassReplies initial={replies} />
  </main>;
}
