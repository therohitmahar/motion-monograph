import React from 'react';
import { EffectItem } from '../../types';
import { MazeBlurReveal } from './MazeBlurReveal';
import { AmountConfettiBurst } from './AmountConfettiBurst';
import { OpticalRackFocus } from './OpticalRackFocus';
import { MagneticButton } from './MagneticButton';
import { TextMaskSplit } from './TextMaskSplit';
import { ShimmerBorder } from './ShimmerBorder';
import { SpotlightCard } from './SpotlightCard';

interface Props {
  effect: EffectItem;
  compact?: boolean;
  replayKey?: number;
  onTelemetry?: (label: string) => void;
}

export const EffectStage: React.FC<Props> = ({
  effect,
  compact = true,
  replayKey = 0,
  onTelemetry,
}) => {
  switch (effect.renderer) {
    case 'maze-blur':
      return (
        <MazeBlurReveal
          values={effect.values}
          text={effect.sampleText}
          compact={compact}
          replayKey={replayKey}
          onTelemetry={onTelemetry}
        />
      );
    case 'amount-confetti':
      return (
        <AmountConfettiBurst
          values={effect.values}
          text={effect.sampleText}
          compact={compact}
          replayKey={replayKey}
        />
      );
    case 'optical-focus':
      return (
        <OpticalRackFocus
          values={effect.values}
          text={effect.sampleText}
          compact={compact}
          replayKey={replayKey}
        />
      );
    case 'magnetic-button':
      return (
        <MagneticButton
          values={effect.values}
          text={effect.sampleText}
          compact={compact}
        />
      );
    case 'text-mask-split':
      return (
        <TextMaskSplit
          values={effect.values}
          text={effect.sampleText}
          compact={compact}
          replayKey={replayKey}
        />
      );
    case 'shimmer-border':
      return (
        <ShimmerBorder
          values={effect.values}
          text={effect.sampleText}
          compact={compact}
        />
      );
    case 'spotlight-card':
      return (
        <SpotlightCard
          values={effect.values}
          text={effect.sampleText}
          compact={compact}
        />
      );
    case 'custom-css': {
      const srcDoc = `<!DOCTYPE html><html><head><style>
        html,body{margin:0;height:100%;display:grid;place-items:center;font-family:'Familjen Grotesk',system-ui,sans-serif;background:transparent;color:inherit;overflow:hidden;}
        ${effect.customCode?.css || ''}
      </style></head><body>${effect.customCode?.html || '<div>Custom Study</div>'}</body></html>`;
      return (
        <iframe
          title={effect.name}
          srcDoc={srcDoc}
          sandbox="allow-scripts"
          style={{ width: '100%', height: '100%', minHeight: 360, border: 0 }}
        />
      );
    }
  }
};
