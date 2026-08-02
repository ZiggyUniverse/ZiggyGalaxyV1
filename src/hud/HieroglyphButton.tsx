import React, { useCallback, useRef, useState } from 'react';

/* Tech-mystical symbol pool — Unicode blend of runes, alchemical, ancient Egyptian,
   and geometric tech symbols. Animation is LOCAL to each button's text only. */
const GLYPH_POOL = [
  '𓂀','𓆟','𓅓','𓃰','𓁈','𓆑','𓅱','𓆏','𓃭',
  'ᚠ','ᚢ','ᚦ','ᚨ','ᚱ','ᚲ','ᚷ','ᚹ','ᛁ','ᛃ','ᛇ','ᛈ','ᛉ','ᛊ','ᛏ','ᛒ','ᛖ','ᛗ','ᛟ',
  '⌬','⎊','⍟','⏣','⍦','⍣','⌖','◈','◉','◊','◍','⌘','⍤','⍥','⌨',
  '⎔','⎕','⎧','⎩','⎫','⎭','⎪','⎮','⎯','⎲','⎳',
  '⟁','⟂','⟃','⟄','⟅','⟆','⌁','⌂','⌃','⌄','⌅','⌆','⌇',
];

function pickGlyphs(count: number): string {
  const result: string[] = [];
  const pool = [...GLYPH_POOL];
  for (let i = 0; i < count; i++) {
    result.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  return result.join(' ');
}

export interface HieroglyphButtonProps {
  label: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  variant?: 'default' | 'teal' | 'gold' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  title?: string;
}

export default function HieroglyphButton({
  label, icon, onClick, className = '', disabled = false,
  variant = 'default', size = 'md', title,
}: HieroglyphButtonProps) {
  const [glyphVisible, setGlyphVisible] = useState(false);
  const [currentGlyph, setCurrentGlyph] = useState('');
  const [faded, setFaded] = useState(false);
  const [ripple, setRipple] = useState(false);
  const cycleRef = useRef<number | null>(null);

  const runAnimation = useCallback(() => {
    if (disabled) return;

    /* 1. fade out label */
    setFaded(true);
    setGlyphVisible(true);
    setRipple(true);
    setTimeout(() => setRipple(false), 500);

    /* 2. cycle glyphs every 90ms for 420ms = ~4-5 cycles */
    const totalDuration = 400 + Math.random() * 200; // 400–600ms
    const cycleInterval = 80 + Math.random() * 40;   // 80–120ms
    const start = performance.now();

    const cycle = () => {
      const elapsed = performance.now() - start;
      if (elapsed >= totalDuration) {
        setGlyphVisible(false);
        setFaded(false);
        setCurrentGlyph('');
        onClick?.();
        return;
      }
      setCurrentGlyph(pickGlyphs(2));
      cycleRef.current = requestAnimationFrame(() => setTimeout(cycle, cycleInterval));
    };
    cycle();
  }, [disabled, onClick]);

  const sizeClass = size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : '';
  const variantClass = variant !== 'default' ? variant : '';

  return (
    <button
      className={`hglyph-btn ${variantClass} ${sizeClass} ${ripple ? 'ripple' : ''} ${className}`}
      onClick={runAnimation}
      disabled={disabled}
      title={title || label}
      type="button"
    >
      <span className={`hglyph-inner${faded ? ' fade-out' : ''}`}>
        {icon && <span className="hglyph-icon">{icon}</span>}
        <span className="hglyph-label-text">{label}</span>
      </span>
      <span className={`hglyph-glyph${glyphVisible ? ' running' : ''}`} aria-hidden>
        {currentGlyph}
      </span>
    </button>
  );
}
