import React, { useMemo, useState } from 'react';

type MediaItem = {
  id: string;
  kind: 'image' | 'video';
  title: string;
  src: string;
  note?: string;
};

export default function MediaVaultPanel({ state }: { state: any }) {
  const items = useMemo(() => {
    const custom = Array.isArray(state?.inventory?.mediaGallery) ? state.inventory.mediaGallery : [];
    const mapped = custom
      .filter((x: any) => x && (x.kind === 'image' || x.kind === 'video') && typeof x.src === 'string')
      .map((x: any, idx: number) => ({
        id: String(x.id || `custom-${idx}`),
        kind: x.kind,
        title: String(x.title || `Media ${idx + 1}`),
        src: String(x.src),
        note: String(x.note || ''),
      }));
    return mapped;
  }, [state]);

  const [index, setIndex] = useState(0);
  const [volume, setVolume] = useState(0.82);
  const [brightness, setBrightness] = useState(1);
  const active = items[Math.min(index, items.length - 1)] || null;

  const prev = () => setIndex(i => (i - 1 + items.length) % items.length);
  const next = () => setIndex(i => (i + 1) % items.length);

  return <section className="panel media-vault-panel">
    <div className="panel-title">
      <div>
        <h2>Media Vault</h2>
        <span>Artwork and video review console</span>
      </div>
      <div className="badge">{items.length} ITEMS</div>
    </div>

    <div className="media-view" style={{ filter: `brightness(${brightness})` }}>
      {!active && <div className="media-empty">No generated media has been stored yet. Ziggy will show completed work here once real assets exist.</div>}
      {active?.kind === 'video' ? (
        <video key={active.id} src={active.src} controls playsInline muted={false} style={{ width: '100%', borderRadius: 14 }} onLoadedMetadata={(e) => { e.currentTarget.volume = volume; }} />
      ) : (
        active && <img src={active.src} alt={active.title || 'media'} style={{ width: '100%', borderRadius: 14, display: 'block' }} />
      )}
    </div>

    <div className="media-meta">
      <strong>{active?.title || 'No live asset selected'}</strong>
      <small>{active?.note || 'Waiting for a real generated asset.'}</small>
    </div>

    <div className="media-controls">
      <button onClick={prev} disabled={!items.length}>Previous</button>
      <button onClick={next} disabled={!items.length}>Next</button>
      <label>
        Volume
        <input type="range" min={0} max={1} step={0.01} value={volume} onChange={(e) => setVolume(Number(e.target.value))} />
      </label>
      <label>
        Brightness
        <input type="range" min={0.6} max={1.4} step={0.01} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} />
      </label>
    </div>
  </section>;
}
