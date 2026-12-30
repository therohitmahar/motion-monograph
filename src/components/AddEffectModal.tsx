import React, { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { EffectCategory, EffectItem, EffectRenderer, SurfaceTheme } from '../types';
import { SEED_EFFECTS } from '../data/seedEffects';

interface Props {
  onClose: () => void;
  onAdd: (item: EffectItem) => void;
}

const DEFAULT_HTML = `<div class="focus-line">Soft focus cadence</div>`;
const DEFAULT_CSS = `.focus-line {
  font-size: 20px;
  font-weight: 400;
  letter-spacing: -0.03em;
  animation: rack 2.8s cubic-bezier(0.23, 1, 0.32, 1) infinite alternate;
}
@keyframes rack {
  from { filter: blur(6px); opacity: 0.45; }
  to { filter: blur(0px); opacity: 1; }
}`;

export const AddEffectModal: React.FC<Props> = ({ onClose, onAdd }) => {
  const [mode, setMode] = useState<'template' | 'custom'>('template');
  const [templateId, setTemplateId] = useState<string>(SEED_EFFECTS[0].id);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState<EffectCategory>('Scroll');
  const [sourceName, setSourceName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [surface, setSurface] = useState<SurfaceTheme>('paper');
  const [sampleText, setSampleText] = useState('');
  const [html, setHtml] = useState(DEFAULT_HTML);
  const [css, setCss] = useState(DEFAULT_CSS);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (mode === 'template') {
      const base = SEED_EFFECTS.find((s) => s.id === templateId) || SEED_EFFECTS[0];
      const item: EffectItem = {
        ...base,
        id: `custom-${Date.now()}`,
        name: name.trim(),
        note: note.trim() || base.note,
        category,
        sourceName: sourceName.trim() || base.sourceName,
        sourceUrl: sourceUrl.trim() || undefined,
        defaultSurface: surface,
        span: 'half',
        sampleText: sampleText.trim() || base.sampleText,
        values: { ...base.values },
        isCustom: true,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      onAdd(item);
      onClose();
      return;
    }

    const item: EffectItem = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      note: note.trim() || 'Custom HTML & CSS study',
      description: 'Saved HTML & CSS study rendered live inside the index.',
      category,
      sourceName: sourceName.trim() || 'custom',
      sourceUrl: sourceUrl.trim() || undefined,
      tags: ['custom', category.toLowerCase()],
      defaultSurface: surface,
      span: 'half',
      renderer: 'custom-css' as EffectRenderer,
      params: [],
      values: {},
      customCode: { html, css },
      isCustom: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onAdd(item);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Add study">
      <div className="add-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="add-dialog-header">
          <h2>Add study</h2>
          <button type="button" className="pill-btn" style={{ padding: '0 9px' }} onClick={onClose} aria-label="Close">
            <X size={15} />
          </button>
        </div>

        <div className="segmented-tabs">
          <button
            type="button"
            className={mode === 'template' ? 'is-active' : ''}
            onClick={() => setMode('template')}
          >
            From existing engine
          </button>
          <button
            type="button"
            className={mode === 'custom' ? 'is-active' : ''}
            onClick={() => setMode('custom')}
          >
            Custom HTML / CSS
          </button>
        </div>

        <form onSubmit={handleSubmit} className="add-form">
          {mode === 'template' && (
            <div className="field">
              <label htmlFor="add-engine">Base engine</label>
              <select id="add-engine" value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
                {SEED_EFFECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.sourceName})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="field-grid">
            <div className="field">
              <label htmlFor="add-name">Name *</label>
              <input
                id="add-name"
                type="text"
                required
                placeholder="e.g. Hero Focus Pull"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="add-cat">Category</label>
              <select
                id="add-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as EffectCategory)}
              >
                <option value="Scroll">Scroll</option>
                <option value="Type">Type</option>
                <option value="Pointer">Pointer</option>
                <option value="Surface">Surface</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="add-note">Short note</label>
            <input
              id="add-note"
              type="text"
              placeholder="What makes this motion distinct"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div className="field-grid">
            <div className="field">
              <label htmlFor="add-source">Reference site</label>
              <input
                id="add-source"
                type="text"
                placeholder="e.g. maze.co"
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="add-surface">Canvas surface</label>
              <select
                id="add-surface"
                value={surface}
                onChange={(e) => setSurface(e.target.value as SurfaceTheme)}
              >
                <option value="paper">Paper</option>
                <option value="ink">Ink</option>
                <option value="lime">Lime</option>
                <option value="forest">Forest</option>
                <option value="slate">Slate</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="add-url">Reference URL</label>
            <input
              id="add-url"
              type="url"
              placeholder="https://..."
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
            />
          </div>

          {mode === 'template' ? (
            <div className="field">
              <label htmlFor="add-copy">Sample text</label>
              <textarea
                id="add-copy"
                rows={2}
                placeholder="Optional custom preview text"
                value={sampleText}
                onChange={(e) => setSampleText(e.target.value)}
              />
            </div>
          ) : (
            <div className="field-grid">
              <div className="field">
                <label htmlFor="add-html">HTML</label>
                <textarea
                  id="add-html"
                  rows={5}
                  className="mono-input"
                  value={html}
                  onChange={(e) => setHtml(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="add-css">CSS</label>
                <textarea
                  id="add-css"
                  rows={5}
                  className="mono-input"
                  value={css}
                  onChange={(e) => setCss(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="add-form-footer">
            <button type="button" className="pill-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="pill-btn is-solid">
              <Plus size={14} />
              <span>Save study</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
