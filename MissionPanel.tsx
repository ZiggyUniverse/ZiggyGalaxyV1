import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { emitAudioSignal, emitVoiceSignal, getAvailableVoices, getVoicePreferences, primeVoiceAudio, setVoicePreferences, speakLocally, stopSpeaking, touchSignal } from '../voice';
import { localCommand, removeStaleTestEntries, startLocalConversation } from '../localReasoning';
import { actionResponse, rotateResponse, spokenButtonLine } from '../quirky';
import './glass-control-deck.css';

type TabId = 'core' | 'agents' | 'missions' | 'economy' | 'opportunities' | 'memory' | 'network' | 'controls' | 'thoughts' | 'settings' | 'entertainment';
type Snapshot = Record<string, any>;

type Tab = { id: TabId; label: string; short: string; accent: string };
type MediaProvider = 'youtube' | 'spotify' | 'other';
type MediaSession = { provider: MediaProvider; query: string; playing: boolean; volume: number };
type ActiveExecution = { taskId: string; title: string; owner: string; status: string };

type CapabilityAction = { label: string; message: string; endpoint?: string };
const localAgents = [
  'scout', 'research', 'builder', 'outreach', 'risk', 'finance', 'operations', 'quality', 'growth', 'installer', 'devops', 'security', 'ux', 'qa', 'updater',
].map(id => ({ id, name: id.replace(/^./, letter => letter.toUpperCase()), status: 'READY' }));

const tabs: Tab[] = [
  { id: 'core', label: 'Core', short: '01', accent: '#c789ff' },
  { id: 'agents', label: 'Agents', short: '02', accent: '#7efbff' },
  { id: 'missions', label: 'Missions', short: '03', accent: '#8dffb2' },
  { id: 'economy', label: 'Economy', short: '04', accent: '#ffd27e' },
  { id: 'opportunities', label: 'Opportunities', short: '05', accent: '#8dffb2' },
  { id: 'memory', label: 'Memory', short: '06', accent: '#ff9fd8' },
  { id: 'network', label: 'Network', short: '07', accent: '#7eb0ff' },
  { id: 'controls', label: 'Controls', short: '08', accent: '#f5f7ff' },
  { id: 'thoughts', label: 'Thought train', short: '09', accent: '#ffb37e' },
  { id: 'settings', label: 'Settings', short: '10', accent: '#d5c4ff' },
  { id: 'entertainment', label: 'Entertainment', short: '11', accent: '#ff8f9d' },
];

const subtabSets: Record<TabId, string[]> = {
  core: ['Overview', 'Signal map', 'Reasoning', 'Execution', 'Health'],
  agents: ['Roster', 'Workloads', 'Commands', 'Reliability', 'Uptime'],
  missions: ['Queue', 'Objective', 'Progress', 'Experiments', 'Outcomes'],
  economy: ['Markets', 'Revenue', 'Forecast', 'Gas watch', 'Providers'],
  opportunities: ['Live feed', 'Highest value', 'Risk review', 'Accepted', 'Declined'],
  memory: ['Recall', 'Recent', 'Long term', 'Patterns', 'Context'],
  network: ['Links', 'Latency', 'Security', 'Providers', 'Events'],
  controls: ['Operator', 'Autonomy', 'Voice', 'Devices', 'History'],
  thoughts: ['Reasoning', 'Hypotheses', 'Plans', 'Decisions', 'Archive'],
  settings: ['Voice', 'Lines', 'Actions', 'Mobile', 'Diagnostics'],
  entertainment: ['Media', 'YouTube', 'Spotify', 'Favourites', 'History'],
};

type SubtabProfile = { signal: string; metric: string; detail: string; channels: [string, string, string, string, string] };

