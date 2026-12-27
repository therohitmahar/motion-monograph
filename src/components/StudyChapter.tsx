import React, { useState } from 'react';
import { BookmarkPlus, Check, Code2, Copy, ExternalLink, RotateCcw } from 'lucide-react';
import { EffectItem } from '../types';
import { EffectStage } from './effects/EffectStage';
import { CodeTab, generateCode } from '../utils/codeGenerator';

interface Props {
  effect: EffectItem;
  index: number;
  onUpdate: (updated: EffectItem) => void;
  onSavePreset: (preset: EffectItem) => void;
  onTelemetry?: (label: string) => void;
}

export const StudyChapter: React.FC<Props> = ({
  effect,
  index,
  onUpdate,
  onSavePreset,
  onTelemetry,
}) => {
  const [showCode, setShowCode] = useState(false);
  const [codeTab, setCodeTab] = useState<CodeTab>('gsap');
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  const num = String(index + 1).padStart(2, '0');
  const codeString = generateCode(effect, codeTab);

  const handleParamChange = (key: string, val: number) => {
    onUpdate({
      ...effect,
      values: { ...effect.values, [key]: val },
    });
  };

  const handleReset = () => {
    const defaults: Record<string, number> = {};
    effect.params.forEach((p) => {
      defaults[p.key] = p.defaultValue;
    });
    onUpdate({ ...effect, values: defaults });
    setReplayKey((k) => k + 1);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeString);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleSave = () => {
    onSavePreset({
      ...effect,
      id: `${effect.id}-preset-${Date.now()}`,
      name: `${effect.name} (Copy)`,
      isCustom: true,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  };

  return (
    <section id={`study-${effect.id}`} className="chapter-row">
      <aside className="chapter-console">
        <div className="console-meta-top mono">
          <span>
            {num} · {effect.category}
          </span>
          {effect.sourceUrl ? (
            <a
              href={effect.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="console-source"
            >
              <span>{effect.sourceName}</span>
              <ExternalLink size={11} aria-hidden="true" />
            </a>
          ) : (
            <span>{effect.sourceName}</span>
          )}
        </div>

        <h2 className="console-title">{effect.name}</h2>
        <p className="console-desc">{effect.description}</p>

        {effect.params.length > 0 && (
          <div className="fader-stack">
            {effect.params.map((p) => {
              const val = effect.values[p.key] ?? p.defaultValue;
              return (
                <div className="fader-item" key={p.key}>
                  <div className="fader-label-row">
                    <label htmlFor={`${effect.id}-${p.key}`}>{p.label}</label>
                    <span className="fader-val mono">
                      {Number.isInteger(p.step) ? val : val.toFixed(2)}
                      {p.unit || ''}
                    </span>
                  </div>
                  <input
                    id={`${effect.id}-${p.key}`}
                    type="range"
                    min={p.min}
                    max={p.max}
                    step={p.step}
                    value={val}
                    onChange={(e) =>
                      handleParamChange(p.key, parseFloat(e.target.value))
                    }
                  />
                </div>
              );
            })}
          </div>
        )}

        <div className="console-actions">
          <button
            type="button"
            className={`pill-btn ${showCode ? 'is-active' : ''}`}
            onClick={() => setShowCode((v) => !v)}
          >
            <Code2 size={13} aria-hidden="true" />
            <span>{showCode ? 'Hide code' : 'Code'}</span>
          </button>

          <button type="button" className="pill-btn" onClick={handleSave}>
            {saved ? (
              <Check size={13} aria-hidden="true" />
            ) : (
              <BookmarkPlus size={13} aria-hidden="true" />
            )}
            <span>{saved ? 'Saved' : 'Save preset'}</span>
          </button>

          {effect.params.length > 0 && (
            <button
              type="button"
              className="pill-btn"
              style={{ padding: '0 10px' }}
              onClick={handleReset}
              title="Reset values"
              aria-label="Reset values"
            >
              <RotateCcw size={13} aria-hidden="true" />
            </button>
          )}
        </div>

        {showCode && (
          <div className="inline-code-box">
            <div className="inline-code-bar">
              <div className="code-tab-group">
                {(['gsap', 'react', 'css'] as CodeTab[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`code-tab-btn ${codeTab === t ? 'is-active' : ''}`}
                    onClick={() => setCodeTab(t)}
                  >
                    {t === 'gsap' ? 'GSAP' : t === 'react' ? 'React' : 'CSS'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="code-copy-btn"
                onClick={handleCopy}
              >
                {copied ? <Check size={11} /> : <Copy size={11} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="inline-code-pre">
              <code>{codeString}</code>
            </pre>
          </div>
        )}
      </aside>

      <div className={`chapter-well surface-${effect.defaultSurface}`}>
        <EffectStage
          effect={effect}
          compact={true}
          replayKey={replayKey}
          onTelemetry={effect.renderer === 'maze-blur' ? onTelemetry : undefined}
        />
      </div>
    </section>
  );
};
