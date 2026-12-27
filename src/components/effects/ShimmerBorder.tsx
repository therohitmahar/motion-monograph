import React from 'react';

interface Props {
  values: Record<string, number>;
  text?: string;
  compact?: boolean;
}

export const ShimmerBorder: React.FC<Props> = ({ values, text = 'Conic Edge Trace', compact = false }) => {
  const speed = values.speed ?? 4.0;
  const beamWidth = values.beamWidth ?? 80;
  const glowOpacity = values.glowOpacity ?? 0.78;
  const borderRadius = values.borderRadius ?? 14;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'grid',
        placeItems: 'center',
        padding: compact ? 24 : 44,
      }}
    >
      <div
        className="shimmer-shell"
        style={
          {
            '--shimmer-speed': `${speed}s`,
            '--shimmer-arc': `${beamWidth}deg`,
            '--shimmer-half': `${Math.round(beamWidth / 2)}deg`,
            '--shimmer-glow': glowOpacity,
            borderRadius: `${borderRadius}px`,
            width: compact ? '100%' : 360,
            maxWidth: 360,
          } as React.CSSProperties
        }
      >
        <div
          className="shimmer-inner"
          style={{
            borderRadius: `${Math.max(2, borderRadius - 1)}px`,
            padding: compact ? '20px 22px' : '28px',
          }}
        >
          <div style={{ fontSize: compact ? 15 : 17, fontWeight: 500, letterSpacing: '-0.02em', color: '#f4f4f1', marginBottom: 8 }}>
            {text}
          </div>
          <p style={{ fontSize: compact ? 13 : 14, color: 'rgba(244, 244, 241, 0.6)', lineHeight: 1.5, margin: 0 }}>
            Registered CSS angle property sweeps a single 1px conic highlight around the perimeter.
          </p>
        </div>
      </div>
    </div>
  );
};
