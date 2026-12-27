import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDown, Plus, Trash2 } from 'lucide-react';
import { EffectItem } from './types';
import { SEED_EFFECTS } from './data/seedEffects';
import { StudyChapter } from './components/StudyChapter';
import { AddEffectModal } from './components/AddEffectModal';

const STORAGE_KEY = 'monograph-darkroom-studies-v1';

function loadEffects(): EffectItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_EFFECTS;
    const parsed = JSON.parse(raw) as EffectItem[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_EFFECTS;
  } catch {
    return SEED_EFFECTS;
  }
}

export const App: React.FC = () => {
  const [effects, setEffects] = useState<EffectItem[]>(loadEffects);
  const [telemetry, setTelemetry] = useState('0% · 8.0px');
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(effects));
    } catch {
      // Ignore storage quota errors
    }
  }, [effects]);

  const tableRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return effects;
    return effects.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.sourceName.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
    );
  }, [effects, search]);

  const handleUpdate = (updated: EffectItem) => {
    setEffects((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  };

  const handleAdd = (item: EffectItem) => {
    setEffects((prev) => [...prev, item]);
  };

  const handleDelete = (id: string) => {
    setEffects((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <div>
      <header className="darkroom-header">
        <div className="darkroom-header-inner">
          <a href="#" className="header-brand">
            <span>Motion Monograph</span>
            <span className="header-brand-count">
              {String(effects.length).padStart(2, '0')}
            </span>
          </a>

          <nav className="header-nav" aria-label="Jump to study">
            {effects.slice(0, 6).map((e) => (
              <a key={e.id} href={`#study-${e.id}`}>
                {e.name.split(' ')[0]}
              </a>
            ))}
            <a href="#archive-index">Archive</a>
          </nav>

          <div className="header-right">
            <span className="header-readout mono" aria-live="polite">
              {telemetry}
            </span>
            <button
              type="button"
              className="pill-btn is-solid"
              onClick={() => setShowAdd(true)}
            >
              <Plus size={13} aria-hidden="true" />
              <span>Add study</span>
            </button>
          </div>
        </div>
      </header>

      <div className="monograph-wrap">
        <section className="manifest-opening">
          <h1 className="manifest-headline">
            Motion studies
            <br />
            built to be
            <br />
            felt in scroll
            <a
              className="manifest-inline-cta"
              href={`#study-${effects[0]?.id || ''}`}
            >
              <span>Begin</span>
              <ArrowDown size={14} aria-hidden="true" />
            </a>
          </h1>

          <p className="opening-prose">
            A quiet darkroom of web interactions worth keeping. Scroll slowly —
            every study below responds to{' '}
            <em>actual scroll position or pointer physics</em>, with live
            parameters and code right beside it.
          </p>
        </section>

        <main>
          {effects.map((effect, idx) => (
            <StudyChapter
              key={effect.id}
              effect={effect}
              index={idx}
              onUpdate={handleUpdate}
              onSavePreset={handleAdd}
              onTelemetry={idx === 0 ? setTelemetry : undefined}
            />
          ))}
        </main>

        <section id="archive-index" className="archive-section">
          <div className="archive-header">
            <h2 className="archive-title">Stored Archive</h2>
            <div className="archive-controls">
              <input
                type="search"
                className="archive-search"
                placeholder="Filter archive..."
                aria-label="Filter stored archive"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button
                type="button"
                className="pill-btn is-solid"
                onClick={() => setShowAdd(true)}
              >
                <Plus size={13} aria-hidden="true" />
                <span>Add study</span>
              </button>
            </div>
          </div>

          <table className="archive-table">
            <thead>
              <tr>
                <th>Study</th>
                <th>Source</th>
                <th>Category</th>
                <th>Added</th>
                <th style={{ width: 44 }}></th>
              </tr>
            </thead>
            <tbody>
              {tableRows.map((item) => (
                <tr key={item.id}>
                  <td>
                    <a href={`#study-${item.id}`} className="table-link">
                      {item.name}
                    </a>
                  </td>
                  <td className="mono">{item.sourceName}</td>
                  <td className="mono">{item.category}</td>
                  <td className="mono">{item.createdAt}</td>
                  <td style={{ textAlign: 'right' }}>
                    {item.isCustom && (
                      <button
                        type="button"
                        className="table-del-btn"
                        onClick={() => handleDelete(item.id)}
                        aria-label={`Delete ${item.name}`}
                        title="Delete custom study"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      {showAdd && (
        <AddEffectModal onClose={() => setShowAdd(false)} onAdd={handleAdd} />
      )}
    </div>
  );
};

export default App;