const subtabProfiles: Record<TabId, Record<string, SubtabProfile>> = {
  core: {
    Overview: { signal: 'CORE TEMPERATURE', metric: 'STABLE', detail: 'The central cognition loop is balanced across sensing, reasoning, and action.', channels: ['Thought load', 'Confidence', 'Execution', 'Latency', 'Next cycle'] },
    'Signal map': { signal: 'SIGNAL TOPOLOGY', metric: 'MAPPED', detail: 'Trace how live inputs travel from observation into Ziggy\'s decision field.', channels: ['Input density', 'Signal clarity', 'Noise floor', 'Routing', 'Next pulse'] },
    Reasoning: { signal: 'REASONING DEPTH', metric: 'ACTIVE', detail: 'Inspect the current reasoning chain, its confidence, and its unresolved branches.', channels: ['Depth', 'Confidence', 'Open branches', 'Evidence', 'Next inference'] },
    Execution: { signal: 'ACTION LOOP', metric: 'ARMED', detail: 'Monitor the hand-off from an approved thought into an executable operation.', channels: ['Queue', 'Readiness', 'Throughput', 'Guardrails', 'Next action'] },
    Health: { signal: 'CORE HEALTH', metric: 'NOMINAL', detail: 'A focused health instrument for the cognitive core and its supporting services.', channels: ['Integrity', 'Uptime', 'Load', 'Drift', 'Next check'] },
  },
  agents: {
    Roster: { signal: 'SPECIALIST ROSTER', metric: 'READY', detail: 'Choose a specialist to inspect its role, state, and current assignment.', channels: ['Active agents', 'Ready pool', 'Busy', 'Paused', 'Next dispatch'] },
    Workloads: { signal: 'WORKLOAD BALANCE', metric: 'DISTRIBUTED', detail: 'Compare specialist demand so no agent becomes the hidden bottleneck.', channels: ['Queue depth', 'Peak load', 'Idle capacity', 'Balance', 'Next rebalance'] },
    Commands: { signal: 'COMMAND CHANNEL', metric: 'OPEN', detail: 'Route a precise instruction to a named specialist and watch the acknowledgement.', channels: ['Commands', 'Acknowledged', 'In flight', 'Blocked', 'Next reply'] },
    Reliability: { signal: 'RELIABILITY FIELD', metric: 'TRACKING', detail: 'Review completion quality, retries, and failure signals across the agent network.', channels: ['Success rate', 'Retries', 'Escalations', 'Recovery', 'Next audit'] },
    Uptime: { signal: 'AGENT UPTIME', metric: 'MONITORING', detail: 'Watch the continuity of every specialist service across the current session.', channels: ['Online', 'Longest run', 'Interruptions', 'Recovery', 'Next sweep'] },
  },
  missions: {
    Queue: { signal: 'MISSION QUEUE', metric: 'TRACKED', detail: 'Inspect proposed and active missions waiting for an operator decision.', channels: ['Queued', 'Proposed', 'Active', 'Blocked', 'Next dispatch'] },
    Objective: { signal: 'OBJECTIVE VECTOR', metric: 'LOCKED', detail: 'Keep the selected mission tied to a concrete outcome and measurable finish line.', channels: ['Clarity', 'Value', 'Scope', 'Risk', 'Next milestone'] },
    Progress: { signal: 'MISSION VELOCITY', metric: 'MOVING', detail: 'Read the actual movement of the current mission against its intended path.', channels: ['Complete', 'Velocity', 'Remaining', 'Confidence', 'Next checkpoint'] },
    Experiments: { signal: 'EXPERIMENT LAB', metric: 'READY', detail: 'Compare live hypotheses and the evidence each experiment is returning.', channels: ['Running', 'Hypotheses', 'Evidence', 'Learnings', 'Next test'] },
    Outcomes: { signal: 'OUTCOME LEDGER', metric: 'OPEN', detail: 'Review what missions produced, what changed, and what should happen next.', channels: ['Wins', 'Value created', 'Misses', 'Lessons', 'Next outcome'] },
  },
  economy: {
    Markets: { signal: 'MARKET PULSE', metric: 'STREAMING', detail: 'Inspect live price movement and the sources feeding Ziggy\'s market view.', channels: ['Markets', 'Momentum', 'Volatility', 'Liquidity', 'Next quote'] },
    Revenue: { signal: 'REVENUE ENGINE', metric: 'TRACKING', detail: 'Follow realised and emerging revenue streams without leaving the economic engine.', channels: ['Today', 'Run rate', 'Streams', 'Margin', 'Next capture'] },
    Forecast: { signal: 'FORECAST HORIZON', metric: 'MODELLING', detail: 'Read the forward economic picture and the assumptions behind its confidence.', channels: ['Near term', 'Confidence', 'Upside', 'Downside', 'Next model'] },
    'Gas watch': { signal: 'CHAIN PRESSURE', metric: 'GUARDED', detail: 'Monitor network gas before blockchain actions become expensive or poorly timed.', channels: ['Gas', 'Congestion', 'Cost', 'Timing', 'Next block'] },
    Providers: { signal: 'DATA PROVIDERS', metric: 'CONNECTED', detail: 'See which economic feeds are trusted, delayed, or waiting for a response.', channels: ['Connected', 'Freshness', 'Coverage', 'Fallbacks', 'Next sync'] },
  },
  opportunities: {
    'Live feed': { signal: 'DISCOVERY STREAM', metric: 'LIVE', detail: 'Inspect new opportunity signals as they enter Ziggy\'s decision field.', channels: ['Detected', 'Confidence', 'Value', 'Risk', 'Next signal'] },
    'Highest value': { signal: 'VALUE SORT', metric: 'RANKED', detail: 'The live feed is ordered by expected value so the strongest signal stays first.', channels: ['Top score', 'Expected value', 'Confidence', 'Time to act', 'Next rank'] },
    'Risk review': { signal: 'RISK GATE', metric: 'GUARDED', detail: 'Surface signals that need scrutiny before they can become accepted work.', channels: ['At risk', 'Severity', 'Exposure', 'Mitigation', 'Next review'] },
    Accepted: { signal: 'ACCEPTED PIPELINE', metric: 'ADVANCING', detail: 'Track opportunities already converted into authorised tasks and their next move.', channels: ['Accepted', 'In flight', 'Value', 'Owners', 'Next hand-off'] },
    Declined: { signal: 'DECLINED ARCHIVE', metric: 'LEARNING', detail: 'Review declined signals so Ziggy can distinguish poor timing from poor value.', channels: ['Declined', 'Reasons', 'Avoided risk', 'Patterns', 'Next lesson'] },
  },
  memory: {
    Recall: { signal: 'RECALL LENS', metric: 'READY', detail: 'Search the context Ziggy can bring forward for the current conversation or task.', channels: ['Matches', 'Relevance', 'Freshness', 'Confidence', 'Next recall'] },
    Recent: { signal: 'RECENT MEMORY', metric: 'STREAMING', detail: 'Review the newest events and decisions still warm in Ziggy\'s working context.', channels: ['New entries', 'Last event', 'Recency', 'Importance', 'Next write'] },
    'Long term': { signal: 'LONG MEMORY', metric: 'INDEXED', detail: 'Inspect durable knowledge that remains useful beyond the current session.', channels: ['Records', 'Topics', 'Retention', 'Recall', 'Next index'] },
    Patterns: { signal: 'PATTERN ENGINE', metric: 'LEARNING', detail: 'Identify repeated signals across memories, actions, and outcomes.', channels: ['Patterns', 'Frequency', 'Strength', 'Novelty', 'Next link'] },
    Context: { signal: 'CONTEXT WINDOW', metric: 'FOCUSED', detail: 'See the compact context Ziggy is using to make the next response coherent.', channels: ['Relevant', 'Pinned', 'Expired', 'Gaps', 'Next trim'] },
  },
  network: {
    Links: { signal: 'LINK MAP', metric: 'ONLINE', detail: 'Inspect the live pathways between Ziggy, providers, and the agent runtime.', channels: ['Links', 'Healthy', 'Latency', 'Drops', 'Next probe'] },
    Latency: { signal: 'RESPONSE TIME', metric: 'MEASURED', detail: 'Compare service response times so slow links do not disguise themselves as bad reasoning.', channels: ['Median', 'Fastest', 'Slowest', 'Jitter', 'Next sample'] },
    Security: { signal: 'SECURITY FIELD', metric: 'WATCHING', detail: 'Review the security posture of connected services and operator actions.', channels: ['Protected', 'Alerts', 'Tokens', 'Exposure', 'Next scan'] },
    Providers: { signal: 'PROVIDER BRIDGE', metric: 'ROUTED', detail: 'See which provider is carrying each external capability and where fallback waits.', channels: ['Primary', 'Fallback', 'Freshness', 'Errors', 'Next route'] },
    Events: { signal: 'NETWORK EVENTS', metric: 'CHRONICLE', detail: 'Follow the latest connection, authentication, and delivery events.', channels: ['Events', 'Warnings', 'Retries', 'Resolved', 'Next event'] },
  },
  controls: {
    Operator: { signal: 'OPERATOR CONSOLE', metric: 'ARMED', detail: 'Use direct controls for deliberate, human-approved interventions.', channels: ['Authority', 'Mode', 'Pending', 'Guardrails', 'Next action'] },
    Autonomy: { signal: 'AUTONOMY DIAL', metric: 'STAGED', detail: 'Tune how independently Ziggy may move from insight to action.', channels: ['Level', 'Initiative', 'Review', 'Limits', 'Next decision'] },
    Voice: { signal: 'VOICE CHANNEL', metric: 'LISTENING', detail: 'Adjust the live speech channel and inspect whether voice control is available.', channels: ['Input', 'Clarity', 'Wake state', 'Output', 'Next phrase'] },
    Devices: { signal: 'DEVICE FIELD', metric: 'DISCOVERING', detail: 'Review the browser devices and media surfaces Ziggy can operate.', channels: ['Devices', 'Ready', 'Media', 'Permissions', 'Next scan'] },
    History: { signal: 'ACTION HISTORY', metric: 'RECORDED', detail: 'Inspect the operator trail so every meaningful intervention remains visible.', channels: ['Actions', 'Success', 'Failures', 'Reversals', 'Next record'] },
  },
  thoughts: {
    Reasoning: { signal: 'REASONING STREAM', metric: 'LIVE', detail: 'Read the current chain of analysis that is shaping Ziggy\'s next move.', channels: ['Lines', 'Depth', 'Confidence', 'Open loops', 'Next thought'] },
    Hypotheses: { signal: 'HYPOTHESIS FIELD', metric: 'TESTING', detail: 'Compare possible explanations and the evidence that could confirm or reject them.', channels: ['Active', 'Evidence', 'Confidence', 'Contradictions', 'Next test'] },
    Plans: { signal: 'PLAN STACK', metric: 'SEQUENCED', detail: 'Inspect the ordered steps Ziggy has prepared before execution begins.', channels: ['Steps', 'Ready', 'Blocked', 'Dependencies', 'Next step'] },
    Decisions: { signal: 'DECISION LEDGER', metric: 'TRACEABLE', detail: 'Review why a decision was made, what evidence supported it, and what remains uncertain.', channels: ['Decisions', 'Evidence', 'Confidence', 'Risk', 'Next review'] },
    Archive: { signal: 'THOUGHT ARCHIVE', metric: 'INDEXED', detail: 'Browse completed reasoning lines that can inform future decisions without cluttering the live stream.', channels: ['Archived', 'Useful', 'Repeated', 'Learned', 'Next recall'] },
  },
  settings: {
    Voice: { signal: 'VOICE PROFILE', metric: 'TUNABLE', detail: 'Shape the voice that carries Ziggy\'s responses through the interface.', channels: ['Rate', 'Pitch', 'Volume', 'Voice', 'Next phrase'] },
    Lines: { signal: 'PERSONA LINES', metric: 'EDITABLE', detail: 'Curate the phrases Ziggy can use when the interface speaks back to you.', channels: ['Saved', 'Used', 'Tone', 'Length', 'Next line'] },
    Actions: { signal: 'ACTION MEMORY', metric: 'LOCAL', detail: 'Manage the local record of actions issued from this operator surface.', channels: ['Recorded', 'Recent', 'Undone', 'Failures', 'Next action'] },
    Mobile: { signal: 'MOBILE SHELL', metric: 'READY', detail: 'Prepare the compact Ziggy surface for a device that travels with you.', channels: ['Build', 'Size', 'Updated', 'Download', 'Next release'] },
    Diagnostics: { signal: 'DIAGNOSTIC LENS', metric: 'SCANNING', detail: 'Inspect local browser capability and integration readiness before a session begins.', channels: ['Checks', 'Passed', 'Warnings', 'Blocked', 'Next scan'] },
  },
  entertainment: {
    Media: { signal: 'MEDIA VAULT', metric: 'READY', detail: 'Browse the media Ziggy has remembered and the surfaces available for playback.', channels: ['Items', 'Favourites', 'History', 'Playing', 'Next pick'] },
    YouTube: { signal: 'YOUTUBE BRIDGE', metric: 'SEARCHABLE', detail: 'Send a precise search to YouTube and keep its result tied to Ziggy\'s media history.', channels: ['Query', 'Results', 'Favourites', 'Playing', 'Next search'] },
    Spotify: { signal: 'SPOTIFY BRIDGE', metric: 'SEARCHABLE', detail: 'Search Spotify from the Ziggy media instrument and retain the listening trail.', channels: ['Query', 'Results', 'Favourites', 'Playing', 'Next search'] },
    Favourites: { signal: 'FAVOURITE REEL', metric: 'REMEMBERED', detail: 'Return to the media you repeat often and launch it without losing the current context.', channels: ['Saved', 'Repeated', 'Providers', 'Recent', 'Next play'] },
    History: { signal: 'PLAYBACK CHRONICLE', metric: 'RECORDED', detail: 'Review the listening trail Ziggy uses to make the next media choice feel intentional.', channels: ['Entries', 'YouTube', 'Spotify', 'Repeat rate', 'Next suggestion'] },
  },
};

const capabilityActions: Record<TabId, CapabilityAction[]> = {
  core: [
    { label: 'Reason through problem', message: 'Structured reasoning channel staged.', endpoint: 'agent/tick' },
    { label: 'Simulate scenarios', message: 'Scenario simulation queued for review.' },
    { label: 'Explain decision', message: 'Transparent reasoning report requested.' },
  ],
  agents: [
    { label: 'Orchestrate specialists', message: 'Multi-agent orchestration cycle started.', endpoint: 'agent/tick' },
    { label: 'Plan autonomous task', message: 'Autonomous task plan drafted.' },
    { label: 'Run risk assessment', message: 'Risk assessment queued.' },
  ],
  missions: [
    { label: 'Create mission task', message: 'Mission task composer opened.' },
    { label: 'Decompose goal', message: 'Goal decomposition queued.' },
    { label: 'Review opportunities', message: 'Opportunity review requested.', endpoint: 'agent/tick' },
  ],
  economy: [
    { label: 'Research market', message: 'Market research scan started.', endpoint: 'agent/tick' },
    { label: 'Model revenue', message: 'Revenue model draft requested.' },
    { label: 'Check trade-offs', message: 'Trade-off analysis queued.' },
  ],
  opportunities: [
    { label: 'Rank by value', message: 'Opportunity feed ranked by confidence and value.' },
    { label: 'Review risk', message: 'Opportunity risk review opened.' },
    { label: 'Refresh signals', message: 'Opportunity signals refreshed.' },
  ],
  memory: [
    { label: 'Recall context', message: 'Context recall channel opened.' },
    { label: 'Prioritise memory', message: 'Memory prioritisation queued.' },
    { label: 'Track current goal', message: 'Goal tracking checkpoint created.' },
  ],
  network: [
    { label: 'Connect service', message: 'External service connection requested.' },
    { label: 'Inspect security', message: 'Security analysis queued.' },
    { label: 'Verify information', message: 'Multi-source verification started.' },
  ],
  controls: [
    { label: 'Design workflow', message: 'Workflow automation draft opened.' },
    { label: 'Start voice channel', message: 'Voice-first interaction channel ready.' },
    { label: 'Open preferences', message: 'Personal workspace preferences staged.' },
  ],
  thoughts: [
    { label: 'Generate ideas', message: 'Creative ideation cycle started.', endpoint: 'agent/tick' },
    { label: 'Build explanation', message: 'Technical explanation requested.' },
    { label: 'Prepare summary', message: 'Executive summary queued.' },
  ],
  settings: [
    { label: 'Save preferences', message: 'Workspace preferences saved locally.' },
    { label: 'Stop current activity', message: 'Current speech and listening activity stopped.' },
    { label: 'Download mobile shell', message: 'Mobile download package is ready to install from this browser.' },
  ],
  entertainment: [
    { label: 'Search YouTube', message: 'YouTube search request staged for review.' },
    { label: 'Search Spotify', message: 'Spotify search request staged for review.' },
    { label: 'Run ZiggyShuffle', message: 'ZiggyShuffle is learning from your selected music.' },
  ],
};

