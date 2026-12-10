export type GenderArchetype = 'female' | 'male';

export type HairStyle =
  | 'silk-waves'
  | 'box-braids'
  | 'afro-puffs'
  | 'high-ponytail'
  | 'chic-bob'
  | 'skin-fade'
  | 'waves-taper'
  | 'locs-fade'
  | 'curl-top'
  | 'buzz-cut';

export type OutfitStyle =
  | 'ankara-blazer'
  | 'senator-kaftan'
  | 'street-hoodie'
  | 'athleisure'
  | 'silk-jacket'
  | 'racing-jacket'
  | 'royal-agbada';

export type AccessoryType =
  | 'none'
  | 'glasses'
  | 'sunglasses'
  | 'headphones'
  | 'visor'
  | 'gold-hoops';

export type BodyScale = 'petite' | 'curvy' | 'balanced' | 'athletic' | 'broad';

export type TimeOfDay = 'morning' | 'golden' | 'twilight';

export type LifeAnimation =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'sit'
  | 'lounge'
  | 'drive'
  | 'wave'
  | 'dance'
  | 'zanku'
  | 'cheer'
  | 'laugh'
  | 'clap'
  | 'think'
  | 'bow'
  | 'workout';

export type PoliticalOfficeId =
  | 'president'
  | 'governor'
  | 'senator'
  | 'chief'
  | 'king';

export type CraftType = 'car' | 'jet' | 'plane' | 'helicopter' | 'yacht';

export type VehicleModelId =
  | 'bmw-m8'
  | 'range-rover-sv'
  | 'mercedes-g63'
  | 'mercedes-gt'
  | 'lambo-urus'
  | 'ferrari-sf90'
  | 'lambo-aventador'
  | 'rolls-royce-phantom'
  | 'bugatti-chiron'
  | 'lambo-veneno'
  | 'pagani-huayra'
  | 'koenigsegg-jesko'
  | 'mclaren-765lt'
  | 'porsche-gt3rs'
  | 'aston-martin-db12'
  | 'bentley-continental'
  | 'maserati-mc20'
  | 'maybach-s680'
  | 'rolls-royce-cullinan'
  | 'cadillac-escalade'
  | 'ford-mustang-gt'
  | 'dodge-hellcat'
  | 'corvette-z06'
  | 'nissan-gtr-r35'
  | 'toyota-supra-mk5'
  | 'audi-r8-v10'
  | 'lexus-lfa'
  | 'tesla-model-s-plaid'
  | 'ford-f150-raptor'
  | 'toyota-landcruiser'
  | 'pilatus-pc12'
  | 'cessna-citation'
  | 'airbus-h160'
  | 'sikorsky-s92'
  | 'gulfstream-g700'
  | 'bombardier-global-8000'
  | 'boeing-747-vip'
  | 'concorde-gold'
  | 'azimut-38m'
  | 'benetti-40m'
  | 'lurssen-160m';

export type LuxuryItemId =
  | 'haute-couture-atelier'
  | 'vintage-grand-cru'
  | 'rolex-daytona-rainbow'
  | 'diamond-sovereign-set'
  | 'private-security-detail'
  | 'patek-grandmaster'
  | 'gold-bullion-100kg'
  | 'richard-mille-056'
  | 'blue-diamond-vault'
  | 'benin-bronze-gallery'
  | 'suborbital-space-seat'
  | 'private-tropical-island';

export type HomeId =
  | 'home-village-bungalow'
  | 'home-yaba-duplex'
  | 'home-lekki-villa'
  | 'home-ikoyi-penthouse'
  | 'home-banana-mansion';

export type LandId =
  | 'land-aso-estate'
  | 'land-forest-ranch'
  | 'land-lekki-commercial'
  | 'land-marina-front'
  | 'land-ikoyi-acre'
  | 'land-banana-island';

export type PetSpeciesId =
  | 'golden-retriever'
  | 'siberian-husky'
  | 'german-shepherd'
  | 'persian-cat'
  | 'african-parrot'
  | 'capuchin-monkey'
  | 'lion-cub'
  | 'white-tiger-cub';

export type WildAnimalSpecies =
  | 'lion'
  | 'elephant'
  | 'giraffe'
  | 'zebra'
  | 'leopard'
  | 'antelope'
  | 'gorilla';

export type MissionId =
  | 'safari-wildlife-recon'
  | 'hypercar-coastal-run'
  | 'presidential-escort'
  | 'royal-relic-delivery'
  | 'exotic-pet-rescue'
  | 'banana-estate-survey'
  | 'forest-river-patrol'
  | 'veneno-highway-sprint'
  | 'gangster-turf-raid'
  | 'police-highway-intercept'
  | 'sahara-canyon-dash'
  | 'port-contraband-sweep'
  | 'continental-cannonball'
  | 'zoo-apex-lockdown'
  | 'mushin-night-extraction'
  | 'sovereign-iron-gauntlet'
  | 'skyline-supersonic-dash'
  | 'atlantic-yacht-regatta';

export interface AvatarConfig {
  presetId: string;
  gender: GenderArchetype;
  name: string;
  skinTone: string;
  hairStyle: HairStyle;
  hairColor: string;
  outfitStyle: OutfitStyle;
  topColor: string;
  bottomColor: string;
  shoeColor: string;
  accessory: AccessoryType;
  bodyScale: BodyScale;
  accentColor: string;
}

export interface CharacterPreset {
  id: string;
  title: string;
  roleTag: string;
  district: string;
  avatar: AvatarConfig;
}

export interface VehicleCatalogItem {
  id: VehicleModelId;
  brand: string;
  name: string;
  category: string;
  craftType?: CraftType;
  priceNaira: number;
  sellPriceNaira: number;
  maxSpeed: number;
  topSpeedKmh: number;
  horsepower: number;
  defaultColor: string;
  accentColor: string;
  description: string;
}

export interface LuxuryItemCatalogItem {
  id: LuxuryItemId;
  brand: string;
  name: string;
  category: 'Haute Horology' | 'Fine Jewelry' | 'Bullion & Art' | 'Billionaire Estates';
  priceNaira: number;
  sellPriceNaira: number;
  dividendPerCollect: number;
  accentColor: string;
  description: string;
}

export interface HomeCatalogItem {
  id: HomeId;
  name: string;
  district: string;
  priceNaira: number;
  sellPriceNaira: number;
  bedrooms: number;
  x: number;
  z: number;
  rotY: number;
  interiorAccent: string;
  description: string;
}

export interface LandCatalogItem {
  id: LandId;
  name: string;
  district: string;
  sizeLabel: string;
  width: number;
  depth: number;
  priceNaira: number;
  sellPriceNaira: number;
  x: number;
  z: number;
  description: string;
}

export interface PetCatalogItem {
  id: PetSpeciesId;
  name: string;
  category: string;
  priceNaira: number;
  sellPriceNaira: number;
  colorHex: string;
  secondaryHex: string;
  description: string;
}

export interface MissionCheckpoint {
  label: string;
  x: number;
  z: number;
}

export interface MissionCatalogItem {
  id: MissionId;
  title: string;
  category: string;
  difficulty: 'Hard' | 'Very Hard' | 'Extreme' | 'Legendary';
  timeLimitSec: number;
  rewardNaira: number;
  checkpoints: MissionCheckpoint[];
  description: string;
}

export interface OfficeDefinition {
  id: PoliticalOfficeId;
  title: string;
  jurisdiction: string;
  badgeLabel: string;
  badgeColor: string;
}

export interface ElectionCandidate {
  playerId: string;
  playerName: string;
  slogan: string;
  votes: number;
}

export interface OfficeElectionState {
  officeId: PoliticalOfficeId;
  holderId: string | null;
  holderName: string | null;
  candidates: ElectionCandidate[];
  voters: Record<string, string>;
}

export interface PlayerState {
  id: string;
  room: string;
  avatar: AvatarConfig;
  x: number;
  y: number;
  z: number;
  rotY: number;
  vx: number;
  vz: number;
  anim: LifeAnimation;
  seatId: string | null;
  vehicleId: VehicleModelId | null;
  vehicleColor: string;
  activePetId: PetSpeciesId | null;
  insideHomeId: HomeId | null;
  officeTitle: PoliticalOfficeId | null;
  nairaBalance: number;
  ownedHomes: HomeId[];
  ownedLands: LandId[];
  ownedVehicles: VehicleModelId[];
  ownedPets: PetSpeciesId[];
  ownedLuxuryIds: LuxuryItemId[];
  completedMissions: number;
  speakingLevel: number;
  micEnabled: boolean;
  chatMessage: string | null;
  chatExpiresAt: number;
  joinedAt: number;
}

export interface BasketballState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  holderId: string | null;
  shotsMade: number;
}

export type LandBuildType = 'house' | 'tech-company' | 'car-company' | 'mall';

export interface LandBuildRecord {
  type: LandBuildType;
  customName: string;
  ownerId: string;
  ownerName: string;
  x: number;
  z: number;
}

export type InteriorDecorKind =
  | 'grand-piano'
  | 'indoor-pool'
  | 'cinema-wall'
  | 'billiard-table'
  | 'home-bar'
  | 'marble-fireplace'
  | 'modern-sculpture'
  | 'work-studio'
  | 'gym-treadmill'
  | 'olive-tree'
  | 'royal-dining';

export interface PlacedInteriorItem {
  uid: string;
  kind: InteriorDecorKind;
  x: number;
  z: number;
  rotY: number;
}

export interface HomeInteriorDesign {
  wallColor: string;
  floorStyle: 'marble' | 'oak' | 'dark-walnut' | 'travertine' | 'onyx';
  accentColor: string;
  sofaColor: string;
  lightingMood: 'warm-gold' | 'daylight' | 'sunset' | 'emerald-club' | 'royal-candle';
  items: PlacedInteriorItem[];
}

export const DEFAULT_HOME_INTERIOR: HomeInteriorDesign = {
  wallColor: '#f1f5f9',
  floorStyle: 'marble',
  accentColor: '#10b981',
  sofaColor: '#334155',
  lightingMood: 'warm-gold',
  items: [
    { uid: 'def-1', kind: 'modern-sculpture', x: 0.4, z: -2.0, rotY: 0 },
  ],
};

export const INTERIOR_WALL_PALETTE: Array<{ name: string; hex: string }> = [
  { name: 'Gallery Chalk', hex: '#f1f5f9' },
  { name: 'Warm Limestone', hex: '#e7e5e4' },
  { name: 'Champagne Silk', hex: '#fef3c7' },
  { name: 'Sage Mist', hex: '#d1fae5' },
  { name: 'Terracotta Clay', hex: '#fed7aa' },
  { name: 'Coastal Slate', hex: '#cbd5e1' },
  { name: 'Midnight Navy', hex: '#1e293b' },
  { name: 'Obsidian Noir', hex: '#18181b' },
];

export const INTERIOR_FLOOR_OPTIONS: Array<{
  id: HomeInteriorDesign['floorStyle'];
  label: string;
  tint: string;
}> = [
  { id: 'marble', label: 'White Carrara Marble', tint: '#f8fafc' },
  { id: 'oak', label: 'Warm Honey Oak', tint: '#b47b48' },
  { id: 'dark-walnut', label: 'Smoked Dark Walnut', tint: '#4b2e1c' },
  { id: 'travertine', label: 'Sand Travertine', tint: '#d6c7b2' },
  { id: 'onyx', label: 'Jet Black Onyx', tint: '#1f2937' },
];

