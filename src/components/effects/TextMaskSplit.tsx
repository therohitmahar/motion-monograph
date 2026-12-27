import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface Props {
  values: Record<string, number>;
  text?: string;
  compact?: boolean;
  replayKey?: number;
}

export const TextMaskSplit: React.FC<Props> = ({ values, text, compact = false, replayKey = 0 }) => {
  const duration = values.duration ?? 740;
  const stagger = values.stagger ?? 90;
  const distance = values.distance ?? 110;
  const skewY = values.skewY ?? 2;

  const lines = (text || 'Craft is the details\nnobody asked for,\nbut everyone notices.')
    .split('\n')
    .filter(Boolean);

  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  // Studio mode: trigger on mount / replay / param change
  useEffect(() => {
    if (compact) return;
    setOpen(false);
    const t = setTimeout(() => setOpen(true), 60);
    return () => clearTimeout(t);
  }, [compact, replayKey, duration, stagger, distance, skewY]);

  // Gallery mode: reveal when scrolled into viewport (and reset when scrolled out)
  useEffect(() => {
    if (!compact || !rootRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setOpen(entry.isIntersecting);
      },
      { threshold: 0.4 }
    );
    observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, [compact]);

  return (
    <div
      ref={rootRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        padding: compact ? 'clamp(28px, 5vw, 72px)' : '48px',
      }}
    >
      <div
        style={{
          fontSize: compact ? 'clamp(1.85rem, 3.6vw, 3.4rem)' : 'clamp(2.1rem, 3.8vw, 3.4rem)',
          fontWeight: 400,
          lineHeight: 1.08,
          letterSpacing: '-0.04em',
        }}
      >
        {lines.map((line, i) => (
          <span
            key={i}
            style={{
              display: 'block',
              overflow: 'hidden',
              paddingBottom: '0.08em',
            }}
          >
            <span
              className="mask-split-inner"
              style={{
                display: 'block',
                transformOrigin: 'left top',
                transition: open
                  ? `transform ${duration}ms var(--ease-out) ${i * stagger}ms`
                  : 'transform 220ms ease',
                transform: open
                  ? 'translate3d(0, 0%, 0) skewY(0deg)'
                  : `translate3d(0, ${distance}%, 0) skewY(${skewY}deg)`,
                willChange: 'transform',
              }}
            >
              {line}
            </span>
          </span>
        ))}
      </div>

      {!compact && (
        <div className="stage-float-bar">
          <button
            className="stage-pill-btn"
            type="button"
            onClick={() => {
              setOpen(false);
              setTimeout(() => setOpen(true), 70);
            }}
          >
            <RotateCcw size={13} />
            <span>Replay</span>
          </button>
        </div>
      )}
    </div>
  );
};
