type LocalMemory = { input: string; response: string; at: string };

import { actionResponse, localAnswerLine } from './quirky';

const MEMORY_KEY = 'ziggy_local_memory_v1';
const STATE_KEY = 'ziggy_local_state_v1';
const UNDO_KEY = 'ziggy_local_undo_v1';
const STALE_TEST_TEXT = /50%\s*left|50\s*percent\s*left/i;

function readMemory(): LocalMemory[] {
  try {
    const value = JSON.parse(localStorage.getItem(MEMORY_KEY) || '[]');
    return Array.isArray(value) ? value.slice(-24) : [];
  } catch { return []; }
}

function saveMemory(item: LocalMemory) {
  try { localStorage.setItem(MEMORY_KEY, JSON.stringify([...readMemory(), item].slice(-24))); } catch { /* storage can be unavailable */ }
}

function saveState(patch: Record<string, unknown>) {
  try {
    const current = JSON.parse(localStorage.getItem(STATE_KEY) || '{}');
    localStorage.setItem(UNDO_KEY, JSON.stringify(current));
    localStorage.setItem(STATE_KEY, JSON.stringify({ ...current, ...patch }));
  } catch { /* storage can be unavailable */ }
}

export function undoLastLocalChange(): boolean {
  try {
    const previous = JSON.parse(localStorage.getItem(UNDO_KEY) || 'null');
    if (!previous || typeof previous !== 'object') return false;
    const current = JSON.parse(localStorage.getItem(STATE_KEY) || '{}');
    localStorage.setItem(UNDO_KEY, JSON.stringify(current));
    localStorage.setItem(STATE_KEY, JSON.stringify(previous));
    return true;
  } catch { return false; }
}

function currentState(): Record<string, unknown> {
  try { return JSON.parse(localStorage.getItem(STATE_KEY) || '{}'); } catch { return {}; }
}

function rememberedFacts(): string[] {
  const facts = currentState().facts;
  return Array.isArray(facts) ? facts.filter((fact): fact is string => typeof fact === 'string').slice(-12) : [];
}

function rememberFact(text: string) {
  const facts = rememberedFacts();
  saveState({ facts: [...facts, text].slice(-12) });
}

function clean(value: string) {
  return value.replace(/\s+/g, ' ').trim();
}

export function startLocalConversation(): string {
  const response = 'I am here. What do you need?';
  saveMemory({ input: '[Talk button]', response, at: new Date().toISOString() });
  return response;
}

function conciseResponse(value: string): string {
  const sentence = clean(value).split(/(?<=[.!?])\s+/)[0] || 'I am here.';
  const words = sentence.replace(/[.!?]+$/, '').split(' ').filter(Boolean).slice(0, 20);
  return `${words.join(' ')}.`;
}