export const INTERIOR_LIGHT_OPTIONS: Array<{
  id: HomeInteriorDesign['lightingMood'];
  label: string;
  color: string;
  intensity: number;
  sky: string;
}> = [
  { id: 'warm-gold', label: 'Warm Chandelier', color: '#fff3d6', intensity: 30, sky: '#7dd3fc' },
  { id: 'daylight', label: 'Crisp Gallery', color: '#f8fafc', intensity: 34, sky: '#bae6fd' },
  { id: 'sunset', label: 'Sunset Amber', color: '#fdba74', intensity: 28, sky: '#fb923c' },
  { id: 'emerald-club', label: 'Emerald Lounge', color: '#6ee7b7', intensity: 26, sky: '#0f172a' },
  { id: 'royal-candle', label: 'Soft Candlelight', color: '#fde68a', intensity: 21, sky: '#312e81' },
];

export const INTERIOR_ACCENT_SWATCHES: string[] = [
  '#10b981',
  '#eab308',
  '#0ea5e9',
  '#dc2626',
  '#8b5cf6',
  '#d97706',
  '#ec4899',
  '#334155',
];

export const INTERIOR_DECOR_CATALOG: Array<{
  kind: InteriorDecorKind;
  label: string;
  description: string;
  defaultX: number;
  defaultZ: number;
}> = [
  { kind: 'grand-piano', label: 'Concert Grand Piano', description: 'Gloss ebony grand piano & bench', defaultX: 0.4, defaultZ: 4.0 },
  { kind: 'indoor-pool', label: 'Indoor Plunge Spa', description: 'Illuminated turquoise marble spa pool', defaultX: 0.2, defaultZ: 0.8 },
  { kind: 'cinema-wall', label: 'Dolby Home Theater', description: 'Acoustic panels & tower subwoofers', defaultX: -8.8, defaultZ: -0.5 },
  { kind: 'billiard-table', label: 'Pool & Billiard Table', description: 'Tournament felt pool table & rack', defaultX: 0.5, defaultZ: 2.2 },
  { kind: 'home-bar', label: 'Marble Wine Bar', description: 'Illuminated cocktail & bottle lounge', defaultX: -0.6, defaultZ: -6.4 },
  { kind: 'marble-fireplace', label: 'Modern Hearth Fireplace', description: 'Glowing sculptural stone fireplace', defaultX: -9.8, defaultZ: -5.2 },
  { kind: 'modern-sculpture', label: 'Gold Gallery Sculpture', description: 'Brushed brass architectural pedestal', defaultX: 0.4, defaultZ: -2.0 },
  { kind: 'work-studio', label: 'Executive Tech Desk', description: 'Curved ultrawide workstation & chair', defaultX: 7.4, defaultZ: 3.4 },
  { kind: 'gym-treadmill', label: 'Home Fitness Corner', description: 'Treadmill & chrome dumbbell rack', defaultX: 7.8, defaultZ: 5.5 },
  { kind: 'olive-tree', label: 'Indoor Olive Tree', description: 'Architectural ceramic planter tree', defaultX: -2.5, defaultZ: 5.8 },
  { kind: 'royal-dining', label: '6-Seat Marble Dining', description: 'Banquet dining table with velvet chairs', defaultX: 1.5, defaultZ: -1.4 },
];

export interface WorldInteractiveState {
  basketball: BasketballState;
  fountainCoins: number;
  timeOfDay: TimeOfDay;
  homeOwners: Partial<Record<HomeId, { playerId: string; ownerName: string }>>;
  landOwners: Partial<Record<LandId, { playerId: string; ownerName: string }>>;
  landBuilds: Record<string, LandBuildRecord>;
  homeInteriors: Record<string, HomeInteriorDesign>;
  elections: Record<PoliticalOfficeId, OfficeElectionState>;
}

export interface ChatEntry {
  id: string;
  playerId: string;
  playerName: string;
  accentColor: string;
  officeBadge?: string;
  text: string;
  timestamp: number;
}

export interface DirectMessageEntry {
  id: string;
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  text: string;
  amountNaira?: number;
  timestamp: number;
}

export interface RoomSummary {
  room: string;
  playerCount: number;
}

export interface WalletSyncPayload {
  nairaBalance: number;
  ownedHomes: HomeId[];
  ownedLands: LandId[];
  ownedVehicles: VehicleModelId[];
  ownedPets: PetSpeciesId[];
  ownedLuxuryIds?: LuxuryItemId[];
  activePetId: PetSpeciesId | null;
  completedMissions: number;
}

export type WsClientMessage =
  | {
      type: 'player:join';
      room: string;
      avatar: AvatarConfig;
      wallet?: Partial<WalletSyncPayload>;
    }
  | {
      type: 'player:move';
      x: number;
      y: number;
      z: number;
      rotY: number;
      vx: number;
      vz: number;
      anim: LifeAnimation;
      seatId: string | null;
      vehicleId: VehicleModelId | null;
      vehicleColor: string;
      activePetId: PetSpeciesId | null;
      insideHomeId: HomeId | null;
    }
  | { type: 'player:avatar'; avatar: AvatarConfig }
  | { type: 'player:emote'; anim: LifeAnimation }
  | { type: 'player:chat'; text: string }
  | { type: 'player:dm'; toId: string; text: string }
  | { type: 'player:send_money'; toId: string; amount: number; note?: string }
  | { type: 'player:voice_level'; speakingLevel: number; micEnabled: boolean }
  | { type: 'rtc:offer'; toId: string; sdp: unknown }
  | { type: 'rtc:answer'; toId: string; sdp: unknown }
  | { type: 'rtc:ice'; toId: string; candidate: unknown }
  | { type: 'mission:complete'; missionId: MissionId }
  | { type: 'action:gangster_bust' }
  | { type: 'action:pay_bail'; amount: number }
  | { type: 'economy:buy_home'; homeId: HomeId }
  | { type: 'economy:sell_home'; homeId: HomeId }
  | { type: 'economy:buy_land'; landId: LandId }
  | { type: 'economy:sell_land'; landId: LandId }
  | {
      type: 'economy:build_on_land';
      plotId: string;
      buildType: LandBuildType;
      customName: string;
      x: number;
      z: number;
    }
  | { type: 'economy:collect_revenue' }
  | { type: 'economy:buy_directory_asset'; assetId: string; priceNaira: number; label: string }
  | { type: 'economy:sell_directory_asset'; assetId: string; sellPriceNaira: number; label: string }
  | { type: 'economy:save_home_interior'; homeId: string; design: HomeInteriorDesign }
  | { type: 'economy:buy_vehicle'; vehicleId: VehicleModelId }
  | { type: 'economy:sell_vehicle'; vehicleId: VehicleModelId }
  | { type: 'economy:buy_luxury'; luxuryId: LuxuryItemId }
  | { type: 'economy:sell_luxury'; luxuryId: LuxuryItemId }
  | { type: 'economy:buy_pet'; petId: PetSpeciesId }
  | { type: 'economy:sell_pet'; petId: PetSpeciesId }
  | { type: 'economy:equip_pet'; petId: PetSpeciesId | null }
  | { type: 'election:run'; officeId: PoliticalOfficeId; slogan: string }
  | { type: 'election:vote'; officeId: PoliticalOfficeId; candidateId: string }
  | { type: 'election:conclude'; officeId: PoliticalOfficeId }
  | { type: 'election:proclaim'; officeId: PoliticalOfficeId; text: string }
  | { type: 'world:basketball_grab' }
  | {
      type: 'world:basketball_shoot';
      vx: number;
      vy: number;
      vz: number;
      startX: number;
      startY: number;
      startZ: number;
    }
  | { type: 'world:fountain_wish' }
  | { type: 'world:time_of_day'; timeOfDay: TimeOfDay };

export type WsServerMessage =
  | {
      type: 'world:init';
      playerId: string;
      room: string;
      players: PlayerState[];
      worldState: WorldInteractiveState;
      chatHistory: ChatEntry[];
    }
  | { type: 'player:joined'; player: PlayerState }
  | { type: 'player:left'; playerId: string }
  | {
      type: 'player:moved';
      playerId: string;
      x: number;
      y: number;
      z: number;
      rotY: number;
      vx: number;
      vz: number;
      anim: LifeAnimation;
      seatId: string | null;
      vehicleId: VehicleModelId | null;
      vehicleColor: string;
      activePetId: PetSpeciesId | null;
      insideHomeId: HomeId | null;
    }
  | { type: 'player:avatar_updated'; playerId: string; avatar: AvatarConfig }
  | { type: 'player:emoted'; playerId: string; anim: LifeAnimation }
  | { type: 'player:chatted'; entry: ChatEntry; expiresAt: number }
  | { type: 'player:dm_received'; message: DirectMessageEntry }
  | { type: 'player:voice'; playerId: string; speakingLevel: number; micEnabled: boolean }
  | {
      type: 'player:economy_updated';
      playerId: string;
      nairaBalance: number;
      ownedHomes: HomeId[];
      ownedLands: LandId[];
      ownedVehicles: VehicleModelId[];
      ownedPets: PetSpeciesId[];
      ownedLuxuryIds: LuxuryItemId[];
      activePetId: PetSpeciesId | null;
      completedMissions: number;
      officeTitle: PoliticalOfficeId | null;
      toast?: string;
    }
  | { type: 'rtc:offer'; fromId: string; sdp: unknown }
  | { type: 'rtc:answer'; fromId: string; sdp: unknown }
  | { type: 'rtc:ice'; fromId: string; candidate: unknown }
  | {
      type: 'world:state_updated';
      worldState: WorldInteractiveState;
      event?:
        | 'score'
        | 'fountain_wish'
        | 'basketball_grab'
        | 'basketball_shoot'
        | 'time_changed'
        | 'home_bought'
        | 'home_sold'
        | 'land_bought'
        | 'land_sold'
        | 'election_updated'
        | 'leader_crowned'
        | 'proclamation';
      actorName?: string;
      message?: string;
    };

export const STARTING_NAIRA = 15000000;