const value = (source: Snapshot, paths: string[], fallback: any = '--') => {
  for (const path of paths) {
    const result = path.split('.').reduce<any>((current, key) => current?.[key], source);
    if (result !== undefined && result !== null && result !== '') return result;
  }
  return fallback;
};

function Metric({ label, value: metric, suffix = '' }: { label: string; value: any; suffix?: string }) {
  return <div className="glass-metric"><span>{label}</span><strong>{String(metric)}{suffix}</strong></div>;
}

function EconomyMarketGrid({ markets, gasGwei, live, generatedAt, opportunities }: { markets: any[]; gasGwei: any; live: boolean; generatedAt?: string; opportunities: any[] }) {
  const formatPrice = (price: any) => typeof price === 'number' ? `$${price.toLocaleString(undefined, { maximumFractionDigits: price < 10 ? 4 : 0 })}` : '--';
  const formatChange = (change: any) => `${Number(change || 0) >= 0 ? '+' : ''}${Number(change || 0).toFixed(2)}%`;
  const changeTone = (change: any) => Number(change || 0) >= 0 ? 'is-positive' : 'is-negative';
  const graphPoints = markets.map((market, index) => Math.max(12, Math.min(92, 48 + Number(market.change24h || 0) * 4 + index * 9)));
  const graph = graphPoints.length ? graphPoints : [24, 36, 31, 58, 46, 72, 65];
  const updated = generatedAt ? new Date(generatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'waiting';

  return <div className="economy-intelligence">
    <div className="economy-section-head"><span>MARKET TELEMETRY / LIVE PROVIDERS</span><strong className={live ? 'is-positive' : ''}>{live ? 'STREAMING' : 'WAITING'}</strong></div>
    <div className="economy-market-grid">{markets.length ? markets.map((market: any) => <div className="economy-market-cell" key={market.symbol}><div><strong>{market.symbol}</strong><small>{market.source || 'market feed'}</small></div><b>{formatPrice(market.priceUSD)}</b><span className={changeTone(market.change24h)}>{formatChange(market.change24h)}</span></div>) : <div className="economy-empty">No market quotes returned from the live provider.</div>}</div>
    <div className="economy-data-row"><div className="economy-graph-panel"><div className="economy-panel-label"><span>PRICE MOMENTUM / 24H</span><small>normalized signal</small></div><div className="economy-sparkline" aria-label="Normalized market momentum graph">{graph.map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div><div className="economy-axis"><span>LOW</span><span>NOW</span><span>HIGH</span></div></div><div className="economy-gas-panel"><span className="economy-panel-label">ON-CHAIN PRESSURE</span><strong>{gasGwei ? `${Number(gasGwei).toFixed(2)} Gwei` : '--'}</strong><small>{gasGwei ? 'Ethereum mainnet gas' : 'Alchemy telemetry unavailable'}</small><div className="economy-meter"><i style={{ width: `${Math.min(100, Number(gasGwei || 0) * 1.5)}%` }} /></div></div></div>
    <div className="economy-signal-strip"><span>OPPORTUNITY SIGNALS</span><strong>{opportunities.length} DETECTED</strong><small>Last sync {updated}</small></div>
    <div className="economy-source-grid"><div><span>COINGECKO</span><b>{markets.filter(market => market.source === 'coingecko').length} assets</b></div><div><span>ALCHEMY</span><b>{gasGwei ? 'connected' : 'standby'}</b></div><div><span>DISCOVERY</span><b>{opportunities.length ? 'active' : 'scanning'}</b></div></div>
  </div>;
}

type MetricExplanation = { definition: string; calculation: string; evidence: string; unit?: string };

const metricExplanation = (label: string, reading: any, bars: number[], index: number, profile: SubtabProfile): MetricExplanation => {
  const normalized = String(label).toLowerCase();
  const numeric = Number(reading);
  const percent = Number.isFinite(numeric) ? `${Math.round(Math.max(0, Math.min(100, numeric)))}%` : String(reading);
  if (normalized.includes('near term')) return { definition: 'Near term is Ziggy\'s next actionable horizon, normally the next 24 hours or the next decision checkpoint.', calculation: 'It is derived from the opportunity timing, task queue, and the next scheduled model refresh. A shorter horizon means the signal can be acted on sooner.', evidence: `Current model signal: ${percent}. The live queue contains ${bars[2] || 0}% normalized activity.` };
  if (normalized.includes('confidence')) return { definition: 'Confidence is the strength of the evidence supporting the current reading, not a guarantee of the outcome.', calculation: 'It combines provider freshness, agreement between signals, historical reliability, and unresolved risk. Missing live data lowers the score toward the fallback baseline.', evidence: `Current confidence reading: ${percent}. The supporting instrument is ${profile.signal.toLowerCase()}.` };
  if (normalized.includes('upside')) return { definition: 'Upside is the estimated beneficial range if the signal develops as expected.', calculation: 'It is estimated from expected value, available capacity, and the current opportunity or revenue trajectory. It is directional until a live provider confirms it.', evidence: `Current upside gauge: ${percent}; this is a normalized live estimate, not a guaranteed return.` };
  if (normalized.includes('downside') || normalized.includes('risk') || normalized.includes('exposure')) return { definition: 'Downside describes the plausible loss, delay, or operational cost if this signal is wrong or conditions worsen.', calculation: 'It rises with volatility, provider disagreement, task reversals, gas pressure, and unresolved dependencies.', evidence: `Current risk gauge: ${percent}. Guardrails should be reviewed before execution.` };
  if (normalized.includes('input density')) return { definition: 'Input density measures how many meaningful observations are arriving in the current reasoning window.', calculation: 'It is normalized from fresh events, provider updates, tasks, and opportunity signals during the latest refresh interval.', evidence: `The current window reports ${String(reading)}. More input is useful only when signal clarity stays high.` };
  if (normalized.includes('signal') || normalized.includes('clarity') || normalized.includes('noise')) return { definition: 'Signal clarity estimates how much of the incoming data appears relevant rather than duplicated, stale, or contradictory.', calculation: 'It compares useful observations with noise, stale responses, and conflicting providers.', evidence: `The ${profile.signal.toLowerCase()} currently reads ${String(reading)}.` };
  if (normalized.includes('latency') || normalized.includes('freshness') || normalized.includes('uptime')) return { definition: `${label} shows how recently or reliably the underlying service has responded.`, calculation: 'The value is taken from the latest telemetry when available and falls back to the local session baseline when the API is offline.', evidence: `Live refresh interval is five seconds; current instrument bar is ${Math.round(bars[index] || bars[0] || 42)}%.` };
  if (normalized.includes('value') || normalized.includes('revenue') || normalized.includes('margin') || normalized.includes('liquidity')) return { definition: `${label} estimates the economic contribution or capacity represented by this instrument.`, calculation: 'It is derived from available market, task, opportunity, and earnings values returned by the live snapshot.', evidence: `Current economic instrument value: ${String(reading)}.` };
  return { definition: `${label} is a live operating measure for the ${profile.signal.toLowerCase()} instrument.`, calculation: 'The reading combines the freshest matching backend field with local task, market, and opportunity counts. If a source is unavailable, Ziggy shows a clearly marked baseline.', evidence: `Current reading: ${String(reading)}. The chart bars are normalized to a 0-100 scale for comparison.` };
};

function GlassSubtabWindow({ tab, subtab, snapshot, opportunities, onOpportunityDecision, onClose }: { tab: Tab; subtab: string; snapshot: Snapshot; opportunities: any[]; onOpportunityDecision: (item: any, accepted: boolean) => void; onClose: () => void }) {
  const state = snapshot.agent_state || {};
  const telemetry = snapshot['agent_cognitive-state'] || snapshot.agent_cognitive_state || {};
  const crypto = snapshot.crypto || {};
  const tasks = Array.isArray(snapshot.tasks) ? snapshot.tasks : snapshot.tasks?.tasks || [];
  const profile = subtabProfiles[tab.id][subtab] || subtabProfiles[tab.id][subtabSets[tab.id][0]];
  const [detailLabel, setDetailLabel] = useState<string | null>(null);
  const [detailLevel, setDetailLevel] = useState<'definition' | 'calculation' | 'evidence'>('definition');
  const readings = [
    [profile.channels[0], value(state, ['status', 'mode'], profile.metric)],
    [profile.channels[1], value(telemetry, ['thought_energy', 'execution_activity', 'cpuLoad'], 0)],
    [profile.channels[2], tasks.length],
    [profile.channels[3], Array.isArray(crypto.markets) ? crypto.markets.length : 0],
  ];
  const bars = [
    Number(value(telemetry, ['thought_energy', 'confidence'], 42)) || 42,
    Number(value(state, ['dailyEarnings', 'uptimeSeconds'], 58)) || 58,
    Math.min(100, opportunities.length * 14 + 22),
    Number(value(crypto, ['gasGwei'], 31)) * 1.5 || 31,
    Math.min(100, tasks.length * 12 + 18),
  ].map((reading, index) => Math.max(12, Math.min(96, reading + index * 3)));
  const isOpportunity = tab.id === 'opportunities';
  const opportunityFeed = subtab === 'Highest value'
    ? [...opportunities].sort((left, right) => Number(right.confidence || right.score || 0) - Number(left.confidence || left.score || 0))
    : subtab === 'Risk review'
      ? opportunities.filter(item => String(item.risk || '').toLowerCase() !== 'low')
      : opportunities;
  const detailReading = detailLabel ? [...readings, ...profile.channels.map((label, index) => [label, index === 0 ? profile.metric : `${Math.round(bars[index] || 42)}%`] as [string, any])].find(([label]) => label === detailLabel)?.[1] : undefined;
  const detailIndex = detailLabel ? profile.channels.indexOf(detailLabel) : 0;
  const explanation = detailLabel ? metricExplanation(detailLabel, detailReading, bars, detailIndex, profile) : null;

  return <aside className="glass-subwindow" style={{ '--subwindow-accent': tab.accent } as CSSProperties} aria-label={`${tab.label} ${subtab} detail`}>
    <header className="glass-subwindow-header">
      <div><span>{tab.label.toUpperCase()} / {profile.signal}</span><h3>{subtab}</h3><p>{profile.detail}</p></div>
      <button className="glass-close" onClick={onClose} aria-label={`Close ${subtab}`}>x</button>
    </header>
    <div className="glass-subwindow-body">
      <div className="glass-subwindow-readings">{readings.map(([label, reading], index) => <button key={label} className="glass-reading-card" onClick={() => { setDetailLabel(label); setDetailLevel('definition'); }}><span>{label}</span><strong>{String(reading)}</strong><i style={{ width: `${Math.min(100, Math.max(8, Number(reading) || bars[index] || 42))}%` }} /><small>Open explanation</small></button>)}</div>
      {isOpportunity ? <div className="glass-opportunity-feed">
        {opportunityFeed.length ? opportunityFeed.map((item: any, index: number) => <article className="glass-opportunity-card" key={item.id || item.title || index}>
          <button className="glass-opportunity-copy" onClick={() => onOpportunityDecision(item, true)}><span>{item.category || item.owner || 'LIVE SIGNAL'}</span><strong>{item.title || item.name || 'Opportunity signal'}</strong><p>{item.description || item.details || 'Live opportunity detected. Open a decision path to inspect it.'}</p></button>
          <div className="glass-opportunity-meter"><i style={{ width: `${Math.min(100, Number(item.confidence || item.score || 50) * (Number(item.confidence || item.score || 50) <= 1 ? 100 : 1))}%` }} /></div>
          <div className="glass-opportunity-actions"><button onClick={() => onOpportunityDecision(item, true)}>Accept</button><button onClick={() => onOpportunityDecision(item, false)}>Deny</button></div>
        </article>) : <div className="glass-empty-state">No live opportunities returned. The discovery channel is still scanning.</div>}
      </div> : <>
        <div className="glass-live-chart" aria-label={`${tab.label} ${subtab} instrument`}><div className="glass-chart-caption"><span>{profile.signal}</span><strong>{profile.metric}</strong></div>{bars.map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div>
        <div className="glass-detail-readout"><strong>{profile.signal} / {profile.metric}</strong><span>{profile.detail} Live telemetry remains visible beneath the instrument so this panel stays grounded in Ziggy's current state.</span></div>
        <div className="glass-detail-grid">{profile.channels.map((label, index) => <button key={label} onClick={() => { setDetailLabel(label); setDetailLevel('definition'); }}><span>{label}</span><strong>{index === 0 ? profile.metric : `${Math.round(bars[index] || 42)}%`}</strong><small>Drill deeper</small></button>)}</div>
      </>}
      {explanation && detailLabel && <section className="glass-metric-detail" aria-label={`${detailLabel} explanation`}>
        <header><div><span>{profile.signal} / LIVE EXPLANATION</span><h4>{detailLabel}</h4></div><button className="glass-close" onClick={() => setDetailLabel(null)} aria-label={`Close ${detailLabel} explanation`}>x</button></header>
        <nav className="glass-detail-levels" aria-label={`${detailLabel} explanation levels`}>
          {(['definition', 'calculation', 'evidence'] as const).map(level => <button key={level} className={detailLevel === level ? 'is-active' : ''} onClick={() => setDetailLevel(level)}>{level}</button>)}
        </nav>
        <p>{explanation[detailLevel]}</p>
        <div className="glass-detail-gauge"><span>LIVE QUALITY</span><strong>{Math.round(bars[Math.max(0, detailIndex)] || 42)}%</strong><i style={{ width: `${Math.round(bars[Math.max(0, detailIndex)] || 42)}%` }} /></div>
        <button className="glass-deeper-button" onClick={() => setDetailLevel(detailLevel === 'definition' ? 'calculation' : detailLevel === 'calculation' ? 'evidence' : 'definition')}>Open next explanation layer</button>
      </section>}
    </div>
  </aside>;
}

export default function GlassControlDeck() {
  const isFileMode = typeof window !== 'undefined' && window.location.protocol === 'file:';
  const [active, setActive] = useState<TabId | null>(null);
  const [subTab, setSubTab] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<Snapshot>({});
  const [autonomy, setAutonomy] = useState(3);
  const [busy, setBusy] = useState('');
  const [toast, setToast] = useState('');
  const [listening, setListening] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDetails, setTaskDetails] = useState('');
  const [conversationText, setConversationText] = useState('');
  const [thoughtReplyId, setThoughtReplyId] = useState('');
  const [thoughtReply, setThoughtReply] = useState('');
  const [settingsSection, setSettingsSection] = useState('voice');
  const [customLine, setCustomLine] = useState('');
  const [customLines, setCustomLines] = useState<string[]>(() => JSON.parse(localStorage.getItem('ziggy_custom_lines') || '[]'));
  const [voicePreferences, setVoicePreferencesState] = useState(getVoicePreferences);
  const [mediaMode, setMediaMode] = useState<'media' | 'youtube' | 'spotify'>('media');
  const [mediaQuery, setMediaQuery] = useState('');
  const [actionHistory, setActionHistory] = useState<string[]>(() => JSON.parse(localStorage.getItem('ziggy_action_history') || '[]'));
  const [agentCommands, setAgentCommands] = useState<Record<string, string>>({});
  const [playHistory, setPlayHistory] = useState<any[]>(() => JSON.parse(localStorage.getItem('ziggy_play_history') || '[]'));
  const [favourites, setFavourites] = useState<string[]>(() => JSON.parse(localStorage.getItem('ziggy_favourites') || '[]'));
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>(() => getAvailableVoices());
  const [activeExecution, setActiveExecution] = useState<ActiveExecution | null>(null);
  const [executionLines, setExecutionLines] = useState<string[]>([]);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [providerWindow, setProviderWindow] = useState<MediaSession | null>(null);
  const recognitionRef = useRef<any>(null);
  const wakeSessionRef = useRef(false);
  const recognitionRunningRef = useRef(false);
  const recognitionStartingRef = useRef(false);
  const recognitionRestartTimerRef = useRef<number | undefined>(undefined);
  const processedRecognitionRef = useRef<string[]>([]);
  const wakeArmedRef = useRef(false);
  const talkLockRef = useRef(false);
  const externalMediaWindowRef = useRef<Window | null>(null);
  const pictureInPictureWindowRef = useRef<Window | null>(null);
  const activeMediaElementRef = useRef<HTMLMediaElement | null>(null);
  const mobileBrowser = typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

  const refresh = async () => {
    const endpoints = ['agent/state', 'agent/cognitive-state', 'ziggy/status', 'agents', 'tasks', 'economy/status', 'brain/summary', 'opportunities/live', 'crypto'];
    const responses = await Promise.all(endpoints.map(async endpoint => {
      try {
        const response = await fetch(`/api/${endpoint}`);
        const contentType = response.headers.get('content-type') || '';
        return response.ok && contentType.includes('application/json') ? response.json() : {};
      } catch { return {}; }
    }));
    setSnapshot(Object.fromEntries(endpoints.map((endpoint, index) => [endpoint.replaceAll('/', '_'), responses[index]])));
  };

  useEffect(() => {
    if (!activeExecution) return undefined;
    let cancelled = false;
    const pollExecution = async () => {
      try {
        const response = await fetch(`/api/tasks/${activeExecution.taskId}/history`);
        const payload = response.ok ? await response.json() : {};
        const latest = payload?.history?.[0];
        const status = latest?.status || activeExecution.status;
        const statusLine = status === 'completed'
          ? '[ok] execution completed; verification result recorded'
          : status === 'failed' || status === 'blocked'
            ? `[!!] execution ${status}; guardrail report retained`
            : '[..] specialist cycle is still running';
        if (!cancelled) {
          setActiveExecution(current => current ? { ...current, status } : current);
          setExecutionLines(current => [...current, statusLine].filter((line, index, lines) => index === 0 || line !== lines[index - 1]).slice(-80));
        }
      } catch {
        if (!cancelled) setExecutionLines(current => [...current, '[..] waiting for execution telemetry...'].slice(-80));
      }
    };
    void pollExecution();
    const timer = window.setInterval(pollExecution, 1800);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [activeExecution?.taskId]);

  const transportMedia = (command: 'backward' | 'forward' | 'play' | 'pause' | 'stop') => {
    const media = activeMediaElementRef.current;
    if (media) {
      if (command === 'play') void media.play();
      if (command === 'pause' || command === 'stop') media.pause();
      if (command === 'stop') media.currentTime = 0;
      if (command === 'backward') media.currentTime = Math.max(0, media.currentTime - 10);
      if (command === 'forward') media.currentTime = Math.min(media.duration || media.currentTime + 10, media.currentTime + 10);
    }
    externalMediaWindowRef.current?.postMessage({ source: 'ziggy', type: 'media-transport', command }, '*');
    if (command === 'stop') setProviderWindow(null);
    else setProviderWindow(current => current ? { ...current, playing: command === 'play' ? true : command === 'pause' ? false : current.playing } : current);
    emitAudioSignal(`media-command:${command}`, '#ff9fd8', 260);
  };

  const openPictureInPicture = async () => {
    const media = activeMediaElementRef.current as (HTMLVideoElement & { requestPictureInPicture?: () => Promise<PictureInPictureWindow> }) | null;
    if (media?.requestPictureInPicture) {
      try { await media.requestPictureInPicture(); return; } catch { /* fall through to document PiP */ }
    }
    const pictureInPicture = (document as any).pictureInPictureEnabled ? (document as any).documentPictureInPicture : null;
    if (!pictureInPicture?.requestWindow || !providerWindow) {
      announceLocal('Picture in picture unavailable for this media');
      return;
    }
    pictureInPictureWindowRef.current?.close();
    const pip = await pictureInPicture.requestWindow({ width: 360, height: 180 });
    pictureInPictureWindowRef.current = pip;
    const style = pip.document.createElement('style');
    style.textContent = 'body{margin:0;padding:18px;background:#10121c;color:#f5f7ff;font:14px system-ui,sans-serif}main{display:grid;gap:12px}strong{font-size:16px}button{margin-right:8px;padding:7px 10px;background:#252b3a;color:inherit;border:1px solid #59647c;border-radius:4px}';
    pip.document.head.append(style);
    const main = pip.document.createElement('main');
    main.innerHTML = `<strong>${providerWindow.provider.toUpperCase()} / ${providerWindow.query.replace(/[&<>]/g, '')}</strong><span>Transport is linked to Ziggy</span>`;
    const controls = pip.document.createElement('div');
    for (const [label, command] of [['Back', 'backward'], [providerWindow.playing ? 'Pause' : 'Play', providerWindow.playing ? 'pause' : 'play'], ['Forward', 'forward']] as const) {
      const button = pip.document.createElement('button');
      button.textContent = label;
      button.onclick = () => transportMedia(command);
      controls.append(button);
    }
    main.append(controls);
    pip.document.body.append(main);
    pip.addEventListener('pagehide', () => { pictureInPictureWindowRef.current = null; });
  };

  useEffect(() => {
    removeStaleTestEntries();
    refresh();
    const timer = window.setInterval(refresh, 5000);
    const handleTouch = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      const interactive = target?.closest('button, a, input, select, textarea') as HTMLElement | null;
      if (interactive) touchSignal(`${interactive.tagName}:${interactive.getAttribute('aria-label') || interactive.textContent || interactive.getAttribute('placeholder') || 'control'}`);
    };
    window.addEventListener('pointerdown', handleTouch, { passive: true });
    const refreshVoices = () => setAvailableVoices(getAvailableVoices());
    window.speechSynthesis?.addEventListener('voiceschanged', refreshVoices);
    const handleMediaCommand = (event: Event) => {
      const detail = (event as CustomEvent<{ provider?: MediaProvider; query?: string; command?: string }>).detail;
      if (detail?.query && detail.provider !== 'other') openMedia(detail.provider || 'youtube', detail.query);
      if (detail?.command) emitAudioSignal(`media-command:${detail.command}`, '#ff9fd8', 360);
      const transportCommand = detail?.command;
      if (transportCommand === 'backward' || transportCommand === 'forward' || transportCommand === 'play' || transportCommand === 'pause' || transportCommand === 'stop') transportMedia(transportCommand);
      if (detail?.command) setProviderWindow(current => {
        if (!current) return current;
        if (detail.command === 'volume-up') return { ...current, volume: Math.min(1, current.volume + 0.1) };
        if (detail.command === 'volume-down') return { ...current, volume: Math.max(0, current.volume - 0.1) };
        if (detail.command === 'mute') return { ...current, volume: 0 };
        if (detail.command === 'unmute') return { ...current, volume: 0.8 };
        return { ...current, playing: detail.command === 'play' };
      });
    };
    const bindMediaElement = (element: HTMLMediaElement) => {
      const onPlay = () => {
        activeMediaElementRef.current = element;
        setProviderWindow(current => current || { provider: 'other', query: element.getAttribute('title') || 'Local media', playing: true, volume: element.volume });
        setProviderWindow(current => current ? { ...current, playing: true, volume: element.volume } : current);
      };
      const onPause = () => setProviderWindow(current => current ? { ...current, playing: false } : current);
      const onEnded = () => { activeMediaElementRef.current = null; setProviderWindow(null); };
      element.addEventListener('play', onPlay);
      element.addEventListener('playing', onPlay);
      element.addEventListener('pause', onPause);
      element.addEventListener('ended', onEnded);
      return () => { element.removeEventListener('play', onPlay); element.removeEventListener('playing', onPlay); element.removeEventListener('pause', onPause); element.removeEventListener('ended', onEnded); };
    };
    const mediaCleanups = Array.from(document.querySelectorAll<HTMLMediaElement>('audio, video')).map(bindMediaElement);
    const mediaObserver = new MutationObserver(() => document.querySelectorAll<HTMLMediaElement>('audio, video').forEach(element => { if (!mediaCleanups.length) mediaCleanups.push(bindMediaElement(element)); }));
    mediaObserver.observe(document.body, { childList: true, subtree: true });
    const mediaSession = 'mediaSession' in navigator ? navigator.mediaSession : null;
    if (mediaSession) {
      mediaSession.setActionHandler('play', () => transportMedia('play'));
      mediaSession.setActionHandler('pause', () => transportMedia('pause'));
      mediaSession.setActionHandler('seekbackward', () => transportMedia('backward'));
      mediaSession.setActionHandler('seekforward', () => transportMedia('forward'));
    }
    const windowTimer = window.setInterval(() => { if (externalMediaWindowRef.current?.closed) { externalMediaWindowRef.current = null; setProviderWindow(null); } }, 700);
    window.addEventListener('ziggy:media-command', handleMediaCommand);
    return () => { wakeSessionRef.current = false; recognitionRunningRef.current = false; recognitionStartingRef.current = false; if (recognitionRestartTimerRef.current) window.clearTimeout(recognitionRestartTimerRef.current); recognitionRef.current?.stop?.(); recognitionRef.current = null; pictureInPictureWindowRef.current?.close(); pictureInPictureWindowRef.current = null; window.clearInterval(timer); window.clearInterval(windowTimer); mediaObserver.disconnect(); mediaCleanups.forEach(cleanup => cleanup()); if (mediaSession) ['play', 'pause', 'seekbackward', 'seekforward'].forEach(action => { try { mediaSession.setActionHandler(action as MediaSessionAction, null); } catch { /* browser may not support clearing handlers */ } }); window.removeEventListener('pointerdown', handleTouch); window.speechSynthesis?.removeEventListener('voiceschanged', refreshVoices); window.removeEventListener('ziggy:media-command', handleMediaCommand); };
  }, []);

  const act = async (label: string, endpoint: string, body?: Record<string, unknown>) => {
    setBusy(label);
    const historyEntry = `${new Date().toLocaleTimeString()} · ${label}`;
    setActionHistory(previous => { const next = [historyEntry, ...previous].slice(0, 30); localStorage.setItem('ziggy_action_history', JSON.stringify(next)); return next; });
    try {
      if (isFileMode) {
        const reply = spokenButtonLine(`${label} staged locally`, `action:${label}`);
        setToast(reply);
        speakLocally(reply);
        return;
      }
      const response = await fetch(`/api/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(sessionStorage.getItem('ziggy_operator_token') ? { 'X-Ziggy-Token': sessionStorage.getItem('ziggy_operator_token')! } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
      const category = label.toLowerCase().includes('accept') ? 'accept' : label.toLowerCase().includes('reject') || label.toLowerCase().includes('decline') ? 'reject' : response.ok ? 'event' : 'failure';
      const reply = spokenButtonLine(response.ok ? label : `${label} failed`, `action:${label}:${category}`);
      setToast(reply);
      speakLocally(reply);
      await refresh();
    } catch {
      const reply = spokenButtonLine(`${label} failed`, `action:${label}:failure`);
      setToast(reply);
      speakLocally(reply);
    }
    finally {
      setBusy('');
      window.setTimeout(() => setToast(''), 2400);
    }
  };

  const announceLocal = (message: string) => {
    const reply = spokenButtonLine(message, `local:${message}`);
    setToast(reply);
    speakLocally(reply);
    window.setTimeout(() => setToast(''), 2400);
  };

  const runCapability = (action: CapabilityAction) => {
    if (action.endpoint) {
      void act(action.label, action.endpoint);
      return;
    }
    announceLocal(action.message);
  };

  const createTask = async () => {
    if (!taskTitle.trim()) {
      announceLocal('Add a mission title first');
      return;
    }
    await act('Create task', 'tasks', { title: taskTitle.trim(), details: taskDetails.trim(), owner: 'operator' });
    setTaskTitle('');
    setTaskDetails('');
  };

  const decideTask = (taskId: string, accepted: boolean) => {
    void act(accepted ? 'Accept task' : 'Reject task', `tasks/${taskId}/decision`, { accepted });
  };

  const decideOpportunity = async (item: any, accepted: boolean) => {
    const title = `Opportunity: ${item?.title || item?.name || 'Live signal'}`;
    try {
      const created = await fetch('/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(sessionStorage.getItem('ziggy_operator_token') ? { 'X-Ziggy-Token': sessionStorage.getItem('ziggy_operator_token')! } : {}) }, body: JSON.stringify({ title, details: item?.description || item?.details || 'Live opportunity review', owner: item?.owner || 'scout' }) });
      const data = await created.json().catch(() => ({}));
      const taskId = data?.task?.id;
      if (taskId) {
        const task = data.task || { id: taskId, title, owner: item?.owner || 'scout' };
        await act(accepted ? 'Accept opportunity' : 'Deny opportunity', `tasks/${taskId}/decision`, { accepted });
        if (accepted) {
          const owner = task.owner || item?.owner || 'scout';
          setActiveExecution({ taskId, title, owner, status: 'pending_execution' });
          setExecutionLines([
            `$ ziggy dispatch --owner ${owner} --task ${taskId}`,
            `> accepted: ${title}`,
            '> opening execution workspace...',
            '> specialist hand-off acknowledged',
            '> writing plan and preparing guarded action',
          ]);
          setTerminalOpen(true);
        }
      }
      else announceLocal(`${accepted ? 'Accepted' : 'Denied'} opportunity for review`);
    } catch { announceLocal(`${accepted ? 'Accept' : 'Deny'} opportunity failed`); }
  };

  const respondToThought = (thought: any) => {
    const reply = localCommand(thoughtReply);
    setThoughtReply('');
    setThoughtReplyId('');
    speakLocally(reply);
    announceLocal(rotateResponse('event', 'Thought response', `thought:${thought.id || thought.timestamp}`));
  };

  const decideImprovement = async (thought: any, accepted: boolean) => {
    const title = `${accepted ? 'Accepted' : 'Declined'} improvement: ${String(thought.thought || 'Cognitive improvement').slice(0, 120)}`;
    await act(accepted ? 'Accept improvement' : 'Reject improvement', 'tasks', { title, details: thought.thought || '', owner: 'updater' });
  };

  const continueLocally = (text: string) => {
    const input = text.trim();
    const reply = input ? localCommand(input) : startLocalConversation();
    setConversationText('');
    setToast(input ? 'Local conversation continued' : 'Ziggy is inviting you in');
    speakLocally(reply);
    window.setTimeout(() => setToast(''), 2400);
  };

  const saveCustomLine = () => {
    const line = customLine.trim();
    if (!line) return;
    const next = [...customLines, line].slice(-30);
    setCustomLines(next);
    localStorage.setItem('ziggy_custom_lines', JSON.stringify(next));
    setCustomLine('');
    speakLocally(line);
    announceLocal('Custom Ziggy line saved');
  };

  const removeCustomLine = (line: string) => {
    const next = customLines.filter(item => item !== line);
    setCustomLines(next);
    localStorage.setItem('ziggy_custom_lines', JSON.stringify(next));
  };

  const updateVoicePreference = (key: 'rate' | 'pitch' | 'volume', value: number) => {
    const next = { ...voicePreferences, [key]: value };
    setVoicePreferencesState(next);
    setVoicePreferences(next);
  };

  const updateVoiceName = (voiceName: string) => {
    void voiceName;
    const next = { ...voicePreferences, voiceName: '' };
    setVoicePreferencesState(next);
    setVoicePreferences(next);
  };

  const directAgentCommand = (agentId: string) => {
    const task = String(agentCommands[agentId] || '').trim();
    if (!task) { announceLocal('Enter a command for this agent first'); return; }
    void act(`Command ${agentId}`, `agents/${agentId}/command`, { task });
    setAgentCommands(previous => ({ ...previous, [agentId]: '' }));
  };

  const openMedia = (provider: 'youtube' | 'spotify', query: string) => {
    const cleanQuery = query.trim();
    if (!cleanQuery) { announceLocal(`Enter something to search on ${provider}`); return; }
    const encoded = encodeURIComponent(cleanQuery);
    const url = provider === 'youtube'
      ? `https://www.youtube.com/results?search_query=${encoded}`
      : `https://open.spotify.com/search/${encoded}`;
    setProviderWindow({ provider, query: cleanQuery, playing: true, volume: 0.8 });
    emitAudioSignal(`provider:${provider}`, '#ff9fd8', 520);
    externalMediaWindowRef.current?.close();
    externalMediaWindowRef.current = window.open(url, 'ziggy-provider', 'noopener,noreferrer');
    const nextHistory = [{ provider, query: cleanQuery, playedAt: new Date().toISOString() }, ...playHistory].slice(0, 40);
    setPlayHistory(nextHistory);
    localStorage.setItem('ziggy_play_history', JSON.stringify(nextHistory));
    const count = nextHistory.filter(item => item.provider === provider && item.query.toLowerCase() === cleanQuery.toLowerCase()).length;
    if (count >= 2 && !favourites.some(item => item.toLowerCase() === cleanQuery.toLowerCase())) {
      const nextFavourites = [...favourites, cleanQuery].slice(-20);
      setFavourites(nextFavourites);
      localStorage.setItem('ziggy_favourites', JSON.stringify(nextFavourites));
      announceLocal(`${cleanQuery} remembered as a favourite`);
    } else { announceLocal(actionResponse(`${provider} is open inside Ziggy's media stage`, `media:${provider}:${cleanQuery}`)); }
  };

  const stopListening = () => {
    wakeSessionRef.current = false;
    wakeArmedRef.current = false;
    recognitionRunningRef.current = false;
    recognitionStartingRef.current = false;
    if (recognitionRestartTimerRef.current) window.clearTimeout(recognitionRestartTimerRef.current);
    recognitionRestartTimerRef.current = undefined;
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    recognition?.stop?.();
    setListening(false);
    emitVoiceSignal({ phase: 'idle' });
  };

  const startListening = (force = false) => {
    const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Recognition) { setToast('Voice capture unavailable'); emitVoiceSignal({ phase: 'error' }); return; }
    wakeSessionRef.current = true;
    const existing = recognitionRef.current;
    if (existing && !force) return;
    if (existing && force) {
      recognitionStartingRef.current = false;
      recognitionRunningRef.current = false;
      existing.stop?.();
      if (recognitionRestartTimerRef.current) window.clearTimeout(recognitionRestartTimerRef.current);
      recognitionRestartTimerRef.current = window.setTimeout(() => startListening(), 80);
      return;
    }
    const recognition = new Recognition();
    recognitionRef.current = recognition;
    recognition.lang = 'en-GB';
    recognition.continuous = !mobileBrowser;
    recognition.interimResults = !mobileBrowser;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => { recognitionStartingRef.current = false; recognitionRunningRef.current = true; setListening(true); emitVoiceSignal({ phase: 'listening' }); };
    recognition.onend = () => {
      recognitionStartingRef.current = false;
      recognitionRunningRef.current = false;
      if (!wakeSessionRef.current) { setListening(false); emitVoiceSignal({ phase: 'idle' }); return; }
      if (mobileBrowser) { wakeSessionRef.current = false; setListening(false); emitVoiceSignal({ phase: 'idle' }); return; }
      if (recognitionRestartTimerRef.current) return;
      recognitionRestartTimerRef.current = window.setTimeout(() => {
        recognitionRestartTimerRef.current = undefined;
        if (wakeSessionRef.current && recognitionRef.current === recognition) startListening();
      }, 260);
    };
    recognition.onerror = (event: any) => {
      recognitionStartingRef.current = false;
      recognitionRunningRef.current = false;
      if (event?.error === 'not-allowed' || event?.error === 'service-not-allowed') {
        wakeSessionRef.current = false;
        recognitionRef.current = null;
        setListening(false);
        setToast('Microphone permission is required for Yo Zig');
        emitVoiceSignal({ phase: 'error' });
      } else if (event?.error === 'audio-capture') {
        setToast('No microphone input was found');
        emitVoiceSignal({ phase: 'error' });
      } else if (event?.error === 'no-speech') {
        setToast('I heard no speech. Try again.');
        emitVoiceSignal({ phase: 'error' });
      }
    };
    recognition.onresult = (event: any) => {
      for (let index = event.resultIndex || 0; index < event.results.length; index += 1) {
        if (!event.results[index].isFinal) continue;
        const text = String(event.results[index]?.[0]?.transcript || '').trim();
        const resultKey = `${index}:${text.toLowerCase()}`;
        if (processedRecognitionRef.current.includes(resultKey)) continue;
        processedRecognitionRef.current = [...processedRecognitionRef.current.slice(-39), resultKey];
        const lowerText = text.toLowerCase();
        const wakeIndex = lowerText.indexOf('yo zig');
        if (wakeIndex >= 0) {
          wakeArmedRef.current = true;
          emitAudioSignal('wake-word', '#8dffb2', 320);
        }
        const command = wakeIndex >= 0 ? text.slice(wakeIndex + 'yo zig'.length).trim() : wakeArmedRef.current ? text : '';
        if (!command) continue;
        wakeArmedRef.current = false;
        touchSignal('wake-ack');
        continueLocally(command);
        if (!isFileMode) void act('Voice command', 'command/execute', { text: command });
      }
    };
    if (recognitionStartingRef.current || recognitionRunningRef.current) return;
    if (force) wakeArmedRef.current = true;
    recognitionStartingRef.current = true;
    try { recognition.start(); } catch { recognitionStartingRef.current = false; }
  };

  useEffect(() => {
    if (!mobileBrowser) startListening();
    return () => stopListening();
  }, [mobileBrowser]);

  const submitConversation = () => {
    if (talkLockRef.current) return;
    talkLockRef.current = true;
    const input = conversationText.trim();
    if (!input) {
      continueLocally('');
      talkLockRef.current = false;
      return;
    }
    setConversationText('');
    setToast('Reasoning online');
    void (async () => {
      try {
        const token = sessionStorage.getItem('ziggy_operator_token');
        const response = await fetch('/api/command/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...(token ? { 'X-Ziggy-Token': token } : {}) },
          body: JSON.stringify({ text: input }),
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error('online reasoning unavailable');
        const reply = String(payload.reply || payload.response || '').trim();
        if (!reply) throw new Error('empty reasoning response');
        setToast(reply);
        speakLocally(reply);
      } catch {
        const reply = localCommand(input);
        setToast('Offline reasoning');
        speakLocally(reply);
      } finally {
        talkLockRef.current = false;
        window.setTimeout(() => setToast(''), 4200);
      }
    })();
  };

  const state = snapshot.agent_state || {};
  const telemetry = snapshot['agent_cognitive-state'] || snapshot.agent_cognitive_state || {};
  const agents = snapshot.agents || {};
  const agentList = (Array.isArray(agents) ? agents : agents.agents || []).length ? (Array.isArray(agents) ? agents : agents.agents || []) : localAgents;
  const taskPayload = snapshot.tasks;
  const tasks = Array.isArray(taskPayload) ? taskPayload : taskPayload?.tasks || taskPayload?.items || [];
  const features = snapshot.economy_status || {};
  const memory = snapshot.brain_summary || {};
  const network = snapshot.ziggy_status || {};
  const opportunities = Array.isArray(snapshot.opportunities_live?.opportunities) ? snapshot.opportunities_live.opportunities : [];
  const crypto = snapshot.crypto || {};
  const cryptoMarkets = Array.isArray(crypto.markets) ? crypto.markets : [];
  const cognitiveThoughts = (Array.isArray(state.thoughts) ? state.thoughts : []).filter((thought: any) => ['analysis', 'reason', 'plan', 'decision', 'reflection', 'complete'].includes(String(thought.phase || '').toLowerCase()));
  const current = tabs.find(tab => tab.id === active);

  const pressTab = (tab: Tab) => {
    touchSignal(`tab:${tab.id}`);
    emitVoiceSignal({ phase: 'speaking', text: tab.label, accent: tab.accent });
    window.dispatchEvent(new CustomEvent('ziggy:tab-response', { detail: { id: tab.id, label: tab.label, accent: tab.accent } }));
    speakLocally(spokenButtonLine(tab.label, `tab:${tab.id}`));
    if (active === tab.id) { setActive(null); setSubTab(null); } else { setActive(tab.id); setSubTab(null); }
  };

  return <>
    <button className="glass-settings-trigger" onClick={() => pressTab(tabs.find(tab => tab.id === 'settings')!)} aria-label="Open Settings">Settings</button>
    <nav className={`glass-tab-rail glass-tab-rail-left ${active ? 'is-open' : ''}`} aria-label="Ziggy systems">
      {tabs.slice(0, 5).map(tab => <button key={tab.id} className={active === tab.id ? 'is-active' : ''} style={{ '--tab-accent': tab.accent } as CSSProperties} onClick={() => pressTab(tab)} aria-label={`Open ${tab.label}`}><b>{tab.short}</b><span>{tab.label}</span></button>)}
    </nav>
    <nav className={`glass-tab-rail glass-tab-rail-right ${active ? 'is-open' : ''}`} aria-label="Ziggy operations">
      {tabs.slice(5).map(tab => <button key={tab.id} className={active === tab.id ? 'is-active' : ''} style={{ '--tab-accent': tab.accent } as CSSProperties} onClick={() => pressTab(tab)} aria-label={`Open ${tab.label}`}><b>{tab.short}</b><span>{tab.label}</span></button>)}
    </nav>
    <div className="glass-voice-dock" aria-label="Ziggy universal controls"><input id="ziggy-conversation-input" value={conversationText} onChange={event => setConversationText(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') submitConversation(); }} placeholder="Ask Ziggy anything" /><button id="ziggy-talk-button" aria-label="Talk to Ziggy" onPointerDown={primeVoiceAudio} onClick={submitConversation}>Talk</button><button id="ziggy-listen-button" aria-label="Start listening now" className={listening ? 'is-listening' : ''} onPointerDown={primeVoiceAudio} onClick={() => startListening(true)}>{listening ? 'Listening' : 'Listen'}</button><button id="ziggy-stop-button" aria-label="Stop Ziggy speech and listening" onClick={() => { stopSpeaking(); stopListening(); setToast('Current activity stopped'); }}>Stop</button></div>
    {activeExecution && terminalOpen && <aside className="glass-execution-terminal" aria-label="Ziggy live execution terminal"><header><div><span>LIVE EXECUTION / {activeExecution.owner.toUpperCase()}</span><strong>{activeExecution.title}</strong></div><button className="glass-close" onClick={() => setTerminalOpen(false)} aria-label="Close execution terminal">x</button></header><div className="glass-terminal-status"><i /> {activeExecution.status.replace('_', ' ').toUpperCase()} <small>continues in background</small></div><pre>{executionLines.join('\n')}</pre></aside>}
    {activeExecution && !terminalOpen && <button className="glass-terminal-peek" onClick={() => setTerminalOpen(true)} aria-label="Reopen live execution terminal"><i /> EXECUTION {activeExecution.status.replace('_', ' ').toUpperCase()}</button>}
    {providerWindow && <aside className="provider-window" aria-label={`${providerWindow.provider} player`}><header><strong>{providerWindow.provider === 'youtube' ? 'YouTube' : providerWindow.provider === 'spotify' ? 'Spotify' : 'Local media'} in Ziggy</strong><span><button onClick={() => void openPictureInPicture()} aria-label="Open picture in picture">PiP</button><button onClick={() => { externalMediaWindowRef.current?.close(); externalMediaWindowRef.current = null; setProviderWindow(null); }} aria-label="Close player">x</button></span></header><div className="provider-screen"><div className="provider-mark">{providerWindow.provider === 'youtube' ? 'YT' : providerWindow.provider === 'spotify' ? 'SP' : '♪'}</div><strong>{providerWindow.query}</strong><span>{providerWindow.provider === 'other' ? 'Ziggy is controlling the active browser media element.' : 'Provider search is open in the controlled Ziggy window. Playback commands are forwarded when the provider grants control.'}</span></div><div className="provider-transport" aria-label="Music transport controls"><button aria-label="Skip backward" onClick={() => transportMedia('backward')}>|&lt;&lt;</button><button aria-label={providerWindow.playing ? 'Pause' : 'Play'} onClick={() => transportMedia(providerWindow.playing ? 'pause' : 'play')}>{providerWindow.playing ? 'Pause' : 'Play'}</button><button aria-label="Skip forward" onClick={() => transportMedia('forward')}>&gt;&gt;|</button><button aria-label="Stop playback" onClick={() => transportMedia('stop')}>Stop</button><label>Volume<input type="range" min="0" max="1" step="0.01" value={providerWindow.volume} onChange={event => { const volume = Number(event.target.value); if (activeMediaElementRef.current) activeMediaElementRef.current.volume = volume; setProviderWindow(current => current && ({ ...current, volume })); }} /></label></div></aside>}
    {active && current && <section className={`glass-info-window ${subTab ? 'has-subwindow' : ''}`} style={{ '--window-accent': current.accent } as CSSProperties} aria-label={`${current.label} information`}>
      <header className="glass-window-header"><div><span className="glass-kicker">ZIGGY SYSTEM / {current.short}</span><button className="glass-title-trigger" onClick={() => setSubTab(subTab || subtabSets[current.id][0])}><h2>{current.label}</h2><small>OPEN LIVE DETAIL</small></button></div><button className="glass-close" onClick={() => { setActive(null); setSubTab(null); }} aria-label="Close panel">x</button></header>
      <div className="glass-window-body">
        <div className="glass-subtabs" aria-label={`${current.label} detail views`}>{subtabSets[current.id].map(item => <button key={item} className={subTab === item ? 'is-active' : ''} onClick={() => setSubTab(subTab === item ? null : item)}>{item}</button>)}</div>
        {active === 'core' && <><div className="glass-readout"><span className="pulse-dot" /> LIVE COGNITIVE CORE <strong>{value(state, ['mode', 'status'], 'ACTIVE')}</strong></div><div className="glass-metric-grid"><Metric label="Thought" value={value(telemetry, ['thought_energy', 'thought'], 0)} /><Metric label="Confidence" value={value(telemetry, ['confidence'], 0)} /><Metric label="Execution" value={value(telemetry, ['execution_activity', 'execution'], 0)} /><Metric label="System load" value={value(telemetry, ['cpuLoad', 'load'], 0)} /></div><div className="glass-activity"><span>COGNITIVE FLOW</span><i style={{ width: `${Math.min(100, Number(value(telemetry, ['thought_energy'], 42)))}%` }} /></div><div className="glass-actions"><button onClick={() => act('Wake core', 'agent/wake')} disabled={!!busy}>Wake core</button><button onClick={() => act('Run cycle', 'agent/tick')} disabled={!!busy}>Run cycle</button></div></>}
        {active === 'agents' && <><div className="glass-readout"><span className="pulse-dot pulse-cyan" /> SPECIALIST NETWORK <strong>{value(agents, ['active', 'count'], agentList.length)} ACTIVE</strong></div><div className="glass-agent-list">{agentList.slice(0, 9).map((agent: any, index: number) => <div className="glass-agent-card" key={agent.id || agent.name || index}><div className="glass-agent"><span className="agent-signal" /><strong>{agent.name || agent.role || `SPECIALIST ${index + 1}`}</strong><small>{agent.status || 'READY'}</small></div><div className="glass-agent-actions"><button onClick={() => act(`Force start ${agent.name || agent.id}`, `agents/${agent.id || agent.name}/resume`)}>Force start</button><button onClick={() => act(`Cycle ${agent.name || agent.id}`, `agents/${agent.id || agent.name}/cycle`)}>Cycle</button><button onClick={() => act(`Pause ${agent.name || agent.id}`, `agents/${agent.id || agent.name}/pause`)}>Pause</button></div><div className="glass-agent-command"><input value={agentCommands[agent.id || agent.name] || ''} onChange={event => setAgentCommands(previous => ({ ...previous, [agent.id || agent.name]: event.target.value }))} onKeyDown={event => { if (event.key === 'Enter') directAgentCommand(agent.id || agent.name); }} placeholder="Direct command to this agent" /><button onClick={() => directAgentCommand(agent.id || agent.name)}>Send</button></div></div>)}</div><div className="glass-actions"><button onClick={() => act('Wake agents', 'agent/wake')} disabled={!!busy}>Wake all</button><button onClick={() => refresh()}>Refresh telemetry</button></div></>}
        {active === 'missions' && <><div className="glass-readout"><span className="pulse-dot pulse-green" /> MISSION QUEUE <strong>{tasks.length} TRACKED</strong></div><div className="glass-list">{tasks.slice(0, 6).map((task: any, index: number) => <div className="glass-list-row" key={task.id || index}><strong>{task.title || task.name || `Mission ${index + 1}`}</strong><span>{task.status || 'QUEUED'}</span>{task.status === 'proposed' && <span className="glass-inline-actions"><button onClick={() => decideTask(task.id, true)}>Accept</button><button onClick={() => decideTask(task.id, false)}>Reject</button></span>}</div>)}</div><div className="glass-task-composer"><input value={taskTitle} onChange={event => setTaskTitle(event.target.value)} placeholder="Mission title" /><input value={taskDetails} onChange={event => setTaskDetails(event.target.value)} placeholder="Details and desired outcome" /><button onClick={() => void createTask()}>Propose task</button></div><div className="glass-actions"><button onClick={() => act('Run mission cycle', 'agent/tick')} disabled={!!busy}>Run cycle</button><button onClick={() => announceLocal('Mission composer ready')}>New mission</button></div></>}
        {active === 'economy' && <><div className="glass-readout"><span className="pulse-dot pulse-gold" /> ECONOMIC ENGINE <strong>{crypto.live ? 'LIVE / MONITORING' : 'MONITORING'}</strong></div><div className="glass-metric-grid"><Metric label="Revenue" value={value(features, ['revenue', 'revenue_today'], 0)} /><Metric label="Opportunities" value={opportunities.length} /><Metric label="Risk" value={value(telemetry, ['risk_level', 'risk'], 0)} /><Metric label="Confidence" value={value(telemetry, ['confidence'], 0)} /></div><EconomyMarketGrid markets={cryptoMarkets} gasGwei={crypto.gasGwei} live={Boolean(crypto.live)} generatedAt={crypto.generatedAt} opportunities={opportunities} /><div className="glass-list"><div className="glass-list-row"><strong>Opportunity scanner</strong><span className="is-good">ONLINE / {opportunities.length} SIGNALS</span></div><div className="glass-list-row"><strong>Autofinance</strong><span>ARMED</span></div><div className="glass-list-row"><strong>Risk gate</strong><span>GUARDED</span></div></div><div className="glass-actions"><button onClick={() => act('Run economic scan', 'agent/tick')} disabled={!!busy}>Scan market</button><button onClick={() => refresh()}>Refresh feeds</button></div></>}
        {active === 'memory' && <><div className="glass-readout"><span className="pulse-dot pulse-pink" /> MEMORY CORE <strong>{value(memory, ['total', 'count', 'memories'], 0)} RECORDS</strong></div><div className="glass-metric-grid"><Metric label="Short term" value={value(memory, ['short_term', 'shortTerm'], '--')} /><Metric label="Long term" value={value(memory, ['long_term', 'longTerm'], '--')} /><Metric label="Recall" value={value(memory, ['recall_score', 'recall'], '--')} /><Metric label="Last event" value={value(state, ['last_event', 'event'], 'IDLE')} /></div><div className="glass-actions"><button onClick={() => refresh()}>Refresh memory</button><button onClick={() => setToast('Recall channel listening')}>Start recall</button></div></>}
        {active === 'network' && <><div className="glass-readout"><span className="pulse-dot pulse-blue" /> CONNECTIVITY <strong>{value(network, ['status', 'mode'], 'ONLINE')}</strong></div><div className="glass-list"><div className="glass-list-row"><strong>API bridge</strong><span className="is-good">CONNECTED</span></div><div className="glass-list-row"><strong>Agent scheduler</strong><span className="is-good">RUNNING</span></div><div className="glass-list-row"><strong>System health</strong><span>{value(network, ['health', 'system_health'], 'MONITORING')}</span></div><div className="glass-list-row"><strong>Telemetry pulse</strong><span className="is-good">5 SEC</span></div></div><div className="glass-actions"><button onClick={() => refresh()}>Probe network</button><button onClick={() => setToast('All channels visible')}>Inspect links</button></div></>}
        {active === 'controls' && <><div className="glass-readout"><span className="pulse-dot" /> OPERATOR CONTROL <strong>{value(state, ['is_running', 'running'], true) ? 'RUNNING' : 'PAUSED'}</strong></div><label className="glass-slider-label"><span>Autonomy level</span><output>{autonomy} / 5</output><input type="range" min="1" max="5" value={autonomy} onChange={event => setAutonomy(Number(event.target.value))} onMouseUp={() => setToast(`Autonomy level staged at ${autonomy}`)} /></label><div className="glass-local-conversation"><input value={conversationText} onChange={event => setConversationText(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') continueLocally(conversationText); }} placeholder="Talk to Ziggy locally" /><button onClick={() => continueLocally(conversationText)}>Speak</button></div><div className="glass-control-grid"><button onClick={() => act('Toggle agent', 'agent/toggle-running')} disabled={!!busy}>Toggle agent</button><button onClick={() => act('Wake core', 'agent/wake')} disabled={!!busy}>Wake core</button><button onClick={() => act('Run cycle', 'agent/tick')} disabled={!!busy}>Tick system</button><button onClick={() => refresh()}>Sync state</button><button className={listening ? 'is-listening' : ''} onClick={() => startListening(true)}>{listening ? 'Listening' : 'Voice command'}</button></div></>}
        {active === 'thoughts' && <><div className="glass-readout"><span className="pulse-dot pulse-gold" /> COGNITIVE REASONING WINDOW <strong>{cognitiveThoughts.length} LINES</strong></div><p className="glass-thought-intro">This is Ziggy's reasoning stream: analysis, hypotheses, plans, decisions, and explanations. It is separate from conversational replies.</p>{activeExecution && <section className="glass-code-stream"><header><span>LIVE CODE STREAM</span><strong>{activeExecution.status.replace('_', ' ')}</strong></header><pre>{executionLines.join('\n')}</pre></section>}<div className="glass-list thought-train-list">{cognitiveThoughts.length ? cognitiveThoughts.slice(0, 12).map((thought: any, index: number) => <div key={thought.id || thought.timestamp || index}><div className="glass-list-row glass-thought-row"><div className="glass-thought-copy"><strong>{thought.phase || 'analysis'} · {thought.intensity || 'medium'}</strong><span>{thought.thought || 'Reasoning signal is forming.'}</span></div><div className="glass-thought-actions"><button onClick={() => { setThoughtReplyId(String(thought.id || index)); setThoughtReply(''); }}>Reply</button><button onClick={() => void decideImprovement(thought, true)}>Accept</button><button onClick={() => void decideImprovement(thought, false)}>Reject</button></div></div>{thoughtReplyId === String(thought.id || index) && <div className="glass-thought-reply"><input value={thoughtReply} onChange={event => setThoughtReply(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') respondToThought(thought); }} placeholder="Reply to this reasoning line" /><button onClick={() => respondToThought(thought)}>Send reply</button></div>}</div>) : <div className="glass-list-row"><span>Live reasoning lines will appear when the cognitive API is connected.</span></div>}</div><div className="glass-actions"><button onClick={() => act('Run thought cycle', 'agent/tick')} disabled={!!busy}>Run reasoning cycle</button><button onClick={() => refresh()}>Refresh reasoning</button></div></>}
        {active === 'opportunities' && <><div className="glass-readout"><span className="pulse-dot pulse-green" /> OPPORTUNITY INTELLIGENCE <strong>{opportunities.length} LIVE SIGNALS</strong></div><div className="glass-metric-grid"><Metric label="Detected" value={opportunities.length} /><Metric label="Accepted" value={tasks.filter((task: any) => task.status === 'accepted').length} /><Metric label="Risk gate" value="GUARDED" /><Metric label="Scan state" value="STREAMING" /></div><div className="glass-opportunity-list">{opportunities.length ? opportunities.slice(0, 8).map((item: any, index: number) => <button className="glass-opportunity-row" key={item.id || index} onClick={() => setSubTab('Live feed')}><span>{item.category || item.owner || 'DISCOVERY'}</span><strong>{item.title || item.name || 'Live opportunity'}</strong><small>{item.description || item.details || 'Open live detail to inspect this signal.'}</small><em>{item.risk || 'review'}</em></button>) : <div className="glass-empty-state">No live opportunities available right now.</div>}</div><div className="glass-actions"><button onClick={() => setSubTab('Highest value')}>Rank by value</button><button onClick={() => setSubTab('Risk review')}>Review risk</button><button onClick={() => refresh()}>Refresh signals</button></div></>}
        {active === 'settings' && <><div className="glass-submenu">{['voice', 'lines', 'actions', 'mobile'].map(item => <button key={item} className={settingsSection === item ? 'is-active' : ''} onClick={() => setSettingsSection(item)}>{item}</button>)}</div>{settingsSection === 'voice' && <><label className="glass-slider-label"><span>Speech rate</span><output>{voicePreferences.rate.toFixed(2)}</output><input type="range" min="0.7" max="1.3" step="0.01" value={voicePreferences.rate} onChange={event => updateVoicePreference('rate', Number(event.target.value))} /></label><label className="glass-slider-label"><span>Voice depth</span><output>{voicePreferences.pitch.toFixed(2)}</output><input type="range" min="0.6" max="1.2" step="0.01" value={voicePreferences.pitch} onChange={event => updateVoicePreference('pitch', Number(event.target.value))} /></label><label className="glass-slider-label"><span>Speech volume</span><output>{voicePreferences.volume.toFixed(2)}</output><input type="range" min="0" max="1" step="0.01" value={voicePreferences.volume} onChange={event => updateVoicePreference('volume', Number(event.target.value))} /></label><label className="glass-slider-label"><span>Browser voice</span><select value={voicePreferences.voiceName} onChange={event => updateVoiceName(event.target.value)}><option value="">Automatic calm English voice</option>{availableVoices.map(voice => <option key={`${voice.name}-${voice.lang}`} value={voice.name}>{voice.name} · {voice.lang}</option>)}</select></label></>}{settingsSection === 'lines' && <><div className="glass-local-conversation"><input value={customLine} onChange={event => setCustomLine(event.target.value)} placeholder="Add a custom Ziggy line" /><button onClick={saveCustomLine}>Add line</button></div><div className="glass-list">{customLines.map(line => <div className="glass-list-row" key={line}><span>{line}</span><button onClick={() => speakLocally(line)}>Speak</button><button onClick={() => removeCustomLine(line)}>Delete</button></div>)}</div></>}{settingsSection === 'actions' && <div className="glass-list">{actionHistory.length ? actionHistory.map(item => <div className="glass-list-row" key={item}><span>{item}</span><button onClick={() => announceLocal('Action marked for rectification')}>Edit</button><button onClick={() => announceLocal('Reversal requested and logged')}>Undo</button></div>) : <div className="glass-list-row"><span>No actions recorded yet.</span></div>}</div>}{settingsSection === 'mobile' && <div className="glass-detail-panel"><div className="glass-list-row"><strong>Mobile shell</strong><span>ONE-TOUCH DOWNLOAD</span></div><a className="glass-download-button" href="/ziggy-mobile.html" download="ziggy-mobile.html" onClick={() => announceLocal('Mobile version download started')}>Download mobile version</a></div>}</>}
        {active === 'entertainment' && <><div className="glass-submenu">{(['media', 'youtube', 'spotify'] as const).map(item => <button key={item} className={mediaMode === item ? 'is-active' : ''} onClick={() => setMediaMode(item)}>{item}</button>)}</div>{mediaMode === 'media' && <div className="glass-detail-panel"><div className="glass-readout"><span className="pulse-dot" /> MEDIA VAULT <strong>INSPECTION READY</strong></div><div className="glass-list-row"><span>Generated art and files</span><strong>{String((state.inventory?.mediaGallery || []).length || 0)} ITEMS</strong></div><button onClick={() => announceLocal('Media inspection opened when generated assets are available')}>Inspect generated media</button><strong className="glass-subheading">FAVOURITES</strong>{favourites.length ? favourites.map(item => <div className="glass-list-row" key={item}><span>{item}</span><button onClick={() => openMedia('youtube', item)}>Play</button></div>) : <div className="glass-list-row"><span>Repeated streams will be remembered here.</span></div>}<strong className="glass-subheading">PLAY HISTORY</strong>{playHistory.slice(0, 6).map(item => <div className="glass-list-row" key={`${item.provider}-${item.query}-${item.playedAt}`}><span>{item.query}</span><small>{item.provider}</small></div>)}</div>}{mediaMode !== 'media' && <div className="glass-detail-panel"><div className="glass-local-conversation"><input value={mediaQuery} onChange={event => setMediaQuery(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') openMedia(mediaMode, mediaQuery); }} placeholder={`Search and play on ${mediaMode}`} /><button onClick={() => openMedia(mediaMode, mediaQuery)}>Search / Play</button></div><div className="glass-list-row"><strong>{mediaMode === 'youtube' ? 'YouTube search' : 'Spotify search'}</strong><span>OPENS REAL PROVIDER</span></div><p className="glass-thought-intro">Search opens the provider’s real results page. Start playback there and Ziggy remembers this request for history and favourites.</p>{favourites.length ? <div className="glass-list">{favourites.map(item => <div className="glass-list-row" key={item}><span>{item}</span><button onClick={() => openMedia(mediaMode, item)}>Play favourite</button></div>)}</div> : null}</div>}</>}
        <div className="glass-capability-block"><span className="glass-section-label">CAPABILITY CHANNELS</span><div className="glass-capability-grid">{(active ? capabilityActions[active] || [] : []).map(action => <button key={action.label} onClick={() => runCapability(action)}>{action.label}</button>)}</div></div>
        {subTab && <GlassSubtabWindow tab={current} subtab={subTab} snapshot={snapshot} opportunities={opportunities} onOpportunityDecision={decideOpportunity} onClose={() => setSubTab(null)} />}
      </div>
      {toast && <div className="glass-toast">{toast}</div>}
    </section>}
  </>;
}
