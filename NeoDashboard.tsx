import React, { useEffect, useState } from 'react';

type Reply = { id: number; text: string };

export default function GlassReplies({ initial = [] as string[] }: { initial?: string[] }) {
  const [queue, setQueue] = useState<Reply[]>(() => initial.map((t, i) => ({ id: i, text: t })));

  useEffect(() => {
    if (!initial.length) return;
    const next = initial.map((t, i) => ({ id: Date.now() + i, text: t }));
    setQueue(next.slice(0, 7));
  }, [initial]);

  useEffect(() => {
    if (!queue.length) return;
    const timer = setInterval(() => {
      setQueue(q => q.slice(1));
    }, 5000);
    return () => clearInterval(timer);
  }, [queue.length]);

  return <div style={{ position: 'fixed', left: '50%', transform: 'translateX(-50%)', bottom: 94, width: 'min(860px, calc(100vw - 24px))', pointerEvents: 'none', zIndex: 130 }}>
    {queue.map((r, idx) => (
      <div key={r.id} style={{
        backdropFilter: 'blur(9px)',
        background: 'rgba(15,28,50,0.45)',
        border: '1px solid rgba(159,226,255,0.36)',
        color: '#eef7ff',
        marginTop: idx ? 8 : 0,
        padding: '8px 12px',
        borderRadius: 10,
        opacity: 1 - idx * 0.25,
        transform: `translateY(-${idx * 8}px)`,
        transition: 'all 900ms ease-out',
        textAlign: 'center',
      }}>
        <strong style={{ display: 'block', fontWeight: 700 }}>{r.text.split('\n')[0]}</strong>
        {r.text.split('\n').slice(1).map((line, i) => <div key={i} style={{ fontSize: 12, opacity: 0.9 }}>{line}</div>)}
      </div>
    ))}
  </div>;
}
