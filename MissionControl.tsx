import React, { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { quirkyPhrase, speak } from '../voice';
import { spokenButtonLine } from '../quirky';
import CoreVisualization from './CoreVisualization';
import GlassReplies from './GlassReplies';
import SettingsPanel from './SettingsPanel';
import AgentHeader from './AgentHeader';
import AgentControls from './AgentControls';
import StatsCards from './StatsCards';
import MissionControl from './MissionControl';
import OpportunityScanner from './OpportunityScanner';
import BlockchainPanel from './BlockchainPanel';
import WalletCommand from './WalletCommand';
import CognitiveConsole from './CognitiveConsole';
import AgentNetwork from './AgentNetwork';
import BrainPanel from './BrainPanel';
import SettingsPage from '../pages/SettingsPage';
import RevenueEngine from './RevenueEngine';
import MemoryCore from './MemoryCore';
import ProfitChart from './ProfitChart';

type Task = { id: string; title: string; details: string; owner: string; ownerName: string; valueGBP: number; status: string };
type Agent = { id: string; name: string; status: string };

export default function Dashboard() {
  const [state, setState] = useState<any>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [message, setMessage] = useState('Welcome to the real-time command deck.');
  const [taskTitle, setTaskTitle] = useState('');
  const [listening, setListening] = useState(false);
  const [replies, setReplies] = useState<string[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [telemetryExtra, setTelemetryExtra] = useState<any>({});
  const [crypto, setCrypto] = useState<any>({});
  const [featureSummary, setFeatureSummary] = useState<any>(null);
  const [brainSummary, setBrainSummary] = useState<any>(null);
  const [ziggyStatus, setZiggyStatus] = useState<any>(null);
  const [cognitiveState, setCognitiveState] = useState<any>(null);
  const [showSettingsPage, setShowSettingsPage] = useState(false);

  const apiHeaders = () => {
    const token = sessionStorage.getItem('ziggy_operator_token');
    return { 'Content-Type': 'application/json', ...(token ? { 'X-Ziggy-Token': token } : {}) };
  };

  const refresh = useCallback(async () => {
    const [stateResult, taskResult, agentResult, telemetryResult, cryptoResult, brainSummaryResult, featureSummaryResult, ziggyStatusResult, cognitiveStateResult] = await Promise.all([
      fetch('/api/agent/state'),
      fetch('/api/tasks'),
      fetch('/api/agents'),
      fetch('/api/telemetry'),
      fetch('/api/crypto'),
      fetch('/api/brain/summary'),
      fetch('/api/features/summary'),
      fetch('/api/ziggy/status'),
      fetch('/api/agent/cognitive-state'),
    ]);
    if (stateResult.ok) setState(await stateResult.json());
    if (taskResult.ok) setTasks((await taskResult.json()).tasks);
    if (agentResult.ok) setAgents((await agentResult.json()).agents);
    if (telemetryResult.ok) setTelemetryExtra(await telemetryResult.json());
    if (cryptoResult.ok) setCrypto(await cryptoResult.json());
    if (brainSummaryResult.ok) setBrainSummary(await brainSummaryResult.json());
    if (featureSummaryResult.ok) setFeatureSummary(await featureSummaryResult.json());
    if (ziggyStatusResult.ok) setZiggyStatus(await ziggyStatusResult.json());
    if (cognitiveStateResult.ok) setCognitiveState(await cognitiveStateResult.json());
  }, []);

  useEffect(() => { refresh(); const timer = window.setInterval(refresh, 10000); return () => clearInterval(timer); }, [refresh]);

  const announce = (text: string) => { const voiced = spokenButtonLine(text, `dashboard:${text}`); setMessage(voiced); speak(voiced); setReplies(r => [voiced, ...r].slice(0, 6)); };
  const command = async (path: string, body: object = {}) => {
    const result = await fetch(path, { method: 'POST', headers: apiHeaders(), body: JSON.stringify(body) });
    const data = await result.json().catch(() => ({}));
    if (!result.ok) throw new Error(data.detail || `Command failed (${result.status})`);
    await refresh();
    return data;
  };

  const run = async (path: string, body: object = {}) => {
    try { const data = await command(path, body); announce(data.reply || quirkyPhrase()); }
    catch (error: any) { announce(`Command held: ${error.message}`); }
  };

  const createTask = async (event: FormEvent) => {
    event.preventDefault();
    if (!taskTitle.trim()) return;
    await run('/api/tasks', { title: taskTitle, owner: 'scout' });
    setTaskTitle('');
  };

  const voiceIntent = async (transcript: string) => {
    const text = transcript.toLowerCase();
    // Expanded intent mapping with many synonyms and permutations
    const contains = (words: string[]) => words.every(w => text.includes(w));

    if (contains(['wake']) || contains(['start','agent'])) return run('/api/voice/command', { intent: 'wake' });
    if (contains(['pause']) || contains(['stop','agent'])) return run('/api/voice/command', { intent: 'pause' });
    if (contains(['think']) || contains(['analyse']) || contains(['analyze'])) return run('/api/voice/command', { intent: 'tick' });
    if (contains(['status']) || contains(['telemetry'])) return run('/api/voice/command', { intent: 'status' });

    // Task controls (many synonyms)
    const acceptSyn = ['accept','approve','ok','okay','do it','go ahead','affirm','yes'];
    const rejectSyn = ['reject','decline','no','nah','cancel'];
    const acceptMatch = acceptSyn.some(s => text.includes(s));
    const rejectMatch = rejectSyn.some(s => text.includes(s));
    const latestTask = tasks.find(item => item.status === 'proposed');
    if (acceptMatch && latestTask) return run(`/api/tasks/${latestTask.id}/decision`, { accepted: true });
    if (rejectMatch && latestTask) return run(`/api/tasks/${latestTask.id}/decision`, { accepted: false });

    // Create task variations
    if (text.includes('create task') || text.includes('new task') || text.includes('make task') || text.includes('add task')) {
      const title = transcript.replace(/.*(?:create|new|make|add) task/i, '').trim() || 'Voice-created mission';
      return run('/api/tasks', { title, owner: 'scout' });
    }

    // HUD / UI controls
    const hudColors = ['pink','blue','green','red','purple','teal','orange','yellow'];
    for (const c of hudColors) {
      if (text.includes('hud') && text.includes(c)) {
        document.documentElement.style.setProperty('--hud-accent', c === 'pink' ? '#ff66b2' : c === 'blue' ? '#4aa3ff' : c === 'green' ? '#2ecc71' : c === 'red' ? '#ff5858' : c === 'purple' ? '#9b59b6' : c === 'teal' ? '#1abc9c' : c === 'orange' ? '#e67e22' : '#f1c40f');
        return announce(`HUD set to ${c}.`);
      }
    }

    // Core position and UI movement
    if (contains(['move','core','bottom']) || text.includes('move the cognitive core to the bottom')) {
      announce('Preparing layout change: move core to bottom. Preview ready — say "accept" to apply.');
      return;
    }

    // Installer / update requests
    if (text.includes('install') || text.includes('update') || text.includes('upgrade')) {
      announce('I can prepare an installer or updater. Confirm by saying "accept" to proceed.');
      return;
    }

    // Connectivity
    if (text.includes('bluetooth')) { run('/api/connections/bluetooth', {}); return announce('Attempting Bluetooth discovery.'); }
    if (text.includes('nfc')) { run('/api/connections/nfc', {}); return announce('Checking NFC channel.'); }
    if (text.includes('ziggy to ziggy') || text.includes('connect ziggy')) { run('/api/connections/peer', {}); return announce('Initiating Ziggy-to-Ziggy handshake.'); }

    // Crypto and market queries
    if (text.includes('price') || text.includes('crypto') || text.includes('gas')) { announce('Displaying live crypto HUD.'); return; }

    // Generic command execution
    const actionVerbs = ['run','execute','do','perform','start'];
    const actionTargets = ['task','job','process','mission'];
    if (actionVerbs.some(v => text.includes(v)) && actionTargets.some(t => text.includes(t))) {
      announce('Executing requested action.');
      return;
    }

    try {
      const res = await fetch('/api/command/execute', { method: 'POST', headers: apiHeaders(), body: JSON.stringify({ text: transcript }) });
      const data = await res.json();
      announce(data.reply || quirkyPhrase());
    } catch {
      const chat = await fetch('/api/ziggy/chat', { method: 'POST', headers: apiHeaders(), body: JSON.stringify({ message: transcript }) });
      const payload = await chat.json().catch(() => ({}));
      announce(payload.reply || payload.response || quirkyPhrase());
    }
  };

  const startListening = () => {
    const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Recognition) return announce('Speech recognition is unavailable in this browser.');
    const recognition = new Recognition();
    recognition.lang = 'en-GB'; recognition.interimResults = false; recognition.maxAlternatives = 1;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (event: any) => voiceIntent(event.results[0][0].transcript);
    recognition.start();
  };

  const telemetry = state?.alchemyTelemetry || {};
  const proposed = tasks.filter(task => task.status === 'proposed').length;
  const isAgentRunning = state?.isAgentRunning ?? false;
  const statusText = isAgentRunning ? 'ACTIVE' : 'PAUSED';
  const agentStatus = useMemo(() => agents.length ? `${agents.length} specialist agents ready` : 'Loading agents', [agents]);

  return <main className="hud-shell" style={{ position: 'relative', minHeight: '100vh' }}>
    <div className="nebula" />
    <header className="topbar">
      <div><p className="eyebrow">ZIGGYMAX // LIVE OPERATIONS</p><h1>COMMAND <span>DECK</span></h1></div>
      <div className="operator"><span className={`status-dot ${state?.aiAvailable ? 'on' : 'off'}`} /> {statusText} · {agentStatus}</div>
    </header>

    <AgentHeader state={state} />

    <section className="hero panel core-hud">
      <div className="hero-copy">
        <p className="eyebrow">Cognitive signal</p>
        <h2>{message}</h2>
        <p>Real-time analytics, operator-approved tasks, and live network telemetry in one controlled surface.</p>
        <div className="hero-actions">
          <button className="primary" onClick={() => run('/api/agent/wake')}>Wake Ziggy</button>
          <button onClick={() => run('/api/agent/tick')}>Think now</button>
          <button onClick={() => run('/api/agent/toggle-running')}>Toggle cycle</button>
          <button className={listening ? 'listening' : ''} onClick={startListening}>{listening ? 'Listening…' : 'Voice command'}</button>
          <button onClick={() => setShowSettings(s => !s)}>Settings</button>
        </div>
      </div>
      <div className="core-panel">
        <CoreVisualization state={cognitiveState || state} speechText={message} cpuTemp={telemetry.cpuTemp || 40} cpuLoad={telemetry.cpuLoad || 0.2} featurePoles={proposed} thoughtPulse={ziggyStatus?.last_event || cognitiveState?.last_event || message} />
      </div>
    </section>

    <StatsCards state={state} />

    <section className="dashboard-grid">
      <div className="dashboard-left">
        <AgentControls state={state} refresh={refresh} />
        <MissionControl state={state} />
        <OpportunityScanner state={state} />
        <MemoryCore state={state} />
        <BrainPanel />
      </div>
      <div className="dashboard-right">
        <BlockchainPanel state={state} />
        <WalletCommand />
        <RevenueEngine state={state} />
        <ProfitChart state={state} />
        <AgentNetwork state={state} />
        <section className="panel system-insights-panel">
          <div className="panel-title">
            <div>
              <h2>⚙️ System Insights</h2>
              <span>Feature and brain telemetry</span>
            </div>
          </div>
          <div className="insights-grid">
            <div className="insight-card">
              <h3>Feature Services</h3>
              <pre>{featureSummary ? JSON.stringify(featureSummary, null, 2) : 'Loading...'}</pre>
            </div>
            <div className="insight-card">
              <h3>Brain Status</h3>
              <pre>{brainSummary ? JSON.stringify(brainSummary, null, 2) : 'Loading...'}</pre>
            </div>
            <div className="insight-card">
              <h3>Ziggy Status</h3>
              <pre>{ziggyStatus ? JSON.stringify(ziggyStatus, null, 2) : 'Loading...'}</pre>
            </div>
          </div>
        </section>
        <section className="panel task-panel">
          <div className="panel-title">
            <div>
              <h2>🧾 Operator Task Flow</h2>
              <span>Approval, review, and delivery</span>
            </div>
          </div>
          <form onSubmit={createTask}>
            <input value={taskTitle} onChange={event => setTaskTitle(event.target.value)} placeholder="Create an externally sourced task" />
            <button className="primary">Propose task</button>
          </form>
          <div className="task-list">
            {tasks.length ? tasks.map(task => <div className="task" key={task.id}><div><strong>{task.title}</strong><small>{task.ownerName} · {task.status}</small></div>{task.status === 'proposed' && <div className="task-action-buttons"><button onClick={() => run(`/api/tasks/${task.id}/decision`, { accepted: true })}>Accept</button><button onClick={() => run(`/api/tasks/${task.id}/decision`, { accepted: false })}>Reject</button></div>}</div>) : <p>No pending tasks. Create one or use “create task …” by voice.</p>}
          </div>
        </section>
        <section className="panel console-panel">
          <div className="panel-title">
            <div>
              <h2>🧠 Operator Console</h2>
              <span>Human / AI collaboration</span>
            </div>
          </div>
          <CognitiveConsole />
        </section>
      </div>
    </section>

    {showSettings && <div className="settings-container"><SettingsPanel onClose={() => setShowSettings(false)} /></div>}
    {showSettingsPage && <div className="settings-container"><div className="settings-modal"><button className="close-panel" onClick={() => setShowSettingsPage(false)}>Close</button><SettingsPage /></div></div>}

    <footer className="dashboard-footer">Voice vocabulary: wake, pause, think, status, create task, accept, reject. <button onClick={() => announce(quirkyPhrase())}>Ziggy quip</button> <button onClick={() => setShowSettingsPage(true)}>Open Control Centre</button></footer>

    <GlassReplies initial={replies} />
  </main>;
}
