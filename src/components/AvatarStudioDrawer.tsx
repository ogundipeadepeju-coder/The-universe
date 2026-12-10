import { useState } from 'react';
import { Check, Shuffle, Sparkles, UserCheck, X } from 'lucide-react';
import {
  CHARACTER_PRESETS,
  type AccessoryType,
  type AvatarConfig,
  type BodyScale,
  type GenderArchetype,
  type HairStyle,
  type OutfitStyle,
} from '../shared/types.ts';

interface AvatarStudioDrawerProps {
  open: boolean;
  isInitialEntry: boolean;
  avatar: AvatarConfig;
  roomCode: string;
  onAvatarChange: (next: AvatarConfig) => void;
  onRoomCodeChange: (room: string) => void;
  onEnterOrSave: () => void;
  onClose: () => void;
}

const SKIN_TONES = [
  '#f2cbb1',
  '#d99b72',
  '#c98a63',
  '#b5764c',
  '#945b39',
  '#8c5535',
  '#6d3e26',
  '#563220',
];

const HAIR_COLORS = [
  '#161312',
  '#231814',
  '#3b2519',
  '#63412c',
  '#9c6835',
  '#882d1e',
  '#d8d8de',
  '#1e3a5f',
];

const CLOTHING_COLORS = [
  '#059669',
  '#0284c7',
  '#e11d48',
  '#d97706',
  '#7c3aed',
  '#1e3a8a',
  '#1e293b',
  '#f8fafc',
];

const FEMALE_HAIRSTYLES: Array<{ id: HairStyle; label: string }> = [
  { id: 'silk-waves', label: 'Silk Waves' },
  { id: 'box-braids', label: 'Box Braids' },
  { id: 'afro-puffs', label: 'Afro Puffs' },
  { id: 'high-ponytail', label: 'Ponytail' },
  { id: 'chic-bob', label: 'Chic Bob' },
];

const MALE_HAIRSTYLES: Array<{ id: HairStyle; label: string }> = [
  { id: 'skin-fade', label: 'Skin Fade' },
  { id: 'waves-taper', label: '360 Waves' },
  { id: 'locs-fade', label: 'Locs Fade' },
  { id: 'curl-top', label: 'Curl Top' },
  { id: 'buzz-cut', label: 'Buzz Cut' },
];

const ALL_HAIRSTYLES = [...FEMALE_HAIRSTYLES, ...MALE_HAIRSTYLES];

const OUTFIT_STYLES: Array<{ id: OutfitStyle; label: string }> = [
  { id: 'ankara-blazer', label: 'Ankara Suit' },
  { id: 'senator-kaftan', label: 'Senator' },
  { id: 'royal-agbada', label: 'Agbada' },
  { id: 'street-hoodie', label: 'Hoodie' },
  { id: 'athleisure', label: 'Athleisure' },
  { id: 'silk-jacket', label: 'Silk Bomber' },
  { id: 'racing-jacket', label: 'Moto Jacket' },
];

const ACCESSORIES: Array<{ id: AccessoryType; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'gold-hoops', label: 'Gold Hoops' },
  { id: 'sunglasses', label: 'Shades' },
  { id: 'glasses', label: 'Glasses' },
  { id: 'headphones', label: 'Headphones' },
  { id: 'visor', label: 'Visor' },
];

const BODY_SCALES: Array<{ id: BodyScale; label: string }> = [
  { id: 'petite', label: 'Slim' },
  { id: 'curvy', label: 'Curvy' },
  { id: 'balanced', label: 'Balanced' },
  { id: 'athletic', label: 'Athletic' },
  { id: 'broad', label: 'Well-Packed' },
];

const ACCENT_COLORS = ['#10b981', '#0ea5e9', '#f59e0b', '#f43f5e', '#a855f7'];