// 10 Signature Animated Characters: 5 Beautiful Girls + 5 Handsome Well-Packed Boys
export const CHARACTER_PRESETS: CharacterPreset[] = [
  {
    id: 'girl-amara',
    title: 'Amara Okafor',
    roleTag: 'Lagos Fashionista',
    district: 'Victoria Island',
    avatar: {
      presetId: 'girl-amara',
      gender: 'female',
      name: 'Amara Okafor',
      skinTone: '#b5764c',
      hairStyle: 'silk-waves',
      hairColor: '#1b1614',
      outfitStyle: 'ankara-blazer',
      topColor: '#e11d48',
      bottomColor: '#1e293b',
      shoeColor: '#fef3c7',
      accessory: 'gold-hoops',
      bodyScale: 'curvy',
      accentColor: '#f43f5e',
    },
  },
  {
    id: 'girl-zainab',
    title: 'Zainab Bello',
    roleTag: 'Abuja Tech Founder',
    district: 'Yaba Silicon Lagoon',
    avatar: {
      presetId: 'girl-zainab',
      gender: 'female',
      name: 'Zainab Bello',
      skinTone: '#8c5535',
      hairStyle: 'box-braids',
      hairColor: '#1a1412',
      outfitStyle: 'senator-kaftan',
      topColor: '#059669',
      bottomColor: '#064e3b',
      shoeColor: '#f8fafc',
      accessory: 'headphones',
      bodyScale: 'balanced',
      accentColor: '#10b981',
    },
  },
  {
    id: 'girl-chidinma',
    title: 'Chidinma Eze',
    roleTag: 'Lekki Lifestyle Star',
    district: 'Lekki Estates',
    avatar: {
      presetId: 'girl-chidinma',
      gender: 'female',
      name: 'Chidinma Eze',
      skinTone: '#c98a63',
      hairStyle: 'afro-puffs',
      hairColor: '#2c1e16',
      outfitStyle: 'athleisure',
      topColor: '#d97706',
      bottomColor: '#1e293b',
      shoeColor: '#ffffff',
      accessory: 'sunglasses',
      bodyScale: 'curvy',
      accentColor: '#f59e0b',
    },
  },
  {
    id: 'girl-tolu',
    title: 'Tolu Adeyemi',
    roleTag: 'Afrobeats Vocalist',
    district: 'Eko Marina',
    avatar: {
      presetId: 'girl-tolu',
      gender: 'female',
      name: 'Tolu Adeyemi',
      skinTone: '#6d3e26',
      hairStyle: 'high-ponytail',
      hairColor: '#161312',
      outfitStyle: 'silk-jacket',
      topColor: '#7c3aed',
      bottomColor: '#1f2937',
      shoeColor: '#f1f5f9',
      accessory: 'gold-hoops',
      bodyScale: 'petite',
      accentColor: '#a855f7',
    },
  },
  {
    id: 'girl-kemi',
    title: 'Kemi Balogun',
    roleTag: 'Luxury Architect',
    district: 'Banana Island',
    avatar: {
      presetId: 'girl-kemi',
      gender: 'female',
      name: 'Kemi Balogun',
      skinTone: '#d99b72',
      hairStyle: 'chic-bob',
      hairColor: '#241712',
      outfitStyle: 'ankara-blazer',
      topColor: '#0284c7',
      bottomColor: '#0f172a',
      shoeColor: '#e2e8f0',
      accessory: 'glasses',
      bodyScale: 'balanced',
      accentColor: '#0ea5e9',
    },
  },
  {
    id: 'boy-tunde',
    title: 'Tunde Williams',
    roleTag: 'Estate Billionaire',
    district: 'Banana Island',
    avatar: {
      presetId: 'boy-tunde',
      gender: 'male',
      name: 'Tunde Williams',
      skinTone: '#8c5535',
      hairStyle: 'skin-fade',
      hairColor: '#171412',
      outfitStyle: 'senator-kaftan',
      topColor: '#f8fafc',
      bottomColor: '#cbd5e1',
      shoeColor: '#1e293b',
      accessory: 'sunglasses',
      bodyScale: 'broad',
      accentColor: '#10b981',
    },
  },
  {
    id: 'boy-chukwuma',
    title: 'Chukwuma Nwosu',
    roleTag: 'Senatorial Envoy',
    district: 'Victoria Island',
    avatar: {
      presetId: 'boy-chukwuma',
      gender: 'male',
      name: 'Chukwuma Nwosu',
      skinTone: '#a86b46',
      hairStyle: 'waves-taper',
      hairColor: '#181412',
      outfitStyle: 'ankara-blazer',
      topColor: '#1e3a8a',
      bottomColor: '#0f172a',
      shoeColor: '#78350f',
      accessory: 'glasses',
      bodyScale: 'broad',
      accentColor: '#3b82f6',
    },
  },
  {
    id: 'boy-ibrahim',
    title: 'Ibrahim Musa',
    roleTag: 'Safari Expedition Lead',
    district: 'Wild Forest Reserve',
    avatar: {
      presetId: 'boy-ibrahim',
      gender: 'male',
      name: 'Ibrahim Musa',
      skinTone: '#693c24',
      hairStyle: 'locs-fade',
      hairColor: '#1c1614',
      outfitStyle: 'athleisure',
      topColor: '#047857',
      bottomColor: '#111827',
      shoeColor: '#f8fafc',
      accessory: 'headphones',
      bodyScale: 'athletic',
      accentColor: '#10b981',
    },
  },
  {
    id: 'boy-damilola',
    title: 'Damilola Sanni',
    roleTag: 'Eko Sound Mogul',
    district: 'Yaba Hub',
    avatar: {
      presetId: 'boy-damilola',
      gender: 'male',
      name: 'Damilola Sanni',
      skinTone: '#b5764c',
      hairStyle: 'curl-top',
      hairColor: '#231814',
      outfitStyle: 'street-hoodie',
      topColor: '#9f1239',
      bottomColor: '#1e293b',
      shoeColor: '#f8fafc',
      accessory: 'visor',
      bodyScale: 'athletic',
      accentColor: '#f43f5e',
    },
  },
  {
    id: 'boy-olamide',
    title: 'Olamide Adebayo',
    roleTag: 'Hypercar Collector',
    district: 'Exotic Auto Mall',
    avatar: {
      presetId: 'boy-olamide',
      gender: 'male',
      name: 'Olamide Adebayo',
      skinTone: '#945b39',
      hairStyle: 'buzz-cut',
      hairColor: '#171412',
      outfitStyle: 'racing-jacket',
      topColor: '#1e293b',
      bottomColor: '#0f172a',
      shoeColor: '#f59e0b',
      accessory: 'sunglasses',
      bodyScale: 'broad',
      accentColor: '#f59e0b',
    },
  },
];

export const DEFAULT_AVATAR_CONFIG: AvatarConfig = CHARACTER_PRESETS[0].avatar;