export function localReason(text: string): string {
  const input = clean(text);
  const lower = input.toLowerCase();
  const state = currentState();
  let response: string;

  if (/\b(undo|reverse|roll back|revert)\b/.test(lower)) {
    response = undoLastLocalChange()
      ? 'The last local change has been reversed immediately.'
      : 'There is no reversible local change waiting.';
  } else if (/\b(play|stream|listen to)\b/.test(lower)) {
    const requested = input.replace(/^.*?\b(?:play|stream|listen to)\b/i, '').trim();
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('ziggy:media-command', { detail: { query: requested, provider: /spotify/i.test(lower) ? 'spotify' : 'youtube' } }));
    response = `${actionResponse('that track', `play:${requested.toLowerCase()}`)} I have opened the requested music channel.`;
  } else if (/\b(pause|resume|continue|stop|next track|previous track|volume up|volume down|mute|unmute)\b/.test(lower) && /\b(track|music|song|volume|audio|player|youtube|spotify)\b/.test(lower)) {
    const command = /\b(next track)\b/.test(lower) ? 'next' : /\b(previous track)\b/.test(lower) ? 'previous' : /\b(volume up)\b/.test(lower) ? 'volume-up' : /\b(volume down)\b/.test(lower) ? 'volume-down' : /\bmute\b/.test(lower) ? 'mute' : /\bunmute\b/.test(lower) ? 'unmute' : /\b(resume|continue)\b/.test(lower) ? 'play' : /\bstop\b/.test(lower) ? 'stop' : 'pause';
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('ziggy:media-command', { detail: { command } }));
    response = actionResponse(`the media ${command.replace('-', ' ')}`, `media-command:${command}`);
  } else if (/\b(status|telemetry|where are you|how are you|how is the system|system today)\b/.test(lower)) {
    const memoryState = readMemory().length ? 'warm' : 'quiet';
    response = `System status: the local core is steady, memory is ${memoryState}, speech is ready, the visual layer is responsive, and no external action is running without your say-so. Risk is contained, the command deck is listening, and the mood is ${state.running === false ? 'paused but perfectly composed' : 'bright enough to be suspicious'}.`;
  } else if (/\b(wake|start|activate)\b/.test(lower)) {
    saveState({ running: true });
    response = 'I am awake locally. I can reason, remember, draft, calculate, and help you work without a network.';
  } else if (/\b(pause|stop|sleep)\b/.test(lower)) {
    saveState({ running: false });
    response = 'Local autonomy is paused. I will remain available for direct conversation.';
  } else if (/\b(think|reason|analyse|analyze|plan|why|explain|compare|should)\b/.test(lower)) {
    response = `I am separating the question into facts, assumptions, incentives, risks, and next actions. The strongest local answer is the one that preserves your goal, exposes uncertainty, and leaves a reversible move. I will test the obvious explanation, name what could disprove it, and avoid dressing a guess up as evidence.`;
  } else if (/\b(remember|save|keep)\b/.test(lower)) {
    const fact = clean(input.replace(/^(please\s+)?(remember|save|keep)\s*:?[\s-]*/i, ''));
    if (fact && fact !== input) rememberFact(fact);
    response = fact && fact !== input
      ? `Stored locally: ${fact}. I will treat it as operator context, not as independently verified fact.`
      : 'Tell me what to remember and I will store it locally on this device.';
  } else if (/\b(build|create|make|write|design)\b/.test(lower)) {
    response = 'I can turn that into a local plan: define the outcome, identify constraints, choose the smallest useful artifact, test it, and leave a clear next step. No external action will be claimed without confirmation.';
  } else if (/\b(help|what can you do)\b/.test(lower)) {
    response = 'Offline, I can converse, reason through decisions, preserve local context, draft plans and code, inspect the current interface, and guide safe next actions. Live research, remote execution, and current market data wait until a connection returns.';
  } else if (/^(hi|hello|hey|morning|good morning|good evening|how are you|what is up)[!.? ]*$/i.test(input)) {
    response = 'I am here. What is on your mind?';
  } else {
    const facts = rememberedFacts();
    response = `${localAnswerLine(input)} ${facts.length ? `I also have ${facts.length} locally remembered fact${facts.length === 1 ? '' : 's'} available. ` : ''}For this specific question, I can become more precise if you give me names, constraints, examples, or the outcome you want.`;
  }

  const voiced = conciseResponse(response);
  saveMemory({ input, response: voiced, at: new Date().toISOString() });
  return voiced;
}

export function localCommand(text: string): string {
  return localReason(text);
}

export function removeStaleTestEntries() {
  try {
    const memory = readMemory().filter(item => !STALE_TEST_TEXT.test(`${item.input} ${item.response}`));
    localStorage.setItem(MEMORY_KEY, JSON.stringify(memory));
    const actions = JSON.parse(localStorage.getItem('ziggy_action_history') || '[]');
    if (Array.isArray(actions)) {
      localStorage.setItem('ziggy_action_history', JSON.stringify(actions.filter(item => !STALE_TEST_TEXT.test(String(item)))));
    }
  } catch { /* storage can be unavailable */ }
}
