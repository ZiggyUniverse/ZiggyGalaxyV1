import React, { useCallback, useEffect, useRef, useState } from 'react';
import HieroglyphButton from './HieroglyphButton';

export default function SpeechControls() {
  const [input, setInput]       = useState('');
  const [reply, setReply]       = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [sending, setSending]   = useState(false);
  const recognitionRef = useRef<any>(null);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || sending) return;
    setSending(true);
    setReply(null);
    try {
      const res = await fetch('/api/ziggy/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      if (res.ok) {
        const j = await res.json();
        const r = j.response || j.reply || j.message || (typeof j === 'string' ? j : null);
        if (r) {
          setReply(r);
          window.dispatchEvent(new CustomEvent('ziggy:speech-response', { detail: r }));
          try {
            const utt = new SpeechSynthesisUtterance(r);
            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(utt);
          } catch { /* no TTS available */ }
        }
      }
    } catch { /* ignore */ }
    setSending(false);
  }, [sending]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { sendMessage(input); setInput(''); }
  };

  const toggleMic = useCallback(() => {
    const Rec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Rec) { alert('Speech recognition not supported in this browser.'); return; }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const rec = new Rec();
    recognitionRef.current = rec;
    rec.lang = 'en-GB'; rec.interimResults = false; rec.maxAlternatives = 1;
    rec.onstart  = () => setListening(true);
    rec.onend    = () => setListening(false);
    rec.onresult = (ev: any) => {
      const transcript = ev.results[0][0].transcript;
      setInput(transcript);
      sendMessage(transcript);
    };
    rec.start();
  }, [listening, sendMessage]);

  /* listen for global voice-toggle events */
  useEffect(() => {
    const h = () => toggleMic();
    window.addEventListener('ziggy:voice-toggle', h);
    return () => window.removeEventListener('ziggy:voice-toggle', h);
  }, [toggleMic]);

  return (
    <div className="speech-controls">
      <input
        className="speech-input"
        placeholder="Speak or type to Ziggy…"
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={sending}
        aria-label="Send message to Ziggy"
      />
      <HieroglyphButton
        label={sending ? '…' : 'Send'}
        disabled={sending || !input.trim()}
        onClick={() => { sendMessage(input); setInput(''); }}
        variant="teal"
        size="md"
        title="Send message to Ziggy"
      />
      <button
        className={`mic-btn${listening ? ' listening' : ''}`}
        onClick={toggleMic}
        title={listening ? 'Stop listening' : 'Start voice input'}
        type="button"
        aria-label="Toggle microphone"
      >
        🎙️
      </button>
      {reply && (
        <div className="speech-reply" title={reply}>
          ↳ {reply}
        </div>
      )}
    </div>
  );
}