// 30 Realistic Real-Life Cars across Every Global Class (Buy, Paint, Drive & Sell)
export const VEHICLE_CATALOG: VehicleCatalogItem[] = [
  {
    id: 'toyota-landcruiser',
    brand: 'Toyota',
    name: 'Toyota Land Cruiser 300 GR',
    category: 'Full-Size 4x4 SUV',
    priceNaira: 2800000,
    sellPriceNaira: 2100000,
    maxSpeed: 22,
    topSpeedKmh: 215,
    horsepower: 409,
    defaultColor: '#f8fafc',
    accentColor: '#111827',
    description: 'Bulletproof twin-turbo V6 safari & diplomatic SUV built for Nigerian highways and rough terrain.',
  },
  {
    id: 'toyota-supra-mk5',
    brand: 'Toyota',
    name: 'Toyota GR Supra MK5',
    category: 'JDM Sports Coupe',
    priceNaira: 3100000,
    sellPriceNaira: 2325000,
    maxSpeed: 26,
    topSpeedKmh: 265,
    horsepower: 382,
    defaultColor: '#dc2626',
    accentColor: '#0f172a',
    description: 'Double-bubble roof coupe with sculpted wide haunches, ducktail rear, and inline-6 agility.',
  },
  {
    id: 'ford-mustang-gt',
    brand: 'Ford',
    name: 'Ford Mustang Dark Horse',
    category: 'American V8 Muscle',
    priceNaira: 3400000,
    sellPriceNaira: 2550000,
    maxSpeed: 27,
    topSpeedKmh: 270,
    horsepower: 500,
    defaultColor: '#1d4ed8',
    accentColor: '#09090b',
    description: 'Naturally aspirated 5.0L Coyote V8 fastback with tri-bar LED headlights and aggressive stance.',
  },
  {
    id: 'ford-f150-raptor',
    brand: 'Ford',
    name: 'Ford F-150 Raptor R',
    category: 'Supercharged 4x4 Truck',
    priceNaira: 3900000,
    sellPriceNaira: 2925000,
    maxSpeed: 24,
    topSpeedKmh: 210,
    horsepower: 720,
    defaultColor: '#ea580c',
    accentColor: '#111827',
    description: 'Widebody desert-running V8 pickup truck with signature FORD block grille and amber trail markers.',
  },
  {
    id: 'dodge-hellcat',
    brand: 'Dodge',
    name: 'Dodge Challenger SRT Hellcat',
    category: 'Supercharged Muscle',
    priceNaira: 4100000,
    sellPriceNaira: 3075000,
    maxSpeed: 29,
    topSpeedKmh: 320,
    horsepower: 797,
    defaultColor: '#991b1b',
    accentColor: '#0f172a',
    description: 'Widebody 6.2L supercharged HEMI icon with quad halo lamps and full-width racetrack tailbar.',
  },
  {
    id: 'tesla-model-s-plaid',
    brand: 'Tesla',
    name: 'Tesla Model S Plaid',
    category: 'Tri-Motor Electric Sedan',
    priceNaira: 4300000,
    sellPriceNaira: 3225000,
    maxSpeed: 33,
    topSpeedKmh: 322,
    horsepower: 1020,
    defaultColor: '#e2e8f0',
    accentColor: '#1e293b',
    description: 'Ultra-slick panoramic glass EV saloon delivering instant tri-motor 0-100 launch acceleration.',
  },
  {
    id: 'bmw-m8',
    brand: 'BMW',
    name: 'BMW M8 Competition',
    category: 'Grand Tourer Coupe',
    priceNaira: 4500000,
    sellPriceNaira: 3375000,
    maxSpeed: 28,
    topSpeedKmh: 305,
    horsepower: 617,
    defaultColor: '#1d4ed8',
    accentColor: '#0f172a',
    description: 'Twin-turbo V8 executive coupe with sculpted twin-kidney grille and quad exhaust.',
  },
  {
    id: 'cadillac-escalade',
    brand: 'Cadillac',
    name: 'Cadillac Escalade-V',
    category: 'Full-Size Luxury SUV',
    priceNaira: 4900000,
    sellPriceNaira: 3675000,
    maxSpeed: 23,
    topSpeedKmh: 225,
    horsepower: 682,
    defaultColor: '#0f172a',
    accentColor: '#e2e8f0',
    description: 'Commanding American VIP SUV featuring vertical crystal LED blades and supercharged V8 torque.',
  },
  {
    id: 'range-rover-sv',
    brand: 'Land Rover',
    name: 'Range Rover SV Autobiography',
    category: 'Luxury SUV',
    priceNaira: 5200000,
    sellPriceNaira: 3900000,
    maxSpeed: 24,
    topSpeedKmh: 261,
    horsepower: 606,
    defaultColor: '#e2e8f0',
    accentColor: '#1e293b',
    description: 'Refined floating-roof luxury SUV built for Banana Island and safari roads.',
  },
  {
    id: 'nissan-gtr-r35',
    brand: 'Nissan',
    name: 'Nissan GT-R Nismo R35',
    category: 'AWD JDM Supercar',
    priceNaira: 5600000,
    sellPriceNaira: 4200000,
    maxSpeed: 31,
    topSpeedKmh: 315,
    horsepower: 600,
    defaultColor: '#f8fafc',
    accentColor: '#dc2626',
    description: 'Legendary Godzilla twin-turbo AWD coupe with quad afterburner round taillights and carbon wing.',
  },
  {
    id: 'corvette-z06',
    brand: 'Chevrolet',
    name: 'Corvette C8 Z06',
    category: 'Mid-Engine Supercar',
    priceNaira: 6100000,
    sellPriceNaira: 4575000,
    maxSpeed: 31,
    topSpeedKmh: 314,
    horsepower: 670,
    defaultColor: '#eab308',
    accentColor: '#111827',
    description: 'Flat-plane crank V8 mid-engine weapon with boomerang side intakes and central quad exhaust.',
  },
  {
    id: 'mercedes-g63',
    brand: 'Mercedes-AMG',
    name: 'Mercedes-AMG G63',
    category: 'Executive Off-Road SUV',
    priceNaira: 6800000,
    sellPriceNaira: 5100000,
    maxSpeed: 25,
    topSpeedKmh: 240,
    horsepower: 577,
    defaultColor: '#111827',
    accentColor: '#d1d5db',
    description: 'Iconic V8 biturbo G-Wagon with Panamericana grille, round halo lamps, and rear spare wheel.',
  },
  {
    id: 'audi-r8-v10',
    brand: 'Audi',
    name: 'Audi R8 V10 Performance',
    category: 'V10 Supercar',
    priceNaira: 7400000,
    sellPriceNaira: 5550000,
    maxSpeed: 32,
    topSpeedKmh: 331,
    horsepower: 602,
    defaultColor: '#64748b',
    accentColor: '#18181b',
    description: 'Quattro V10 exotic with hexagonal grille, iconic carbon sideblades, and razor-sharp laser lights.',
  },
  {
    id: 'maserati-mc20',
    brand: 'Maserati',
    name: 'Maserati MC20 Cielo',
    category: 'Italian Supercar',
    priceNaira: 7900000,
    sellPriceNaira: 5925000,
    maxSpeed: 32,
    topSpeedKmh: 325,
    horsepower: 621,
    defaultColor: '#0284c7',
    accentColor: '#0f172a',
    description: 'Sculpted Modena Nettuno V6 supercar with fluid aerodynamic curves and oval Trident nose.',
  },
  {
    id: 'mercedes-gt',
    brand: 'Mercedes-AMG',
    name: 'Mercedes-AMG GT Black',
    category: 'Track Supercar',
    priceNaira: 8500000,
    sellPriceNaira: 6375000,
    maxSpeed: 31,
    topSpeedKmh: 325,
    horsepower: 720,
    defaultColor: '#64748b',
    accentColor: '#f59e0b',
    description: 'Long-hood German supercar featuring carbon rear GT wing and wide front splitter.',
  },
  {
    id: 'aston-martin-db12',
    brand: 'Aston Martin',
    name: 'Aston Martin DB12',
    category: 'British Super Tourer',
    priceNaira: 9100000,
    sellPriceNaira: 6825000,
    maxSpeed: 31,
    topSpeedKmh: 325,
    horsepower: 671,
    defaultColor: '#065f46',
    accentColor: '#e2e8f0',
    description: 'Smooth British Racing Green silhouette with wide vane grille and sculpted side strakes.',
  },
  {
    id: 'lambo-urus',
    brand: 'Lamborghini',
    name: 'Lamborghini Urus Performante',
    category: 'Super SUV',
    priceNaira: 9800000,
    sellPriceNaira: 7350000,
    maxSpeed: 30,
    topSpeedKmh: 306,
    horsepower: 657,
    defaultColor: '#eab308',
    accentColor: '#111827',
    description: 'Sharp hexagonal-styled Italian Super SUV commanding both highways and forest trails.',
  },
  {
    id: 'bentley-continental',
    brand: 'Bentley',
    name: 'Bentley Continental GT Speed',
    category: 'Luxury Grand Tourer',
    priceNaira: 10800000,
    sellPriceNaira: 8100000,
    maxSpeed: 30,
    topSpeedKmh: 335,
    horsepower: 650,
    defaultColor: '#0f766e',
    accentColor: '#f1f5f9',
    description: 'Hand-crafted W12 British tourer with chrome matrix grille and quad crystal oval headlamps.',
  },
  {
    id: 'porsche-gt3rs',
    brand: 'Porsche',
    name: 'Porsche 911 GT3 RS',
    category: 'Track Homologation',
    priceNaira: 11600000,
    sellPriceNaira: 8700000,
    maxSpeed: 32,
    topSpeedKmh: 296,
    horsepower: 518,
    defaultColor: '#f8fafc',
    accentColor: '#dc2626',
    description: 'Iconic sloped 911 silhouette with round projector lights, wide haunches, and swan-neck DRS wing.',
  },
  {
    id: 'maybach-s680',
    brand: 'Mercedes-Maybach',
    name: 'Mercedes-Maybach S680',
    category: 'Ultra-Luxury V12 Saloon',
    priceNaira: 12400000,
    sellPriceNaira: 9300000,
    maxSpeed: 26,
    topSpeedKmh: 250,
    horsepower: 621,
    defaultColor: '#1e1b4b',
    accentColor: '#e2e8f0',
    description: 'Two-tone chauffeur flagship with vertical chrome pinstripe grille and extended rear cabin.',
  },
  {
    id: 'ferrari-sf90',
    brand: 'Ferrari',
    name: 'Ferrari SF90 Stradale',
    category: 'Hybrid Hypercar',
    priceNaira: 13500000,
    sellPriceNaira: 10125000,
    maxSpeed: 34,
    topSpeedKmh: 340,
    horsepower: 986,
    defaultColor: '#dc2626',
    accentColor: '#18181b',
    description: 'Low-slung Maranello flagship with twin-tail aero deck and sculpted side air ducts.',
  },
  {
    id: 'mclaren-765lt',
    brand: 'McLaren',
    name: 'McLaren 765LT',
    category: 'Longtail Supercar',
    priceNaira: 14800000,
    sellPriceNaira: 11100000,
    maxSpeed: 34,
    topSpeedKmh: 330,
    horsepower: 755,
    defaultColor: '#f97316',
    accentColor: '#111827',
    description: 'Teardrop glasshouse British rocket with eye-socket air intakes and quad titanium center exhaust.',
  },
  {
    id: 'lexus-lfa',
    brand: 'Lexus',
    name: 'Lexus LFA Nürburgring',
    category: 'V10 Collector Exotic',
    priceNaira: 15800000,
    sellPriceNaira: 11850000,
    maxSpeed: 33,
    topSpeedKmh: 325,
    horsepower: 562,
    defaultColor: '#f8fafc',
    accentColor: '#111827',
    description: 'Screaming V10 engineering masterpiece with triple triangular center exhausts and carbon wing.',
  },
  {
    id: 'lambo-aventador',
    brand: 'Lamborghini',
    name: 'Lamborghini Aventador SVJ',
    category: 'V12 Supercar',
    priceNaira: 16500000,
    sellPriceNaira: 12375000,
    maxSpeed: 35,
    topSpeedKmh: 352,
    horsepower: 759,
    defaultColor: '#16a34a',
    accentColor: '#09090b',
    description: 'Razor-edged naturally aspirated V12 wedge with Y-beam DRLs and louvered engine bay.',
  },
  {
    id: 'rolls-royce-cullinan',
    brand: 'Rolls-Royce',
    name: 'Rolls-Royce Cullinan Black Badge',
    category: 'Ultra-Luxury SUV',
    priceNaira: 19500000,
    sellPriceNaira: 14625000,
    maxSpeed: 25,
    topSpeedKmh: 250,
    horsepower: 591,
    defaultColor: '#18181b',
    accentColor: '#e2e8f0',
    description: 'Sovereign all-terrain Rolls-Royce crowned by Pantheon grille and Spirit of Ecstasy.',
  },
  {
    id: 'rolls-royce-phantom',
    brand: 'Rolls-Royce',
    name: 'Rolls-Royce Phantom VIII',
    category: 'Ultra-Luxury Saloon',
    priceNaira: 22000000,
    sellPriceNaira: 16500000,
    maxSpeed: 26,
    topSpeedKmh: 250,
    horsepower: 563,
    defaultColor: '#1e293b',
    accentColor: '#e2e8f0',
    description: 'Two-tone presidential flagship with illuminated Pantheon chrome grille and hood emblem.',
  },
  {
    id: 'pagani-huayra',
    brand: 'Pagani',
    name: 'Pagani Huayra R',
    category: 'Carbon V12 Hypercar',
    priceNaira: 29500000,
    sellPriceNaira: 22125000,
    maxSpeed: 37,
    topSpeedKmh: 383,
    horsepower: 838,
    defaultColor: '#cbd5e1',
    accentColor: '#0f172a',
    description: 'Sculpted Horacio Pagani art piece with leaf mirrors, active aero flaps, and signature 4-pipe tail cluster.',
  },
  {
    id: 'koenigsegg-jesko',
    brand: 'Koenigsegg',
    name: 'Koenigsegg Jesko Absolut',
    category: '330mph Megacar',
    priceNaira: 34000000,
    sellPriceNaira: 25500000,
    maxSpeed: 39,
    topSpeedKmh: 482,
    horsepower: 1600,
    defaultColor: '#f1f5f9',
    accentColor: '#f97316',
    description: 'Swedish aero megacar featuring wrap-around jet cockpit canopy and twin vertical tail fins.',
  },
  {
    id: 'bugatti-chiron',
    brand: 'Bugatti',
    name: 'Bugatti Chiron Super Sport',
    category: 'W16 Hypercar',
    priceNaira: 38000000,
    sellPriceNaira: 28500000,
    maxSpeed: 40,
    topSpeedKmh: 440,
    horsepower: 1578,
    defaultColor: '#0284c7',
    accentColor: '#0f172a',
    description: 'Quad-turbo W16 hypercar featuring signature horseshoe grille and sweeping C-line arc.',
  },
  {
    id: 'lambo-veneno',
    brand: 'Lamborghini',
    name: 'Lamborghini Veneno',
    category: 'Collector Hypercar',
    priceNaira: 55000000,
    sellPriceNaira: 41250000,
    maxSpeed: 42,
    topSpeedKmh: 355,
    horsepower: 740,
    defaultColor: '#94a3b8',
    accentColor: '#ef4444',
    description: 'Ultra-rare track prototype with red aero blades, central shark fin, and massive GT wing.',
  },
  // === EXECUTIVE PRIVATE PLANES, VIP HELICOPTERS, PRIVATE JETS & SUPERYACHTS ===
  {
    id: 'pilatus-pc12',
    brand: 'Pilatus',
    name: 'Pilatus PC-12 NGX',
    category: 'Executive Turboprop Plane',
    craftType: 'plane',
    priceNaira: 180000000,
    sellPriceNaira: 135000000,
    maxSpeed: 54,
    topSpeedKmh: 537,
    horsepower: 1200,
    defaultColor: '#f8fafc',
    accentColor: '#0284c7',
    description: 'Swiss pressurized single-engine turboprop plane capable of short runway and safari airstrip landings.',
  },
  {
    id: 'airbus-h160',
    brand: 'Airbus',
    name: 'Airbus ACH160 Exclusive',
    category: 'VIP Twin Helicopter',
    craftType: 'helicopter',
    priceNaira: 260000000,
    sellPriceNaira: 195000000,
    maxSpeed: 48,
    topSpeedKmh: 287,
    horsepower: 2600,
    defaultColor: '#1e293b',
    accentColor: '#eab308',
    description: 'Whisper-quiet Blue Edge blade executive helicopter with panoramic cabin glass and yacht helipad landing capability.',
  },
  {
    id: 'cessna-citation',
    brand: 'Cessna',
    name: 'Cessna Citation Longitude',
    category: 'Super-Midsize Business Plane',
    craftType: 'plane',
    priceNaira: 380000000,
    sellPriceNaira: 285000000,
    maxSpeed: 68,
    topSpeedKmh: 895,
    horsepower: 7665,
    defaultColor: '#f1f5f9',
    accentColor: '#1d4ed8',
    description: 'Twin-fan super-midsize executive aircraft with transcontinental speed and whisper-quiet flat-floor cabin.',
  },
  {
    id: 'azimut-38m',
    brand: 'Azimut',
    name: 'Azimut Grande Trideck 38M',
    category: 'Italian Motor Superyacht',
    craftType: 'yacht',
    priceNaira: 420000000,
    sellPriceNaira: 315000000,
    maxSpeed: 24,
    topSpeedKmh: 89,
    horsepower: 5200,
    defaultColor: '#f8fafc',
    accentColor: '#0284c7',
    description: 'Tri-deck Italian superyacht with cascading teak sea-view terraces, bow sun lounge, and beach club.',
  },
  {
    id: 'sikorsky-s92',
    brand: 'Sikorsky',
    name: 'Sikorsky S-92 VVIP',
    category: 'Presidential Heavy Helicopter',
    craftType: 'helicopter',
    priceNaira: 540000000,
    sellPriceNaira: 405000000,
    maxSpeed: 52,
    topSpeedKmh: 306,
    horsepower: 5040,
    defaultColor: '#0f172a',
    accentColor: '#10b981',
    description: 'Head-of-State twin-turbine helicopter armored with executive conference lounge and retractable gear.',
  },
  {
    id: 'benetti-40m',
    brand: 'Benetti',
    name: 'Benetti Oasis 40M',
    category: 'Custom Ocean Superyacht',
    craftType: 'yacht',
    priceNaira: 780000000,
    sellPriceNaira: 585000000,
    maxSpeed: 26,
    topSpeedKmh: 100,
    horsepower: 7400,
    defaultColor: '#e2e8f0',
    accentColor: '#eab308',
    description: '40-meter Livorno superyacht featuring infinity aft plunge pool, fold-out ocean wings, and sky bar.',
  },
  {
    id: 'gulfstream-g700',
    brand: 'Gulfstream',
    name: 'Gulfstream G700 Sovereign',
    category: 'Ultra-Long-Range Private Jet',
    craftType: 'jet',
    priceNaira: 850000000,
    sellPriceNaira: 637500000,
    maxSpeed: 76,
    topSpeedKmh: 985,
    horsepower: 18250,
    defaultColor: '#f8fafc',
    accentColor: '#eab308',
    description: 'Flagship five-zone billionaire private jet featuring 20 panoramic oval windows and Mach 0.925 cruise.',
  },
  {
    id: 'bombardier-global-8000',
    brand: 'Bombardier',
    name: 'Bombardier Global 8000',
    category: 'Mach 0.94 Flagship Jet',
    craftType: 'jet',
    priceNaira: 1150000000,
    sellPriceNaira: 862500000,
    maxSpeed: 84,
    topSpeedKmh: 1150,
    horsepower: 19200,
    defaultColor: '#cbd5e1',
    accentColor: '#dc2626',
    description: 'World’s fastest business jet built for non-stop Lagos-to-London-to-Tokyo billionaire flights.',
  },
  {
    id: 'lurssen-160m',
    brand: 'Lürssen',
    name: 'Lürssen Sovereign 160M',
    category: 'Billionaire Ocean Megayacht',
    craftType: 'yacht',
    priceNaira: 2200000000,
    sellPriceNaira: 1650000000,
    maxSpeed: 29,
    topSpeedKmh: 115,
    horsepower: 32000,
    defaultColor: '#f8fafc',
    accentColor: '#1e293b',
    description: 'Monumental private ocean palace with dual pools, illuminated helipad deck, sky-lounge, and submarine bay.',
  },
  {
    id: 'boeing-747-vip',
    brand: 'Boeing',
    name: 'Boeing 747-8 BBJ Executive',
    category: 'Widebody Royal Private Jet',
    craftType: 'jet',
    priceNaira: 2400000000,
    sellPriceNaira: 1800000000,
    maxSpeed: 82,
    topSpeedKmh: 1060,
    horsepower: 66500,
    defaultColor: '#f8fafc',
    accentColor: '#0284c7',
    description: 'Quad-engine double-decker flying palace complete with master stateroom, dining hall, and boardroom.',
  },
  {
    id: 'concorde-gold',
    brand: 'Aérospatiale',
    name: 'Concorde Supersonic Gold',
    category: 'Mach 2.04 Supersonic Jet',
    craftType: 'jet',
    priceNaira: 2800000000,
    sellPriceNaira: 2100000000,
    maxSpeed: 105,
    topSpeedKmh: 2179,
    horsepower: 76000,
    defaultColor: '#fef3c7',
    accentColor: '#eab308',
    description: 'Bespoke gold-livery supersonic delta-wing legend crossing continents at twice the speed of sound.',
  },
];

