import React, { useState } from 'react';

interface Props {
  values: Record<string, number>;
  text?: string;
  compact?: boolean;
}

export const SpotlightCard: React.FC<Props> = ({ values, text = 'Directional Surface', compact = false }) => {
  const spotSize = values.spotSize ?? 320;
  const intensity = values.intensity ?? 0.16;
  const borderGlow = values.borderGlow ?? 0.55;
  const tilt = values.tilt ?? 3;

  const [pos, setPos] = useState({ x: 140, y: 76, rx: 0, ry: 0, active: false });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const rx = (0.5 - y / r.height) * tilt * 2;
    const ry = (x / r.width - 0.5) * tilt * 2;
    setPos({ x, y, rx, ry, active: true });
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'grid',
        placeItems: 'center',
        padding: compact ? 24 : 44,
        perspective: 900,
      }}
    >
      <div
        onPointerMove={handleMove}
        onPointerLeave={() => setPos((p) => ({ ...p, rx: 0, ry: 0, active: false }))}
        style={{
          position: 'relative',
          width: compact ? '100%' : 360,
          maxWidth: 360,
          borderRadius: 14,
          padding: 1,
          background: `radial-gradient(${spotSize * 0.85}px circle at ${pos.x}px ${pos.y}px, rgba(255, 255, 255, ${pos.active ? borderGlow : borderGlow * 0.35}), rgba(255,255,255,0.09) 65%)`,
          transform: `rotateX(${pos.rx.toFixed(2)}deg) rotateY(${pos.ry.toFixed(2)}deg)`,
          transition: pos.active ? 'transform 100ms ease-out' : 'transform 320ms var(--ease-out)',
          cursor: 'crosshair',
        }}
      >
        <div
          style={{
            position: 'relative',
            borderRadius: 13,
            padding: compact ? '20px 22px' : '28px',
            background: '#171716',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background: `radial-gradient(${spotSize}px circle at ${pos.x}px ${pos.y}px, rgba(255, 255, 255, ${pos.active ? intensity : intensity * 0.45}), transparent 72%)`,
            }}
          />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ fontSize: compact ? 15 : 17, fontWeight: 500, letterSpacing: '-0.02em', color: '#f4f4f1', marginBottom: 8 }}>
              {text}
            </div>
            <p style={{ fontSize: compact ? 13 : 14, color: 'rgba(244, 244, 241, 0.6)', lineHeight: 1.5, margin: 0 }}>
              Move across the matte surface to steer the radial light cone and perspective plane.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
