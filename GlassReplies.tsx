import { useEffect, useMemo, useRef, useState } from 'react';

type CognitiveState = {
  thought_energy?: number;
  speech_activity?: number;
  memory_activity?: number;
  execution_activity?: number;
  confidence?: number;
  risk_level?: number;
  mode?: string;
  last_event?: string;
};

type Ripple = {
  id: number;
  x: number;
  amplitude: number;
  frequency: number;
  width: number;
  decay: number;
};

type Props = {
  state?: CognitiveState;
  cpuTemp?: number;
  cpuLoad?: number;
  featurePoles?: number;
  thoughtPulse?: string | number;
  speechText?: string;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const hashString = (input: string) => input.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);

export default function CoreVisualization({
  state,
  cpuTemp = 40,
  cpuLoad = 0.2,
  featurePoles = 0,
  thoughtPulse = '',
  speechText = '',
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sizeRef = useRef({ width: 0, height: 0 });
  const pointerRef = useRef({ x: 0.5, active: false });
  const ripplesRef = useRef<Ripple[]>([]);
  const liveRef = useRef({ state, cpuTemp, cpuLoad, featurePoles, thoughtPulse, speechText });
  const [panelSize, setPanelSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    liveRef.current = { state, cpuTemp, cpuLoad, featurePoles, thoughtPulse, speechText };
  }, [state, cpuTemp, cpuLoad, featurePoles, thoughtPulse, speechText]);

  const signal = useMemo(() => {
    const currentState = state || {};
    const thought = clamp((currentState.thought_energy ?? 55) / 100, 0, 1);
    const speech = clamp((currentState.speech_activity ?? (speechText ? Math.min(100, speechText.length * 8) : 0)) / 100, 0, 1);
    const memory = clamp((currentState.memory_activity ?? 35) / 100, 0, 1);
    const execution = clamp((currentState.execution_activity ?? 25) / 100, 0, 1);
    const confidence = clamp((currentState.confidence ?? 50) / 100, 0, 1);
    const risk = clamp((currentState.risk_level ?? 0) / 100, 0, 1);
    const temp = clamp((cpuTemp - 20) / 65, 0, 1);
    const load = clamp(cpuLoad, 0, 1);

    return {
      thought,
      speech,
      memory,
      execution,
      confidence,
      risk,
      temp,
      load,
      mode: currentState.mode || 'idle',
      label: speechText.trim() || currentState.last_event || 'awaiting signal',
      energy: clamp(
        thought * 0.34 +
          speech * 0.3 +
          memory * 0.16 +
          execution * 0.18 +
          confidence * 0.14 +
          load * 0.2 +
          temp * 0.12 +
          featurePoles * 0.01,
        0,
        1.3,
      ),
    };
  }, [state, cpuTemp, cpuLoad, featurePoles, speechText]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      sizeRef.current = { width, height };
      setPanelSize({ width, height });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(container);
    window.addEventListener('resize', updateSize);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  useEffect(() => {
    const width = Math.max(1, sizeRef.current.width);
    const seed = hashString([
      signal.mode,
      signal.label,
      signal.thought,
      signal.speech,
      signal.memory,
      signal.execution,
      signal.confidence,
      signal.risk,
      thoughtPulse,
      featurePoles,
    ].join('|'));

    const rippleX = ((seed % 997) / 996) * width;
    ripplesRef.current = [
      ...ripplesRef.current,
      {
        id: seed + Date.now(),
        x: rippleX,
        amplitude: 18 + signal.energy * 42,
        frequency: 1.3 + signal.speech * 1.2 + (seed % 5) * 0.08,
        width: 60 + signal.thought * 160,
        decay: 0.94,
      },
    ].slice(-16);
  }, [signal, thoughtPulse, featurePoles]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const dpr = window.devicePixelRatio || 1;

    const resizeCanvas = () => {
      const { width, height } = sizeRef.current;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resizeCanvas();

    const draw = () => {
      const { width, height } = sizeRef.current;
      const pxWidth = Math.max(1, canvas.width / dpr);
      const pxHeight = Math.max(1, canvas.height / dpr);
      const now = performance.now() * 0.001;
      const midY = pxHeight * 0.52;
      const current = liveRef.current;
      const currentState = current.state || {};
      const speech = clamp((currentState.speech_activity ?? (current.speechText ? Math.min(100, current.speechText.length * 8) : 0)) / 100, 0, 1);
      const thought = clamp((currentState.thought_energy ?? 55) / 100, 0, 1);
      const memory = clamp((currentState.memory_activity ?? 35) / 100, 0, 1);
      const execution = clamp((currentState.execution_activity ?? 25) / 100, 0, 1);
      const confidence = clamp((currentState.confidence ?? 50) / 100, 0, 1);
      const risk = clamp((currentState.risk_level ?? 0) / 100, 0, 1);
      const load = clamp(current.cpuLoad, 0, 1);
      const temp = clamp((current.cpuTemp - 20) / 65, 0, 1);
      const pulse = 10 + thought * 16 + speech * 24 + load * 18;
      const baseAmplitude = 18 + thought * 24 + speech * 30 + execution * 16 + load * 20;
      const baseline = midY + Math.sin(now * 1.2) * 4 + (risk - 0.25) * 18;
      const accentHue = 178 + temp * 42 + load * 30 + risk * 32;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const background = ctx.createRadialGradient(pxWidth * 0.5 * dpr, pxHeight * 0.5 * dpr, 40, pxWidth * 0.5 * dpr, pxHeight * 0.5 * dpr, Math.max(pxWidth, pxHeight) * 0.72 * dpr);
      background.addColorStop(0, `rgba(16, 34, 54, ${0.6 + thought * 0.08})`);
      background.addColorStop(0.45, `rgba(8, 18, 33, ${0.42 + risk * 0.08})`);
      background.addColorStop(1, 'rgba(4, 8, 16, 0.96)');
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = `rgba(130, 244, 255, ${0.08 + confidence * 0.08})`;
      ctx.lineWidth = 1 * dpr;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 28) {
        const y = baseline + Math.sin((x / width) * Math.PI * 4 + now * 0.7) * (6 + memory * 10);
        ctx.moveTo(x * dpr, (y - 7) * dpr);
        ctx.lineTo(x * dpr, (y + 7) * dpr);
      }
      ctx.stroke();

      for (let i = ripplesRef.current.length - 1; i >= 0; i -= 1) {
        const ripple = ripplesRef.current[i];
        ripple.amplitude *= ripple.decay;
        ripple.width *= 0.995;
        ripple.frequency += Math.sin(now * 0.2 + ripple.id) * 0.0005;
        if (ripple.amplitude < 0.5) ripplesRef.current.splice(i, 1);
      }

      const pointerX = pointerRef.current.active ? pointerRef.current.x * width : width * 0.5;
      const samples: { x: number; y: number; y2: number }[] = [];

      for (let x = 0; x <= width; x += 8) {
        const t = x / width;
        let wave = Math.sin(t * Math.PI * (4.6 + speech * 1.8) + now * (2.1 + speech * 1.8)) * baseAmplitude;
        wave += Math.sin(t * Math.PI * (10.4 + thought * 1.6) - now * (1.4 + memory * 1.2)) * (8 + memory * 18);
        wave += Math.sin((t * 2.4 + now * 0.35) * Math.PI * 2) * (2 + confidence * 5);

        const pointerDelta = Math.abs(x - pointerX);
        if (pointerDelta < width * 0.34) {
          const pointerFalloff = 1 - pointerDelta / (width * 0.34);
          wave += Math.sin((x / width) * Math.PI * 7 + now * 3.2) * 10 * pointerFalloff;
        }

        for (const ripple of ripplesRef.current) {
          const delta = x - ripple.x;
          const distance = Math.abs(delta);
          const envelope = Math.exp(-((distance * distance) / Math.max(1, ripple.width * ripple.width)));
          wave += Math.sin((delta / 38) * ripple.frequency - now * 4.4) * ripple.amplitude * envelope;
        }

        samples.push({ x, y: baseline - wave, y2: baseline - wave * 0.62 });
      }

      const wavePath = new Path2D();
      const ghostPath = new Path2D();
      samples.forEach((point, index) => {
        if (index === 0) {
          wavePath.moveTo(point.x * dpr, point.y * dpr);
          ghostPath.moveTo(point.x * dpr, point.y2 * dpr);
        } else {
          wavePath.lineTo(point.x * dpr, point.y * dpr);
          ghostPath.lineTo(point.x * dpr, point.y2 * dpr);
        }
      });

      ctx.save();
      ctx.shadowBlur = 24 * dpr;
      ctx.shadowColor = `hsla(${accentHue}, 100%, 70%, 0.72)`;
      ctx.strokeStyle = `hsla(${accentHue}, 100%, 75%, ${0.72 + confidence * 0.1})`;
      ctx.lineWidth = 3.6 * dpr;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke(wavePath);
      ctx.restore();

      ctx.save();
      ctx.shadowBlur = 12 * dpr;
      ctx.shadowColor = `hsla(${accentHue + 24}, 100%, 70%, 0.4)`;
      ctx.strokeStyle = `hsla(${accentHue + 16}, 100%, 68%, ${0.36 + speech * 0.24})`;
      ctx.lineWidth = 1.5 * dpr;
      ctx.setLineDash([12 * dpr, 8 * dpr]);
      ctx.stroke(ghostPath);
      ctx.restore();

      const pointX = pointerRef.current.active ? pointerX : width * (0.5 + Math.sin(now * 0.4) * 0.16);
      const pointY = baseline - Math.sin(now * 4.8) * pulse;
      const glow = ctx.createRadialGradient(pointX * dpr, pointY * dpr, 0, pointX * dpr, pointY * dpr, 120 * dpr);
      glow.addColorStop(0, `hsla(${accentHue}, 100%, 72%, ${0.24 + speech * 0.18})`);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pointX * dpr, pointY * dpr, 120 * dpr, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(227, 251, 255, ${0.7 + confidence * 0.2})`;
      ctx.beginPath();
      ctx.arc(pointX * dpr, pointY * dpr, 2.6 * dpr, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(229, 251, 255, 0.88)';
      ctx.font = `${12 * dpr}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`mode ${signal.mode}`, 20 * dpr, 18 * dpr);
      ctx.fillText(`speech ${(speech * 100).toFixed(0)}%`, 20 * dpr, 38 * dpr);
      ctx.fillText(`thought ${(thought * 100).toFixed(0)}%`, 20 * dpr, 58 * dpr);
      ctx.fillText(`confidence ${(confidence * 100).toFixed(0)}%`, 20 * dpr, 78 * dpr);
      ctx.textAlign = 'right';
      ctx.fillText(signal.label.slice(0, 54), (width - 20) * dpr, 18 * dpr);
      ctx.fillText(`load ${(load * 100).toFixed(0)}%`, (width - 20) * dpr, 38 * dpr);
      ctx.fillText(`temp ${(temp * 100).toFixed(0)}%`, (width - 20) * dpr, 58 * dpr);

      raf = window.requestAnimationFrame(draw);
    };

    raf = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(raf);
  }, [panelSize.width, panelSize.height, signal]);

  const stats = signal;

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: 340,
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 20,
        background: 'linear-gradient(180deg, rgba(7,16,30,0.96), rgba(4,10,18,0.98))',
        border: '1px solid rgba(140, 245, 255, 0.12)',
      }}
      onPointerMove={event => {
        const rect = event.currentTarget.getBoundingClientRect();
        pointerRef.current = { x: clamp((event.clientX - rect.left) / rect.width, 0, 1), active: true };
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      onPointerDown={event => {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
        ripplesRef.current = [
          ...ripplesRef.current,
          {
            id: Date.now(),
            x: x * rect.width,
            amplitude: 42 + stats.speech * 38,
            frequency: 1.8 + stats.thought * 0.9,
            width: 88 + stats.energy * 160,
            decay: 0.92,
          },
        ].slice(-16);
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          filter: 'drop-shadow(0 8px 22px rgba(0,0,0,0.35))',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '18px 20px',
          color: 'rgba(229, 251, 255, 0.92)',
          textShadow: '0 0 18px rgba(117, 247, 255, 0.35)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, fontSize: 12, letterSpacing: '0.18em', textTransform: 'uppercase' }}>
          <span style={{ color: 'rgba(128, 245, 255, 0.82)' }}>Cognitive Wave</span>
          <span style={{ color: 'rgba(180, 255, 215, 0.76)' }}>speech + thought + execution</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10, fontSize: 12 }}>
          <div style={{ backdropFilter: 'blur(10px)', background: 'rgba(9, 18, 31, 0.34)', border: '1px solid rgba(128, 245, 255, 0.10)', borderRadius: 14, padding: '10px 12px' }}>
            <div style={{ opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.14em' }}>Speech</div>
            <strong>{Math.round(stats.speech * 100)}%</strong>
          </div>
          <div style={{ backdropFilter: 'blur(10px)', background: 'rgba(9, 18, 31, 0.34)', border: '1px solid rgba(128, 245, 255, 0.10)', borderRadius: 14, padding: '10px 12px' }}>
            <div style={{ opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.14em' }}>Thought</div>
            <strong>{Math.round(stats.thought * 100)}%</strong>
          </div>
          <div style={{ backdropFilter: 'blur(10px)', background: 'rgba(9, 18, 31, 0.34)', border: '1px solid rgba(128, 245, 255, 0.10)', borderRadius: 14, padding: '10px 12px' }}>
            <div style={{ opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.14em' }}>Confidence</div>
            <strong>{Math.round(stats.confidence * 100)}%</strong>
          </div>
          <div style={{ backdropFilter: 'blur(10px)', background: 'rgba(9, 18, 31, 0.34)', border: '1px solid rgba(128, 245, 255, 0.10)', borderRadius: 14, padding: '10px 12px' }}>
            <div style={{ opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.14em' }}>Mode</div>
            <strong>{stats.mode}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