// 12 Ultra-Expensive Billionaire Luxury Vault Assets (Prestiged Wealth + Dividends)
export const LUXURY_CATALOG: LuxuryItemCatalogItem[] = [
  {
    id: 'haute-couture-atelier',
    brand: 'Lagos-Paris Maison',
    name: 'Bespoke Haute Couture Wardrobe Vault',
    category: 'Bullion & Art',
    priceNaira: 65000000,
    sellPriceNaira: 48750000,
    dividendPerCollect: 2800000,
    accentColor: '#ec4899',
    description: 'Private runway archive featuring hand-embroidered royal agbada silks and custom Milan tailoring.',
  },
  {
    id: 'vintage-grand-cru',
    brand: 'Château Rothschild',
    name: '1945 Rare Vintage Cellar Collection',
    category: 'Bullion & Art',
    priceNaira: 110000000,
    sellPriceNaira: 82500000,
    dividendPerCollect: 4500000,
    accentColor: '#be123c',
    description: 'Climate-controlled subterranean reserve of priceless rare vintages appreciating steadily.',
  },
  {
    id: 'rolex-daytona-rainbow',
    brand: 'Rolex',
    name: 'Rolex Daytona Rainbow Platinum',
    category: 'Haute Horology',
    priceNaira: 185000000,
    sellPriceNaira: 138750000,
    dividendPerCollect: 7500000,
    accentColor: '#f59e0b',
    description: 'Off-catalog 950 platinum chronograph bezel set with 36 baguette-cut rainbow sapphires.',
  },
  {
    id: 'diamond-sovereign-set',
    brand: 'Cartier / Tiffany',
    name: '24K VVS Diamond Sovereign Suite',
    category: 'Fine Jewelry',
    priceNaira: 290000000,
    sellPriceNaira: 217500000,
    dividendPerCollect: 11500000,
    accentColor: '#38bdf8',
    description: '180-carat flawless VVS1 emerald-cut diamond necklace, bracelet, and royal signet suite.',
  },
  {
    id: 'private-security-detail',
    brand: 'Aegis Sovereign',
    name: 'Armored Presidential Escort Fleet',
    category: 'Billionaire Estates',
    priceNaira: 340000000,
    sellPriceNaira: 255000000,
    dividendPerCollect: 14000000,
    accentColor: '#3b82f6',
    description: '24/7 diplomatic protection syndicate, armored decoy G-Wagons, and global logistics clearance.',
  },
  {
    id: 'patek-grandmaster',
    brand: 'Patek Philippe',
    name: 'Patek Philippe Grandmaster Chime',
    category: 'Haute Horology',
    priceNaira: 540000000,
    sellPriceNaira: 405000000,
    dividendPerCollect: 22000000,
    accentColor: '#eab308',
    description: 'Reversible rose-gold masterpiece boasting 20 horological complications — among the rarest watches alive.',
  },
  {
    id: 'gold-bullion-100kg',
    brand: 'Bullion Reserve',
    name: '24K Solid Gold Bullion Vault (100 kg)',
    category: 'Bullion & Art',
    priceNaira: 680000000,
    sellPriceNaira: 544000000,
    dividendPerCollect: 28000000,
    accentColor: '#facc15',
    description: '100 certified 999.9 Swiss-minted gold ingots stored inside the Victoria Island Reserve Vault.',
  },
  {
    id: 'richard-mille-056',
    brand: 'Richard Mille',
    name: 'Richard Mille RM 56-02 Sapphire',
    category: 'Haute Horology',
    priceNaira: 720000000,
    sellPriceNaira: 540000000,
    dividendPerCollect: 30000000,
    accentColor: '#06b6d4',
    description: 'Milled entirely from solid synthetic sapphire crystal with suspended cable-driven tourbillon.',
  },
  {
    id: 'blue-diamond-vault',
    brand: 'Graff Diamonds',
    name: '42-Carat Fancy Vivid Blue Diamond',
    category: 'Fine Jewelry',
    priceNaira: 950000000,
    sellPriceNaira: 712500000,
    dividendPerCollect: 40000000,
    accentColor: '#2563eb',
    description: 'Museum-grade Type IIb flawless blue diamond displayed behind biometric bulletproof glass.',
  },
  {
    id: 'benin-bronze-gallery',
    brand: 'Sovereign Heritage',
    name: 'Private Royal Art & Bronze Pavilion',
    category: 'Bullion & Art',
    priceNaira: 1200000000,
    sellPriceNaira: 900000000,
    dividendPerCollect: 52000000,
    accentColor: '#d97706',
    description: 'Curated private gallery housing priceless royal bronzes, master canvases, and global auction works.',
  },
  {
    id: 'suborbital-space-seat',
    brand: 'Horizon Aerospace',
    name: 'Private Sub-Orbital Spaceflight Charter',
    category: 'Billionaire Estates',
    priceNaira: 1900000000,
    sellPriceNaira: 1425000000,
    dividendPerCollect: 85000000,
    accentColor: '#a855f7',
    description: 'Reserved whole-capsule orbital charter & zero-gravity space tourism medal of distinction.',
  },
  {
    id: 'private-tropical-island',
    brand: 'Atlantic Crown Deeds',
    name: 'Sovereign Private Tropical Island Deed',
    category: 'Billionaire Estates',
    priceNaira: 3500000000,
    sellPriceNaira: 2800000000,
    dividendPerCollect: 165000000,
    accentColor: '#10b981',
    description: 'Full sovereign freehold title to an Atlantic coral atoll complete with private runway & yacht harbor.',
  },
];

// 5 Enterable Modern Homes (Huge Gated Real-Life Compounds + Furnished 3D Interiors!)
export const HOME_CATALOG: HomeCatalogItem[] = [
  {
    id: 'home-village-bungalow',
    name: 'Aso Heritage Residence',
    district: 'Aso Royal Village',
    priceNaira: 4200000,
    sellPriceNaira: 3150000,
    bedrooms: 3,
    x: -162,
    z: 118,
    rotY: Math.PI * 0.5,
    interiorAccent: '#d97706',
    description: 'Walled terracotta compound near Aso Royal Palace with lush garden yard & carport.',
  },
  {
    id: 'home-yaba-duplex',
    name: 'Yaba Smart Tech Duplex',
    district: 'Silicon Lagoon East',
    priceNaira: 7500000,
    sellPriceNaira: 5625000,
    bedrooms: 4,
    x: 132,
    z: -42,
    rotY: -Math.PI * 0.5,
    interiorAccent: '#0ea5e9',
    description: 'Minimalist glass-and-concrete compound near Yaba with gated motor court & garden lawn.',
  },
  {
    id: 'home-lekki-villa',
    name: 'Lekki Contemporary Villa',
    district: 'Lekki Phase 1 Estates',
    priceNaira: 12500000,
    sellPriceNaira: 9375000,
    bedrooms: 5,
    x: 132,
    z: 42,
    rotY: -Math.PI * 0.5,
    interiorAccent: '#10b981',
    description: 'Sprawling gated white-and-teak estate featuring resort pool deck, gazebo & palm yard.',
  },
  {
    id: 'home-ikoyi-penthouse',
    name: 'Ikoyi Glass Pavilion Villa',
    district: 'Old Ikoyi Reserve',
    priceNaira: 21000000,
    sellPriceNaira: 15750000,
    bedrooms: 6,
    x: 148,
    z: 142,
    rotY: Math.PI,
    interiorAccent: '#8b5cf6',
    description: 'Monumental private gated manor with sweeping driveway, fountain court & infinity pool.',
  },
  {
    id: 'home-banana-mansion',
    name: 'Banana Island Waterfront Mansion',
    district: 'Banana Island Lagoon',
    priceNaira: 36000000,
    sellPriceNaira: 27000000,
    bedrooms: 8,
    x: 148,
    z: -144,
    rotY: 0,
    interiorAccent: '#eab308',
    description: 'Billionaire compound overlooking Eko Lagoon with grand iron gates, gardens & pool terrace.',
  },
];

