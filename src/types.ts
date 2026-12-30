export type EffectCategory = 'Scroll' | 'Type' | 'Pointer' | 'Surface';

export type SurfaceTheme = 'paper' | 'ink' | 'lime' | 'slate' | 'forest';

export type EffectRenderer =
  | 'maze-blur'
  | 'amount-confetti'
  | 'optical-focus'
  | 'magnetic-button'
  | 'text-mask-split'
  | 'shimmer-border'
  | 'spotlight-card'
  | 'custom-css';

export type GridSpan = 'full' | 'wide' | 'standard' | 'half';

export interface ParamDef {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
  defaultValue: number;
}

export interface EffectItem {
  id: string;
  name: string;
  note: string;
  description: string;
  category: EffectCategory;
  sourceName: string;
  sourceUrl?: string;
  tags: string[];
  defaultSurface: SurfaceTheme;
  span?: GridSpan;
  renderer: EffectRenderer;
  params: ParamDef[];
  values: Record<string, number>;
  sampleText?: string;
  customCode?: {
    html: string;
    css: string;
  };
  isCustom?: boolean;
  createdAt: string;
}
