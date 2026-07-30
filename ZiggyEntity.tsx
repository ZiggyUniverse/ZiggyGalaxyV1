import React, { useState, useEffect } from 'react';

export default function SettingsPanel({ onClose }: { onClose?: () => void }) {
  const [autonomyLevel, setAutonomyLevelState] = useState(1);
  const [voiceProfiles, setVoiceProfiles] = useState<any[]>([]);
  const [activeVoiceProfile, setActiveVoiceProfile] = useState('neo-m1');
  const [reasoningProvider, setReasoningProvider] = useState(() => localStorage.getItem('ziggy_reasoning_provider') || 'local');
  const providers = [
    ['local', 'Ziggy Local Kernel'],
    ['openai', 'OpenAI'],
    ['anthropic', 'Anthropic'],
    ['google', 'Google Gemini'],
    ['ollama', 'Ollama / Local Model'],
    ['mistral', 'Mistral'],
  ];
  const [password, setPassword] = useState('');
  const [locked, setLocked] = useState(true);
  const [packageName, setPackageName] = useState('');
  const [packageReason, setPackageReason] = useState('');

  const headers = () => ({ 'Content-Type': 'application/json', ...(sessionStorage.getItem('ziggy_operator_token') ? { 'X-Ziggy-Token': sessionStorage.getItem('ziggy_operator_token')! } : {}) });

  const [notification, setNotification] = useState<string | null>(null);

  const applyReasoningProvider = () => {
    localStorage.setItem('ziggy_reasoning_provider', reasoningProvider);
    setNotification(`Reasoning source selected: ${providers.find(([id]) => id === reasoningProvider)?.[1] || reasoningProvider}`);
  };

  useEffect(() => {
    // load persisted preferences
    (async () => {
      try {
        const res = await fetch('/api/preferences');
        const data = await res.json();
        const prefs = data && data.preferences ? data.preferences : [];
        // prefs is an array of { key, value }
        prefs.forEach((p: any) => {
          if (p.key === 'autonomyLevel') setAutonomyLevelState(Number(p.value));
          if (p.key === 'rollbackPassword') setPassword(String(p.value));
          if (p.key === 'voiceProfile') setActiveVoiceProfile(String(p.value));
        });
      } catch (e) {
        // ignore
      }

      try {
        const voiceRes = await fetch('/api/voice/profiles');
        const voiceData = await voiceRes.json();
        setVoiceProfiles(voiceData.profiles || []);
        if (voiceData.active) setActiveVoiceProfile(voiceData.active);
      } catch (e) {
        // ignore
      }
    })();
  }, []);

  const applyVoiceProfile = async () => {
    try {
      const res = await fetch('/api/voice/profile', { method: 'POST', headers: headers(), body: JSON.stringify({ profile: activeVoiceProfile }) });
      const data = await res.json();
      await fetch('/api/preferences', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ voiceProfile: activeVoiceProfile }) });
      setNotification('Voice profile set: ' + JSON.stringify(data));
    } catch (e) {
      setNotification('Failed to set voice profile');
    }
  };

  const prepareInstall = async () => {
    if (!packageName.trim()) return setNotification('Enter a package name');
    try {
      const res = await fetch('/api/agent/install', { method: 'POST', headers: headers(), body: JSON.stringify({ package: packageName, reason: packageReason }) });
      const data = await res.json();
      setNotification('Prepare response: ' + JSON.stringify(data));
    } catch (e) {
      setNotification('Prepare failed');
    }
  };

  const performInstall = async () => {
    if (!packageName.trim()) return setNotification('Enter a package name');
    try {
      const res = await fetch('/api/agent/perform-install', { method: 'POST', headers: headers(), body: JSON.stringify({ package: packageName }) });
      const data = await res.json();
      setNotification('Perform response: ' + JSON.stringify(data));
    } catch (e) {
      setNotification('Perform failed');
    }
  };

  const rollbackInstall = async () => {
    if (!packageName.trim()) return setNotification('Enter a package name');
    try {
      const res = await fetch('/api/agent/rollback-install', { method: 'POST', headers: headers(), body: JSON.stringify({ package: packageName }) });
      const data = await res.json();
      setNotification('Rollback response: ' + JSON.stringify(data));
    } catch (e) {
      setNotification('Rollback failed');
    }
  };

  const triggerSelfHeal = async () => {
    try {
      const res = await fetch('/api/agent/self-heal', { method: 'POST' });
      const data = await res.json();
      setNotification('Self-heal: ' + JSON.stringify(data));
    } catch (e) {
      setNotification('Self-heal failed');
    }
  };

  const applyAutonomyLevel = async () => {
    try {
      const res = await fetch('/api/agent/autonomy', { method: 'POST', headers: headers(), body: JSON.stringify({ level: autonomyLevel }) });
      const data = await res.json();
      // persist preference
      await fetch('/api/preferences', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ autonomyLevel }) });
      setNotification('Autonomy level set: ' + JSON.stringify(data));
    } catch (e) {
      setNotification('Failed to set autonomy level');
    }
  };

  return <aside className="settings-panel">
    <div className="settings-panel-header">
      <h3>Settings</h3>
      <button className="settings-exit" onClick={() => onClose && onClose()}>Exit</button>
    </div>
    <div style={{ marginBottom: 8 }}>
      <label>Reasoning source</label>
      <select value={reasoningProvider} onChange={e => setReasoningProvider(e.target.value)}>
        {providers.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
      <button onClick={applyReasoningProvider}>Use source</button>
      <small style={{ display: 'block', opacity: 0.68 }}>Local Kernel remains available when every connection is cut.</small>
    </div>
    <div style={{ marginBottom: 8 }}>
      <label>Autonomy level</label>
      <select value={autonomyLevel} onChange={e => setAutonomyLevelState(Number(e.target.value))}>
        <option value={0}>0 — Manual</option>
        <option value={1}>1 — Assisted</option>
        <option value={2}>2 — Level 2 autonomy</option>
      </select>
      <button onClick={applyAutonomyLevel}>Apply</button>
    </div>
    <div style={{ marginBottom: 8 }}>
      <label>Rollback lock password</label>
      <input placeholder="Enter password" value={password} onChange={e => setPassword(e.target.value)} />
      <div style={{ fontSize: 12, color: '#888' }}>Set to 'ZiggyAnuki' to lock rollback</div>
      <button onClick={() => setLocked(p => !p)}>{locked ? 'Unlock rollback' : 'Lock rollback'}</button>
    </div>
    <div style={{ marginBottom: 8 }}>
      <label>Voice profile</label>
      <select value={activeVoiceProfile} onChange={e => setActiveVoiceProfile(e.target.value)}>
        {voiceProfiles.length ? voiceProfiles.map((v: any) => <option key={v.id} value={v.id}>{v.name} ({v.gender})</option>) : <option value="neo-m1">Nova Drift (male)</option>}
      </select>
      <button onClick={applyVoiceProfile}>Apply voice</button>
    </div>
    <div style={{ marginTop: 12 }}>
      <h4>Installer</h4>
      <input placeholder="Package name (e.g. ziggy-updater)" value={packageName} onChange={e => setPackageName(e.target.value)} />
      <input placeholder="Reason / notes" value={packageReason} onChange={e => setPackageReason(e.target.value)} />
      <div style={{ marginTop: 6 }}>
        <button onClick={prepareInstall}>Prepare Install (creates task)</button>
        <button onClick={performInstall}>Perform Install (operator)</button>
        <button onClick={rollbackInstall}>Rollback Install (operator)</button>
      </div>
      <div style={{ marginTop: 8 }}>
        <button onClick={triggerSelfHeal}>Run Self-Heal</button>
      </div>
    </div>
    <div style={{ marginTop: 12 }}>
      <button onClick={() => setNotification('Preview and accept update flow (scaffold)')}>Preview update</button>
      <button onClick={() => setNotification('Rollback executed (scaffold)')}>Rollback to previous</button>
    </div>
    {notification ? <div className="notification">{notification}</div> : null}
    <div style={{ marginTop: 12 }}>
      <button onClick={() => onClose && onClose()}>Close</button>
    </div>
  </aside>;
}
