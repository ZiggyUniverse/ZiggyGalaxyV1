import React, { useEffect, useRef, useState } from 'react';

/* Mini sparkline bar chart */
export function SparkGraph({ data, color = '#7c3aed', height = 32 }: {
  data: number[]; color?: string; height?: number;
}) {
  const max = Math.max(...data, 1);
  return (
    <div className="sparkline" style={{ height }}>
      {data.map((v, i) => (
        <div
          key={i} className="spark-bar"
          style={{
            height: `${Math.max(8, (v / max) * 100)}%`,
            background: color,
            opacity: 0.4 + 0.6 * (i / data.length),
          }}
        />
      ))}
    </div>
  );
}

/* Animated counter that tweens to target value */
function AnimatedValue({ value, unit = '' }: { value: number; unit?: string }) {
  const [display, setDisplay] = useState(value);
  const ref = useRef(value);
  useEffect(() => {
    const diff = value - ref.current;
    if (Math.abs(diff) < 0.01) return;
    const steps = 12;
    let step = 0;
    const id = setInterval(() => {
      step += 1;
      setDisplay(ref.current + diff * (step / steps));
      if (step >= steps) { ref.current = value; clearInterval(id); }
    }, 35);
    return () => clearInterval(id);
  }, [value]);

  const fmt = (n: number) =>
    n >= 1000 ? (n / 1000).toFixed(1) + 'k' : n < 10 ? n.toFixed(2) : Math.round(n).toString();

  return <>{fmt(display)}{unit}</>;
}

/* Single telemetry card */
export function TelemCard({ label, value, sub, bar, barColor, unit }: {
  label: string;
  value: number | string;
  sub?: string;
  bar?: number; // 0-100
  barColor?: 'purple' | 'gold' | 'green' | 'red';
  unit?: string;
}) {
  return (
    <div className="telem-card">
      <div className="telem-label">{label}</div>
      <div className="telem-value">
        {typeof value === 'number'
          ? <AnimatedValue value={value} unit={unit} />
          : value}
      </div>
      {sub && <div className="telem-sub">{sub}</div>}
      {bar !== undefined && (
        <div className="telem-bar">
          <div
            className={`telem-bar-fill ${barColor || 'purple'}`}
            style={{ width: `${Math.min(100, Math.max(0, bar))}%` }}
          />
        </div>
      )}
    </div>
  );
}

/* Dense telemetry grid wired to /api/telemetry + /api/ziggy/status */
export default function TelemetryGrid() {
  const [telem, setTelem] = useState<any>({});
  const [ziggy, setZiggy] = useState<any>({});
  const [history, setHistory] = useState<number[]>([10, 14, 12, 18, 22, 19, 25, 21]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [tr, zr] = await Promise.all([
          fetch('/api/telemetry'), fetch('/api/ziggy/status'),
        ]);
        if (tr.ok && mounted) { const j = await tr.json(); setTelem(j); }
        if (zr.ok && mounted) { const j = await zr.json(); setZiggy(j); }
      } catch { /* ignore */ }
    };
    load();
    const t = setInterval(load, 4000);
    return () => { mounted = false; clearInterval(t); };
  }, []);

  /* grow sparkline history with CPU load */
  useEffect(() => {
    const cpu = telem.cpu_load_pct ?? telem.cpuLoad ?? null;
    if (cpu !== null) {
      setHistory(h => [...h.slice(-19), Number(cpu)]);
    }
  }, [telem]);

  const cpu   = telem.cpu_load_pct ?? telem.cpuLoad ?? 18;
  const mem   = telem.memory_pct   ?? telem.memoryPct ?? 34;
  const gas   = telem.gasPriceGwei ?? 22;
  const block = telem.blockNumber  ?? 0;
  const agentCount = telem.agentCount ?? telem.agent_count ?? 6;
  const tokens = telem.tokensPerSec ?? telem.tokens_per_sec ?? 182;

  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="telemetry-grid">
        <TelemCard label="CPU Load" value={cpu} unit="%" bar={cpu} barColor="purple" />
        <TelemCard label="Memory"   value={mem} unit="%" bar={mem} barColor="gold" />
        <TelemCard label="Agents"   value={agentCount} sub="active" />
        <TelemCard label="Tokens/s" value={tokens} barColor="green" bar={Math.min(100, tokens / 2)} />
        <TelemCard label="Gas (Gwei)" value={gas} unit="" barColor="gold" bar={Math.min(100, gas / 1.2)} />
        <TelemCard label="Block"    value={block > 0 ? block : '–'} sub="latest" />
      </div>
      <div className="graph-widget">
        <div className="graph-title">CPU LOAD HISTORY</div>
        <SparkGraph data={history} color="#7c3aed" />
      </div>
    </div>
  );
}
