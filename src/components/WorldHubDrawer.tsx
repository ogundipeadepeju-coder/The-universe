import { useMemo, useState } from 'react';
import {
  Anchor,
  Building2,
  Car,
  Check,
  Clock,
  Coins,
  Compass,
  DoorOpen,
  Gem,
  Hammer,
  Home,
  MapPin,
  Palette,
  PawPrint,
  Plane,
  Search,
  Target,
  Trees,
  X,
} from 'lucide-react';
import {
  CONTINENTAL_DIRECTORY,
  HOME_CATALOG,
  LAND_BUILD_OPTIONS,
  LAND_CATALOG,
  LUXURY_CATALOG,
  MISSION_CATALOG,
  PET_CATALOG,
  VEHICLE_CATALOG,
  formatNaira,
  type DirectoryAsset,
  type DirectoryAssetKind,
  type HomeId,
  type LandBuildType,
  type LandId,
  type LuxuryItemId,
  type MissionId,
  type PetSpeciesId,
  type VehicleModelId,
  type WorldInteractiveState,
} from '../shared/types.ts';

export type WorldHubTab =
  | 'missions'
  | 'vehicles'
  | 'aviation'
  | 'luxury'
  | 'homes'
  | 'lands'
  | 'directory'
  | 'pets';

interface WorldHubDrawerProps {
  open: boolean;
  activeTab: WorldHubTab;
  onTabChange: (tab: WorldHubTab) => void;
  onClose: () => void;
  localPlayerId: string | null;
  nairaBalance: number;
  completedMissions: number;
  autoChainMissions: boolean;
  onToggleAutoChain: () => void;
  missionTier: number;
  activeMissionId: MissionId | null;
  activeMissionStep: number;
  ownedVehicles: VehicleModelId[];
  activeVehicleId: VehicleModelId | null;
  vehiclePaintMap: Partial<Record<VehicleModelId, string>>;
  ownedHomes: HomeId[];
  insideHomeId: HomeId | null;
  ownedLands: LandId[];
  ownedDirectoryIds: string[];
  ownedPets: PetSpeciesId[];
  ownedLuxuryIds: LuxuryItemId[];
  activePetId: PetSpeciesId | null;
  worldState: WorldInteractiveState;
  onStartMission: (missionId: MissionId) => void;
  onCancelMission: () => void;
  onBuyVehicle: (vehicleId: VehicleModelId) => void;
  onSellVehicle: (vehicleId: VehicleModelId) => void;
  onBuyLuxury: (luxuryId: LuxuryItemId) => void;
  onSellLuxury: (luxuryId: LuxuryItemId) => void;
  onDriveVehicle: (vehicleId: VehicleModelId, color: string) => void;
  onExitVehicle: () => void;
  onChangeVehiclePaint: (vehicleId: VehicleModelId, color: string) => void;
  onBuyHome: (homeId: HomeId) => void;
  onSellHome: (homeId: HomeId) => void;
  onEnterHome: (homeId: HomeId) => void;
  onDesignHome: (homeId: HomeId) => void;
  onExitHome: () => void;
  onBuyLand: (landId: LandId) => void;
  onSellLand: (landId: LandId) => void;
  onBuildOnLand: (
    plotId: string,
    buildType: LandBuildType,
    customName: string,
    x: number,
    z: number,
  ) => void;
  onCollectRevenue: () => void;
  onBuyDirectoryAsset: (asset: DirectoryAsset) => void;
  onSellDirectoryAsset: (asset: DirectoryAsset) => void;
  onBuyPet: (petId: PetSpeciesId) => void;
  onSellPet: (petId: PetSpeciesId) => void;
  onEquipPet: (petId: PetSpeciesId | null) => void;
  onTeleport: (x: number, z: number, rotY?: number) => void;
}

const PAINT_SWATCHES = [
  '#0284c7',
  '#dc2626',
  '#16a34a',
  '#eab308',
  '#111827',
  '#e2e8f0',
  '#94a3b8',
  '#7c3aed',
  '#ea580c',
];

const PAGE_SIZE = 24;

