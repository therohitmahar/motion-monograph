import { EffectItem } from '../types';

export type CodeTab = 'react' | 'gsap' | 'css';

export function generateCode(effect: EffectItem, tab: CodeTab): string {
  const v = effect.values;

  if (effect.renderer === 'custom-css') {
    if (tab === 'css') return effect.customCode?.css || '/* Custom CSS */';
    if (tab === 'react') {
      return `export function CustomEffect() {\n  return (\n    <div className="custom-effect-root">\n      ${effect.customCode?.html || '<div>Your effect</div>'}\n    </div>\n  );\n}`;
    }
    return `// Custom effect\ngsap.from('.custom-effect-root', { opacity: 0, filter: 'blur(8px)', duration: 0.8, ease: 'power1.out' });`;
  }

  switch (effect.renderer) {
    case 'maze-blur': {
      const blur = v.maxBlur ?? 8;
      const minOp = v.minOpacity ?? 0.5;
      const stagger = v.stagger ?? 0.25;
      const lerp = v.lerp ?? 0.1;

      if (tab === 'gsap') {
        return `import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

const split = SplitText.create('.scroll-blur-heading', { type: 'lines' });

gsap.fromTo(
  split.lines,
  { filter: 'blur(${blur}px)', opacity: ${minOp} },
  {
    filter: 'blur(0px)',
    opacity: 1,
    ease: 'power1.out',
    stagger: ${stagger},
    scrollTrigger: {
      trigger: '.scroll-blur-heading',
      start: 'top 80%',
      end: 'top 30%',
      scrub: ${(0.05 / Math.max(0.02, lerp)).toFixed(2)},
    },
  }
);`;
      }
      if (tab === 'react') {
        return `const MAX_BLUR = ${blur};
const MIN_OPACITY = ${minOp};
const STAGGER = ${stagger};
const LERP = ${lerp};

// Inside requestAnimationFrame:
// progress = clamp01((vh * 0.80 - rect.top) / (vh * 0.50))
// current += (progress - current) * LERP
const totalDuration = 1 + (lines.length - 1) * STAGGER;
const timelinePos = current * totalDuration;

lines.forEach((el, i) => {
  const u = Math.max(0, Math.min(1, timelinePos - i * STAGGER));
  const remaining = (1 - u) * (1 - u); // power1.out
  const b = MAX_BLUR * remaining;
  const opacity = MIN_OPACITY + (1 - MIN_OPACITY) * (1 - remaining);

  el.style.filter = b < 0.05 ? 'none' : \`blur(\${b.toFixed(2)}px)\`;
  el.style.opacity = opacity.toFixed(3);
});`;
      }
      return `.scroll-blur-line {
  display: block;
  transform: translate3d(0, 0, 0);
  will-change: filter, opacity;
  filter: blur(${blur}px);
  opacity: ${minOp};
}

@media (prefers-reduced-motion: reduce) {
  .scroll-blur-line {
    filter: none !important;
    opacity: 1 !important;
  }
}`;
    }

    case 'amount-confetti': {
      const pieces = Math.round(v.pieces ?? 26);
      const spread = v.spread ?? 96;
      const burstDur = v.burstDuration ?? 780;
      const rollDur = v.rollDuration ?? 640;

      if (tab === 'gsap') {
        return `// 1. Roll amount with expo.out (${rollDur}ms), then radial burst (${pieces} pieces)
gsap.to(counter, {
  val: paidAmount,
  duration: ${(rollDur / 1000).toFixed(2)},
  ease: 'expo.out',
  onComplete: () => {
    gsap.fromTo('.paid-confetti-piece',
      { x: 0, y: 0, scale: 0.4, opacity: 1 },
      {
        x: (i) => Math.cos((Math.PI * 2 * i) / ${pieces}) * ${spread},
        y: (i) => Math.sin((Math.PI * 2 * i) / ${pieces}) * ${spread} - 16,
        rotation: (i) => ((i * 53) % 360) - 180,
        scale: 1,
        opacity: 0,
        duration: ${(burstDur / 1000).toFixed(2)},
        ease: 'power3.out',
        stagger: { each: 0.022, from: 'start' },
      }
    );
  },
});`;
      }
      if (tab === 'react') {
        return `const COLORS = ['#FAC4D7', '#E5EDAF', '#4ADE80', '#FCD34D', '#FFFFFF', '#5EEAD4'];
const scale = ${(spread / 96).toFixed(2)};

const confetti = Array.from({ length: ${pieces} }, (_, i) => {
  const angle = (Math.PI * 2 * i) / ${pieces} + ((i % 3) - 1) * 0.12;
  const dist = (68 + (i % 5) * 24) * scale;
  return {
    id: i,
    tx: Math.round(Math.cos(angle) * dist),
    ty: Math.round(Math.sin(angle) * dist - 16 * scale),
    rot: ((i * 53) % 360) - 180,
    color: COLORS[i % COLORS.length],
    delay: (i % 4) * 22,
  };
});`;
      }
      return `.paid-confetti-burst {
  position: absolute;
  left: 50%; top: 50%;
  width: 0; height: 0;
  pointer-events: none;
}
.paid-confetti-piece {
  position: absolute; left: 0; top: 0;
  border-radius: 2px;
  opacity: 0;
  animation: paidConfettiPop ${burstDur}ms cubic-bezier(0.12, 0.85, 0.25, 1) forwards;
}
@keyframes paidConfettiPop {
  0% { opacity: 1; transform: translate(-50%, -50%) scale(0.4) rotate(0deg); }
  70% { opacity: 1; }
  100% { opacity: 0; transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(1) rotate(var(--rot)); }
}`;
    }

    case 'optical-focus': {
      const blur = v.maxBlur ?? 12;
      const scale = v.startScale ?? 0.94;
      const dur = v.duration ?? 900;
      const stag = v.stagger ?? 150;

      if (tab === 'gsap') {
        return `gsap.from('.optical-phrase', {
  filter: 'blur(${blur}px)',
  scale: ${scale},
  opacity: 0,
  duration: ${(dur / 1000).toFixed(2)},
  stagger: ${(stag / 1000).toFixed(2)},
  ease: 'power3.out',
});`;
      }
      if (tab === 'react') {
        return `{phrases.map((line, i) => (
  <span
    key={i}
    style={{
      display: 'block',
      transition: \`filter ${dur}ms cubic-bezier(0.23, 1, 0.32, 1) \${i * ${stag}}ms, transform ${dur}ms cubic-bezier(0.23, 1, 0.32, 1) \${i * ${stag}}ms, opacity ${dur}ms cubic-bezier(0.23, 1, 0.32, 1) \${i * ${stag}}ms\`,
      filter: active ? 'blur(0px)' : 'blur(${blur}px)',
      transform: active ? 'scale(1)' : 'scale(${scale})',
      opacity: active ? 1 : 0,
    }}
  >
    {line}
  </span>
))}`;
      }
      return `.optical-phrase {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  display: block;
  filter: blur(${blur}px);
  transform: scale(${scale});
  opacity: 0;
  transition: filter ${dur}ms var(--ease-out),
              transform ${dur}ms var(--ease-out),
              opacity ${dur}ms var(--ease-out);
}
.optical-phrase.is-visible {
  filter: blur(0px);
  transform: scale(1);
  opacity: 1;
}
@media (prefers-reduced-motion: reduce) {
  .optical-phrase { filter: none; transform: none; }
}`;
    }

    case 'magnetic-button': {
      const str = v.strength ?? 0.38;
      const inner = v.innerParallax ?? 0.5;
      const damp = v.damping ?? 0.14;

      if (tab === 'gsap') {
        return `const xTo = gsap.quickTo(btn, 'x', { duration: 0.45, ease: 'power3.out' });
const yTo = gsap.quickTo(btn, 'y', { duration: 0.45, ease: 'power3.out' });

btn.addEventListener('pointermove', (e) => {
  const r = btn.getBoundingClientRect();
  xTo((e.clientX - (r.left + r.width / 2)) * ${str});
  yTo((e.clientY - (r.top + r.height / 2)) * ${str});
});
btn.addEventListener('pointerleave', () => { xTo(0); yTo(0); });`;
      }
      if (tab === 'react') {
        return `// Magnetic pointer damping (strength=${str}, damping=${damp})
const dx = (e.clientX - centerX) * ${str};
const dy = (e.clientY - centerY) * ${str};

pos.x += (target.x - pos.x) * ${damp};
pos.y += (target.y - pos.y) * ${damp};

btn.style.transform = \`translate3d(\${pos.x}px, \${pos.y}px, 0)\`;
label.style.transform = \`translate3d(\${pos.x * ${inner}}px, \${pos.y * ${inner}}px, 0)\`;`;
      }
      return `.magnetic-btn {
  border-radius: 999px;
  padding: 14px 28px;
  will-change: transform;
  cursor: pointer;
}
.magnetic-label {
  display: inline-block;
  will-change: transform;
}`;
    }

    case 'text-mask-split': {
      const dur = v.duration ?? 740;
      const stag = v.stagger ?? 90;
      const dist = v.distance ?? 110;
      const skew = v.skewY ?? 2;

      if (tab === 'gsap') {
        return `gsap.from('.mask-line-inner', {
  yPercent: ${dist},
  skewY: ${skew},
  duration: ${(dur / 1000).toFixed(2)},
  stagger: ${(stag / 1000).toFixed(3)},
  ease: 'expo.out',
});`;
      }
      if (tab === 'react') {
        return `{lines.map((line, i) => (
  <span key={i} style={{ display: 'block', overflow: 'hidden' }}>
    <span
      style={{
        display: 'block',
        transition: \`transform ${dur}ms cubic-bezier(0.23, 1, 0.32, 1) \${i * ${stag}}ms\`,
        transform: open ? 'translateY(0%) skewY(0deg)' : 'translateY(${dist}%) skewY(${skew}deg)',
      }}
    >
      {line}
    </span>
  </span>
))}`;
      }
      return `.mask-line { display: block; overflow: hidden; }
.mask-line-inner {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  display: block;
  transform: translateY(${dist}%) skewY(${skew}deg);
  transition: transform ${dur}ms var(--ease-out);
}
.is-revealed .mask-line-inner {
  transform: translateY(0%) skewY(0deg);
}`;
    }

    case 'shimmer-border': {
      const speed = v.speed ?? 4.0;
      const arc = v.beamWidth ?? 80;
      const rad = v.borderRadius ?? 14;
      const glow = v.glowOpacity ?? 0.78;

      if (tab === 'gsap') {
        return `// Pure CSS @property animation; or drive --shimmer-angle directly:
gsap.to('.shimmer-shell', {
  '--shimmer-angle': '360deg',
  duration: ${speed},
  repeat: -1,
  ease: 'none',
});`;
      }
      if (tab === 'react') {
        return `<div
  className="shimmer-shell"
  style={{
    ['--shimmer-speed' as string]: '${speed}s',
    ['--shimmer-arc' as string]: '${arc}deg',
    ['--shimmer-half' as string]: '${Math.round(arc / 2)}deg',
    ['--shimmer-glow' as string]: ${glow},
    borderRadius: '${rad}px',
  }}
>
  <div className="shimmer-inner">{children}</div>
</div>`;
      }
      return `@property --shimmer-angle {
  syntax: '<angle>';
  initial-value: 0deg;
  inherits: false;
}
.shimmer-shell {
  border-radius: ${rad}px;
  padding: 1px;
  background: conic-gradient(
    from var(--shimmer-angle),
    rgba(255, 255, 255, 0.08) 0deg,
    rgba(255, 255, 255, ${glow}) ${Math.round(arc / 2)}deg,
    rgba(255, 255, 255, 0.08) ${arc}deg
  );
  animation: shimmer-orbit ${speed}s linear infinite;
}
@keyframes shimmer-orbit {
  to { --shimmer-angle: 360deg; }
}`;
    }

    case 'spotlight-card': {
      const size = v.spotSize ?? 320;
      const intensity = v.intensity ?? 0.16;
      const borderGlow = v.borderGlow ?? 0.55;
      const tilt = v.tilt ?? 3;

      if (tab === 'gsap') {
        return `card.addEventListener('pointermove', (e) => {
  const r = card.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;
  card.style.setProperty('--mx', \`\${x}px\`);
  card.style.setProperty('--my', \`\${y}px\`);
  gsap.to(card, {
    rotateY: ((x / r.width) - 0.5) * ${tilt * 2},
    rotateX: (0.5 - (y / r.height)) * ${tilt * 2},
    duration: 0.35,
  });
});`;
      }
      if (tab === 'react') {
        return `<div
  onPointerMove={(e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
  }}
  style={{
    background: \`radial-gradient(${size}px circle at \${pos.x}px \${pos.y}px, rgba(255,255,255,${intensity}), transparent 72%)\`,
  }}
>
  {children}
</div>`;
      }
      return `.spotlight-card {
  border-radius: 14px;
  background: radial-gradient(
    ${size}px circle at var(--mx, 50%) var(--my, 50%),
    rgba(255, 255, 255, ${intensity}),
    transparent 72%
  );
  border: 1px solid rgba(255, 255, 255, ${(borderGlow * 0.28).toFixed(2)});
}`;
    }
  }
}
