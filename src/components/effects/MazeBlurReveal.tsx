import React, { useEffect, useRef, useState } from 'react';

interface Props {
  values: Record<string, number>;
  text?: string;
  compact?: boolean;
  replayKey?: number;
  onTelemetry?: (label: string) => void;
}

const DEFAULT_LINES = [
  'Recruit the right participants, run rigorous',
  'studies with research-grade AI, and bring',
  'evidence into every decision. With Maze,',
  'every study builds on the last.',
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function splitIntoLines(text?: string): string[] {
  if (!text) return DEFAULT_LINES;
  if (text.includes('\n')) return text.split('\n').filter(Boolean);
  const words = text.trim().split(/\s+/);
  if (words.length <= 6) return [text.trim()];
  const perLine = Math.ceil(words.length / 4);
  const out: string[] = [];
  for (let i = 0; i < words.length; i += perLine) {
    out.push(words.slice(i, i + perLine).join(' '));
  }
  return out;
}

export const MazeBlurReveal: React.FC<Props> = ({
  values,
  text,
  onTelemetry,
}) => {
  const maxBlur = values.maxBlur ?? 8;
  const minOpacity = values.minOpacity ?? 0.5;
  const stagger = values.stagger ?? 0.25;
  const lerp = values.lerp ?? 0.1;

  const lines = splitIntoLines(text);
  const [progress, setProgress] = useState(0);

  const wrapRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef(0);
  const targetRef = useRef(0);
  const telemetryRef = useRef(onTelemetry);
  telemetryRef.current = onTelemetry;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setProgress(1);
      return;
    }

    let raf = 0;
    let last = 0;

    const computeWindowProgress = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Exact Maze.co viewport trigger: top 80% -> top 28%
      const startY = vh * 0.82;
      const endY = vh * 0.26;
      return clamp01((startY - rect.top) / (startY - endY));
    };

    const emitTelemetry = (p: number) => {
      if (!telemetryRef.current) return;
      const total = 1 + (lines.length - 1) * stagger;
      const u2 = clamp01(p * total - stagger);
      const b2 = (maxBlur * (1 - u2) * (1 - u2)).toFixed(1);
      telemetryRef.current(`${Math.round(p * 100)}% · ${b2}px`);
    };

    targetRef.current = computeWindowProgress();
    currentRef.current = targetRef.current;
    setProgress(currentRef.current);
    emitTelemetry(currentRef.current);

    const tick = (now: number) => {
      const dt = last ? Math.min(32, now - last) / 16.667 : 1;
      last = now;
      const alpha = 1 - Math.pow(1 - lerp, dt);
      const delta = targetRef.current - currentRef.current;

      if (Math.abs(delta) > 0.0005) {
        currentRef.current += delta * alpha;
        setProgress(currentRef.current);
        emitTelemetry(currentRef.current);
        raf = requestAnimationFrame(tick);
      } else {
        currentRef.current = targetRef.current;
        setProgress(currentRef.current);
        emitTelemetry(currentRef.current);
        raf = 0;
        last = 0;
      }
    };

    const onScroll = () => {
      targetRef.current = computeWindowProgress();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [lerp, maxBlur, stagger, lines.length]);

  const totalDuration = 1 + (lines.length - 1) * stagger;
  const timelinePos = progress * totalDuration;

  return (
    <div
      ref={wrapRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        padding: 'clamp(36px, 5vw, 72px)',
      }}
    >
      <h3
        aria-label={lines.join(' ')}
        style={{
          fontSize: 'clamp(1.45rem, 2.55vw, 2.45rem)',
          fontWeight: 400,
          lineHeight: '116%',
          letterSpacing: '-0.035em',
          margin: 0,
        }}
      >
        {lines.map((line, i) => {
          const u = clamp01(timelinePos - i * stagger);
          const remaining = (1 - u) * (1 - u); // power1.out
          const blur = maxBlur * remaining;
          const opacity = minOpacity + (1 - minOpacity) * (1 - remaining);

          return (
            <div
              key={i}
              aria-hidden="true"
              style={{
                display: 'block',
                transform: 'translate3d(0, 0, 0)',
                filter: blur < 0.05 ? 'none' : `blur(${blur.toFixed(2)}px)`,
                opacity,
              }}
            >
              {line}
            </div>
          );
        })}
      </h3>

      <div
        className="mono"
        style={{
          position: 'absolute',
          right: 22,
          bottom: 18,
          fontSize: 11.5,
          opacity: 0.6,
          pointerEvents: 'none',
        }}
      >
        SCROLL · {Math.round(progress * 100)}%
      </div>
    </div>
  );
};