export function WorldHubDrawer({
  open,
  activeTab,
  onTabChange,
  onClose,
  localPlayerId,
  nairaBalance,
  completedMissions,
  autoChainMissions,
  onToggleAutoChain,
  missionTier,
  activeMissionId,
  activeMissionStep,
  ownedVehicles,
  activeVehicleId,
  vehiclePaintMap,
  ownedHomes,
  insideHomeId,
  ownedLands,
  ownedDirectoryIds,
  ownedPets,
  ownedLuxuryIds,
  activePetId,
  worldState,
  onStartMission,
  onCancelMission,
  onBuyVehicle,
  onSellVehicle,
  onBuyLuxury,
  onSellLuxury,
  onDriveVehicle,
  onExitVehicle,
  onChangeVehiclePaint,
  onBuyHome,
  onSellHome,
  onEnterHome,
  onDesignHome,
  onExitHome,
  onBuyLand,
  onSellLand,
  onBuildOnLand,
  onCollectRevenue,
  onBuyDirectoryAsset,
  onSellDirectoryAsset,
  onBuyPet,
  onSellPet,
  onEquipPet,
  onTeleport,
}: WorldHubDrawerProps) {
  const [confirmSellId, setConfirmSellId] = useState<string | null>(null);
  const [buildingPlotId, setBuildingPlotId] = useState<string | null>(null);
  const [buildCustomName, setBuildCustomName] = useState('');

  // Auto Mall real-world land vehicles
  const [carSearch, setCarSearch] = useState('');
  const [carFilter, setCarFilter] = useState<'all' | 'hyper' | 'super' | 'suv' | 'luxury' | 'muscle-jdm'>('all');

  // Jets, Planes, VIP Helicopters & Superyachts filter
  const [craftFilter, setCraftFilter] = useState<'all' | 'jet' | 'plane-heli' | 'yacht'>('all');

  // Luxury Vault category filter
  const [luxuryFilter, setLuxuryFilter] = useState<
    'all' | 'Haute Horology' | 'Fine Jewelry' | 'Bullion & Art' | 'Billionaire Estates'
  >('all');

  const landVehicles = useMemo(
    () => VEHICLE_CATALOG.filter((car) => !car.craftType || car.craftType === 'car'),
    [],
  );

  const aviationCraft = useMemo(
    () => VEHICLE_CATALOG.filter((car) => car.craftType && car.craftType !== 'car'),
    [],
  );

  const filteredVehicles = useMemo(() => {
    const q = carSearch.trim().toLowerCase();
    return landVehicles.filter((car) => {
      if (q && !car.name.toLowerCase().includes(q) && !car.brand.toLowerCase().includes(q) && !car.category.toLowerCase().includes(q)) {
        return false;
      }
      if (carFilter === 'all') return true;
      const cat = car.category.toLowerCase();
      if (carFilter === 'hyper') return cat.includes('hypercar') || cat.includes('megacar');
      if (carFilter === 'super') return cat.includes('supercar') || cat.includes('track') || cat.includes('longtail') || cat.includes('exotic');
      if (carFilter === 'suv') return cat.includes('suv') || cat.includes('truck') || cat.includes('4x4');
      if (carFilter === 'luxury') return cat.includes('saloon') || cat.includes('tourer') || cat.includes('electric sedan');
      if (carFilter === 'muscle-jdm') return cat.includes('muscle') || cat.includes('jdm') || cat.includes('sports');
      return true;
    });
  }, [landVehicles, carSearch, carFilter]);

  const filteredCraft = useMemo(() => {
    return aviationCraft.filter((craft) => {
      if (craftFilter === 'all') return true;
      if (craftFilter === 'jet') return craft.craftType === 'jet';
      if (craftFilter === 'plane-heli') return craft.craftType === 'plane' || craft.craftType === 'helicopter';
      if (craftFilter === 'yacht') return craft.craftType === 'yacht';
      return true;
    });
  }, [aviationCraft, craftFilter]);

  const filteredLuxury = useMemo(() => {
    return LUXURY_CATALOG.filter((item) => {
      if (luxuryFilter === 'all') return true;
      return item.category === luxuryFilter;
    });
  }, [luxuryFilter]);

  const luxuryStats = useMemo(() => {
    let totalValue = 0;
    let totalDividend = 0;
    for (const item of LUXURY_CATALOG) {
      if (ownedLuxuryIds.includes(item.id)) {
        totalValue += item.priceNaira;
        totalDividend += item.dividendPerCollect;
      }
    }
    return { totalValue, totalDividend };
  }, [ownedLuxuryIds]);

  // 1,500+ Continental Directory search/filter/pagination
  const [dirFilter, setDirFilter] = useState<'all' | 'owned' | DirectoryAssetKind>('all');
  const [dirSearch, setDirSearch] = useState('');
  const [dirPage, setDirPage] = useState(0);

  const filteredDirectory = useMemo(() => {
    const q = dirSearch.trim().toLowerCase();
    return CONTINENTAL_DIRECTORY.filter((item) => {
      if (dirFilter === 'owned' && !ownedDirectoryIds.includes(item.id)) return false;
      if (dirFilter !== 'all' && dirFilter !== 'owned' && item.kind !== dirFilter) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.district.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [dirFilter, dirSearch, ownedDirectoryIds]);

  const totalPages = Math.max(1, Math.ceil(filteredDirectory.length / PAGE_SIZE));
  const safePage = Math.min(dirPage, totalPages - 1);
  const pageItems = filteredDirectory.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  const myBuildsCount = useMemo(
    () =>
      Object.values(worldState.landBuilds || {}).filter((b) => b.ownerId === localPlayerId).length,
    [worldState.landBuilds, localPlayerId],
  );

  if (!open) return null;

  const tabs: Array<{ id: WorldHubTab; label: string; icon: typeof Target }> = [
    { id: 'missions', label: `Missions (${MISSION_CATALOG.length})`, icon: Target },
    { id: 'vehicles', label: `Auto Mall (${landVehicles.length})`, icon: Car },
    { id: 'aviation', label: `Jets & Yachts (${aviationCraft.length})`, icon: Plane },
    { id: 'luxury', label: `Luxury Vault (${LUXURY_CATALOG.length})`, icon: Gem },
    { id: 'homes', label: 'Enterable Homes', icon: Home },
    { id: 'lands', label: 'Lands & Build', icon: Trees },
    { id: 'directory', label: `1,500 Villas & Cos`, icon: Building2 },
    { id: 'pets', label: 'Pet Shop', icon: PawPrint },
  ];

  const handleConfirmableSell = (key: string, action: () => void) => {
    if (confirmSellId === key) {
      setConfirmSellId(null);
      action();
    } else {
      setConfirmSellId(key);
    }
  };

  const renderBuildPanel = (plotId: string, plotName: string, x: number, z: number) => (
    <div className="mt-2 p-3 rounded-xl bg-slate-950 border border-emerald-500/40 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
          <Hammer className="w-3.5 h-3.5" />
          Construct on {plotName}
        </span>
        <button
          type="button"
          onClick={() => setBuildingPlotId(null)}
          className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
        >
          Close
        </button>
      </div>
      <input
        type="text"
        maxLength={32}
        value={buildCustomName}
        onChange={(e) => setBuildCustomName(e.target.value)}
        placeholder="Custom Company or House Name (e.g. Apex Motors)"
        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {LAND_BUILD_OPTIONS.map((opt) => {
          const canAfford = nairaBalance >= opt.costNaira;
          return (
            <button
              key={opt.type}
              type="button"
              disabled={!canAfford}
              onClick={() => {
                onBuildOnLand(
                  plotId,
                  opt.type,
                  buildCustomName.trim() || opt.label,
                  x,
                  z,
                );
                setBuildCustomName('');
                setBuildingPlotId(null);
              }}
              className={`p-2.5 rounded-lg border text-left transition-colors ${
                canAfford
                  ? 'bg-slate-900 hover:bg-slate-800 border-white/15 cursor-pointer'
                  : 'bg-slate-900/40 border-white/5 opacity-50 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-bold text-white">{opt.label}</span>
                <span className="text-[11px] font-bold text-emerald-300 tabular-nums">
                  {formatNaira(opt.costNaira)}
                </span>
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">{opt.description}</div>
              <div className="text-[10px] text-amber-300 font-semibold mt-1">
                Income: +{formatNaira(opt.revenuePerCollect)} / collect
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-3 sm:p-5">
      <div className="w-full max-w-5xl max-h-[89vh] flex flex-col rounded-2xl bg-slate-950/97 border border-white/15 shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-slate-900/95">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-600/25 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold tracking-tight text-white truncate">
                Naija Horizon Continental Hub
              </h2>
              <p className="text-xs text-slate-400 truncate">
                {MISSION_CATALOG.length} Missions · {landVehicles.length} Supercars · Private Jets, Choppers & Superyachts · ₦3.5B Luxury Vault · 1,500 Villas & Cos
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="px-3 py-1.5 rounded-lg bg-emerald-950/90 border border-emerald-500/35 text-right">
              <div className="text-[10px] uppercase tracking-wider text-emerald-300/80 font-medium">
                Balance
              </div>
              <div className="text-sm font-bold text-emerald-300 tabular-nums">
                {formatNaira(nairaBalance)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setConfirmSellId(null);
                setBuildingPlotId(null);
                onClose();
              }}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
              aria-label="Close World Hub"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex items-center gap-1.5 px-5 py-2.5 border-b border-white/10 bg-slate-900/70 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setConfirmSellId(null);
                  setBuildingPlotId(null);
                  onTabChange(tab.id);
                }}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-800/85 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeTab === 'missions' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-900/90 border border-white/10 text-xs">
                <div className="text-slate-300">
                  Completed: <strong className="text-emerald-400">{completedMissions}</strong> · Escalation Tier:{' '}
                  <strong className="text-amber-300">Tier {missionTier}</strong>
                  <span className="text-slate-400 ml-2 hidden sm:inline">
                    (Strict countdown clocks — supercar + Shift boost recommended)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onToggleAutoChain}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    autoChainMissions
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  Auto-Next Harder Mission: {autoChainMissions ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {MISSION_CATALOG.map((mission, idx) => {
                  const isActive = activeMissionId === mission.id;
                  const diffColor =
                    mission.difficulty === 'Legendary'
                      ? 'text-rose-300 border-rose-500/50 bg-rose-950/70'
                      : mission.difficulty === 'Extreme'
                        ? 'text-amber-300 border-amber-500/45 bg-amber-950/60'
                        : mission.difficulty === 'Very Hard'
                          ? 'text-orange-300 border-orange-500/40 bg-orange-950/55'
                          : 'text-sky-300 border-sky-500/40 bg-sky-950/55';
                  const adjustedTime = Math.max(
                    45,
                    mission.timeLimitSec - (missionTier - 1) * 6,
                  );
                  return (
                    <div
                      key={mission.id}
                      className={`p-4 rounded-xl border transition-colors flex flex-col justify-between gap-3 ${
                        isActive
                          ? 'bg-emerald-950/50 border-emerald-500/60'
                          : 'bg-slate-900/90 border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                              #{idx + 1} · {mission.category}
                            </div>
                            <h3 className="text-sm font-bold text-white">{mission.title}</h3>
                          </div>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border whitespace-nowrap shrink-0 ${diffColor}`}>
                            {mission.difficulty}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{mission.description}</p>
                        <div className="text-[11px] text-slate-400 flex items-center gap-3 flex-wrap">
                          <span>{mission.checkpoints.length} Checkpoints</span>
                          <span className="flex items-center gap-1 text-amber-300 font-semibold">
                            <Clock className="w-3 h-3" /> {adjustedTime}s limit
                          </span>
                          <span className="ml-auto">
                            <strong className="text-emerald-300">{formatNaira(mission.rewardNaira)}</strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        {isActive ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                const cp = mission.checkpoints[activeMissionStep] || mission.checkpoints[0];
                                onTeleport(cp.x - 10, cp.z - 10);
                                onClose();
                              }}
                              className="flex-1 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                            >
                              Step {activeMissionStep + 1}/{mission.checkpoints.length} · Warp Near
                            </button>
                            <button
                              type="button"
                              onClick={onCancelMission}
                              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-rose-700 text-slate-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onStartMission(mission.id);
                              onClose();
                            }}
                            className="w-full px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Launch Mission · {formatNaira(mission.rewardNaira)}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'vehicles' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>All {landVehicles.length} smooth real-world cars: Hypercars, Supercars, SUVs, Saloons, Muscle & JDM.</span>
                <button
                  type="button"
                  onClick={() => {
                    onTeleport(-34, 34, Math.PI * 0.5);
                    onClose();
                  }}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  <span>Visit Auto Mall</span>
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[180px]">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={carSearch}
                    onChange={(e) => setCarSearch(e.target.value)}
                    placeholder="Search Bugatti, Pagani, Koenigsegg, Porsche, McLaren, Rolls-Royce..."
                    className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-900 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                  />
                </div>
                {(
                  [
                    { id: 'all', label: `All (${landVehicles.length})` },
                    { id: 'hyper', label: 'Hypercars' },
                    { id: 'super', label: 'Supercars' },
                    { id: 'suv', label: 'SUVs & 4x4' },
                    { id: 'luxury', label: 'Saloons & GT' },
                    { id: 'muscle-jdm', label: 'Muscle & JDM' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setCarFilter(f.id)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      carFilter === f.id
                        ? 'bg-amber-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredVehicles.map((car) => {
                  const owned = ownedVehicles.includes(car.id);
                  const driving = activeVehicleId === car.id;
                  const canAfford = nairaBalance >= car.priceNaira;
                  const chosenColor = vehiclePaintMap[car.id] || car.defaultColor;
                  const sellKey = `veh:${car.id}`;
                  return (
                    <div
                      key={car.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                        driving
                          ? 'bg-amber-950/35 border-amber-500/60'
                          : owned
                            ? 'bg-slate-900/95 border-emerald-500/35'
                            : 'bg-slate-900/85 border-white/10'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                              {car.brand} · {car.category}
                            </div>
                            <h3 className="text-sm font-bold text-white">{car.name}</h3>
                          </div>
                          <div
                            className="w-7 h-7 rounded-md border border-white/25 shrink-0"
                            style={{ backgroundColor: chosenColor }}
                          />
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{car.description}</p>
                        <div className="flex items-center gap-4 text-[11px] text-slate-400 tabular-nums">
                          <span><strong className="text-white">{car.horsepower}</strong> HP</span>
                          <span><strong className="text-white">{car.topSpeedKmh}</strong> km/h</span>
                          {!owned ? (
                            <span className="ml-auto font-bold text-emerald-300">{formatNaira(car.priceNaira)}</span>
                          ) : (
                            <span className="ml-auto font-semibold text-emerald-400 flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" /> Owned
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 pt-1">
                          <span className="text-[10px] text-slate-400 mr-1">Paint:</span>
                          {PAINT_SWATCHES.map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => onChangeVehiclePaint(car.id, hex)}
                              className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                                chosenColor === hex ? 'border-white scale-115' : 'border-white/25'
                              }`}
                              style={{ backgroundColor: hex }}
                              aria-label={`Paint ${car.name} ${hex}`}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        {owned ? (
                          <>
                            {driving ? (
                              <button
                                type="button"
                                onClick={onExitVehicle}
                                className="flex-1 px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                              >
                                Park / Exit Car
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  onDriveVehicle(car.id, chosenColor);
                                  onClose();
                                }}
                                className="flex-1 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                              >
                                Spawn & Drive
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleConfirmableSell(sellKey, () => onSellVehicle(car.id))}
                              className={`px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                                confirmSellId === sellKey
                                  ? 'bg-rose-600 text-white'
                                  : 'bg-slate-800 hover:bg-rose-900/70 text-slate-200'
                              }`}
                            >
                              {confirmSellId === sellKey
                                ? `Confirm ${formatNaira(car.sellPriceNaira)}`
                                : `Sell · ${formatNaira(car.sellPriceNaira)}`}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onBuyVehicle(car.id)}
                            className={`w-full px-3 py-2 rounded-lg text-xs font-semibold ${
                              canAfford
                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {canAfford
                              ? `Buy ${car.brand} · ${formatNaira(car.priceNaira)}`
                              : `Need ${formatNaira(car.priceNaira)}`}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'aviation' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>
                  Billionaire Private Jets, Executive Planes, VIP Helicopters & Atlantic Superyachts — fly anywhere or sail the ocean.
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onTeleport(1055, 0, Math.PI * 0.5);
                      onClose();
                    }}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-950/80 hover:bg-sky-900 border border-sky-500/40 text-sky-200 font-medium whitespace-nowrap cursor-pointer"
                  >
                    <Plane className="w-3.5 h-3.5 text-sky-400" />
                    <span>Visit Private Airport</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onTeleport(1142, -260, Math.PI * 0.5);
                      onClose();
                    }}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 font-medium whitespace-nowrap cursor-pointer"
                  >
                    <Anchor className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Visit Yacht Marina</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'all', label: `All Craft (${aviationCraft.length})` },
                    { id: 'jet', label: 'Private Jets' },
                    { id: 'plane-heli', label: 'Planes & Choppers' },
                    { id: 'yacht', label: 'Superyachts' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setCraftFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      craftFilter === f.id
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredCraft.map((craft) => {
                  const owned = ownedVehicles.includes(craft.id);
                  const active = activeVehicleId === craft.id;
                  const canAfford = nairaBalance >= craft.priceNaira;
                  const chosenColor = vehiclePaintMap[craft.id] || craft.defaultColor;
                  const sellKey = `veh:${craft.id}`;
                  const isYacht = craft.craftType === 'yacht';
                  const launchLabel = isYacht ? 'Launch Yacht' : 'Launch & Fly';

                  return (
                    <div
                      key={craft.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                        active
                          ? isYacht
                            ? 'bg-cyan-950/35 border-cyan-500/60'
                            : 'bg-sky-950/35 border-sky-500/60'
                          : owned
                            ? 'bg-slate-900/95 border-emerald-500/40'
                            : 'bg-slate-900/85 border-white/10'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div
                              className={`text-[11px] font-semibold uppercase tracking-wider ${
                                isYacht ? 'text-cyan-400' : 'text-sky-400'
                              }`}
                            >
                              {craft.brand} · {craft.category}
                            </div>
                            <h3 className="text-sm font-bold text-white">{craft.name}</h3>
                          </div>
                          <div
                            className="w-7 h-7 rounded-md border border-white/25 shrink-0"
                            style={{ backgroundColor: chosenColor }}
                          />
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{craft.description}</p>
                        <div className="flex items-center gap-4 text-[11px] text-slate-400 tabular-nums">
                          <span>
                            <strong className="text-white">{craft.horsepower.toLocaleString()}</strong> HP
                          </span>
                          <span>
                            <strong className="text-white">{craft.topSpeedKmh.toLocaleString()}</strong> km/h
                          </span>
                          {!owned ? (
                            <span className="ml-auto font-bold text-emerald-300">
                              {formatNaira(craft.priceNaira)}
                            </span>
                          ) : (
                            <span className="ml-auto font-semibold text-emerald-400 flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" /> Owned
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 pt-1">
                          <span className="text-[10px] text-slate-400 mr-1">Livery:</span>
                          {PAINT_SWATCHES.map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => onChangeVehiclePaint(craft.id, hex)}
                              className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                                chosenColor === hex ? 'border-white scale-115' : 'border-white/25'
                              }`}
                              style={{ backgroundColor: hex }}
                              aria-label={`Paint ${craft.name} ${hex}`}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        {owned ? (
                          <>
                            {active ? (
                              <button
                                type="button"
                                onClick={onExitVehicle}
                                className="flex-1 px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                              >
                                {isYacht ? 'Dock & Exit' : 'Land / Exit'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  onDriveVehicle(craft.id, chosenColor);
                                  onClose();
                                }}
                                className={`flex-1 px-3 py-2 rounded-lg text-white text-xs font-semibold cursor-pointer whitespace-nowrap ${
                                  isYacht
                                    ? 'bg-cyan-600 hover:bg-cyan-500'
                                    : 'bg-sky-600 hover:bg-sky-500'
                                }`}
                              >
                                {launchLabel}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleConfirmableSell(sellKey, () => onSellVehicle(craft.id))}
                              className={`px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                                confirmSellId === sellKey
                                  ? 'bg-rose-600 text-white'
                                  : 'bg-slate-800 hover:bg-rose-900/70 text-slate-200'
                              }`}
                            >
                              {confirmSellId === sellKey
                                ? `Confirm ${formatNaira(craft.sellPriceNaira)}`
                                : `Sell · ${formatNaira(craft.sellPriceNaira)}`}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onBuyVehicle(craft.id)}
                            className={`w-full px-3 py-2 rounded-lg text-xs font-semibold ${
                              canAfford
                                ? isYacht
                                  ? 'bg-cyan-600 hover:bg-cyan-500 text-white cursor-pointer'
                                  : 'bg-sky-600 hover:bg-sky-500 text-white cursor-pointer'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {canAfford
                              ? `Acquire ${craft.brand} · ${formatNaira(craft.priceNaira)}`
                              : `Need ${formatNaira(craft.priceNaira)}`}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'luxury' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-slate-900/95 border border-amber-500/35 text-xs">
                <div className="space-y-0.5">
                  <div className="text-slate-200 font-semibold">
                    Sovereign Luxury Vault · Owned:{' '}
                    <strong className="text-amber-300">
                      {ownedLuxuryIds.length}/{LUXURY_CATALOG.length}
                    </strong>{' '}
                    · Portfolio:{' '}
                    <strong className="text-emerald-300">{formatNaira(luxuryStats.totalValue)}</strong>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Each luxury asset generates passive billionaire dividends (currently{' '}
                    <strong className="text-amber-300">
                      +{formatNaira(luxuryStats.totalDividend)}/collect
                    </strong>
                    ).
                  </div>
                </div>
                {(ownedLuxuryIds.length > 0 || myBuildsCount > 0 || ownedDirectoryIds.length > 0) && (
                  <button
                    type="button"
                    onClick={onCollectRevenue}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold whitespace-nowrap cursor-pointer"
                  >
                    <Coins className="w-3.5 h-3.5" />
                    <span>Collect Dividends</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'all', label: `All Vault (${LUXURY_CATALOG.length})` },
                    { id: 'Haute Horology', label: 'Haute Horology' },
                    { id: 'Fine Jewelry', label: 'Fine Jewelry' },
                    { id: 'Bullion & Art', label: 'Bullion & Art' },
                    { id: 'Billionaire Estates', label: 'Billionaire Estates' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setLuxuryFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      luxuryFilter === f.id
                        ? 'bg-amber-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredLuxury.map((item) => {
                  const owned = ownedLuxuryIds.includes(item.id);
                  const canAfford = nairaBalance >= item.priceNaira;
                  const sellKey = `lux:${item.id}`;
                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                        owned
                          ? 'bg-amber-950/25 border-amber-400/55'
                          : 'bg-slate-900/85 border-white/10'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                              {item.brand} · {item.category}
                            </div>
                            <h3 className="text-sm font-bold text-white">{item.name}</h3>
                          </div>
                          <span
                            className="w-5 h-5 rounded-full border border-white/30 shrink-0"
                            style={{ backgroundColor: item.accentColor }}
                          />
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>
                        <div className="flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
                          <span className="text-amber-300 font-semibold">
                            Dividend: +{formatNaira(item.dividendPerCollect)} / collect
                          </span>
                          {!owned ? (
                            <span className="font-bold text-emerald-300">
                              {formatNaira(item.priceNaira)}
                            </span>
                          ) : (
                            <span className="font-semibold text-emerald-400 flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" /> Secured in Vault
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        {owned ? (
                          <button
                            type="button"
                            onClick={() => handleConfirmableSell(sellKey, () => onSellLuxury(item.id))}
                            className={`w-full px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                              confirmSellId === sellKey
                                ? 'bg-rose-600 text-white'
                                : 'bg-slate-800 hover:bg-rose-900/70 text-slate-200'
                            }`}
                          >
                            {confirmSellId === sellKey
                              ? `Confirm Liquidate · ${formatNaira(item.sellPriceNaira)}`
                              : `Sell Vault Asset · ${formatNaira(item.sellPriceNaira)}`}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onBuyLuxury(item.id)}
                            className={`w-full px-3 py-2 rounded-lg text-xs font-semibold ${
                              canAfford
                                ? 'bg-amber-600 hover:bg-amber-500 text-white cursor-pointer'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {canAfford
                              ? `Acquire Asset · ${formatNaira(item.priceNaira)}`
                              : `Need ${formatNaira(item.priceNaira)}`}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'homes' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                Flagship residences with full 3D furnished interiors you can walk inside via the front door (<kbd className="px-1 py-0.5 rounded bg-slate-800 text-slate-200">E</kbd>) or below. Looking for 860+ more modern houses & luxury villas across the continent? Open the <strong className="text-white">1,500 Villas & Cos</strong> tab.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {HOME_CATALOG.map((home) => {
                  const owned = ownedHomes.includes(home.id);
                  const inside = insideHomeId === home.id;
                  const ownerInfo = worldState.homeOwners[home.id];
                  const ownedByOther = Boolean(ownerInfo && ownerInfo.playerId !== localPlayerId);
                  const canAfford = nairaBalance >= home.priceNaira && !ownedByOther;
                  const sellKey = `home:${home.id}`;
                  return (
                    <div
                      key={home.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                        inside
                          ? 'bg-emerald-950/50 border-emerald-400'
                          : owned
                            ? 'bg-slate-900/95 border-emerald-500/40'
                            : 'bg-slate-900/85 border-white/10'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[11px] uppercase tracking-wider text-slate-400">
                              {home.district} · {home.bedrooms} Bedrooms
                            </div>
                            <h3 className="text-sm font-bold text-white">{home.name}</h3>
                          </div>
                          <span
                            className="w-3 h-3 rounded-full mt-1 shrink-0"
                            style={{ backgroundColor: home.interiorAccent }}
                          />
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{home.description}</p>
                        <div className="text-[11px] flex items-center justify-between text-slate-400">
                          <span>
                            {owned
                              ? 'Title Deed: You (Enterable)'
                              : ownedByOther
                                ? `Owned by ${ownerInfo?.ownerName}`
                                : 'Available · Furnished Interior'}
                          </span>
                          {!owned && (
                            <span className="font-bold text-emerald-300">{formatNaira(home.priceNaira)}</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1 flex-wrap">
                        {owned ? (
                          <>
                            {inside ? (
                              <button
                                type="button"
                                onClick={() => {
                                  onExitHome();
                                  onClose();
                                }}
                                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                              >
                                <DoorOpen className="w-3.5 h-3.5" />
                                <span>Step Outside</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  onEnterHome(home.id);
                                  onClose();
                                }}
                                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                              >
                                <DoorOpen className="w-3.5 h-3.5" />
                                <span>Enter Inside</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                onDesignHome(home.id);
                                onClose();
                              }}
                              className="flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                            >
                              <Palette className="w-3.5 h-3.5" />
                              <span>Design Interior</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleConfirmableSell(sellKey, () => onSellHome(home.id))}
                              className={`px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                                confirmSellId === sellKey
                                  ? 'bg-rose-600 text-white'
                                  : 'bg-slate-800 hover:bg-rose-900/70 text-slate-200'
                              }`}
                            >
                              {confirmSellId === sellKey
                                ? `Confirm ${formatNaira(home.sellPriceNaira)}`
                                : 'Sell'}
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onBuyHome(home.id)}
                              className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold ${
                                canAfford
                                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              {ownedByOther
                                ? 'Sold'
                                : canAfford
                                  ? `Buy Home · ${formatNaira(home.priceNaira)}`
                                  : `Need ${formatNaira(home.priceNaira)}`}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onTeleport(home.x - 6, home.z + 10);
                                onClose();
                              }}
                              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
                            >
                              Visit
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'lands' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-900/90 border border-white/10 text-xs">
                <span className="text-slate-300">
                  Buy big land plots and <strong className="text-emerald-300">build a Modern Villa, Tech HQ, Car Company, or Mall</strong> right in 3D! Your active buildings: <strong className="text-white">{myBuildsCount}</strong>
                </span>
                {myBuildsCount > 0 && (
                  <button
                    type="button"
                    onClick={onCollectRevenue}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold whitespace-nowrap cursor-pointer"
                  >
                    <Coins className="w-3.5 h-3.5" />
                    <span>Collect Company Revenue</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {LAND_CATALOG.map((land) => {
                  const owned = ownedLands.includes(land.id);
                  const ownerInfo = worldState.landOwners[land.id];
                  const ownedByOther = Boolean(ownerInfo && ownerInfo.playerId !== localPlayerId);
                  const canAfford = nairaBalance >= land.priceNaira && !ownedByOther;
                  const sellKey = `land:${land.id}`;
                  const existingBuild = worldState.landBuilds?.[land.id];
                  return (
                    <div
                      key={land.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                        owned
                          ? 'bg-slate-900/95 border-emerald-500/40'
                          : 'bg-slate-900/85 border-white/10'
                      }`}
                    >
                      <div className="space-y-2">
                        <div>
                          <div className="text-[11px] uppercase tracking-wider text-emerald-400">
                            {land.district} · {land.sizeLabel}
                          </div>
                          <h3 className="text-sm font-bold text-white">{land.name}</h3>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{land.description}</p>
                        {existingBuild && (
                          <div className="px-2.5 py-1.5 rounded-lg bg-emerald-950/70 border border-emerald-500/35 text-[11px] text-emerald-200 font-semibold">
                            Built: {existingBuild.customName} ({existingBuild.type})
                          </div>
                        )}
                        <div className="text-[11px] flex items-center justify-between text-slate-400">
                          <span>
                            {owned
                              ? 'Owned by You — Ready to Build'
                              : ownedByOther
                                ? `Owned by ${ownerInfo?.ownerName}`
                                : 'Surveyed Estate Plot Available'}
                          </span>
                          {!owned && (
                            <span className="font-bold text-emerald-300">{formatNaira(land.priceNaira)}</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1 flex-wrap">
                        {owned ? (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setBuildingPlotId((p) => (p === land.id ? null : land.id))
                              }
                              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                            >
                              <Hammer className="w-3.5 h-3.5" />
                              <span>{existingBuild ? 'Rebuild / Upgrade' : 'Build House / Co'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onTeleport(land.x, land.z + 18);
                                onClose();
                              }}
                              className="px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
                            >
                              Visit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleConfirmableSell(sellKey, () => onSellLand(land.id))}
                              className={`px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                                confirmSellId === sellKey
                                  ? 'bg-rose-600 text-white'
                                  : 'bg-slate-800 hover:bg-rose-900/70 text-slate-200'
                              }`}
                            >
                              {confirmSellId === sellKey
                                ? `Confirm ${formatNaira(land.sellPriceNaira)}`
                                : 'Sell'}
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onBuyLand(land.id)}
                              className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold ${
                                canAfford
                                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              {ownedByOther
                                ? 'Sold'
                                : canAfford
                                  ? `Buy Land · ${formatNaira(land.priceNaira)}`
                                  : `Need ${formatNaira(land.priceNaira)}`}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onTeleport(land.x, land.z + land.depth * 0.45);
                                onClose();
                              }}
                              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
                            >
                              Inspect
                            </button>
                          </>
                        )}
                      </div>

                      {owned && buildingPlotId === land.id &&
                        renderBuildPanel(land.id, land.name, land.x, land.z)}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'directory' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={dirSearch}
                    onChange={(e) => {
                      setDirSearch(e.target.value);
                      setDirPage(0);
                    }}
                    placeholder="Search 1,500 modern houses, luxury villas, lands, car companies, companies..."
                    className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-900 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                  />
                </div>
                {(
                  [
                    { id: 'all', label: 'All (1,500)' },
                    { id: 'modern-home', label: 'Houses & Villas (860)' },
                    { id: 'company-site', label: 'Companies (220)' },
                    { id: 'car-company', label: 'Car Cos (160)' },
                    { id: 'land-plot', label: 'Lands (260)' },
                    { id: 'owned', label: `Mine (${ownedDirectoryIds.length})` },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setDirFilter(f.id);
                      setDirPage(0);
                    }}
                    className={`px-2.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      dirFilter === f.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={onCollectRevenue}
                  className="px-2.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer bg-amber-600 hover:bg-amber-500 text-white"
                >
                  Collect Income
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {pageItems.map((asset) => {
                  const owned = ownedDirectoryIds.includes(asset.id);
                  const canAfford = nairaBalance >= asset.priceNaira;
                  const built = worldState.landBuilds?.[asset.id];
                  const badgeColor =
                    asset.kind === 'car-company'
                      ? 'text-amber-400'
                      : asset.kind === 'company-site'
                        ? 'text-sky-400'
                        : asset.kind === 'land-plot'
                          ? 'text-emerald-400'
                          : 'text-slate-300';
                  return (
                    <div
                      key={asset.id}
                      className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2.5 ${
                        owned
                          ? 'bg-slate-900/95 border-emerald-500/45'
                          : 'bg-slate-900/80 border-white/10'
                      }`}
                    >
                      <div>
                        <div className={`text-[10px] font-semibold uppercase tracking-wider ${badgeColor}`}>
                          {asset.specLabel}
                        </div>
                        <h4 className="text-xs font-bold text-white mt-0.5 truncate" title={asset.name}>
                          {asset.name}
                        </h4>
                        <div className="text-[11px] text-slate-400 mt-1 flex items-center justify-between">
                          <span>{asset.district}</span>
                          <span className="font-bold text-emerald-300 tabular-nums">
                            {formatNaira(asset.priceNaira)}
                          </span>
                        </div>
                        {built && (
                          <div className="text-[10px] text-amber-300 font-semibold mt-1 truncate">
                            Built: {built.customName}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {owned ? (
                          <>
                            {asset.kind === 'land-plot' && (
                              <button
                                type="button"
                                onClick={() =>
                                  setBuildingPlotId((p) => (p === asset.id ? null : asset.id))
                                }
                                className="flex-1 px-2 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                              >
                                Build 3D
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onSellDirectoryAsset(asset)}
                              className="flex-1 px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-800 text-slate-200 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                            >
                              Sell {formatNaira(asset.sellPriceNaira)}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onBuyDirectoryAsset(asset)}
                            className={`flex-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap ${
                              canAfford
                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            Buy
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            onTeleport(asset.x, asset.z + 12);
                            onClose();
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                        >
                          Visit
                        </button>
                      </div>
                      {owned &&
                        asset.kind === 'land-plot' &&
                        buildingPlotId === asset.id &&
                        renderBuildPanel(asset.id, asset.name, asset.x, asset.z)}
                    </div>
                  );
                })}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between pt-2 text-xs text-slate-400">
                <span>
                  Showing {filteredDirectory.length === 0 ? 0 : safePage * PAGE_SIZE + 1}–
                  {Math.min((safePage + 1) * PAGE_SIZE, filteredDirectory.length)} of{' '}
                  {filteredDirectory.length} listings
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage === 0}
                    onClick={() => setDirPage((p) => Math.max(0, p - 1))}
                    className="px-3 py-1 rounded-lg bg-slate-800 disabled:opacity-40 text-slate-200 font-semibold cursor-pointer"
                  >
                    Prev
                  </button>
                  <span className="tabular-nums">
                    {safePage + 1} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages - 1}
                    onClick={() => setDirPage((p) => Math.min(totalPages - 1, p + 1))}
                    className="px-3 py-1 rounded-lg bg-slate-800 disabled:opacity-40 text-slate-200 font-semibold cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pets' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                <span>Adopt realistic animated companions from Paws & Exotic Pet Shop.</span>
                <button
                  type="button"
                  onClick={() => {
                    onTeleport(34, 26, -Math.PI * 0.5);
                    onClose();
                  }}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-pink-400" />
                  <span>Visit Pet Shop</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {PET_CATALOG.map((pet) => {
                  const owned = ownedPets.includes(pet.id);
                  const active = activePetId === pet.id;
                  const canAfford = nairaBalance >= pet.priceNaira;
                  const sellKey = `pet:${pet.id}`;
                  return (
                    <div
                      key={pet.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                        active
                          ? 'bg-pink-950/35 border-pink-500/60'
                          : owned
                            ? 'bg-slate-900/95 border-emerald-500/35'
                            : 'bg-slate-900/85 border-white/10'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[11px] uppercase tracking-wider text-pink-400">
                              {pet.category}
                            </div>
                            <h3 className="text-sm font-bold text-white">{pet.name}</h3>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <span
                              className="w-4 h-4 rounded-full border border-white/25"
                              style={{ backgroundColor: pet.colorHex }}
                            />
                            <span
                              className="w-4 h-4 rounded-full border border-white/25"
                              style={{ backgroundColor: pet.secondaryHex }}
                            />
                          </div>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{pet.description}</p>
                        {!owned && (
                          <div className="text-xs font-bold text-emerald-300">
                            {formatNaira(pet.priceNaira)}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        {owned ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onEquipPet(active ? null : pet.id)}
                              className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                                active
                                  ? 'bg-pink-600 hover:bg-pink-500 text-white'
                                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                              }`}
                            >
                              {active ? 'Following You (Rest)' : 'Summon Pet'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleConfirmableSell(sellKey, () => onSellPet(pet.id))}
                              className={`px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                                confirmSellId === sellKey
                                  ? 'bg-rose-600 text-white'
                                  : 'bg-slate-800 hover:bg-rose-900/70 text-slate-200'
                              }`}
                            >
                              {confirmSellId === sellKey
                                ? `Confirm ${formatNaira(pet.sellPriceNaira)}`
                                : `Sell · ${formatNaira(pet.sellPriceNaira)}`}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onBuyPet(pet.id)}
                            className={`w-full px-3 py-2 rounded-lg text-xs font-semibold ${
                              canAfford
                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {canAfford
                              ? `Adopt Pet · ${formatNaira(pet.priceNaira)}`
                              : `Need ${formatNaira(pet.priceNaira)}`}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
