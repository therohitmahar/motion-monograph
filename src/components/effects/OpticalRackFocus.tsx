import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface Props {
  values: Record<string, number>;
  text?: string;
  compact?: boolean;
  replayKey?: number;
}

export const OpticalRackFocus: React.FC<Props> = ({ values, text, compact = false, replayKey = 0 }) => {
  const maxBlur = values.maxBlur ?? 12;
  const startScale = values.startScale ?? 0.94;
  const duration = values.duration ?? 900;
  const stagger = values.stagger ?? 150;

  const lines = (text || 'Designed to disappear.\nEngineered to stay sharp.\nBuilt for the long focus.')
    .split('\n')
    .filter(Boolean);

  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  // Studio mode: trigger on mount / replay / param change
  useEffect(() => {
    if (compact) return;
    setVisible(false);
    const t = setTimeout(() => setVisible(true), 70);
    return () => clearTimeout(t);
  }, [compact, replayKey, maxBlur, startScale, duration, stagger]);

  // Gallery mode: reveal when scrolled into viewport (and reset when scrolled out)
  useEffect(() => {
    if (!compact || !rootRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      { threshold: 0.45 }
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
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: compact ? '28px' : '48px',
        textAlign: 'center',
      }}
    >
      <div
        className="optical-focus-group"
        style={{
          fontSize: compact ? 'clamp(1.2rem, 1.8vw, 1.65rem)' : 'clamp(2rem, 3.6vw, 3.2rem)',
          fontWeight: 400,
          lineHeight: 1.15,
          letterSpacing: '-0.035em',
        }}
      >
        {lines.map((line, i) => (
          <span
            key={i}
            className="optical-focus-line"
            style={{
              display: 'block',
              transition: visible
                ? `filter ${duration}ms var(--ease-out) ${i * stagger}ms, transform ${duration}ms var(--ease-out) ${i * stagger}ms, opacity ${duration}ms var(--ease-out) ${i * stagger}ms`
                : 'filter 260ms ease, transform 260ms ease, opacity 260ms ease',
              filter: visible ? 'blur(0px)' : `blur(${maxBlur}px)`,
              transform: visible ? 'scale(1)' : `scale(${startScale})`,
              opacity: visible ? 1 : 0,
              willChange: 'filter, transform, opacity',
            }}
          >
            {line}
          </span>
        ))}
      </div>

      {!compact && (
        <div className="stage-float-bar">
          <button
            className="stage-pill-btn"
            type="button"
            onClick={() => {
              setVisible(false);
              setTimeout(() => setVisible(true), 70);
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
