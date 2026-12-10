import { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Palette,
  Plus,
  RotateCw,
  RotateCcw,
  Sofa,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEFAULT_HOME_INTERIOR,
  INTERIOR_ACCENT_SWATCHES,
  INTERIOR_DECOR_CATALOG,
  INTERIOR_FLOOR_OPTIONS,
  INTERIOR_LIGHT_OPTIONS,
  INTERIOR_WALL_PALETTE,
  type HomeInteriorDesign,
  type InteriorDecorKind,
  type PlacedInteriorItem,
} from '../shared/types.ts';

interface InteriorDesignerDrawerProps {
  open: boolean;
  homeName: string;
  design: HomeInteriorDesign;
  onChange: (next: HomeInteriorDesign) => void;
  onSave: (design: HomeInteriorDesign) => void;
  onClose: () => void;
}

const SOFA_SWATCHES = ['#334155', '#1e293b', '#f8fafc', '#78350f', '#064e3b', '#581c87', '#9f1239', '#475569'];

export function InteriorDesignerDrawer({
  open,
  homeName,
  design,
  onChange,
  onSave,
  onClose,
}: InteriorDesignerDrawerProps) {
  const [section, setSection] = useState<'surfaces' | 'decor'>('surfaces');
  const [savedNotice, setSavedNotice] = useState(false);

  if (!open) return null;

  const addItem = (kind: InteriorDecorKind) => {
    const meta = INTERIOR_DECOR_CATALOG.find((c) => c.kind === kind);
    if (!meta) return;
    const offset = (design.items.length % 4) * 0.55;
    const newItem: PlacedInteriorItem = {
      uid: `it-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      kind,
      x: Math.max(-9.4, Math.min(9.4, meta.defaultX + (design.items.length % 2 === 0 ? offset : -offset))),
      z: Math.max(-7.4, Math.min(7.4, meta.defaultZ)),
      rotY: 0,
    };
    onChange({
      ...design,
      items: [...design.items, newItem],
    });
  };

  const nudgeItem = (uid: string, dx: number, dz: number, drot = 0) => {
    onChange({
      ...design,
      items: design.items.map((it) =>
        it.uid === uid
          ? {
              ...it,
              x: Math.max(-9.6, Math.min(9.6, Number((it.x + dx).toFixed(2)))),
              z: Math.max(-7.6, Math.min(7.6, Number((it.z + dz).toFixed(2)))),
              rotY: Number(((it.rotY + drot) % (Math.PI * 2)).toFixed(2)),
            }
          : it,
      ),
    });
  };

  const removeItem = (uid: string) => {
    onChange({
      ...design,
      items: design.items.filter((it) => it.uid !== uid),
    });
  };

  return (
    <aside className="fixed top-16 right-3 bottom-24 w-[min(390px,calc(100vw-1.5rem))] z-30 flex flex-col rounded-2xl bg-slate-950/96 border border-white/15 shadow-2xl overflow-hidden text-slate-100">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-slate-900">
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-wider text-emerald-400 font-semibold">
            Interior Architecture Studio
          </div>
          <h3 className="text-sm font-bold text-white truncate">{homeName}</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
          aria-label="Close Interior Designer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="flex gap-1.5 px-4 py-2.5 border-b border-white/10 bg-slate-900/70">
        <button
          type="button"
          onClick={() => setSection('surfaces')}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
            section === 'surfaces' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:text-white'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          <span>Walls, Floor & Light</span>
        </button>
        <button
          type="button"
          onClick={() => setSection('decor')}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
            section === 'decor' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:text-white'
          }`}
        >
          <Sofa className="w-3.5 h-3.5" />
          <span>Furniture ({design.items.length})</span>
        </button>
      </div>

      {/* Scrollable Designer Controls */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
        {section === 'surfaces' ? (
          <>
            {/* Wall Paint */}
            <div className="space-y-2">
              <div className="font-semibold text-slate-200">Wall Paint & Plaster</div>
              <div className="grid grid-cols-4 gap-2">
                {INTERIOR_WALL_PALETTE.map((w) => {
                  const active = design.wallColor.toLowerCase() === w.hex.toLowerCase();
                  return (
                    <button
                      key={w.hex}
                      type="button"
                      onClick={() => onChange({ ...design, wallColor: w.hex })}
                      className={`p-1.5 rounded-lg border text-left cursor-pointer transition-colors ${
                        active ? 'border-emerald-400 bg-slate-800' : 'border-white/10 bg-slate-900 hover:border-white/25'
                      }`}
                    >
                      <div className="h-5 w-full rounded mb-1 border border-white/15" style={{ backgroundColor: w.hex }} />
                      <div className="text-[10px] text-slate-300 truncate">{w.name}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Floor Material */}
            <div className="space-y-2">
              <div className="font-semibold text-slate-200">Floor Material</div>
              <div className="grid grid-cols-1 gap-1.5">
                {INTERIOR_FLOOR_OPTIONS.map((f) => {
                  const active = design.floorStyle === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onChange({ ...design, floorStyle: f.id })}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg border cursor-pointer ${
                        active ? 'border-emerald-400 bg-emerald-950/50 text-white' : 'border-white/10 bg-slate-900 text-slate-300 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2 font-medium">
                        <span className="w-4 h-4 rounded border border-white/20" style={{ backgroundColor: f.tint }} />
                        {f.label}
                      </span>
                      {active && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sofa & Upholstery */}
            <div className="space-y-2">
              <div className="font-semibold text-slate-200">Sofa & Upholstery Fabric</div>
              <div className="flex flex-wrap gap-2">
                {SOFA_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onChange({ ...design, sofaColor: hex })}
                    className={`w-7 h-7 rounded-lg border cursor-pointer ${
                      design.sofaColor === hex ? 'border-white scale-110' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Set sofa color ${hex}`}
                  />
                ))}
              </div>
            </div>

            {/* Accent & Rug */}
            <div className="space-y-2">
              <div className="font-semibold text-slate-200">Rugs, Bedding & Accent Color</div>
              <div className="flex flex-wrap gap-2">
                {INTERIOR_ACCENT_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onChange({ ...design, accentColor: hex })}
                    className={`w-7 h-7 rounded-lg border cursor-pointer ${
                      design.accentColor === hex ? 'border-white scale-110' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Set accent color ${hex}`}
                  />
                ))}
              </div>
            </div>

            {/* Lighting Mood */}
            <div className="space-y-2">
              <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Lighting & Window Atmosphere</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {INTERIOR_LIGHT_OPTIONS.map((m) => {
                  const active = design.lightingMood === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onChange({ ...design, lightingMood: m.id })}
                      className={`px-2.5 py-2 rounded-lg border text-left font-medium cursor-pointer ${
                        active ? 'border-amber-400 bg-amber-950/40 text-amber-200' : 'border-white/10 bg-slate-900 text-slate-300 hover:text-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Placed Furniture Controls */}
            {design.items.length > 0 && (
              <div className="space-y-2">
                <div className="font-semibold text-emerald-300">Placed in Room ({design.items.length})</div>
                <div className="space-y-2">
                  {design.items.map((item) => {
                    const meta = INTERIOR_DECOR_CATALOG.find((c) => c.kind === item.kind);
                    return (
                      <div key={item.uid} className="p-2.5 rounded-xl bg-slate-900 border border-white/10 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-white truncate">{meta?.label || item.kind}</span>
                          <button
                            type="button"
                            onClick={() => removeItem(item.uid)}
                            className="p-1 rounded bg-slate-800 hover:bg-rose-700 text-slate-300 hover:text-white cursor-pointer"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between gap-1 text-[11px]">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => nudgeItem(item.uid, -0.75, 0)}
                              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                              title="Move West"
                            >
                              <ArrowLeft className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => nudgeItem(item.uid, 0, -0.75)}
                              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                              title="Move North"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => nudgeItem(item.uid, 0, 0.75)}
                              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                              title="Move South"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => nudgeItem(item.uid, 0.75, 0)}
                              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                              title="Move East"
                            >
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => nudgeItem(item.uid, 0, 0, Math.PI / 4)}
                            className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                          >
                            <RotateCw className="w-3 h-3" />
                            <span>Rotate</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Add New Furniture Catalog */}
            <div className="space-y-2">
              <div className="font-semibold text-slate-200">Add Luxury Furniture & Decor</div>
              <div className="space-y-1.5">
                {INTERIOR_DECOR_CATALOG.map((cat) => (
                  <button
                    key={cat.kind}
                    type="button"
                    onClick={() => addItem(cat.kind)}
                    className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-left cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate">{cat.label}</div>
                      <div className="text-[11px] text-slate-400 truncate">{cat.description}</div>
                    </div>
                    <span className="shrink-0 flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold">
                      <Plus className="w-3 h-3" /> Add
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Footer Actions */}
      <div className="px-4 py-3 border-t border-white/10 bg-slate-900 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onChange(DEFAULT_HOME_INTERIOR)}
          className="flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onSave(design);
            setSavedNotice(true);
            window.setTimeout(() => setSavedNotice(false), 1800);
          }}
          className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Check className="w-3.5 h-3.5" />
          <span>{savedNotice ? 'Saved & Synced!' : 'Save Room Design'}</span>
        </button>
      </div>
    </aside>
  );
}
