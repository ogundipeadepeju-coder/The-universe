import { useState } from 'react';
import {
  Anchor,
  Camera,
  Car,
  DoorOpen,
  Headphones,
  MapPin,
  Mic,
  MicOff,
  Palette,
  Plane,
  Send,
  Sparkles,
  Sun,
  Target,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { VoiceMode } from '../audio/VoiceCommunicator.ts';
import type { CameraMode } from './PlazaViewport.tsx';
import {
  LIFE_ANIMATIONS,
  WORLD_DISTRICTS,
  formatNaira,
  type LifeAnimation,
  type MissionCatalogItem,
  type TimeOfDay,
  type VehicleCatalogItem,
} from '../shared/types.ts';

type DockTray = 'none' | 'anims' | 'map' | 'audio' | 'camera';

interface BottomControlDockProps {
  voiceMode: VoiceMode;
  speakingLevel: number;
  spatialAudio: boolean;
  deafened: boolean;
  voiceError: string | null;
  cameraMode: CameraMode;
  timeOfDay: TimeOfDay;
  activeVehicle: VehicleCatalogItem | null;
  speedKmh: number;
  altitudeM?: number;
  activeMission: MissionCatalogItem | null;
  activeMissionStep: number;
  missionTimeLeft: number | null;
  missionTier: number;
  checkpointDist: number | null;
  insideHomeName: string | null;
  onVoiceModeChange: (mode: VoiceMode) => void;
  onPttChange: (pressed: boolean) => void;
  onToggleSpatial: () => void;
  onToggleDeafen: () => void;
  onTriggerEmote: (anim: LifeAnimation) => void;
  onSendChat: (text: string) => void;
  onCameraModeChange: (mode: CameraMode) => void;
  onResetCamera: () => void;
  onTimeOfDayChange: (tod: TimeOfDay) => void;
  onTeleport: (x: number, z: number, rotY?: number) => void;
  onHonkHorn: () => void;
  onExitVehicle: () => void;
  onWarpToCheckpoint: () => void;
  onCancelMission: () => void;
  onOpenInteriorDesigner: () => void;
  onExitHome: () => void;
}

export function BottomControlDock({
  voiceMode,
  speakingLevel,
  spatialAudio,
  deafened,
  voiceError,
  cameraMode,
  timeOfDay,
  activeVehicle,
  speedKmh,
  altitudeM = 0,
  activeMission,
  activeMissionStep,
  missionTimeLeft,
  missionTier,
  checkpointDist,
  insideHomeName,
  onVoiceModeChange,
  onPttChange,
  onToggleSpatial,
  onToggleDeafen,
  onTriggerEmote,
  onSendChat,
  onCameraModeChange,
  onResetCamera,
  onTimeOfDayChange,
  onTeleport,
  onHonkHorn,
  onExitVehicle,
  onWarpToCheckpoint,
  onCancelMission,
  onOpenInteriorDesigner,
  onExitHome,
}: BottomControlDockProps) {
  const [tray, setTray] = useState<DockTray>('none');
  const [quickChat, setQuickChat] = useState('');

  const toggleTray = (next: DockTray) => {
    setTray((prev) => (prev === next ? 'none' : next));
  };

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 max-w-[calc(100vw-1.5rem)] pointer-events-none">
      {/* Contextual Strip: Inside Owned Home */}
      {insideHomeName && (
        <div className="pointer-events-auto flex items-center gap-2.5 px-4 py-2 rounded-xl bg-slate-950/94 border border-emerald-500/45 shadow-lg text-xs text-slate-100">
          <DoorOpen className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-semibold truncate">Inside {insideHomeName}</span>
          <button
            type="button"
            onClick={onOpenInteriorDesigner}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold whitespace-nowrap cursor-pointer"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Design Interior</span>
          </button>
          <button
            type="button"
            onClick={onExitHome}
            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold whitespace-nowrap cursor-pointer"
          >
            Exit to City
          </button>
        </div>
      )}

      {/* Contextual Strip: Active Mission */}
      {activeMission && (
        <div className="pointer-events-auto flex items-center gap-2.5 px-4 py-2 rounded-xl bg-slate-950/95 border border-emerald-500/50 shadow-lg text-xs text-slate-100 flex-wrap justify-center">
          <Target className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 whitespace-nowrap">
            T{missionTier} · {activeMission.difficulty}
          </span>
          <span className="font-bold text-white whitespace-nowrap">
            {activeMission.checkpoints[activeMissionStep]?.label}
          </span>
          <span className="text-emerald-300 font-semibold tabular-nums whitespace-nowrap">
            {activeMissionStep + 1}/{activeMission.checkpoints.length}
            {checkpointDist !== null ? ` · ${Math.round(checkpointDist)}m` : ''}
          </span>
          {missionTimeLeft !== null && (
            <span
              className={`px-2 py-0.5 rounded font-mono font-bold tabular-nums whitespace-nowrap ${
                missionTimeLeft <= 20
                  ? 'bg-rose-600 text-white'
                  : 'bg-slate-900 border border-white/15 text-amber-300'
              }`}
            >
              {Math.floor(missionTimeLeft / 60)}:{String(missionTimeLeft % 60).padStart(2, '0')}
            </span>
          )}
          <span className="text-slate-400 hidden sm:inline whitespace-nowrap">
            {formatNaira(activeMission.rewardNaira)}
          </span>
          <button
            type="button"
            onClick={onWarpToCheckpoint}
            className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold whitespace-nowrap cursor-pointer"
          >
            Go Near
          </button>
          <button
            type="button"
            onClick={onCancelMission}
            className="px-2 py-1 rounded-md bg-slate-800 hover:bg-rose-700 text-slate-200 font-semibold whitespace-nowrap cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Contextual Strip: Driving Supercar / Flying Craft / Sailing Yacht */}
      {activeVehicle && !insideHomeName && (() => {
        const craft = activeVehicle.craftType ?? 'car';
        const isAir = craft === 'jet' || craft === 'plane' || craft === 'helicopter';
        const isYacht = craft === 'yacht';
        const exitLabel =
          craft === 'jet'
            ? 'Exit Jet'
            : craft === 'plane'
              ? 'Exit Plane'
              : craft === 'helicopter'
                ? 'Exit Chopper'
                : isYacht
                  ? 'Dock & Exit Yacht'
                  : 'Exit Car';

        return (
          <div
            className={`pointer-events-auto flex items-center gap-3 px-4 py-2 rounded-xl bg-slate-950/94 shadow-lg text-xs text-slate-100 border ${
              isAir
                ? 'border-sky-500/50'
                : isYacht
                  ? 'border-cyan-500/50'
                  : 'border-amber-500/45'
            }`}
          >
            {isAir ? (
              <Plane className="w-4 h-4 text-sky-400 shrink-0" />
            ) : isYacht ? (
              <Anchor className="w-4 h-4 text-cyan-400 shrink-0" />
            ) : (
              <Car className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span className="font-bold text-white whitespace-nowrap">{activeVehicle.name}</span>
            <span
              className={`px-2 py-0.5 rounded bg-slate-900 border border-white/10 font-mono font-bold tabular-nums whitespace-nowrap ${
                isAir ? 'text-sky-300' : isYacht ? 'text-cyan-300' : 'text-amber-300'
              }`}
            >
              {Math.round(speedKmh)} km/h
            </span>
            {isAir && (
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-white/10 font-mono font-bold text-emerald-300 tabular-nums whitespace-nowrap">
                ALT {Math.round(altitudeM)}m
              </span>
            )}
            <span className="text-slate-400 hidden md:inline whitespace-nowrap">
              {isAir
                ? 'Space/Q Climb · C Descend · Shift Afterburner'
                : isYacht
                  ? 'Atlantic Cruise · Shift Turbo'
                  : 'Shift: Boost'}
            </span>
            <button
              type="button"
              onClick={onHonkHorn}
              className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold whitespace-nowrap cursor-pointer"
            >
              {isYacht ? 'Foghorn (G)' : 'Horn (G)'}
            </button>
            <button
              type="button"
              onClick={onExitVehicle}
              className={`px-2.5 py-1 rounded-md text-white font-semibold whitespace-nowrap cursor-pointer ${
                isAir
                  ? 'bg-sky-600 hover:bg-sky-500'
                  : isYacht
                    ? 'bg-cyan-600 hover:bg-cyan-500'
                    : 'bg-amber-600 hover:bg-amber-500'
              }`}
            >
              {exitLabel}
            </button>
          </div>
        );
      })()}

      {/* Expandable Popover Tray */}
      {tray !== 'none' && (
        <div className="pointer-events-auto w-full max-w-2xl p-3 rounded-2xl bg-slate-950/95 border border-white/15 shadow-2xl text-slate-100">
          {tray === 'anims' && (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
              {LIFE_ANIMATIONS.map((anim) => (
                <button
                  key={anim.id}
                  type="button"
                  onClick={() => onTriggerEmote(anim.id)}
                  className="flex items-center justify-between px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-emerald-600 text-slate-200 hover:text-white border border-white/10 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span className="truncate">{anim.label}</span>
                  <span className="text-[10px] text-slate-400 ml-1">{anim.hotkey}</span>
                </button>
              ))}
            </div>
          )}

          {tray === 'map' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {WORLD_DISTRICTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    onTeleport(d.x, d.z, d.rotY);
                    setTray('none');
                  }}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 text-xs font-semibold text-slate-100 cursor-pointer whitespace-nowrap"
                >
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                  <span className="truncate">{d.label}</span>
                </button>
              ))}
            </div>
          )}

          {tray === 'audio' && (
            <div className="space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                {(['muted', 'ptt', 'live'] as VoiceMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onVoiceModeChange(m)}
                    className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer whitespace-nowrap ${
                      voiceMode === m
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    {m === 'muted' ? 'Mic Muted' : m === 'ptt' ? 'Push-to-Talk (V)' : 'Open Live Mic'}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={onToggleSpatial}
                  className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer whitespace-nowrap ${
                    spatialAudio ? 'bg-sky-700 text-white' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  3D Proximity: {spatialAudio ? 'On' : 'Off'}
                </button>
                <button
                  type="button"
                  onClick={onToggleDeafen}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold cursor-pointer whitespace-nowrap ${
                    deafened ? 'bg-rose-700 text-white' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {deafened ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{deafened ? 'Deafened' : 'Speakers On'}</span>
                </button>
              </div>
              {voiceError && <p className="text-[11px] text-amber-300">{voiceError}</p>}
            </div>
          )}

          {tray === 'camera' && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'follow', label: 'Follow' },
                    { id: 'first-person', label: 'First Person' },
                    { id: 'free', label: 'Free Orbit' },
                  ] as Array<{ id: CameraMode; label: string }>
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onCameraModeChange(mode.id)}
                    className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer whitespace-nowrap ${
                      cameraMode === mode.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={onResetCamera}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium cursor-pointer whitespace-nowrap"
                >
                  Reset
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                {(['morning', 'golden', 'twilight'] as TimeOfDay[]).map((tod) => (
                  <button
                    key={tod}
                    type="button"
                    onClick={() => onTimeOfDayChange(tod)}
                    className={`px-2.5 py-1.5 rounded-lg font-semibold capitalize cursor-pointer whitespace-nowrap ${
                      timeOfDay === tod
                        ? 'bg-amber-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    {tod}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Dock Bar */}
      <div className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-2 rounded-2xl bg-slate-950/94 border border-white/15 shadow-2xl overflow-x-auto max-w-full">
        {/* Mic Button */}
        {voiceMode === 'ptt' ? (
          <button
            type="button"
            onPointerDown={() => onPttChange(true)}
            onPointerUp={() => onPttChange(false)}
            onPointerLeave={() => onPttChange(false)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer select-none"
          >
            <Mic className="w-4 h-4" />
            <span>Hold V</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onVoiceModeChange(voiceMode === 'live' ? 'muted' : 'live')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              voiceMode === 'live'
                ? speakingLevel > 0.1
                  ? 'bg-emerald-500 text-white'
                  : 'bg-emerald-700 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            {voiceMode === 'live' ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            <span>{voiceMode === 'live' ? 'Live' : 'Muted'}</span>
          </button>
        )}

        {/* Quick Chat Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const text = quickChat.trim();
            if (!text) return;
            onSendChat(text);
            setQuickChat('');
          }}
          className="hidden sm:flex items-center gap-1 bg-slate-900 border border-white/10 rounded-xl px-2.5 py-1"
        >
          <input
            type="text"
            maxLength={140}
            value={quickChat}
            onChange={(e) => setQuickChat(e.target.value)}
            placeholder="Say something..."
            className="w-36 md:w-44 bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="submit"
            className="p-1 rounded-lg text-slate-300 hover:text-emerald-400 cursor-pointer"
            aria-label="Send quick chat"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="w-px h-6 bg-white/10 shrink-0 hidden sm:block" />

        {/* Dock Tray Buttons */}
        <button
          type="button"
          onClick={() => toggleTray('anims')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
            tray === 'anims' ? 'bg-emerald-600 text-white' : 'bg-slate-800/90 hover:bg-slate-700 text-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Animations</span>
        </button>

        <button
          type="button"
          onClick={() => toggleTray('map')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
            tray === 'map' ? 'bg-emerald-600 text-white' : 'bg-slate-800/90 hover:bg-slate-700 text-slate-200'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>World Map</span>
        </button>

        <button
          type="button"
          onClick={() => toggleTray('audio')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
            tray === 'audio' ? 'bg-emerald-600 text-white' : 'bg-slate-800/90 hover:bg-slate-700 text-slate-200'
          }`}
        >
          <Headphones className="w-3.5 h-3.5" />
          <span>Audio</span>
        </button>

        <button
          type="button"
          onClick={() => toggleTray('camera')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
            tray === 'camera' ? 'bg-emerald-600 text-white' : 'bg-slate-800/90 hover:bg-slate-700 text-slate-200'
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Camera & Sky</span>
        </button>
      </div>
    </div>
  );
}
