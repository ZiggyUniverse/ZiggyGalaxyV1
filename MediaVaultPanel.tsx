import { useEffect, useState } from 'react';
import ReferenceTelemetryOverlay from './ReferenceTelemetryOverlay';
import GlassControlDeck from './GlassControlDeck';
import ZiggyEntityLayer from './ZiggyEntityLayer';
import SpeechDissolve from './SpeechDissolve';
import { nextOpeningIntro } from '../quirky';
import { monitorAudioSources, speak } from '../voice';
import './cosmic-experience.css';

export default function CosmicExperience() {
  const [status] = useState('REFERENCE LOCKED');
  const [intro] = useState(() => nextOpeningIntro());

  useEffect(() => {
    const isMobile = window.matchMedia('(max-width: 760px), (pointer: coarse)').matches;
    if (!isMobile) void speak(intro);
    return monitorAudioSources();
  }, [intro]);

  return <main className="cosmic-experience" aria-label="Ziggy living intelligence">
    <img className="ziggy-master-image" src="/reference/ziggy-master.jpg" alt="Ziggy in a violet cosmic mountain landscape" draggable="false" />
    <ZiggyEntityLayer />
    <SpeechDissolve />
    <ReferenceTelemetryOverlay />
    <GlassControlDeck />
    <div className="cosmic-status"><span /> ZIGGY // {status}</div>
  </main>;
}