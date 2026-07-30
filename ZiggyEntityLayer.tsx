import { useEffect, useState, type CSSProperties } from 'react';
import './speech-dissolve.css';

type SpeechLine = { id: number; text: string; accent: string };

export default function SpeechDissolve() {
  const [line, setLine] = useState<SpeechLine | null>(null);

  useEffect(() => {
    const handleVoice = (event: Event) => {
      const detail = (event as CustomEvent<{ phase?: string; text?: string; accent?: string }>).detail;
      if (detail?.phase !== 'speaking' || !detail.text) return;
      setLine({ id: Date.now(), text: detail.text, accent: detail.accent || '#c789ff' });
    };
    window.addEventListener('ziggy:voice', handleVoice);
    return () => window.removeEventListener('ziggy:voice', handleVoice);
  }, []);

  if (!line) return null;
  return <div className="speech-dissolve" key={line.id} style={{ '--speech-accent': line.accent } as CSSProperties} aria-live="polite"><span>{line.text}</span><i /><i /><i /><i /><i /></div>;
}