export function AvatarStudioDrawer({
  open,
  isInitialEntry,
  avatar,
  roomCode,
  onAvatarChange,
  onRoomCodeChange,
  onEnterOrSave,
  onClose,
}: AvatarStudioDrawerProps) {
  const [tab, setTab] = useState<'characters' | 'customize'>('characters');

  if (!open) return null;

  const girlPresets = CHARACTER_PRESETS.filter((p) => p.avatar.gender === 'female');
  const boyPresets = CHARACTER_PRESETS.filter((p) => p.avatar.gender === 'male');

  const switchGender = (gender: GenderArchetype) => {
    onAvatarChange({
      ...avatar,
      gender,
      hairStyle: gender === 'female' ? 'silk-waves' : 'skin-fade',
      bodyScale: gender === 'female' ? 'curvy' : 'broad',
    });
  };

  const randomize = () => {
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const hairPool = avatar.gender === 'female' ? FEMALE_HAIRSTYLES : MALE_HAIRSTYLES;
    onAvatarChange({
      ...avatar,
      skinTone: pick(SKIN_TONES),
      hairStyle: pick(hairPool).id,
      hairColor: pick(HAIR_COLORS),
      outfitStyle: pick(OUTFIT_STYLES).id,
      topColor: pick(CLOTHING_COLORS),
      bottomColor: pick(['#0f172a', '#1e293b', '#064e3b', '#334155', '#1e3a8a']),
      shoeColor: pick(['#f8fafc', '#1e293b', '#f59e0b', '#fef3c7']),
      accessory: pick(ACCESSORIES).id,
      bodyScale:
        avatar.gender === 'female'
          ? pick(['petite', 'curvy', 'balanced'])
          : pick(['athletic', 'broad', 'balanced']),
      accentColor: pick(ACCENT_COLORS),
    });
  };

  const renderPresetGrid = (presets: typeof CHARACTER_PRESETS) => (
    <div className="space-y-2">
      {presets.map((preset) => {
        const selected = avatar.presetId === preset.id;
        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => onAvatarChange({ ...preset.avatar })}
            className={`w-full text-left p-2.5 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
              selected
                ? 'bg-emerald-500/15 border-emerald-400 text-white'
                : 'bg-slate-900/90 border-white/10 text-slate-200 hover:bg-slate-800/90'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg shrink-0 border border-white/15 overflow-hidden flex flex-col">
                <div className="flex-1" style={{ backgroundColor: preset.avatar.skinTone }} />
                <div className="h-3.5" style={{ backgroundColor: preset.avatar.topColor }} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">{preset.title}</div>
                <div className="text-[11px] text-slate-400 truncate">
                  {preset.roleTag} · {preset.district}
                </div>
              </div>
            </div>
            <div className="shrink-0">
              {selected ? (
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-emerald-500 text-slate-950">
                  <Check className="w-3.5 h-3.5" />
                </span>
              ) : (
                <span
                  className="inline-block w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: preset.avatar.accentColor }}
                />
              )}
            </div>
          </button>
        );
      })}
    </div>
  );

  return (
    <aside className="fixed top-4 left-4 bottom-4 w-[min(410px,calc(100vw-2rem))] z-30 bg-slate-950/95 border border-white/15 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
        <div>
          <h2 className="font-display text-base font-semibold tracking-tight text-white">
            {isInitialEntry ? 'Naija Horizon World' : 'Character & Wardrobe'}
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Select from 10 animated characters or customize live
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={randomize}
            title="Randomize look"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
          >
            <Shuffle className="w-4 h-4" />
          </button>
          {!isInitialEntry && (
            <button
              type="button"
              onClick={onClose}
              title="Close studio"
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="px-5 pt-3 pb-2 border-b border-white/10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setTab('characters')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
            tab === 'characters'
              ? 'bg-emerald-500 text-slate-950'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          <span>Choose Character (10)</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('customize')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
            tab === 'customize'
              ? 'bg-emerald-500 text-slate-950'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Customize Look</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scroll px-5 py-4 space-y-5">
        <div className="grid grid-cols-1 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Citizen Name</label>
            <input
              type="text"
              maxLength={24}
              value={avatar.name}
              onChange={(e) => onAvatarChange({ ...avatar, name: e.target.value })}
              placeholder="Your name in the world"
              className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-white/15 text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
            />
          </div>
          {isInitialEntry && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                World Server Code
              </label>
              <input
                type="text"
                maxLength={32}
                value={roomCode}
                onChange={(e) => onRoomCodeChange(e.target.value)}
                placeholder="naija-world"
                className="w-full px-3 py-2 text-xs font-mono-tabular rounded-lg bg-slate-900 border border-white/15 text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>
          )}
        </div>

        {tab === 'characters' ? (
          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2 text-xs">
                <span className="font-semibold text-rose-300">5 Signature Girls</span>
                <span className="text-[11px] text-slate-400">Animated & Styled</span>
              </div>
              {renderPresetGrid(girlPresets)}
            </div>
            <div>
              <div className="flex items-center justify-between mb-2 text-xs">
                <span className="font-semibold text-emerald-300">5 Signature Boys</span>
                <span className="text-[11px] text-slate-400">Well-Packed & Tailored</span>
              </div>
              {renderPresetGrid(boyPresets)}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <span className="block text-xs font-medium text-slate-300 mb-1.5">Silhouette</span>
              <div className="grid grid-cols-2 gap-2">
                {(['female', 'male'] as GenderArchetype[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => switchGender(g)}
                    className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      avatar.gender === g
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-slate-900 text-slate-300 border-white/10 hover:bg-slate-800'
                    }`}
                  >
                    {g === 'female' ? 'Girl Frame' : 'Boy Frame'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-300 mb-2">Skin Tone</span>
              <div className="flex items-center gap-2 flex-wrap">
                {SKIN_TONES.map((tone) => (
                  <button
                    key={tone}
                    type="button"
                    onClick={() => onAvatarChange({ ...avatar, skinTone: tone })}
                    aria-label={`Skin tone ${tone}`}
                    className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                      avatar.skinTone === tone ? 'border-white scale-110' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: tone }}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-slate-300">Hairstyle</span>
              <div className="grid grid-cols-2 gap-1.5">
                {ALL_HAIRSTYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => onAvatarChange({ ...avatar, hairStyle: style.id })}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      avatar.hairStyle === style.id
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-slate-900 text-slate-300 border-white/10 hover:bg-slate-800'
                    }`}
                  >
                    {style.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 pt-1 flex-wrap">
                {HAIR_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => onAvatarChange({ ...avatar, hairColor: color })}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                      avatar.hairColor === color ? 'border-white scale-110' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-slate-300">Wardrobe</span>
              <div className="grid grid-cols-2 gap-1.5">
                {OUTFIT_STYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => onAvatarChange({ ...avatar, outfitStyle: style.id })}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      avatar.outfitStyle === style.id
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-slate-900 text-slate-300 border-white/10 hover:bg-slate-800'
                    }`}
                  >
                    {style.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 pt-1 flex-wrap">
                {CLOTHING_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => onAvatarChange({ ...avatar, topColor: color })}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                      avatar.topColor === color ? 'border-white scale-110' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2 pt-1 flex-wrap">
                {['#0f172a', '#1e293b', '#064e3b', '#334155', '#1e3a8a'].map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => onAvatarChange({ ...avatar, bottomColor: color })}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                      avatar.bottomColor === color ? 'border-white scale-110' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
                <span className="w-px h-5 bg-white/15 mx-1" />
                {ACCENT_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => onAvatarChange({ ...avatar, accentColor: color })}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                      avatar.accentColor === color ? 'border-white scale-110' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-300">Accessories</span>
              <div className="grid grid-cols-3 gap-1.5">
                {ACCESSORIES.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => onAvatarChange({ ...avatar, accessory: acc.id })}
                    className={`px-2 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      avatar.accessory === acc.id
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-slate-900 text-slate-300 border-white/10 hover:bg-slate-800'
                    }`}
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-300">Physique</span>
              <div className="grid grid-cols-3 gap-1.5">
                {BODY_SCALES.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => onAvatarChange({ ...avatar, bodyScale: b.id })}
                    className={`px-2 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      avatar.bodyScale === b.id
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-slate-900 text-slate-300 border-white/10 hover:bg-slate-800'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-white/10 bg-slate-900/90">
        <button
          type="button"
          onClick={onEnterOrSave}
          className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
        >
          {isInitialEntry ? 'Enter Open World' : 'Save & Return'}
        </button>
      </div>
    </aside>
  );
}