// 6 Huge, Wide Land Plots for Sale across the 2400x2400 Continent
export const LAND_CATALOG: LandCatalogItem[] = [
  {
    id: 'land-aso-estate',
    name: 'Aso Royal Valley Estate',
    district: 'Aso Heritage Kingdom',
    sizeLabel: '12.5 Acres (74m × 64m)',
    width: 74,
    depth: 64,
    priceNaira: 3500000,
    sellPriceNaira: 2800000,
    x: -375,
    z: 145,
    description: 'Huge highland estate tract adjacent to Aso Royal Kingdom with wide compound clearance.',
  },
  {
    id: 'land-forest-ranch',
    name: 'Safari Wilderness Ranch Acreage',
    district: 'Outer Safari Corridor',
    sizeLabel: '17.5 Acres (88m × 74m)',
    width: 88,
    depth: 74,
    priceNaira: 5800000,
    sellPriceNaira: 4640000,
    x: -690,
    z: 145,
    description: 'Expansive mega-ranch expanse overlooking the Western Safari Reserve and lush plains.',
  },
  {
    id: 'land-lekki-commercial',
    name: 'Lekki Boulevard Mega Plot',
    district: 'Lekki Estates',
    sizeLabel: '16.4 Acres (84m × 72m)',
    width: 84,
    depth: 72,
    priceNaira: 9200000,
    sellPriceNaira: 7360000,
    x: 385,
    z: 165,
    description: 'Massive highway-facing commercial expanse built for luxury malls, towers, or dealerships.',
  },
  {
    id: 'land-marina-front',
    name: 'Victoria South Sovereign Tract',
    district: 'South Federal Corridor',
    sizeLabel: '20.0 Acres (94m × 78m)',
    width: 94,
    depth: 78,
    priceNaira: 14000000,
    sellPriceNaira: 11200000,
    x: 155,
    z: 685,
    description: 'Vast southern development estate between the coastal super-highways with wide frontage.',
  },
  {
    id: 'land-ikoyi-acre',
    name: 'Ikoyi Sovereign Mega Land',
    district: 'Outer Ikoyi Coast',
    sizeLabel: '24.0 Acres (104m × 84m)',
    width: 104,
    depth: 84,
    priceNaira: 22500000,
    sellPriceNaira: 18000000,
    x: 685,
    z: -135,
    description: 'Monumental gated sovereign acreage in the wealthiest eastern coastal corridor.',
  },
  {
    id: 'land-banana-island',
    name: 'Banana Island Grand Peninsula',
    district: 'East Atlantic Waterfront',
    sizeLabel: '28.5 Acres (116m × 92m)',
    width: 116,
    depth: 92,
    priceNaira: 40000000,
    sellPriceNaira: 32000000,
    x: 690,
    z: -395,
    description: 'Ultra-wide billionaire waterfront peninsula tract spanning over 10,600 square meters.',
  },
];

// 8 Pet Shop Companion Animals (Follow you around the 3D world & inside your home!)
export const PET_CATALOG: PetCatalogItem[] = [
  {
    id: 'persian-cat',
    name: 'Royal Persian Cat',
    category: 'Companion Cat',
    priceNaira: 450000,
    sellPriceNaira: 320000,
    colorHex: '#f1f5f9',
    secondaryHex: '#cbd5e1',
    description: 'Fluffy snow-white indoor/outdoor companion with poised tail sway.',
  },
  {
    id: 'african-parrot',
    name: 'African Grey Parrot',
    category: 'Exotic Bird',
    priceNaira: 680000,
    sellPriceNaira: 480000,
    colorHex: '#64748b',
    secondaryHex: '#dc2626',
    description: 'Intelligent crimson-tailed parrot that glides right beside your shoulder.',
  },
  {
    id: 'golden-retriever',
    name: 'Golden Retriever',
    category: 'Loyal Dog',
    priceNaira: 850000,
    sellPriceNaira: 600000,
    colorHex: '#d97706',
    secondaryHex: '#fde68a',
    description: 'Friendly golden companion that trots happily across city boulevards.',
  },
  {
    id: 'german-shepherd',
    name: 'German Shepherd Guard',
    category: 'Executive Dog',
    priceNaira: 1200000,
    sellPriceNaira: 860000,
    colorHex: '#92400e',
    secondaryHex: '#1c1917',
    description: 'Alert, disciplined protector favored by estate owners and VIPs.',
  },
  {
    id: 'siberian-husky',
    name: 'Siberian Husky',
    category: 'Sport Dog',
    priceNaira: 1450000,
    sellPriceNaira: 1050000,
    colorHex: '#475569',
    secondaryHex: '#f8fafc',
    description: 'Striking wolf-coat husky with agile stride and bright blue eyes.',
  },
  {
    id: 'capuchin-monkey',
    name: 'Playful Capuchin Monkey',
    category: 'Exotic Primate',
    priceNaira: 2200000,
    sellPriceNaira: 1600000,
    colorHex: '#78350f',
    secondaryHex: '#fed7aa',
    description: 'Curious tropical companion that bounds energetically beside you.',
  },
  {
    id: 'lion-cub',
    name: 'Royal Lion Cub',
    category: 'Rare Safari Cub',
    priceNaira: 4800000,
    sellPriceNaira: 3500000,
    colorHex: '#ca8a04',
    secondaryHex: '#78350f',
    description: 'Prestigious golden lion cub licensed by the Aso Royal Heritage Sanctuary.',
  },
  {
    id: 'white-tiger-cub',
    name: 'White Bengal Tiger Cub',
    category: 'Mythic Exotic Pet',
    priceNaira: 7500000,
    sellPriceNaira: 5600000,
    colorHex: '#f8fafc',
    secondaryHex: '#1e293b',
    description: 'Ultra-rare striped snow-white tiger cub for elite city collectors.',
  },
];

