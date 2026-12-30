import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface Props {
  values: Record<string, number>;
  text?: string;
  compact?: boolean;
  replayKey?: number;
}

interface ConfettiPiece {
  id: number;
  tx: number;
  ty: number;
  rot: number;
  color: string;
  w: number;
  h: number;
  delay: number;
}

const CONFETTI_COLORS = ['#FAC4D7', '#E5EDAF', '#4ADE80', '#FCD34D', '#FFFFFF', '#5EEAD4'];
const BILL_TOTAL = 2400;
const PRESET_AMOUNTS = [1920, 1680, 2100];

function formatINR(n: number): string {
  return `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(n))}`;
}

function makeConfetti(count: number, spread: number): ConfettiPiece[] {
  const pieces: ConfettiPiece[] = [];
  const scale = spread / 96;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + ((i % 3) - 1) * 0.12;
    const dist = (68 + (i % 5) * 24) * scale;
    pieces.push({
      id: i,
      tx: Math.round(Math.cos(angle) * dist),
      ty: Math.round(Math.sin(angle) * dist - 16 * scale),
      rot: ((i * 53) % 360) - 180,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      w: i % 3 === 0 ? 8 : 6,
      h: i % 2 === 0 ? 4 : 6,
      delay: (i % 4) * 22,
    });
  }
  return pieces;
}

export const AmountConfettiBurst: React.FC<Props> = ({
  values,
  replayKey = 0,
}) => {
  const pieceCount = Math.round(values.pieces ?? 26);
  const spread = values.spread ?? 96;
  const burstDuration = values.burstDuration ?? 780;
  const rollDuration = values.rollDuration ?? 640;

  const [targetPaid, setTargetPaid] = useState(1920);
  const [displayAmount, setDisplayAmount] = useState(1920);
  const [burstId, setBurstId] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'rolling' | 'celebrating'>('celebrating');

  const rootRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const hasPlayedOnceRef = useRef(false);

  const confetti = useMemo(() => makeConfetti(pieceCount, spread), [pieceCount, spread]);

  const runSequence = useCallback(
    (nextPaid: number) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      setTargetPaid(nextPaid);

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        setDisplayAmount(nextPaid);
        setPhase('celebrating');
        return;
      }

      setPhase('rolling');
      setDisplayAmount(BILL_TOTAL);
      const startTime = performance.now();

      const tick = (now: number) => {
        const t = Math.min(1, (now - startTime) / rollDuration);
        const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t); // easeOutExpo
        setDisplayAmount(BILL_TOTAL + (nextPaid - BILL_TOTAL) * eased);

        if (t < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          setDisplayAmount(nextPaid);
          setBurstId((id) => id + 1);
          setPhase('celebrating');
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [rollDuration]
  );

  // Trigger automatically once when scrolled into view
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasPlayedOnceRef.current) {
          hasPlayedOnceRef.current = true;
          runSequence(targetPaid);
        }
      },
      { threshold: 0.45 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [runSequence, targetPaid]);

  // Replay when reset/replay button is triggered
  useEffect(() => {
    if (replayKey > 0) {
      runSequence(targetPaid);
    }
  }, [replayKey, runSequence, targetPaid]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const saved = Math.max(0, BILL_TOTAL - targetPaid);
  const savedPct = Math.round((saved / BILL_TOTAL) * 100);

  return (
    <div
      ref={rootRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 420,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '44px 28px',
        gap: 18,
        textAlign: 'center',
      }}
    >
      <div
        className="mono"
        style={{
          fontSize: 13,
          color: 'rgba(237, 237, 235, 0.52)',
          textDecoration: 'line-through',
          letterSpacing: '0.01em',
        }}
      >
        Printed bill {formatINR(BILL_TOTAL)}
      </div>

      {/* Centered Amount + Geometric Confetti Burst */}
      <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        {phase === 'celebrating' && burstId > 0 && (
          <div key={burstId} className="paid-confetti-burst" aria-hidden="true">
            {confetti.map((c) => (
              <span
                key={c.id}
                className="paid-confetti-piece"
                style={
                  {
                    '--tx': `${c.tx}px`,
                    '--ty': `${c.ty}px`,
                    '--rot': `${c.rot}deg`,
                    width: `${c.w}px`,
                    height: `${c.h}px`,
                    background: c.color,
                    animationDuration: `${burstDuration}ms`,
                    animationDelay: `${c.delay}ms`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        <div
          className="mono"
          style={{
            fontSize: 'clamp(2.8rem, 5.2vw, 4.4rem)',
            fontWeight: 500,
            letterSpacing: '-0.04em',
            lineHeight: 1,
            color: '#f5f6f2',
          }}
        >
          {formatINR(displayAmount)}
        </div>
      </div>

      {/* Spring-popping savings pill */}
      <div style={{ minHeight: 34, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span
          key={`badge-${burstId}`}
          className={phase === 'celebrating' ? 'paid-drop-badge-pop' : 'paid-drop-badge-idle'}
        >
          Saved {formatINR(saved)} · {savedPct}% off
        </span>
      </div>

      {/* Interactive trigger bar: tap any paid amount or replay */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 14 }}>
        {PRESET_AMOUNTS.map((amt) => (
          <button
            key={amt}
            type="button"
            className={`pill-btn ${targetPaid === amt ? 'is-active' : ''}`}
            onClick={() => runSequence(amt)}
          >
            Pay {formatINR(amt)}
          </button>
        ))}
        <button
          type="button"
          className="pill-btn"
          onClick={() => runSequence(targetPaid)}
          aria-label="Replay confetti burst"
          title="Replay burst"
        >
          <RotateCcw size={13} />
          <span>Burst</span>
        </button>
      </div>
    </div>
  );
};
