import React, { useEffect, useRef, useState } from 'react';
import { SparkGraph } from './TelemetryGrid';

/* Multi-line graph rendered on canvas */
function LineGraph({ datasets, height = 60, colors = ['#7c3aed', '#06b6d4', '#fbbf24'] }: {
  datasets: number[][];
  height?: number;
  colors?: string[];
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.offsetWidth || 200;
    const h = canvas.offsetHeight || height;
    canvas.width = w; canvas.height = h;
    ctx.clearRect(0, 0, w, h);

    const allValues = datasets.flat();
    const max = Math.max(...allValues, 1);

    datasets.forEach((data, di) => {
      if (!data.length) return;
      const color = colors[di % colors.length];
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.85;
      const step = w / Math.max(data.length - 1, 1);
      data.forEach((v, i) => {
        const x = i * step;
        const y = h - (v / max) * h * 0.9 - h * 0.05;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.stroke();

      /* fill */
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.05;
      ctx.fill();
      ctx.globalAlpha = 1;
    });
  }, [datasets, colors, height]);

  return <canvas ref={canvasRef} style={{ width: '100%', height, display: 'block' }} />;
}

/* Donut gauge */
function Gauge({ value, max = 100, color = '#7c3aed', label = '' }: {
  value: number; max?: number; color?: string; label?: string;
}) {
  const r = 22; const circ = 2 * Math.PI * r;
  const pct = Math.min(1, value / max);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
      <svg width="54" height="54" viewBox="0 0 54 54">
        <circle cx="27" cy="27" r={r} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="4" />
        <circle
          cx="27" cy="27" r={r} fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={`${pct * circ} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 27 27)"
          style={{ transition: 'stroke-dasharray .6s ease', filter: `drop-shadow(0 0 4px ${color})` }}
        />
        <text x="27" y="31" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="700">
          {Math.round(pct * 100)}%
        </text>
      </svg>
      {label && <div style={{ fontSize: 10, color: 'rgba(226,232,240,.55)', textAlign: 'center' }}>{label}</div>}
    </div>
  );
}

/* Revenue sparkline with bars + line overlay */
function RevenueGraph({ history }: { history: number[] }) {
  return (
    <div className="graph-widget">
      <div className="graph-title">REVENUE (7D)</div>
      <SparkGraph data={history} color="#fbbf24" height={36} />
    </div>
  );
}

/* Main Graph Widgets panel */
export default function GraphWidgets({ agentCount = 0 }: { agentCount?: number }) {
  const [cpuHist, setCpuHist]   = useState<number[]>([10, 14, 18, 12, 20, 17, 22, 25]);
  const [memHist, setMemHist]   = useState<number[]>([30, 32, 34, 35, 33, 36, 37, 38]);
  const [revHist, setRevHist]   = useState<number[]>([200, 350, 280, 420, 510, 460, 620, 580]);
  const [cpu, setCpu]           = useState(18);
  const [mem, setMem]           = useState(34);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const r = await fetch('/api/telemetry');
        if (!r.ok || !mounted) return;
        const j = await r.json();
        const c = j.cpu_load_pct ?? j.cpuLoad ?? 18;
        const m = j.memory_pct   ?? j.memoryPct ?? 34;
        setCpu(c); setMem(m);
        setCpuHist(h => [...h.slice(-19), c]);
        setMemHist(h => [...h.slice(-19), m]);
      } catch { /* ignore */ }
    };
    load();
    const t = setInterval(load, 5000);
    return () => { mounted = false; clearInterval(t); };
  }, []);

  return (
    <div className="col" style={{ gap: 12 }}>
      {/* Gauges row */}
      <div className="row" style={{ justifyContent: 'space-around', padding: '4px 0' }}>
        <Gauge value={cpu} color="#7c3aed" label="CPU" />
        <Gauge value={mem} color="#06b6d4" label="Memory" />
        <Gauge value={Math.min(100, agentCount * 12.5)} color="#fbbf24" label="Agents" />
      </div>

      {/* Multi-line CPU + MEM graph */}
      <div className="graph-widget">
        <div className="graph-title">CPU + MEMORY TREND</div>
        <LineGraph datasets={[cpuHist, memHist]} colors={['#7c3aed', '#06b6d4']} height={52} />
      </div>

      <RevenueGraph history={revHist} />
    </div>
  );
}