// 16 Hard, Very Hard, Extreme & Legendary Timed Continental Missions
export const MISSION_CATALOG: MissionCatalogItem[] = [
  {
    id: 'exotic-pet-rescue',
    title: 'Exotic Zoo Quarantine Relay',
    category: 'Wildlife Ops',
    difficulty: 'Hard',
    timeLimitSec: 95,
    rewardNaira: 1850000,
    checkpoints: [
      { label: 'Paws & Exotic Pet Shop', x: 34, z: 26 },
      { label: 'National Zoo Main Gate', x: -195, z: -42 },
      { label: 'Lion & Giraffe Enclosure', x: -290, z: -135 },
      { label: 'Elephant Safari Basin', x: -375, z: -260 },
      { label: 'Return to Pet Shop Depot', x: 34, z: 26 },
    ],
    description: 'Race anti-venom kits from the Pet Shop deep across the National Zoo before the strict timer expires.',
  },
  {
    id: 'royal-relic-delivery',
    title: 'Royal Crown Armored Escort',
    category: 'Heritage',
    difficulty: 'Hard',
    timeLimitSec: 100,
    rewardNaira: 2250000,
    checkpoints: [
      { label: 'National Civic Hall Vault', x: 0, z: 42 },
      { label: 'Police HQ Clearance Gate', x: 0, z: 165 },
      { label: 'Western Expressway Arch', x: -190, z: 150 },
      { label: 'Aso Royal Palace Courtyard', x: -260, z: 265 },
      { label: 'Aso Ancestral Shrine', x: -365, z: 330 },
    ],
    description: 'Transport the Oba’s ceremonial bronze crown through gangster-threatened southern roads on a tight clock.',
  },
  {
    id: 'banana-estate-survey',
    title: 'Billionaire Coastline Audit',
    category: 'Real Estate',
    difficulty: 'Hard',
    timeLimitSec: 95,
    rewardNaira: 2600000,
    checkpoints: [
      { label: 'Lekki Phase 1 Boulevard', x: 110, z: 36 },
      { label: 'Old Ikoyi Reserve Gate', x: 245, z: 135 },
      { label: 'Port Harcourt North Pier', x: 340, z: 280 },
      { label: 'Banana Island Lagoon Drive', x: 280, z: -210 },
      { label: 'Banana Island Private Tip', x: 420, z: -310 },
    ],
    description: 'Inspect five high-value coastal estates across the entire eastern seaboard under strict deadline pressure.',
  },
  {
    id: 'gangster-turf-raid',
    title: 'Mushin Gangster Turf Raid',
    category: 'Tactical Ops',
    difficulty: 'Hard',
    timeLimitSec: 90,
    rewardNaira: 3200000,
    checkpoints: [
      { label: 'Abuja Police HQ Briefing', x: 0, z: 165 },
      { label: 'Mushin Shadow Quarter North', x: -65, z: 310 },
      { label: 'Gangster Warehouse Yard', x: 45, z: 395 },
      { label: 'Back-Alley Escape Junction', x: -135, z: 445 },
      { label: 'Return Evidence to Police HQ', x: 0, z: 165 },
    ],
    description: 'Infiltrate active gangster territory in Mushin Shadow Quarter, secure intel drops, and extract before backup closes in.',
  },
  {
    id: 'safari-wildlife-recon',
    title: 'Apex Predator Safari Sweep',
    category: 'Expedition',
    difficulty: 'Very Hard',
    timeLimitSec: 105,
    rewardNaira: 3800000,
    checkpoints: [
      { label: 'National Zoo North Arch', x: -210, z: -120 },
      { label: 'Zebra Plains Overlook', x: -335, z: -95 },
      { label: 'Safari Watering Hole', x: -410, z: -220 },
      { label: 'Gorilla Ridge Deep Forest', x: -465, z: -345 },
      { label: 'Leopard Canyon Outpost', x: -310, z: -435 },
      { label: 'Western Ring Highway Exit', x: -195, z: -220 },
    ],
    description: 'Navigate rough deep-forest trails past roaming predators across six remote safari beacons before time runs out.',
  },
  {
    id: 'hypercar-coastal-run',
    title: 'Exotic Auto Mall Redline Trial',
    category: 'Motorsport',
    difficulty: 'Very Hard',
    timeLimitSec: 88,
    rewardNaira: 4200000,
    checkpoints: [
      { label: 'Exotic Auto Mall Start', x: -34, z: 34 },
      { label: 'North Express Tollgate', x: 0, z: -230 },
      { label: 'Sahara Oasis Turnaround', x: 65, z: -430 },
      { label: 'Banana Island Causeway', x: 330, z: -250 },
      { label: 'East Highway Chicane', x: 260, z: 0 },
      { label: 'Victoria Island Finish Arch', x: 0, z: 12 },
    ],
    description: 'Push a supercar past 300 km/h from Auto Mall into the Sahara Highlands and down the eastern coast.',
  },
  {
    id: 'police-highway-intercept',
    title: 'Federal Police Pursuit Code-3',
    category: 'Law Enforcement',
    difficulty: 'Very Hard',
    timeLimitSec: 92,
    rewardNaira: 4600000,
    checkpoints: [
      { label: 'Police HQ Rapid Launch', x: 0, z: 165 },
      { label: 'Mushin Ambush Strip', x: 25, z: 375 },
      { label: 'Port Harcourt Dock Gate', x: 350, z: 340 },
      { label: 'East Intercontinental Loop', x: 430, z: 65 },
      { label: 'Yaba Silicon Junction', x: 140, z: -120 },
      { label: 'Police HQ Lockup', x: 0, z: 165 },
    ],
    description: 'High-speed federal interceptor run locking down fleeing syndicate checkpoints across four districts.',
  },
  {
    id: 'presidential-escort',
    title: 'Presidential Motorcade Lockdown',
    category: 'Civic Security',
    difficulty: 'Very Hard',
    timeLimitSec: 100,
    rewardNaira: 4950000,
    checkpoints: [
      { label: 'National Civic Hall', x: 0, z: 42 },
      { label: 'Abuja Police HQ Command', x: 0, z: 165 },
      { label: 'Aso Royal Palace Gate', x: -260, z: 265 },
      { label: 'West Highway Overpass', x: -240, z: 0 },
      { label: 'Sahara Federal Outpost', x: -20, z: -395 },
      { label: 'Victoria Island Freedom Arch', x: 0, z: 12 },
    ],
    description: 'Sweep the entire continental presidential route ahead of the state convoy with zero room for delay.',
  },
  {
    id: 'sahara-canyon-dash',
    title: 'Sahara Red Canyon Cannon Run',
    category: 'Expedition',
    difficulty: 'Very Hard',
    timeLimitSec: 95,
    rewardNaira: 5400000,
    checkpoints: [
      { label: 'North Highway Gateway', x: 0, z: -210 },
      { label: 'Red Mesa West Pass', x: -210, z: -430 },
      { label: 'Highland Sand Basin', x: -45, z: -505 },
      { label: 'Emerald Oasis Checkpoint', x: 125, z: -455 },
      { label: 'Eastern Dune Ridge', x: 310, z: -440 },
      { label: 'Lagoon Bridge Return', x: 120, z: -220 },
    ],
    description: 'Blast across the northern Sahara Highlands & Red Canyon mesas before the merciless desert clock hits zero.',
  },
  {
    id: 'port-contraband-sweep',
    title: 'Port Harcourt Dockyard Sting',
    category: 'Tactical Ops',
    difficulty: 'Extreme',
    timeLimitSec: 98,
    rewardNaira: 6400000,
    checkpoints: [
      { label: 'Police HQ Tactical Unit', x: 0, z: 165 },
      { label: 'Container Yard Alpha', x: 295, z: 310 },
      { label: 'Oil Refinery Berth', x: 455, z: 395 },
      { label: 'Southern Breakwater Pier', x: 390, z: 485 },
      { label: 'Mushin Smuggler Alley', x: 70, z: 425 },
      { label: 'Aso Border Roadblock', x: -215, z: 345 },
      { label: 'Police HQ Evidence Vault', x: 0, z: 165 },
    ],
    description: 'Dismantle a seven-point port smuggling ring across Port Harcourt Docks and Mushin Turf. Hypercar strongly advised.',
  },
  {
    id: 'forest-river-patrol',
    title: 'Deep Jungle Anti-Poacher Siege',
    category: 'Expedition',
    difficulty: 'Extreme',
    timeLimitSec: 112,
    rewardNaira: 7200000,
    checkpoints: [
      { label: 'Southwest Zoo Perimeter', x: -275, z: 25 },
      { label: 'West Jungle Border', x: -495, z: -55 },
      { label: 'Elephant River Crossing', x: -450, z: -210 },
      { label: 'Deep Canopy Clearing', x: -505, z: -380 },
      { label: 'Northern Reserve Ridge', x: -340, z: -490 },
      { label: 'Sahara Border Post', x: -130, z: -460 },
      { label: 'Report to Civic Hall', x: 0, z: 42 },
    ],
    description: 'Survive a grueling seven-beacon anti-poacher sweep spanning the farthest corners of the Wild Forest and Sahara.',
  },
  {
    id: 'zoo-apex-lockdown',
    title: 'National Zoo Breach Containment',
    category: 'Wildlife Ops',
    difficulty: 'Extreme',
    timeLimitSec: 92,
    rewardNaira: 7800000,
    checkpoints: [
      { label: 'Zoo Entrance Command', x: -195, z: -42 },
      { label: 'Big Cat Paddock West', x: -290, z: -120 },
      { label: 'Giraffe Observation Deck', x: -345, z: -195 },
      { label: 'Gorilla Sanctuary North', x: -435, z: -310 },
      { label: 'Aso Village Edge Alert', x: -330, z: 195 },
      { label: 'Downtown West Barrier', x: -155, z: 35 },
      { label: 'Pet Shop Med Bay', x: 34, z: 26 },
    ],
    description: 'Lock down every wildlife sector before escaped predators reach the metro ring. Tight time margin!',
  },
  {
    id: 'mushin-night-extraction',
    title: 'Syndicate Boss Blitz Extraction',
    category: 'Tactical Ops',
    difficulty: 'Extreme',
    timeLimitSec: 96,
    rewardNaira: 8600000,
    checkpoints: [
      { label: 'Mushin Core Alley', x: -35, z: 365 },
      { label: 'South Warehouse Block', x: 95, z: 475 },
      { label: 'Port Cranes Dropzone', x: 410, z: 360 },
      { label: 'Lekki Express Escape', x: 340, z: 50 },
      { label: 'Banana Island Helipad', x: 395, z: -275 },
      { label: 'Sahara Safe House', x: 80, z: -495 },
      { label: 'Victoria Island Extraction', x: 0, z: 12 },
    ],
    description: 'Outrun gangsters and police patrols from Mushin across Port Harcourt, Banana Island, and the Sahara on one relentless clock.',
  },
  {
    id: 'veneno-highway-sprint',
    title: 'Veneno Intercontinental Ring',
    category: 'Motorsport',
    difficulty: 'Extreme',
    timeLimitSec: 86,
    rewardNaira: 9800000,
    checkpoints: [
      { label: 'North Express Apex', x: 0, z: -260 },
      { label: 'NE Banana Curve', x: 260, z: -260 },
      { label: 'East Lekki Straight', x: 260, z: 0 },
      { label: 'SE Port Hairpin', x: 260, z: 260 },
      { label: 'South Mushin Straight', x: 0, z: 260 },
      { label: 'SW Aso Bend', x: -260, z: 260 },
      { label: 'West Zoo Straight', x: -260, z: 0 },
      { label: 'NW Forest Apex', x: -260, z: -260 },
    ],
    description: 'Full eight-point speed ring around the entire continent expressway in 86 seconds. Bugatti or Veneno + Shift boost required!',
  },
  {
    id: 'continental-cannonball',
    title: 'Grand Continental Cannonball',
    category: 'Motorsport',
    difficulty: 'Legendary',
    timeLimitSec: 118,
    rewardNaira: 14500000,
    checkpoints: [
      { label: 'SW Aso Royal Corner', x: -450, z: 440 },
      { label: 'South Mushin Strip', x: 0, z: 495 },
      { label: 'SE Port Refinery Pier', x: 470, z: 460 },
      { label: 'East Atlantic Coast', x: 505, z: 0 },
      { label: 'NE Banana Peninsula', x: 465, z: -430 },
      { label: 'Far North Sahara Pass', x: 0, z: -515 },
      { label: 'NW Deep Forest Corner', x: -480, z: -440 },
      { label: 'West Safari Highway', x: -505, z: 40 },
      { label: 'Victoria Island Finish', x: 0, z: 12 },
    ],
    description: 'The ultimate outer-perimeter continental race covering over 4,000 meters in under two minutes.',
  },
  {
    id: 'sovereign-iron-gauntlet',
    title: 'Sovereign Iron Gauntlet',
    category: 'Championship',
    difficulty: 'Legendary',
    timeLimitSec: 128,
    rewardNaira: 18500000,
    checkpoints: [
      { label: 'Auto Mall Ignition', x: -34, z: 34 },
      { label: 'Abuja Police HQ Gate', x: 0, z: 165 },
      { label: 'Mushin Gangster Core', x: -20, z: 420 },
      { label: 'Aso Royal Throne Road', x: -340, z: 310 },
      { label: 'Deep Safari Watering Hole', x: -430, z: -220 },
      { label: 'Sahara Red Mesa Summit', x: -80, z: -500 },
      { label: 'Sahara Emerald Oasis', x: 180, z: -460 },
      { label: 'Banana Island Mansion Bay', x: 410, z: -290 },
      { label: 'Port Harcourt Refinery Dock', x: 455, z: 390 },
      { label: 'National Civic Hall Victory', x: 0, z: 42 },
    ],
    description: 'Ten unforgiving checkpoints touching every biome, gangster zone, police HQ, zoo, palace, and desert mesa on the continent.',
  },
  {
    id: 'skyline-supersonic-dash',
    title: 'Billionaire Sky & Coast Contract',
    category: 'Aviation Charter',
    difficulty: 'Legendary',
    timeLimitSec: 135,
    rewardNaira: 150000000,
    checkpoints: [
      { label: 'Eko Private Airport Runway', x: 1090, z: -120 },
      { label: 'Banana Island Sky Approach', x: 690, z: -395 },
      { label: 'Sahara Highland Ridge', x: 80, z: -860 },
      { label: 'Deep Safari Canopy Flyover', x: -780, z: -640 },
      { label: 'Aso Royal Summit Pass', x: -720, z: 680 },
      { label: 'Eko Airport Final Landing', x: 1090, z: 40 },
    ],
    description: 'High-stakes billionaire aviation contract paying ₦150M! Fly a jet, plane, chopper — or race a hypercar across the continent perimeter.',
  },
  {
    id: 'atlantic-yacht-regatta',
    title: 'Sovereign Atlantic Oil & Trade Run',
    category: 'Billionaire Syndicate',
    difficulty: 'Legendary',
    timeLimitSec: 145,
    rewardNaira: 220000000,
    checkpoints: [
      { label: 'Eko Superyacht Marina Pier', x: 1125, z: -260 },
      { label: 'Banana Island East Coast', x: 960, z: -720 },
      { label: 'Port Harcourt Offshore Terminal', x: 920, z: 820 },
      { label: 'South Atlantic Breakwater', x: 240, z: 980 },
      { label: 'Eko Atlantic Mile Finish', x: 1040, z: 160 },
    ],
    description: 'Massive ₦220M sovereign maritime & aviation contract spanning the outer Atlantic seaboard!',
  },
];

export const OFFICE_DEFINITIONS: OfficeDefinition[] = [
  {
    id: 'president',
    title: 'President of the Federation',
    jurisdiction: 'All Continental Regions & Islands',
    badgeLabel: 'President',
    badgeColor: '#008751',
  },
  {
    id: 'governor',
    title: 'Governor of Eko State',
    jurisdiction: 'Victoria Island, Lekki & Ikoyi',
    badgeLabel: 'Governor',
    badgeColor: '#0ea5e9',
  },
  {
    id: 'senator',
    title: 'Senator — Lagoon Central',
    jurisdiction: 'Civic, Auto Mall & Commercial Belt',
    badgeLabel: 'Senator',
    badgeColor: '#6366f1',
  },
  {
    id: 'chief',
    title: 'High Chief of Aso Village',
    jurisdiction: 'Aso Heritage Kingdom & Safari Edge',
    badgeLabel: 'Chief',
    badgeColor: '#d97706',
  },
  {
    id: 'king',
    title: 'King (Oba) of Royal Kingdom',
    jurisdiction: 'Royal Palace & Heritage Lands',
    badgeLabel: 'King',
    badgeColor: '#eab308',
  },
];

