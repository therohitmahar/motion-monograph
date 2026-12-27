import React, { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface Props {
  values: Record<string, number>;
  text?: string;
  compact?: boolean;
}

export const MagneticButton: React.FC<Props> = ({ values, text = 'Pull closer', compact = false }) => {
  const strength = values.strength ?? 0.38;
  const innerParallax = values.innerParallax ?? 0.5;
  const damping = values.damping ?? 0.14;
  const radius = values.radius ?? 150;

  const btnRef = useRef<HTMLButtonElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let raf = 0;
    const loop = () => {
      current.current.x += (target.current.x - current.current.x) * damping;
      current.current.y += (target.current.y - current.current.y) * damping;

      if (btnRef.current) {
        btnRef.current.style.transform = `translate3d(${current.current.x.toFixed(2)}px, ${current.current.y.toFixed(2)}px, 0)`;
      }
      if (labelRef.current) {
        labelRef.current.style.transform = `translate3d(${(current.current.x * innerParallax).toFixed(2)}px, ${(current.current.y * innerParallax).toFixed(2)}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [damping, innerParallax]);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const btn = btnRef.current;
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const dist = Math.hypot(dx, dy);
    target.current = dist < radius ? { x: dx * strength, y: dy * strength } : { x: 0, y: 0 };
  };

  return (
    <div
      onPointerMove={handleMove}
      onPointerLeave={() => {
        target.current = { x: 0, y: 0 };
      }}
      style={{
        width: '100%',
        height: '100%',
        display: 'grid',
        placeItems: 'center',
        position: 'relative',
      }}
    >
      {!compact && (
        <div
          style={{
            position: 'absolute',
            width: radius * 2,
            height: radius * 2,
            borderRadius: '50%',
            border: '1px dashed currentColor',
            opacity: 0.14,
            pointerEvents: 'none',
          }}
        />
      )}

      <button
        ref={btnRef}
        type="button"
        className="magnetic-control-btn"
        style={{
          padding: compact ? '12px 22px' : '16px 32px',
          fontSize: compact ? 14 : 16,
        }}
      >
        <span
          ref={labelRef}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            willChange: 'transform',
            pointerEvents: 'none',
          }}
        >
          <span>{text}</span>
          <ArrowUpRight size={compact ? 15 : 17} />
        </span>
      </button>

      {!compact && (
        <div className="stage-float-bar">
          <span className="stage-num">Move pointer inside the field</span>
        </div>
      )}
    </div>
  );
};
