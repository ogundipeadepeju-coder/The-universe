import { WORLD_DISTRICTS, type MissionCheckpoint, type PlayerState } from '../shared/types.ts';

interface MiniMapProps {
  playerX: number;
  playerZ: number;
  playerRotY: number;
  localPlayerId: string | null;
  players: PlayerState[];
  npcDots: Array<{ x: number; z: number; kind: 'police' | 'gangster' }>;
  activeCheckpoint: MissionCheckpoint | null;
  insideHomeName: string | null;
}

const WORLD_SPAN = 2400; // -1200..+1200 continent
const MAP_SIZE = 152;

function toMap(val: number): number {
  return ((val + WORLD_SPAN / 2) / WORLD_SPAN) * MAP_SIZE;
}

export function MiniMap({
  playerX,
  playerZ,
  playerRotY,
  localPlayerId,
  players,
  npcDots,
  activeCheckpoint,
  insideHomeName,
}: MiniMapProps) {
  const clampMap = (v: number) => Math.max(4, Math.min(MAP_SIZE - 4, v));
  const px = clampMap(toMap(playerX));
  const pz = clampMap(toMap(playerZ));
  const headingDeg = (-playerRotY * 180) / Math.PI + 180;

  return (
    <div className="fixed top-16 left-3 z-10 hidden sm:flex flex-col gap-1 pointer-events-none select-none">
      <div className="w-[152px] h-[152px] rounded-xl overflow-hidden bg-slate-950/94 border border-white/15 shadow-xl relative">
        <svg width={MAP_SIZE} height={MAP_SIZE} viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`}>
          {/* Atlantic Ocean Border */}
          <rect x="0" y="0" width={MAP_SIZE} height={MAP_SIZE} fill="#0369a1" />
          {/* Continent Base */}
          <rect x="4" y="4" width={MAP_SIZE - 8} height={MAP_SIZE - 8} rx="4" fill="#1e3a2f" />

          {/* Sahara North Highlands */}
          <rect
            x={toMap(-260)}
            y={toMap(-1120)}
            width={(1340 / WORLD_SPAN) * MAP_SIZE}
            height={(740 / WORLD_SPAN) * MAP_SIZE}
            fill="#b45309"
            opacity="0.72"
          />
          {/* National Wildlife Zoo & Deep Safari */}
          <rect
            x={toMap(-1120)}
            y={toMap(-1120)}
            width={(860 / WORLD_SPAN) * MAP_SIZE}
            height={(1150 / WORLD_SPAN) * MAP_SIZE}
            fill="#14532d"
            opacity="0.95"
          />
          {/* Aso Royal Kingdom */}
          <circle cx={toMap(-310)} cy={toMap(305)} r="17" fill="#7c2d12" opacity="0.75" />
          {/* Mushin Shadow Quarter (Gangster Turf) */}
          <rect
            x={toMap(-190)}
            y={toMap(285)}
            width={(380 / WORLD_SPAN) * MAP_SIZE}
            height={(460 / WORLD_SPAN) * MAP_SIZE}
            fill="#450a0a"
            opacity="0.78"
          />
          {/* Port Harcourt Industrial Docks */}
          <rect
            x={toMap(262)}
            y={toMap(260)}
            width={(680 / WORLD_SPAN) * MAP_SIZE}
            height={(680 / WORLD_SPAN) * MAP_SIZE}
            fill="#475569"
            opacity="0.85"
          />
          {/* Eko Private Airport Runway */}
          <rect
            x={toMap(1070)}
            y={toMap(-170)}
            width="4"
            height={(340 / WORLD_SPAN) * MAP_SIZE}
            fill="#e2e8f0"
            opacity="0.9"
          />

          {/* Intercontinental Expressways */}
          <line x1={toMap(0)} y1="5" x2={toMap(0)} y2={MAP_SIZE - 5} stroke="#64748b" strokeWidth="1.5" />
          <line x1="5" y1={toMap(0)} x2={MAP_SIZE - 5} y2={toMap(0)} stroke="#64748b" strokeWidth="1.5" />
          {/* Inner Ring ±260m */}
          <rect
            x={toMap(-260)}
            y={toMap(-260)}
            width={(520 / WORLD_SPAN) * MAP_SIZE}
            height={(520 / WORLD_SPAN) * MAP_SIZE}
            fill="none"
            stroke="#94a3b8"
            strokeWidth="1.2"
          />
          {/* Mid Ring ±480m */}
          <rect
            x={toMap(-480)}
            y={toMap(-480)}
            width={(960 / WORLD_SPAN) * MAP_SIZE}
            height={(960 / WORLD_SPAN) * MAP_SIZE}
            fill="none"
            stroke="#64748b"
            strokeWidth="1.0"
          />
          {/* Outer Super-Coastal Ring ±880m */}
          <rect
            x={toMap(-880)}
            y={toMap(-880)}
            width={(1760 / WORLD_SPAN) * MAP_SIZE}
            height={(1760 / WORLD_SPAN) * MAP_SIZE}
            fill="none"
            stroke="#94a3b8"
            strokeWidth="0.9"
          />

          {/* District landmarks */}
          {WORLD_DISTRICTS.map((d) => (
            <circle key={d.id} cx={toMap(d.x)} cy={toMap(d.z)} r="1.8" fill={d.color} opacity="0.85" />
          ))}

          {/* Live Police (Blue) & Gangsters (Red) */}
          {npcDots.map((dot, idx) => (
            <circle
              key={idx}
              cx={toMap(dot.x)}
              cy={toMap(dot.z)}
              r="1.7"
              fill={dot.kind === 'police' ? '#3b82f6' : '#ef4444'}
            />
          ))}

          {/* Remote Players */}
          {players.map((p) => {
            if (p.id === localPlayerId || p.insideHomeId) return null;
            return (
              <circle
                key={p.id}
                cx={clampMap(toMap(p.x))}
                cy={clampMap(toMap(p.z))}
                r="2.6"
                fill="#38bdf8"
                stroke="#0f172a"
                strokeWidth="0.8"
              />
            );
          })}

          {/* Active Mission Waypoint */}
          {activeCheckpoint && (
            <g transform={`translate(${toMap(activeCheckpoint.x)}, ${toMap(activeCheckpoint.z)})`}>
              <circle r="6" fill="#10b981" opacity="0.35" />
              <circle r="2.8" fill="#34d399" stroke="#ffffff" strokeWidth="1" />
            </g>
          )}

          {/* Local Player Heading Arrow */}
          <g transform={`translate(${px}, ${pz}) rotate(${headingDeg})`}>
            <polygon points="0,-5 3.6,4 0,2 -3.6,4" fill="#ffffff" stroke="#0f172a" strokeWidth="0.9" />
          </g>
        </svg>

        <span className="absolute top-1 left-1.5 text-[8px] font-bold tracking-wider text-emerald-300">
          ZOO
        </span>
        <span className="absolute top-1 right-1.5 text-[8px] font-bold text-amber-200">
          SAHARA
        </span>
        <span className="absolute bottom-1 left-1.5 text-[8px] font-bold text-orange-200">
          ASO
        </span>
        <span className="absolute bottom-1 right-1.5 text-[8px] font-bold text-slate-200">
          PORT
        </span>
      </div>
      <div className="px-2 py-0.5 rounded bg-slate-950/90 border border-white/10 text-[10px] text-slate-300 flex items-center justify-between gap-1 max-w-[152px]">
        <span className="truncate">{insideHomeName ? `Inside` : 'Continent Radar'}</span>
        <span className="flex items-center gap-1 text-[9px] shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block" />
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
        </span>
      </div>
    </div>
  );
}