export const LIFE_ANIMATIONS: Array<{
  id: LifeAnimation;
  label: string;
  hotkey: string;
  looping: boolean;
}> = [
  { id: 'wave', label: 'Wave', hotkey: '1', looping: false },
  { id: 'dance', label: 'Afro Dance', hotkey: '2', looping: true },
  { id: 'zanku', label: 'Zanku', hotkey: '3', looping: true },
  { id: 'cheer', label: 'Cheer', hotkey: '4', looping: false },
  { id: 'laugh', label: 'Laugh', hotkey: '5', looping: false },
  { id: 'clap', label: 'Clap', hotkey: '6', looping: true },
  { id: 'think', label: 'Think', hotkey: '7', looping: true },
  { id: 'bow', label: 'Dobale Bow', hotkey: '8', looping: false },
  { id: 'workout', label: 'Workout', hotkey: '9', looping: true },
];

export const WORLD_DISTRICTS: Array<{
  id: string;
  label: string;
  x: number;
  z: number;
  rotY: number;
  color: string;
}> = [
  { id: 'plaza', label: 'Victoria Island CBD', x: 0, z: 12, rotY: Math.PI, color: '#10b981' },
  { id: 'automall', label: 'Exotic Auto Mall', x: -34, z: 34, rotY: Math.PI * 0.5, color: '#f59e0b' },
  { id: 'petshop', label: 'Pet Shop', x: 34, z: 26, rotY: -Math.PI * 0.5, color: '#ec4899' },
  { id: 'zoo', label: 'National Zoo & Safari', x: -205, z: -48, rotY: -Math.PI * 0.6, color: '#22c55e' },
  { id: 'police', label: 'Federal Police HQ', x: 0, z: 165, rotY: 0, color: '#3b82f6' },
  { id: 'mushin', label: 'Mushin Gangster Turf', x: -20, z: 355, rotY: 0, color: '#ef4444' },
  { id: 'sahara', label: 'Sahara North Highlands', x: 25, z: -420, rotY: Math.PI, color: '#d97706' },
  { id: 'port', label: 'Port Harcourt Docks', x: 345, z: 325, rotY: -Math.PI * 0.25, color: '#64748b' },
  { id: 'civic', label: 'National Civic Hall', x: 0, z: 42, rotY: 0, color: '#0ea5e9' },
  { id: 'lekki', label: 'Lekki Estates', x: 112, z: 42, rotY: Math.PI * 0.5, color: '#14b8a6' },
  { id: 'banana', label: 'Banana Island', x: 280, z: -210, rotY: Math.PI, color: '#eab308' },
  { id: 'palace', label: 'Aso Royal Kingdom', x: -260, z: 265, rotY: 0, color: '#f97316' },
  { id: 'atlantic', label: 'Eko Atlantic Outer Ring', x: 740, z: -380, rotY: -Math.PI * 0.5, color: '#06b6d4' },
  { id: 'airport', label: 'Eko Private Airport', x: 1055, z: 0, rotY: 0, color: '#38bdf8' },
  { id: 'marina', label: 'Eko Superyacht Marina', x: 1142, z: -260, rotY: -Math.PI * 0.5, color: '#0284c7' },
  { id: 'safari-deep', label: 'Deep Safari Ridge', x: -740, z: -360, rotY: Math.PI * 0.4, color: '#16a34a' },
];

export interface LandBuildOption {
  type: LandBuildType;
  label: string;
  costNaira: number;
  revenuePerCollect: number;
  description: string;
  accent: string;
}

export const LAND_BUILD_OPTIONS: LandBuildOption[] = [
  {
    type: 'house',
    label: 'Modern Luxury Villa',
    costNaira: 4500000,
    revenuePerCollect: 350000,
    description: 'Construct a sleek 2-story glass & teak modern estate villa right on your land.',
    accent: '#10b981',
  },
  {
    type: 'tech-company',
    label: 'Corporate / Tech HQ Tower',
    costNaira: 8500000,
    revenuePerCollect: 1150000,
    description: 'Erect an illuminated corporate skyscraper generating steady business revenue.',
    accent: '#0ea5e9',
  },
  {
    type: 'mall',
    label: 'Grand Commercial Plaza',
    costNaira: 10500000,
    revenuePerCollect: 1500000,
    description: 'Build a bustling modern retail mall & lifestyle plaza with high rental income.',
    accent: '#a855f7',
  },
  {
    type: 'car-company',
    label: 'Exotic Car Company HQ',
    costNaira: 12000000,
    revenuePerCollect: 1950000,
    description: 'Launch your own luxury auto dealership & showroom with a rotating display supercar.',
    accent: '#f59e0b',
  },
];

export type DirectoryAssetKind = 'modern-home' | 'land-plot' | 'car-company' | 'company-site';

export interface DirectoryAsset {
  id: string;
  kind: DirectoryAssetKind;
  name: string;
  district: string;
  priceNaira: number;
  sellPriceNaira: number;
  x: number;
  z: number;
  specLabel: string;
}

// Deterministic generator producing 1,500 Continental Modern Houses, Luxury Villas, Lands, Car Companies & Corporate Sites
export function generateContinentalDirectory(): DirectoryAsset[] {
  const list: DirectoryAsset[] = [];
  const districts = [
    { name: 'Victoria Island', cx: 175, cz: -45, spread: 120 },
    { name: 'Lekki Phase 1', cx: 365, cz: 90, spread: 160 },
    { name: 'Old Ikoyi Reserve', cx: 660, cz: -120, spread: 210 },
    { name: 'Banana Island', cx: 685, cz: -390, spread: 220 },
    { name: 'Aso Royal Kingdom', cx: -355, cz: 335, spread: 175 },
    { name: 'Abuja Central Belt', cx: -165, cz: 215, spread: 130 },
    { name: 'Port Harcourt Docks', cx: 640, cz: 610, spread: 210 },
    { name: 'Sahara Highlands', cx: 145, cz: -735, spread: 260 },
    { name: 'Mushin Metro South', cx: -15, cz: 665, spread: 185 },
    { name: 'Safari Edge Estates', cx: -690, cz: 145, spread: 190 },
    { name: 'Eko Atlantic Mile', cx: 740, cz: 220, spread: 210 },
    { name: 'Maitama Hills', cx: -680, cz: 640, spread: 220 },
  ];

  let s = 90871;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  const pickCoord = (d: (typeof districts)[number]) => {
    const x = Math.max(-1080, Math.min(1080, Math.round(d.cx + (rnd() - 0.5) * d.spread * 2)));
    const z = Math.max(-1080, Math.min(1080, Math.round(d.cz + (rnd() - 0.5) * d.spread * 2)));
    return { x, z };
  };

  // 860 Modern Houses, Luxury Villas, Duplexes & Mansions
  const homeStyles = [
    'Luxury Villa',
    'Smart Villa',
    'Oceanfront Villa',
    'Glass Duplex',
    'Executive Terrace',
    'Penthouse Manor',
    'Courtyard Mansion',
    'Royal Chalet',
    'Skyline Townhouse',
    'Modern Pool Villa',
  ];
  const amenities = ['Pool & Cinema', 'Rooftop Lounge', 'Smart Automation', 'Private Courtyard', 'Waterfront Deck'];
  for (let i = 1; i <= 860; i++) {
    const d = districts[i % districts.length];
    const style = homeStyles[i % homeStyles.length];
    const beds = 3 + (i % 7);
    const perk = amenities[i % amenities.length];
    const price = (22 + (i % 34) * 3) * 100_000;
    const { x, z } = pickCoord(d);
    list.push({
      id: `dir-home-${i}`,
      kind: 'modern-home',
      name: `${d.name} ${style} #${i}`,
      district: d.name,
      priceNaira: price,
      sellPriceNaira: Math.round(price * 0.75),
      x,
      z,
      specLabel: `${beds} Bed · ${perk}`,
    });
  }

  // 260 Buildable Land Plots
  for (let i = 1; i <= 260; i++) {
    const d = districts[(i * 3) % districts.length];
    const acres = (1.5 + (i % 12) * 0.75).toFixed(1);
    const price = (15 + (i % 26) * 4) * 100_000;
    const { x, z } = pickCoord(d);
    list.push({
      id: `dir-land-${i}`,
      kind: 'land-plot',
      name: `${d.name} Estate Plot L-${i}`,
      district: d.name,
      priceNaira: price,
      sellPriceNaira: Math.round(price * 0.8),
      x,
      z,
      specLabel: `${acres} Acres · Buildable`,
    });
  }

  // 160 Car Companies & Exotic Dealership Franchises
  const carBrands = [
    'Bugatti Atelier',
    'Lamborghini Motors',
    'Rolls-Royce House',
    'Mercedes-AMG Center',
    'BMW M Pavilion',
    'Ferrari Scuderia Hub',
    'Range Rover Lounge',
    'Porsche Experience',
    'McLaren Studio',
    'Bentley Mayfair',
    'Aston Martin Gallery',
    'Naija Hypercar Works',
    'Apex EV Motors',
    'Sovereign Auto Group',
  ];
  for (let i = 1; i <= 160; i++) {
    const d = districts[i % districts.length];
    const brand = carBrands[i % carBrands.length];
    const price = (85 + (i % 22) * 12) * 100_000;
    const { x, z } = pickCoord(d);
    list.push({
      id: `dir-carco-${i}`,
      kind: 'car-company',
      name: `${brand} — ${d.name} #${i}`,
      district: d.name,
      priceNaira: price,
      sellPriceNaira: Math.round(price * 0.78),
      x,
      z,
      specLabel: 'Car Company · Showroom',
    });
  }

  // 220 Corporate Companies & Commercial Sites
  const sectors = [
    'FinTech Tower',
    'Energy & Oil HQ',
    'Telecom Hub',
    'Global Logistics Park',
    'Media & Music Studio',
    'Aviation Holdings',
    'AgriTech Complex',
    'Merchant Bank Plaza',
    'Cloud Tech Campus',
    'Grand Luxury Mall',
    '5-Star Hotel Group',
  ];
  for (let i = 1; i <= 220; i++) {
    const d = districts[(i * 7) % districts.length];
    const sec = sectors[i % sectors.length];
    const price = (60 + (i % 24) * 9) * 100_000;
    const { x, z } = pickCoord(d);
    list.push({
      id: `dir-corp-${i}`,
      kind: 'company-site',
      name: `${d.name} ${sec} #${i}`,
      district: d.name,
      priceNaira: price,
      sellPriceNaira: Math.round(price * 0.78),
      x,
      z,
      specLabel: 'Company · Passive Income',
    });
  }

  return list; // 1,500 total listings!
}

export const CONTINENTAL_DIRECTORY: DirectoryAsset[] = generateContinentalDirectory();

export function formatNaira(amount: number): string {
  if (amount >= 1_000_000_000) return `₦${(amount / 1_000_000_000).toFixed(2)}B`;
  if (amount >= 10_000_000) return `₦${(amount / 1_000_000).toFixed(1)}M`;
  return `₦${Math.round(amount).toLocaleString()}`;
}
