import Phaser from 'phaser';
import { buildPixelArtAtlas } from '../art/PixelArtAtlas';
import { OUTDOOR_NPCS } from '../data/dialogues';
import rawMapData from '../data/hustMapData.json';
import { getBuildingInterior } from '../data/interiors';
import { getPlaceInfoForBuilding, getPlaceInfoForLandmark } from '../data/placeInfo';
import { EASTER_EGGS, isHourInRange, QUESTS } from '../data/quests';
import { computeCpa, EXAM_COURSES, getCourseById, scoreToHustGrade } from '../data/exams';
import { DELIVERY_JOBS, SHOP_UPGRADES, STORY_CHAPTERS } from '../data/story';
import { ElevatorSystem } from '../systems/ElevatorSystem';
import { FloorNavigator } from '../systems/FloorNavigator';
import { SoundSystem } from '../systems/SoundSystem';
import type { PoolMatchConfig } from '../minigames/PoolGame';
import {
  BuildingFeature,
  ConditionalRedirect,
  DecorationKind,
  DeliveryJobDef,
  DialogueChoice,
  DoorDef,
  ElevatorCabinState,
  ElevatorDoorDef,
  EnterableBuildingId,
  ExamCourseId,
  ExamRecord,
  ExitDoorDef,
  FloorLayout,
  HustMapData,
  InteractableProp,
  NpcDef,
  PhoneMessage,
  PlaceInfoEntry,
  Point2D,
  Rect,
  StairwellDef,
  VehicleMode,
} from '../types/map';

const MAP_DATA = rawMapData as HustMapData;
const HOLD_DURATION = 0.36;
const WALL_FACE_H = 38;
const UI_FONT = "'Be Vietnam Pro', 'Segoe UI', system-ui, sans-serif";
const TEXT_RES = typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 2) : 2;

interface NpcWalker {
  x: number;
  y: number;
  vx: number;
  vy: number;
  variant: number;
  label?: string;
  patrolAxis: 'x' | 'y';
  patrolOrigin: Point2D;
  patrolRange: number;
  animTimer: number;
  sprite?: Phaser.GameObjects.Image;
}

interface TrafficVehicle {
  x: number;
  y: number;
  dir: 'e' | 'w' | 'n' | 's';
  speed: number;
  kind: 'bus' | 'moto';
  variant: number;
  minBound: number;
  maxBound: number;
  sprite?: Phaser.GameObjects.Image;
}

export interface HudCallbacks {
  onStateChange: (snapshot: GameSnapshot) => void;
  onPromptChange: (prompt: string | null) => void;
  onToast: (message: string, tone?: 'info' | 'warn' | 'success') => void;
  onOpenElevator: (cabin: ElevatorCabinState) => void;
  onOpenQrGate: () => void;
  onOpenFullMap: () => void;
  onOpenDialogue: (npc: NpcDef) => void;
  onOpenPlaceInfo: (info: PlaceInfoEntry) => void;
  onOpenPoolGame: (config: PoolMatchConfig) => void;
  onOpenJournal: () => void;
  onOpenPhone: () => void;
  onOpenExam: (courseId?: ExamCourseId) => void;
  onMissionBanner: (payload: { badge: string; title: string; subtitle: string; tone: 'gold' | 'cyan' | 'danger' }) => void;
  getMinimapCanvas: () => HTMLCanvasElement | null;
}

const SAVE_STORAGE_KEY = 'hust_sandbox_save_v1';

export interface ExamStateSnapshot {
  records: Record<string, ExamRecord>;
  cpaSummary: ReturnType<typeof computeCpa>;
  knowledge: number;
  money: number;
  currentBuildingId: string | null;
  studyBuffActive: boolean;
  items: string[];
  scholarshipTierClaimed: number;
}

export interface PhoneStateSnapshot {
  storyChapter: number;
  messages: PhoneMessage[];
  activeDelivery: { job: DeliveryJobDef; remainingSec: number } | null;
  deliveriesCompleted: number;
  ownedBike: boolean;
  ownedMoto: boolean;
  hasRunningShoes: boolean;
  money: number;
  soundMuted: boolean;
  radioOn: boolean;
  isRaining: boolean;
}

export interface JournalStateSnapshot {
  flags: string[];
  items: string[];
  questSteps: Record<string, number>;
  easterEggs: string[];
  currentHour: number;
}

export interface GameSnapshot {
  mode: 'overworld' | 'interior';
  buildingId: EnterableBuildingId | null;
  buildingName: string;
  zoneName: string;
  floor: number;
  maxFloor: number;
  floorTitle: string;
  floorSubtitle: string;
  skybridgeTag?: string;
  money: number;
  stamina: number;
  maxStamina: number;
  knowledge: number;
  drl: number;
  gameMinutes: number;
  isRushHour: boolean;
  tqbQrUnlocked: boolean;
  alertStars: number;
  playerX: number;
  playerY: number;
  gpsTarget: { name: string; x: number; y: number } | null;
  elevators: ElevatorCabinState[];
  visitedCount: number;
  totalBuildings: number;
  questsCompleted: number;
  questsTotal: number;
  easterEggsFound: number;
  easterEggsTotal: number;
  activeQuestTitle: string | null;
  activeQuestStepText: string | null;
  isRaining: boolean;
  storyChapter: number;
  storyTitle: string;
  storyObjective: string;
  vehicleMode: VehicleMode;
  ownedBike: boolean;
  ownedMoto: boolean;
  unreadSmsCount: number;
  activeDelivery: { title: string; dropoffName: string; remainingSec: number; rewardMoney: number } | null;
  wantedCooldownPct: number;
  soundMuted: boolean;
  radioOn: boolean;
  cpa: number;
  examsPassed: number;
  examsTotal: number;
  minimapVisible: boolean;
  zenHud: boolean;
  studyBuffActive: boolean;
}

interface OverworldDropDef {
  id: string;
  flag: string;
  label: string;
  x: number;
  y: number;
  itemId?: string;
  moneyDelta?: number;
  knowledgeDelta?: number;
  drlDelta?: number;
  message: string;
  sprite?: Phaser.GameObjects.Image;
}

interface OutdoorStoryEntry {
  npc: NpcDef;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  questBadge?: Phaser.GameObjects.Text;
}

interface ActiveInteraction {
  kind: 'enter_building' | 'door' | 'stair' | 'elevator' | 'exit' | 'prop' | 'landmark' | 'npc' | 'drop';
  label: string;
  prompt: string;
  buildingId?: EnterableBuildingId;
  entranceId?: string;
  door?: DoorDef;
  stair?: StairwellDef;
  elevator?: ElevatorDoorDef;
  exit?: ExitDoorDef;
  prop?: InteractableProp;
  npc?: NpcDef;
  drop?: OverworldDropDef;
  buildingFeature?: BuildingFeature;
  landmarkId?: string;
  landmarkMsg?: string;
}

interface DoorState {
  isOpen: boolean;
  progress: number;
}

export class HustWorldScene extends Phaser.Scene {
  public readonly mapData: HustMapData = MAP_DATA;
  public readonly elevatorSystem = new ElevatorSystem();
  public readonly navigator = new FloorNavigator();
  public readonly soundSystem = new SoundSystem();

  private callbacks!: HudCallbacks;
  private overworldContainer!: Phaser.GameObjects.Container;
  private interiorContainer!: Phaser.GameObjects.Container;
  private playerSprite!: Phaser.GameObjects.Image;
  private holdRingGfx!: Phaser.GameObjects.Graphics;
  private nightOverlay!: Phaser.GameObjects.Rectangle;
  private lampGlowGfx!: Phaser.GameObjects.Graphics;
  private waterShimmerGfx!: Phaser.GameObjects.Graphics;
  private rainGfx!: Phaser.GameObjects.Graphics;
  private waterAnimTimer = 0;
  private weatherTimer = 55;
  private isRaining = false;
  private rainSeedOffset = 0;
  private gpsGraphic!: Phaser.GameObjects.Graphics;
  private storyBeaconGfx!: Phaser.GameObjects.Graphics;
  private guardFlashlight!: Phaser.GameObjects.Graphics;
  private interiorDynamicGfx!: Phaser.GameObjects.Graphics;
  private interiorLabelTexts: Map<string, Phaser.GameObjects.Text> = new Map();
  private proximityTag!: Phaser.GameObjects.Text;
  private lampCoords: Point2D[] = [];

  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
    Q: Phaser.Input.Keyboard.Key;
    C: Phaser.Input.Keyboard.Key;
    M: Phaser.Input.Keyboard.Key;
    I: Phaser.Input.Keyboard.Key;
    SHIFT: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
  };

  private playerX = MAP_DATA.meta.spawn[0];
  private playerY = MAP_DATA.meta.spawn[1];
  private overworldSavedPos: Point2D = [...MAP_DATA.meta.spawn];
  private playerRadius = 9;
  private walkAnimTimer = 0;
  private facingDir: 'down' | 'up' | 'left' | 'right' = 'down';

  private money = 1500000;
  private stamina = 100;
  private maxStamina = 100;
  private knowledge = 2;
  private drl = 65;
  private gameMinutes = 8 * 60 + 15;
  private tqbQrUnlocked = false;
  private alertStars = 0;
  private gpsTarget: { name: string; x: number; y: number } | null = null;
  private isTalking = false;
  private isClimbingFence = false;

  private currentInteraction: ActiveInteraction | null = null;
  private ridingCabinId: string | null = null;
  private npcs: NpcWalker[] = [];
  private trafficVehicles: TrafficVehicle[] = [];
  private outdoorStoryNpcs: NpcDef[] = [];
  private outdoorStoryEntries: OutdoorStoryEntry[] = [];
  private overworldDrops: OverworldDropDef[] = [];
  private hudSyncTimer = 0;
  private minimapTimer = 0;
  private interiorTransitionLock = false;
  private staminaRegenCooldown = 0;
  private secretKeyBuffer = '';

  // Quests, Inventory, Story Flags & Easter Eggs
  private flags: Set<string> = new Set();
  private items: Set<string> = new Set();
  private questSteps: Map<string, number> = new Map();
  private easterEggs: Set<string> = new Set();

  // GTA Storyline, Drivable Vehicles, Delivery Side-Gigs & Mobile Guard Chase
  private storyChapter = 1;
  private phoneMessages: PhoneMessage[] = [];
  private vehicleMode: VehicleMode = 'foot';
  private ownedBike = false;
  private ownedMoto = false;
  private hasRunningShoes = false;
  private deliveriesCompleted = 0;
  private activeDelivery: { job: DeliveryJobDef; remainingSec: number } | null = null;
  private chaseGuards: Array<{
    x: number;
    y: number;
    speed: number;
    animTimer: number;
    sprite: Phaser.GameObjects.Image;
    halo: Phaser.GameObjects.Arc;
  }> = [];
  private escapeTimer = 0;
  private readonly escapeDuration = 16;

  // Exam Season, CPA Transcript, Scholarships & Streamlined HUD Toggles
  private examRecords: Record<string, ExamRecord> = {};
  private scholarshipTierClaimed = 0;
  private minimapVisible = true;
  private zenHud = false;
  private studyBuffActive = false;

  // Performance caches & exploration save state
  private lastPromptText: string | null = '__init__';
  private lastGpsDrawKey = '';
  private lastNightKey = '';
  private minimapStaticCanvas: HTMLCanvasElement | null = null;
  private readonly minimapStaticScale = 0.25;
  private visitedBuildings: Set<string> = new Set();
  private readonly totalEnterableBuildings = MAP_DATA.buildings.filter((b) => Boolean(b.enterableId)).length;

  // Fixed integer gameplay zoom (NO zoom during gameplay!). Minimap has its own zoom!
  private readonly gameplayZoom = 1.0;
  private minimapZoom = 0.11;

  private holdPrimaryTime = 0;
  private holdPrimaryTriggered = false;
  private holdSecondaryTime = 0;
  private holdSecondaryTriggered = false;

  private doorStates: Map<string, DoorState> = new Map();
  private buildingGrid: Map<string, BuildingFeature[]> = new Map();
  private readonly gridCell = 360;

  constructor() {
    super('HustWorldScene');
  }

  public setCallbacks(cb: HudCallbacks): void {
    this.callbacks = cb;
  }

  public preload(): void {
    const buildingKeys = [
      'bld_tqb',
      'bld_c1',
      'bld_c7',
      'bld_d3d5',
      'bld_d35_wing',
      'bld_d3d5_bridge',
      'bld_b9',
      'bld_b1_soict',
      'bld_c2_hall',
      'bld_c_white_red',
      'bld_c10_louver',
      'bld_d6_d9',
      'bld_d8_modern',
      'bld_be_boi',
      'bld_lab_hall',
      'bld_alumni',
      'bld_sport_hall',
      'bld_hospital',
      'bld_shop_canteen',
      'bld_highlands',
      'bld_mixue',
      'bld_bakery',
      'bld_bookstore',
      'bld_winmart',
      'bld_shop_billiard',
      'bld_shop_cafe',
      'bld_shop_food',
      'bld_shop_photo',
      'bld_shop_tech',
      'bld_shop_house_a',
      'bld_shop_house_b',
      'bld_shophouse',
      'bld_parabol_gate',
      'prop_tdn_stone',
      'prop_tang_da',
    ];
    for (const k of buildingKeys) {
      this.load.image(k, `assets/buildings/${k}.png`);
    }
  }

  private makeSharpText(
    x: number,
    y: number,
    content: string,
    style: Phaser.Types.GameObjects.Text.TextStyle
  ): Phaser.GameObjects.Text {
    const txt = this.add.text(x, y, content, {
      fontFamily: UI_FONT,
      padding: { x: 8, y: 4 },
      ...style,
    });
    txt.setResolution(TEXT_RES);
    return txt;
  }

  public create(): void {
    this.loadProgress();
    buildPixelArtAtlas(this);
    this.buildStaticMinimapCache();
    this.buildSpatialGrid();
    this.initAmbientNpcs();
    this.initOutdoorStoryNpcs();
    this.initOverworldDrops();

    this.overworldContainer = this.add.container(0, 0);
    this.interiorContainer = this.add.container(0, 0);
    this.interiorContainer.setVisible(false);

    this.drawOverworldStatic();
    this.initTrafficVehicles();

    this.waterShimmerGfx = this.add.graphics().setDepth(9);
    this.overworldContainer.add(this.waterShimmerGfx);

    this.rainGfx = this.add.graphics().setDepth(8580);
    this.overworldContainer.add(this.rainGfx);

    this.gpsGraphic = this.add.graphics().setDepth(45);
    this.overworldContainer.add(this.gpsGraphic);

    this.storyBeaconGfx = this.add.graphics().setDepth(44);
    this.overworldContainer.add(this.storyBeaconGfx);

    this.guardFlashlight = this.add.graphics().setDepth(7800);
    this.overworldContainer.add(this.guardFlashlight);

    this.lampGlowGfx = this.add.graphics().setDepth(8600);
    this.overworldContainer.add(this.lampGlowGfx);

    // Full-red HUST IT1 Protagonist sprite (crisp 1:1 32x48 pixel art, Y-sorted with buildings!)
    this.playerSprite = this.add.image(this.playerX, this.playerY, 'player_down_0');
    this.playerSprite.setOrigin(0.5, 0.9);
    this.playerSprite.setScale(1.0);
    this.playerSprite.setDepth(this.playerY);

    // Floating crisp proximity nameplate for nearby shops/buildings
    this.proximityTag = this.makeSharpText(this.playerX, this.playerY - 60, '', {
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#fef9c3',
      backgroundColor: '#1e1b24ee',
      padding: { x: 9, y: 4 },
    })
      .setOrigin(0.5)
      .setDepth(8900)
      .setVisible(false);

    this.holdRingGfx = this.add.graphics().setDepth(9000);

    this.nightOverlay = this.add.rectangle(
      this.mapData.meta.width / 2,
      this.mapData.meta.height / 2,
      this.mapData.meta.width + 1600,
      this.mapData.meta.height + 1600,
      0x081024,
      0
    );
    this.nightOverlay.setDepth(8500);

    // Lock gameplay camera zoom strictly to 1.0 (zooming is ONLY allowed in Minimap / HUSTMap!)
    this.cameras.main.setBounds(0, 0, this.mapData.meta.width, this.mapData.meta.height);
    this.cameras.main.startFollow(this.playerSprite, true, 0.14, 0.14);
    this.cameras.main.setZoom(this.gameplayZoom);

    this.setupKeyboard();
    this.seedInitialStoryState();
    this.checkStoryProgression();
    this.emitHudSnapshot();
    this.callbacks?.onToast(
      'Chào mừng đến Cổng Parabol ĐH Bách khoa Hà Nội! Theo dõi mục tiêu GTA phía trên hoặc mở Điện thoại eHUST [P]!',
      'info'
    );
  }

  private setupKeyboard(): void {
    const kb = this.input.keyboard!;
    this.keys = {
      W: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      E: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      Q: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
      C: kb.addKey(Phaser.Input.Keyboard.KeyCodes.C),
      M: kb.addKey(Phaser.Input.Keyboard.KeyCodes.M),
      I: kb.addKey(Phaser.Input.Keyboard.KeyCodes.I),
      SHIFT: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      SPACE: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
    };

    kb.on('keydown-E', () => {
      if (this.isUiBlocked()) return;
      if (this.currentInteraction?.kind === 'npc' && this.currentInteraction.npc) {
        this.startDialogue(this.currentInteraction.npc);
      } else if (this.currentInteraction?.kind === 'drop') {
        this.handlePrimaryAction();
      } else if (this.currentInteraction?.kind === 'prop' && this.currentInteraction.prop?.kind === 'billiard_table') {
        this.openPoolForProp(this.currentInteraction.prop);
      }
    });
    kb.on('keydown-C', () => {
      if (!this.isUiBlocked()) this.handleClimbOrSneakAction();
    });
    kb.on('keydown-M', () => {
      if (!this.isUiBlocked()) this.callbacks?.onOpenFullMap();
    });
    kb.on('keydown-I', () => {
      if (!this.isUiBlocked()) this.openActivePlaceInfo();
    });
    kb.on('keydown-J', (e: KeyboardEvent) => {
      if (!e.repeat && !this.isUiBlocked()) this.callbacks?.onOpenJournal();
    });
    kb.on('keydown-P', (e: KeyboardEvent) => {
      if (!e.repeat && !this.isUiBlocked()) this.callbacks?.onOpenPhone();
    });
    kb.on('keydown-F', (e: KeyboardEvent) => {
      if (!e.repeat && !this.isUiBlocked()) this.cycleVehicleMode();
    });
    kb.on('keydown-H', (e: KeyboardEvent) => {
      if (!e.repeat && !this.isUiBlocked()) this.honkVehicleHorn();
    });
    kb.on('keydown-N', (e: KeyboardEvent) => {
      if (!e.repeat && !this.isUiBlocked()) this.toggleMinimapVisible();
    });
    kb.on('keydown-K', (e: KeyboardEvent) => {
      if (!e.repeat && !this.isUiBlocked()) this.callbacks?.onOpenExam();
    });
    kb.on('keydown-V', (e: KeyboardEvent) => {
      if (!e.repeat && !this.isUiBlocked()) this.toggleZenHud();
    });
    kb.on('keydown', (event: KeyboardEvent) => {
      if (this.isUiBlocked()) return;
      if (/^[0-9]$/.test(event.key)) {
        this.secretKeyBuffer = (this.secretKeyBuffer + event.key).slice(-4);
        if (this.secretKeyBuffer === '1956') {
          this.trigger1956Secret();
        }
      }
    });
  }

  private isUiBlocked(): boolean {
    if (this.isTalking || this.isClimbingFence) return true;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return true;
    return Boolean(document.querySelector('dialog[open]'));
  }

  private buildSpatialGrid(): void {
    for (const b of this.mapData.buildings) {
      const [minX, minY, maxX, maxY] = b.bounds;
      const cx0 = Math.floor(minX / this.gridCell);
      const cy0 = Math.floor(minY / this.gridCell);
      const cx1 = Math.floor(maxX / this.gridCell);
      const cy1 = Math.floor(maxY / this.gridCell);
      for (let gx = cx0; gx <= cx1; gx++) {
        for (let gy = cy0; gy <= cy1; gy++) {
          const key = `${gx},${gy}`;
          let arr = this.buildingGrid.get(key);
          if (!arr) {
            arr = [];
            this.buildingGrid.set(key, arr);
          }
          arr.push(b);
        }
      }
    }
  }

  private initAmbientNpcs(): void {
    const strollRoutes: Array<{ x: number; y: number; axis: 'x' | 'y'; range: number; speed: number; variant: number }> = [
      { x: 1180, y: 1690, axis: 'x', range: 190, speed: 34, variant: 0 },
      { x: 1455, y: 800, axis: 'x', range: 150, speed: 30, variant: 1 },
      { x: 1695, y: 1120, axis: 'y', range: 160, speed: 32, variant: 2 },
      { x: 1475, y: 1995, axis: 'x', range: 155, speed: 30, variant: 0 },
      { x: 2145, y: 1320, axis: 'y', range: 180, speed: 34, variant: 1 },
      { x: 2380, y: 1690, axis: 'x', range: 140, speed: 28, variant: 2 },
      { x: 2380, y: 2060, axis: 'x', range: 140, speed: 30, variant: 0 },
      { x: 2830, y: 1620, axis: 'y', range: 200, speed: 35, variant: 1 },
      { x: 3495, y: 1085, axis: 'x', range: 135, speed: 28, variant: 2 },
      { x: 3760, y: 1880, axis: 'y', range: 195, speed: 34, variant: 0 },
      { x: 3020, y: 3355, axis: 'x', range: 210, speed: 32, variant: 1 },
      { x: 1860, y: 3355, axis: 'x', range: 210, speed: 34, variant: 2 },
      { x: 515, y: 1690, axis: 'y', range: 210, speed: 30, variant: 0 },
      // Extra Hanoi campus & street life pedestrians
      { x: 1455, y: 420, axis: 'x', range: 160, speed: 29, variant: 1 },
      { x: 1925, y: 1940, axis: 'x', range: 140, speed: 28, variant: 0 },
      { x: 1680, y: 2220, axis: 'y', range: 150, speed: 31, variant: 2 },
      { x: 2760, y: 2120, axis: 'y', range: 180, speed: 33, variant: 0 },
      { x: 3120, y: 1755, axis: 'x', range: 160, speed: 32, variant: 1 },
      { x: 3220, y: 2345, axis: 'x', range: 170, speed: 30, variant: 2 },
      { x: 3120, y: 1120, axis: 'x', range: 140, speed: 28, variant: 0 },
      { x: 2450, y: 3355, axis: 'x', range: 185, speed: 34, variant: 1 },
      { x: 1180, y: 3355, axis: 'x', range: 190, speed: 31, variant: 2 },
    ];

    for (const r of strollRoutes) {
      this.npcs.push({
        x: r.x,
        y: r.y,
        vx: r.axis === 'x' ? r.speed : 0,
        vy: r.axis === 'y' ? r.speed : 0,
        variant: r.variant,
        patrolAxis: r.axis,
        patrolOrigin: [r.x, r.y],
        patrolRange: r.range,
        animTimer: Math.random() * 4,
      });
    }

    // Iconic KTX B9 Night Guard patrolling behind the back fence!
    const fence = this.mapData.landmarks.find((l) => l.id === 'fence_b9');
    if (fence) {
      this.npcs.push({
        x: fence.x - 110,
        y: fence.y - 24,
        vx: 44,
        vy: 0,
        variant: 3,
        label: 'Bảo vệ B9',
        patrolAxis: 'x',
        patrolOrigin: [fence.x, fence.y - 24],
        patrolRange: 170,
        animTimer: 0,
      });
    }
  }

  private initOutdoorStoryNpcs(): void {
    this.outdoorStoryNpcs = [];
    for (const item of OUTDOOR_NPCS) {
      let rawX = item.x ?? 0;
      let rawY = item.y ?? 0;
      if (item.landmarkId) {
        const lm = this.mapData.landmarks.find((l) => l.id === item.landmarkId);
        if (!lm) continue;
        rawX = lm.x + (item.offsetX ?? 0);
        rawY = lm.y + (item.offsetY ?? 0);
      }
      const [sx, sy] = this.findSafeOverworldPos(rawX, rawY);
      this.outdoorStoryNpcs.push({
        ...item.npc,
        x: sx,
        y: sy,
      });
    }
  }

  private initOverworldDrops(): void {
    const specs: Array<Omit<OverworldDropDef, 'x' | 'y'> & { rawX: number; rawY: number }> = [
      {
        id: 'drop_the_sv',
        flag: 'picked_drop_the_sv',
        label: 'Thẻ Sinh viên rơi (C1)',
        rawX: 1560,
        rawY: 860,
        itemId: 'the_sv_roi',
        message: '🪪 Nhặt được Thẻ Sinh viên Nguyễn Minh Quân (K70 - EE2)! Mang nộp Phòng CTSV Nhà C1 (Tầng 3) nhé.',
      },
      {
        id: 'drop_fourier',
        flag: 'picked_drop_fourier',
        label: 'Tờ Công thức Chuỗi Fourier (D3–D5)',
        rawX: 2315,
        rawY: 2005,
        itemId: 'to_cong_thuc_bay',
        knowledgeDelta: 2,
        message: '📄 Nhặt được Tờ Công thức Chuỗi Fourier viết tay cực nét trước D3–D5! (+2 Kiến thức)',
      },
      {
        id: 'drop_phoenix_coin',
        flag: 'picked_drop_phoenix',
        label: 'Bí mật Gốc Phượng Sân C1',
        rawX: 1345,
        rawY: 765,
        moneyDelta: 50000,
        drlDelta: 1,
        message: '✨ Nhặt được Huy hiệu Kỷ niệm "HUST 1956" & tờ 50.000đ dưới gốc phượng C1! Gợi ý mật mã: 1-9-5-6 (+50.000đ, +1 ĐRL)',
      },
    ];
    this.overworldDrops = specs.map((s) => {
      const [sx, sy] = this.findSafeOverworldPos(s.rawX, s.rawY);
      return {
        id: s.id,
        flag: s.flag,
        label: s.label,
        x: sx,
        y: sy,
        itemId: s.itemId,
        moneyDelta: s.moneyDelta,
        knowledgeDelta: s.knowledgeDelta,
        drlDelta: s.drlDelta,
        message: s.message,
      };
    });
  }

  // =========================================================================
  // UNIFIED 3/4 ORTHOGRAPHIC PIXEL-ART OVERWORLD RENDERER
  // (Zero raw polygon extrusions, zero empty grey voids, true Y-sorting!)
  // =========================================================================
  private drawOverworldStatic(): void {
    const W = this.mapData.meta.width;
    const H = this.mapData.meta.height;

    // 1. Lush natural grass base across world
    const baseGrass = this.add.tileSprite(W / 2, H / 2, W, H, 'tile_grass').setDepth(0);
    this.overworldContainer.add(baseGrass);

    // 2. Paved plazas, raised sidewalks with granite curbs, courtyards & park strips
    const curbGfx = this.add.graphics().setDepth(3);
    for (const s of this.mapData.surfaces ?? []) {
      if (s.kind === 'park') {
        const parkTint = this.add.rectangle(s.x + s.w / 2, s.y + s.h / 2, s.w, s.h, 0x3b632c, 0.22).setDepth(1);
        this.overworldContainer.add(parkTint);
        continue;
      }
      const tileKey = s.kind === 'plaza' ? 'tile_paving' : 'tile_sidewalk';
      const ts = this.add.tileSprite(s.x + s.w / 2, s.y + s.h / 2, s.w, s.h, tileKey).setDepth(2);
      this.overworldContainer.add(ts);

      if (s.curb) {
        // Subtle 3/4 raised granite curb bevel
        curbGfx.fillStyle(0x28221e, 0.16);
        curbGfx.fillRect(s.x, s.y + s.h, s.w, 4);
        curbGfx.lineStyle(3, 0x7a746c, 0.85);
        curbGfx.strokeRect(s.x, s.y, s.w, s.h);
        curbGfx.lineStyle(2, 0xe8e2d5, 0.8);
        curbGfx.lineBetween(s.x + 1, s.y + 1, s.x + s.w - 1, s.y + 1);
      }
    }
    this.overworldContainer.add(curbGfx);

    // 3. Leisure zones (Sân vận động Bách Khoa with terracotta oval track & striped pitch!)
    const groundGfx = this.add.graphics().setDepth(5);
    for (const l of this.mapData.leisures) {
      if (l.kind === 'stadium') {
        const xs = l.polygon.map((p) => p[0]);
        const ys = l.polygon.map((p) => p[1]);
        const x0 = Math.min(...xs);
        const y0 = Math.min(...ys);
        const sw = Math.max(...xs) - x0;
        const sh = Math.max(...ys) - y0;

        // Concrete outer stadium apron
        groundGfx.fillStyle(0x9e978c, 1);
        groundGfx.fillRoundedRect(x0 - 10, y0 - 10, sw + 20, sh + 20, 48);
        groundGfx.lineStyle(3, 0x4b4640, 0.9);
        groundGfx.strokeRoundedRect(x0 - 10, y0 - 10, sw + 20, sh + 20, 48);

        // Terracotta running track oval + lane lines
        groundGfx.fillStyle(0xa8503c, 1);
        groundGfx.fillRoundedRect(x0, y0, sw, sh, 120);
        groundGfx.lineStyle(2, 0xe5c8b6, 0.45);
        groundGfx.strokeRoundedRect(x0 + 16, y0 + 16, sw - 32, sh - 32, 108);
        groundGfx.strokeRoundedRect(x0 + 34, y0 + 34, sw - 68, sh - 68, 94);

        // Mowed striped football pitch
        const px0 = x0 + 68;
        const py0 = y0 + 58;
        const pw = sw - 136;
        const ph = sh - 116;
        const stripes = 10;
        const stripeW = pw / stripes;
        for (let i = 0; i < stripes; i++) {
          groundGfx.fillStyle(i % 2 === 0 ? 0x4f913d : 0x5ba146, 1);
          groundGfx.fillRect(px0 + i * stripeW, py0, stripeW + 1, ph);
        }
        // Crisp white pitch lines, center circle & penalty boxes
        groundGfx.lineStyle(3, 0xf8fafc, 0.88);
        groundGfx.strokeRect(px0, py0, pw, ph);
        groundGfx.lineBetween(px0 + pw / 2, py0, px0 + pw / 2, py0 + ph);
        groundGfx.strokeCircle(px0 + pw / 2, py0 + ph / 2, 54);
        groundGfx.strokeRect(px0, py0 + ph * 0.25, 84, ph * 0.5);
        groundGfx.strokeRect(px0 + pw - 84, py0 + ph * 0.25, 84, ph * 0.5);
        // North Bleachers (Khán đài A)
        groundGfx.fillStyle(0xb6afa4, 1);
        groundGfx.fillRoundedRect(x0 + 180, y0 - 22, sw - 360, 26, 4);
        groundGfx.fillStyle(0xaa1d2b, 0.9);
        groundGfx.fillRect(x0 + 190, y0 - 18, sw - 380, 6);
        groundGfx.fillStyle(0xe2ddd2, 1);
        groundGfx.fillRect(x0 + 190, y0 - 9, sw - 380, 5);
      }
    }

    // 4. Hồ Tiền — Stone Embankment + Shimmering Tiled Water
    for (const w of this.mapData.waters) {
      const xs = w.polygon.map((p) => p[0]);
      const ys = w.polygon.map((p) => p[1]);
      const x0 = Math.min(...xs);
      const y0 = Math.min(...ys);
      const ww = Math.max(...xs) - x0;
      const wh = Math.max(...ys) - y0;

      // Stone embankment border + visible 3/4 north inner wall lip
      groundGfx.fillStyle(0x9b9488, 1);
      groundGfx.fillRoundedRect(x0 - 12, y0 - 12, ww + 24, wh + 24, 14);
      groundGfx.lineStyle(3, 0x3b3530, 0.85);
      groundGfx.strokeRoundedRect(x0 - 12, y0 - 12, ww + 24, wh + 24, 14);

      const waterTile = this.add.tileSprite(x0 + ww / 2, y0 + wh / 2, ww, wh, 'tile_water').setDepth(6);
      this.overworldContainer.add(waterTile);

      const rimGfx = this.add.graphics().setDepth(7);
      // 3/4 shadowed inner stone embankment along top rim
      rimGfx.fillStyle(0x6e685f, 1);
      rimGfx.fillRect(x0, y0, ww, 10);
      rimGfx.fillStyle(0x1b4965, 0.35);
      rimGfx.fillRect(x0, y0 + 10, ww, 8);
      rimGfx.lineStyle(2, 0x9ad7ec, 0.5);
      rimGfx.strokeRect(x0 + 2, y0 + 11, ww - 4, wh - 13);
      this.overworldContainer.add(rimGfx);
    }

    // 5. Realistic Hanoi Asphalt Streets with Curbs, Medians, Lane Markings & Crosswalks
    const roadStyles: Record<string, { width: number; color: number; curb: number; median?: boolean }> = {
      footway: { width: 28, color: 0xbcb3a4, curb: 0x877e70 },
      service: { width: 44, color: 0x626872, curb: 0x3e424a },
      residential: { width: 58, color: 0x525761, curb: 0x353941 },
      tertiary: { width: 78, color: 0x484d57, curb: 0x2d3139 },
      secondary: { width: 108, color: 0x414650, curb: 0x282c34 },
      primary: { width: 140, color: 0x3b4049, curb: 0x23272e, median: true },
    };

    const sortedRoads = [...this.mapData.roads].sort(
      (a, b) => (roadStyles[a.highway]?.width ?? 30) - (roadStyles[b.highway]?.width ?? 30)
    );

    for (const r of sortedRoads) {
      const st = roadStyles[r.highway] ?? roadStyles.service;
      groundGfx.lineStyle(st.width + 8, st.curb, 1);
      this.strokePath(groundGfx, r.points);
    }
    for (const r of sortedRoads) {
      const st = roadStyles[r.highway] ?? roadStyles.service;
      groundGfx.lineStyle(st.width, st.color, 1);
      this.strokePath(groundGfx, r.points);
    }
    // Subtle asphalt center dividers & primary boulevard double-yellow median
    for (const r of sortedRoads) {
      const st = roadStyles[r.highway];
      if (!st) continue;
      if (st.median) {
        groundGfx.lineStyle(6, 0xd4a438, 0.78);
        this.strokePath(groundGfx, r.points);
        groundGfx.lineStyle(2, 0x3b4049, 1);
        this.strokePath(groundGfx, r.points);
      } else if (r.highway === 'secondary' || r.highway === 'tertiary') {
        groundGfx.lineStyle(3, 0xe8ecf2, 0.58);
        this.strokeDashedPath(groundGfx, r.points, 28, 22);
      }
    }

    // Zebra Crosswalks at intersections
    for (const cw of this.mapData.crosswalks ?? []) {
      groundGfx.fillStyle(0xeef2f6, 0.76);
      if (cw.orientation === 'horizontal') {
        for (let sx = cw.x + 6; sx < cw.x + cw.w - 6; sx += 16) {
          groundGfx.fillRect(sx, cw.y + 2, 9, cw.h - 4);
        }
      } else {
        for (let sy = cw.y + 6; sy < cw.y + cw.h - 6; sy += 16) {
          groundGfx.fillRect(cw.x + 2, sy, cw.w - 4, 9);
        }
      }
    }

    // White intersection stop-bars, painted motorbike parking stalls & roadside drains
    groundGfx.fillStyle(0xf8fafc, 0.65);
    const stopBars: Array<[number, number, number, number]> = [
      [594, 300, 62, 4], [770, 152, 4, 62],
      [2780, 1638, 48, 4], [2780, 1742, 48, 4], [2902, 1636, 4, 50],
      [2780, 3172, 48, 4], [2902, 3228, 4, 50],
    ];
    for (const [bx, by, bw, bh] of stopBars) {
      groundGfx.fillRect(bx, by, bw, bh);
    }

    // Motorbike parking bay painted lines inside C7, D3-D5, D7-D9, C5, C9, B1
    const parkingBays: Array<[number, number, number, number]> = [
      [2225, 2018, 295, 90], [2582, 1218, 140, 318], [1772, 2310, 305, 62],
      [1762, 1375, 265, 46], [882, 1158, 245, 105], [3310, 1812, 325, 76],
    ];
    groundGfx.lineStyle(2, 0xf8fafc, 0.42);
    for (const [px0, py0, pw, ph] of parkingBays) {
      groundGfx.strokeRect(px0, py0, pw, ph);
      for (let sx = px0 + 28; sx < px0 + pw - 16; sx += 28) {
        groundGfx.lineBetween(sx, py0 + 6, sx, py0 + Math.min(26, ph * 0.35));
      }
    }

    // Roadside storm drain grates along major streets
    groundGfx.fillStyle(0x1f2937, 0.72);
    for (let x = 220; x < this.mapData.meta.width - 200; x += 260) {
      groundGfx.fillRect(x, 280, 16, 6);
      groundGfx.fillRect(x + 90, 3328, 16, 6);
    }
    for (let y = 420; y < this.mapData.meta.height - 220; y += 280) {
      groundGfx.fillRect(722, y, 6, 16);
      groundGfx.fillRect(2874, y, 6, 16);
    }

    this.overworldContainer.add(groundGfx);

    // 6. Campus & Hospital Wrought-Iron Perimeter Fences + KTX B9 Broken-Bar Hole
    const fenceGfx = this.add.graphics().setDepth(18);
    for (const f of this.mapData.fences ?? []) {
      const isHoriz = Math.abs(f.x2 - f.x1) >= Math.abs(f.y2 - f.y1);
      const baseCol = f.style === 'hospital' ? 0xcad4de : f.style === 'park' ? 0x3e6638 : 0xb5644a;
      if (isHoriz) {
        const x0 = Math.min(f.x1, f.x2);
        const w = Math.abs(f.x2 - f.x1);
        fenceGfx.fillStyle(baseCol, 1);
        fenceGfx.fillRect(x0, f.y1 - 4, w, 9);
        fenceGfx.lineStyle(2, 0x2b1e19, 0.9);
        fenceGfx.strokeRect(x0, f.y1 - 4, w, 9);
        fenceGfx.lineStyle(2, 0x2d333b, 0.95);
        fenceGfx.lineBetween(x0, f.y1 - 13, x0 + w, f.y1 - 13);
        for (let fx = x0; fx <= x0 + w; fx += 14) {
          fenceGfx.lineBetween(fx, f.y1 - 16, fx, f.y1 - 3);
        }
        for (const pxEnd of [x0, x0 + w]) {
          fenceGfx.fillStyle(baseCol, 1);
          fenceGfx.fillRect(pxEnd - 5, f.y1 - 16, 10, 20);
          fenceGfx.fillStyle(0xf1e7d6, 1);
          fenceGfx.fillRect(pxEnd - 6, f.y1 - 18, 12, 4);
        }
      } else {
        const y0 = Math.min(f.y1, f.y2);
        const h = Math.abs(f.y2 - f.y1);
        fenceGfx.fillStyle(baseCol, 1);
        fenceGfx.fillRect(f.x1 - 4, y0, 9, h);
        fenceGfx.lineStyle(2, 0x2b1e19, 0.9);
        fenceGfx.strokeRect(f.x1 - 4, y0, 9, h);
        fenceGfx.lineStyle(2, 0x2d333b, 0.95);
        for (let fy = y0; fy <= y0 + h; fy += 18) {
          fenceGfx.lineBetween(f.x1 - 3, fy, f.x1 + 3, fy);
        }
        for (const pyEnd of [y0, y0 + h]) {
          fenceGfx.fillStyle(baseCol, 1);
          fenceGfx.fillRect(f.x1 - 6, pyEnd - 6, 12, 12);
          fenceGfx.fillStyle(0xf1e7d6, 1);
          fenceGfx.fillRect(f.x1 - 7, pyEnd - 8, 14, 3);
        }
      }
    }
    this.overworldContainer.add(fenceGfx);

    // 7. Ground Contact Shadows + Glowing Welcome Entrance Doormats
    const shadowGfx = this.add.graphics().setDepth(22);
    const matGfx = this.add.graphics().setDepth(25);

    for (const b of this.mapData.buildings) {
      const [minX, minY, maxX, maxY] = b.bounds;
      // Soft grounded contact shadow cast bottom-right
      shadowGfx.fillStyle(0x1f1714, 0.24);
      shadowGfx.fillRoundedRect(minX + 10, minY + 12, maxX - minX + 6, maxY - minY + 4, 6);

      if (b.entrance) {
        const [ex, ey] = b.entrance;
        const isFlagship = ['tqb', 'd3_d5', 'c7', 'b9', 'c1', 'phu_ky'].includes(b.enterableId ?? '');
        matGfx.fillStyle(isFlagship ? 0xfbbf24 : 0x38bdf8, isFlagship ? 0.34 : 0.22);
        matGfx.fillCircle(ex, ey, isFlagship ? 22 : 16);
        matGfx.fillStyle(isFlagship ? 0xaa1d2b : 0x475569, 1);
        matGfx.fillRoundedRect(ex - 13, ey - 7, 26, 14, 3);
        matGfx.lineStyle(2, isFlagship ? 0xfef08a : 0xe2e8f0, 0.95);
        matGfx.strokeRoundedRect(ex - 13, ey - 7, 26, 14, 3);
      }
    }

    // Visual KTX B9 Broken Iron-Bar Hole (Lỗ hổng song sắt KTX B9!)
    const fenceLm = this.mapData.landmarks.find((l) => l.id === 'fence_b9');
    if (fenceLm) {
      matGfx.fillStyle(0xa88f6c, 0.72);
      matGfx.fillRoundedRect(fenceLm.x - 16, fenceLm.y - 26, 32, 52, 8);
      matGfx.lineStyle(3, 0x1e293b, 1);
      matGfx.lineBetween(fenceLm.x - 22, fenceLm.y - 16, fenceLm.x - 12, fenceLm.y - 6);
      matGfx.lineBetween(fenceLm.x + 22, fenceLm.y - 16, fenceLm.x + 12, fenceLm.y - 6);
      matGfx.lineStyle(3, 0xf59e0b, 0.95);
      matGfx.strokeRoundedRect(fenceLm.x - 28, fenceLm.y - 18, 56, 36, 6);
    }

    this.overworldContainer.add([shadowGfx, matGfx]);

    // 8. ALL Y-SORTED WORLD OBJECTS (Buildings, Trees, Props, Gates, Monuments, NPCs!)
    // Added directly to scene (not Container) or kept in a dedicated overworld visibility list so Phaser depth Y-sorting works seamlessly with the Player!
    // NOTE: Keeping them in overworldContainer with a container doesn't allow player sprite depth interleaving unless player is inside overworldContainer OR overworld objects live on scene.
    // Let's place playerSprite INSIDE overworldContainer during overworld, OR better: keep Y-sorted objects on the scene and toggle visibility via a dedicated array!
    // Wait: let's add them to overworldContainer AND sort dynamically? No — Phaser's built-in depth sorting on scene is O(N log N) native and effortless if we track overworldSceneObjs!
    // Even cleaner: keep static ground inside `overworldContainer`, and put all Y-sorted sprites directly on the scene tracked in `overworldDepthObjs` so `playerSprite.setDepth(this.playerY)` interleaves with EVERY building, tree, gate, and NPC at 60fps!

    this.lampCoords = [];
    for (const tree of this.mapData.trees) {
      const key = tree.kind === 'bush' ? 'tree_bush' : tree.kind === 'flamboyant' ? 'tree_flamboyant' : 'tree_big';
      const spr = this.add.image(tree.x, tree.y, key).setOrigin(0.5, 0.88).setDepth(tree.y);
      this.overworldDepthObjs.push(spr);
    }
    for (const prop of this.mapData.outdoorProps) {
      const key = `prop_${prop.kind}`;
      if (prop.kind === 'lamp') this.lampCoords.push([prop.x, prop.y]);
      if (this.textures.exists(key)) {
        const spr = this.add.image(prop.x, prop.y, key).setOrigin(0.5, 0.86).setDepth(prop.y);
        this.overworldDepthObjs.push(spr);
      }
    }

    // Ambient walking NPC sprites (true animated pixel-art pedestrians!)
    for (const npc of this.npcs) {
      const spr = this.add
        .image(npc.x, npc.y, `walker_${npc.variant}_down_0`)
        .setOrigin(0.5, 0.9)
        .setDepth(npc.y);
      npc.sprite = spr;
      this.overworldDepthObjs.push(spr);
    }

    // Outdoor Story NPCs (Time-aware + Quest markers!)
    this.outdoorStoryEntries = [];
    for (const npc of this.outdoorStoryNpcs) {
      const spr = this.add.image(npc.x, npc.y, `npc_${npc.spriteKind}`).setOrigin(0.5, 0.9).setDepth(npc.y);
      const lbl = this.makeSharpText(npc.x, npc.y - 52, `${npc.name} 💬`, {
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#fef08a',
        backgroundColor: '#1e1b24e6',
        padding: { x: 7, y: 3 },
      })
        .setOrigin(0.5)
        .setDepth(7000);
      let questBadge: Phaser.GameObjects.Text | undefined;
      if (npc.questId) {
        questBadge = this.makeSharpText(npc.x + lbl.width / 2 + 12, npc.y - 52, '!', {
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#facc15',
          backgroundColor: '#7f1d1dee',
          padding: { x: 5, y: 2 },
        })
          .setOrigin(0.5)
          .setDepth(7010);
        this.overworldDepthObjs.push(questBadge);
      }
      this.outdoorStoryEntries.push({ npc, sprite: spr, label: lbl, questBadge });
      this.overworldDepthObjs.push(spr, lbl);
    }

    // Hidden Overworld Collectible Drops
    for (const drop of this.overworldDrops) {
      if (this.textures.exists('prop_sparkle_drop')) {
        const spr = this.add.image(drop.x, drop.y, 'prop_sparkle_drop').setOrigin(0.5, 0.5).setDepth(drop.y);
        drop.sprite = spr;
        this.overworldDepthObjs.push(spr);
      }
    }
    this.updateOutdoorNpcVisibility();

    // 100% Unified Orthographic 3/4 Buildings!
    for (const b of this.mapData.buildings) {
      const [minX, , maxX, maxY] = b.bounds;
      const bw = maxX - minX;
      const sk = b.spriteKey && this.textures.exists(b.spriteKey) ? b.spriteKey : 'bld_shophouse';
      const tex = this.textures.get(sk).getSourceImage() as HTMLImageElement;
      const scale = bw / tex.width;
      const spr = this.add.image(b.center[0], maxY + 6, sk);
      spr.setOrigin(0.5, 0.97);
      spr.setScale(scale);
      spr.setDepth(maxY + 2);
      this.overworldDepthObjs.push(spr);
    }

    // Iconic Monuments & Gates (Clean orthographic 3/4, off roadway!)
    const parabol = this.mapData.landmarks.find((l) => l.id === 'gate_parabol');
    if (parabol && this.textures.exists('bld_parabol_gate')) {
      const gateSpr = this.add
        .image(parabol.x, parabol.y + 4, 'bld_parabol_gate')
        .setOrigin(0.5, 0.9)
        .setScale(0.86)
        .setDepth(parabol.y + 4);
      this.overworldDepthObjs.push(gateSpr);
    }
    const tdnStone = this.mapData.landmarks.find((l) => l.id === 'gate_tdn');
    if (tdnStone && this.textures.exists('prop_tdn_stone')) {
      const stoneSpr = this.add
        .image(tdnStone.x, tdnStone.y + 6, 'prop_tdn_stone')
        .setOrigin(0.5, 0.88)
        .setScale(0.76)
        .setDepth(tdnStone.y + 6);
      this.overworldDepthObjs.push(stoneSpr);
    }
    const tangDa = this.mapData.landmarks.find((l) => l.id === 'tang_da_nha_nam');
    if (tangDa && this.textures.exists('prop_tang_da')) {
      const rockSpr = this.add
        .image(tangDa.x, tangDa.y + 6, 'prop_tang_da')
        .setOrigin(0.5, 0.88)
        .setScale(0.74)
        .setDepth(tangDa.y + 6);
      this.overworldDepthObjs.push(rockSpr);
    }

    // 9. CRISP, NON-OVERLAPPING ARCHITECTURAL & STREET SIGNAGE
    const placedLabels: Rect[] = [];
    const tryAddLabel = (
      x: number,
      y: number,
      text: string,
      style: Phaser.Types.GameObjects.Text.TextStyle,
      depth = 7100,
      force = false
    ) => {
      const approxW = text.length * 7.2 + 18;
      const approxH = 26;
      const box: Rect = { x: x - approxW / 2, y: y - approxH / 2, w: approxW, h: approxH };
      if (!force) {
        for (const p of placedLabels) {
          if (box.x < p.x + p.w + 8 && box.x + box.w + 8 > p.x && box.y < p.y + p.h + 6 && box.y + box.h + 6 > p.y) {
            return;
          }
        }
      }
      placedLabels.push(box);
      const t = this.makeSharpText(x, y, text, style).setOrigin(0.5).setDepth(depth);
      this.overworldDepthObjs.push(t);
    };

    // Major Campus & District Buildings (clean flagship badges; small street shops show on proximity tag!)
    const flagshipIds = new Set(['tqb', 'c1', 'd3_d5', 'c7', 'b9', 'phu_ky']);
    const featuredKeywords = [
      'Nhà B1',
      'Tòa nhà C2',
      'Nhà C3',
      'Nhà C4',
      'Nhà C5',
      'Nhà C9',
      'Nhà C10',
      'HiTech',
      'Nhà D2A',
      'Giảng đường D6',
      'Giảng đường D7',
      'Giảng đường D8',
      'Giảng đường D9',
      'Trung tâm Việt Đức',
      'Cựu sinh viên',
      'Nhà H1',
      'Nhà thi đấu',
      'Bể bơi',
      'Nhà TC',
      'Căng tin B5-9',
      'Khoa Khám bệnh',
      'Highlands Coffee Bách Khoa',
      'ADCBook',
      'Ký túc xá B6',
      'Ký túc xá B7',
      'KTX B7bis',
      'KTX B8',
      'Ký túc xá A3',
      'Nhà khách Bách Khoa',
    ];

    for (const b of this.mapData.buildings) {
      const isFlagship = flagshipIds.has(b.enterableId ?? '') && b.entranceId !== 'mid_d35';
      const isFeatured = featuredKeywords.some((kw) => b.name.includes(kw));
      if (!isFlagship && !isFeatured) continue;

      const [, minY] = b.bounds;
      const labelText = isFlagship ? `${b.name} (${b.levels}F)` : b.name;
      tryAddLabel(
        b.center[0],
        minY - 38,
        labelText,
        {
          fontSize: isFlagship ? '13px' : '11.5px',
          fontStyle: 'bold',
          color: isFlagship ? '#fef08a' : '#f8fafc',
          backgroundColor: isFlagship ? '#881824ee' : '#1e293be0',
          padding: { x: 9, y: 4 },
        },
        isFlagship ? 7200 : 7100,
        isFlagship
      );
    }

    // Crisp Street Name Plaques (Hanoi blue/dark street signs!)
    const streetPlaques: Array<{ name: string; x: number; y: number }> = [
      { name: 'Đường Đại Cồ Việt', x: 1180, y: 220 },
      { name: 'Đường Đại Cồ Việt', x: 3350, y: 220 },
      { name: 'Đường Giải Phóng', x: 660, y: 1080 },
      { name: 'Đường Giải Phóng', x: 660, y: 2620 },
      { name: 'Đại lộ Parabol', x: 1450, y: 1690 },
      { name: 'Phố Trần Đại Nghĩa', x: 2830, y: 1040 },
      { name: 'Phố Trần Đại Nghĩa', x: 2830, y: 2420 },
      { name: 'Phố Tạ Quang Bửu', x: 3420, y: 1690 },
      { name: 'Phố Tạ Quang Bửu', x: 3760, y: 1180 },
      { name: 'Phố Tạ Quang Bửu', x: 4220, y: 2920 },
      { name: 'Phố Lê Thanh Nghị', x: 1750, y: 3280 },
      { name: 'Phố Lê Thanh Nghị', x: 3620, y: 3280 },
    ];
    for (const sp of streetPlaques) {
      tryAddLabel(
        sp.x,
        sp.y,
        sp.name,
        {
          fontSize: '12.5px',
          fontStyle: 'bold',
          color: '#ffffff',
          backgroundColor: '#1e3a8ae0',
          padding: { x: 10, y: 4 },
        },
        7050
      );
    }

    // Key Landmarks & Official HUSTMap Parking Zones
    for (const lm of this.mapData.landmarks) {
      const isParking = lm.kind === 'parking';
      tryAddLabel(
        lm.x,
        lm.y - (isParking ? 40 : 54),
        isParking ? `🅿 ${lm.name}` : lm.name,
        {
          fontSize: isParking ? '11px' : '12px',
          fontStyle: 'bold',
          color: lm.kind === 'fence' ? '#fde047' : '#ffffff',
          backgroundColor: lm.kind === 'gate' ? '#991b1bee' : isParking ? '#1d4ed8e6' : '#0f172ae6',
          padding: { x: 8, y: 4 },
        },
        isParking ? 7080 : 7250,
        !isParking
      );
    }
  }

  private overworldDepthObjs: Phaser.GameObjects.GameObject[] = [];

  private setOverworldVisible(visible: boolean): void {
    this.overworldContainer.setVisible(visible);
    for (const obj of this.overworldDepthObjs) {
      if ('setVisible' in obj && typeof (obj as Phaser.GameObjects.Image).setVisible === 'function') {
        (obj as Phaser.GameObjects.Image).setVisible(visible);
      }
    }
    if (visible) {
      this.updateOutdoorNpcVisibility();
    } else {
      this.proximityTag.setVisible(false);
    }
  }

  private strokePath(gfx: Phaser.GameObjects.Graphics, pts: Point2D[]): void {
    if (pts.length < 2) return;
    gfx.beginPath();
    gfx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) gfx.lineTo(pts[i][0], pts[i][1]);
    gfx.strokePath();
  }

  private strokeDashedPath(gfx: Phaser.GameObjects.Graphics, pts: Point2D[], dash: number, gap: number): void {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      const dist = Math.hypot(x2 - x1, y2 - y1);
      if (dist < 1) continue;
      const dx = (x2 - x1) / dist;
      const dy = (y2 - y1) / dist;
      let d = 0;
      while (d < dist) {
        const end = Math.min(dist, d + dash);
        gfx.beginPath();
        gfx.moveTo(x1 + dx * d, y1 + dy * d);
        gfx.lineTo(x1 + dx * end, y1 + dy * end);
        gfx.strokePath();
        d += dash + gap;
      }
    }
  }

  // =========================================================================
  // 3/4 PIXEL-ART INTERIOR RENDERER
  // =========================================================================
  private rebuildInteriorGraphics(): void {
    const layout = this.navigator.getCurrentFloorLayout();
    const bDef = this.navigator.getCurrentBuilding();
    if (!layout || !bDef) return;

    this.interiorContainer.removeAll(true);
    this.interiorLabelTexts.clear();

    const { w, h } = layout.bounds;
    const bg = this.add.graphics().setDepth(0);

    const altitudeScale = Math.max(0.42, 1 - (layout.floor - 1) * 0.06);
    bg.fillStyle(0x162436, 1);
    bg.fillRect(-520, -520, w + 1040, h + 1040);
    bg.fillStyle(0x27472b, 0.45);
    bg.fillRect(-520, -520, w + 1040, h + 1040);
    bg.lineStyle(1, 0x38583c, 0.55);
    const gridStep = Math.round(72 * altitudeScale);
    for (let gx = -420; gx < w + 420; gx += gridStep) bg.lineBetween(gx, -420, gx, h + 420);
    for (let gy = -420; gy < h + 420; gy += gridStep) bg.lineBetween(-420, gy, w + 420, gy);
    this.interiorContainer.add(bg);

    for (const r of layout.rooms) {
      if (r.kind === 'pool_swim') {
        const poolGfx = this.add.graphics().setDepth(6);
        poolGfx.fillStyle(0x0284c7, 1);
        poolGfx.fillRoundedRect(r.x, r.y, r.w, r.h, 8);
        poolGfx.lineStyle(6, 0xe2e8f0, 1);
        poolGfx.strokeRoundedRect(r.x, r.y, r.w, r.h, 8);
        poolGfx.lineStyle(3, 0xfacc15, 0.78);
        for (let ly = r.y + 52; ly < r.y + r.h - 24; ly += 52) {
          poolGfx.lineBetween(r.x + 12, ly, r.x + r.w - 12, ly);
        }
        poolGfx.fillStyle(0x7dd3fc, 0.28);
        poolGfx.fillRect(r.x + 16, r.y + 14, r.w - 32, 16);
        this.interiorContainer.add(poolGfx);
        continue;
      }

      let tileKey = 'tile_stone_lobby';
      if (r.kind === 'dorm_room' || r.kind === 'library') tileKey = 'tile_wood';
      else if (r.kind === 'classroom') tileKey = 'tile_classroom';
      else if (r.kind === 'lab') tileKey = 'tile_lab_epoxy';
      else if (r.kind === 'billiard') tileKey = 'tile_billiard_floor';
      else if (r.kind === 'cafe') tileKey = 'tile_cafe_wood';
      else if (r.kind === 'canteen') tileKey = 'tile_canteen_checker';
      else if (r.kind === 'shop') tileKey = 'tile_shop_marble';
      else if (r.kind === 'medical') tileKey = 'tile_hospital_tile';
      else if (r.kind === 'sport') tileKey = 'tile_gym_court';
      else if (r.kind === 'auditorium') tileKey = 'tile_auditorium';
      else if (r.kind === 'skybridge') tileKey = bDef.id === 'b9' ? 'tile_balcony' : 'tile_stone_lobby';
      else if (r.kind === 'utility' && (r.id.includes('yard') || r.id.includes('void'))) tileKey = 'tile_grass';

      const ts = this.add.tileSprite(r.x + r.w / 2, r.y + r.h / 2, r.w, r.h, tileKey).setDepth(5);
      if (r.id.includes('void')) ts.setAlpha(0.55);
      this.interiorContainer.add(ts);
    }

    const stairGfx = this.add.graphics().setDepth(20);
    for (const st of layout.stairwells) {
      stairGfx.fillStyle(0x475569, 1);
      stairGfx.fillRoundedRect(st.x, st.y, st.w, st.h, 5);
      for (let i = 0; i < 7; i++) {
        const sy = st.y + 10 + i * 13;
        stairGfx.fillStyle(i % 2 === 0 ? 0x94a3b8 : 0x64748b, 1);
        stairGfx.fillRect(st.x + 8, sy, st.w - 16, 10);
        stairGfx.fillStyle(0xcbd5e1, 0.7);
        stairGfx.fillRect(st.x + 8, sy, st.w - 16, 2);
      }
      stairGfx.fillStyle(0xb45309, 1);
      stairGfx.fillRect(st.x + 4, st.y + 4, 5, st.h - 8);
      stairGfx.fillRect(st.x + st.w - 9, st.y + 4, 5, st.h - 8);
    }

    for (const ex of layout.exits) {
      stairGfx.fillStyle(0x16a34a, 0.92);
      stairGfx.fillRoundedRect(ex.x, ex.y, ex.w, ex.h, 4);
      stairGfx.lineStyle(2, 0xbbf7d0, 1);
      stairGfx.strokeRoundedRect(ex.x, ex.y, ex.w, ex.h, 4);
    }
    this.interiorContainer.add(stairGfx);

    // Themed interior architectural wall colors
    const mainRoomKind = layout.rooms.find((r) => r.kind !== 'corridor')?.kind ?? layout.rooms[0]?.kind ?? 'hall';
    let wallTopCol = 0x52392e;
    let wallFaceCol = 0xe5d3b3;
    let wallTrimCol = 0x6b4226;
    if (bDef.id === 'phu_ky' || mainRoomKind === 'cafe' || mainRoomKind === 'billiard') {
      wallTopCol = 0x3b2319;
      wallFaceCol = 0x9c6544;
      wallTrimCol = 0x4a2a18;
    } else if (bDef.id === 'c7' || mainRoomKind === 'medical' || mainRoomKind === 'lab') {
      wallTopCol = 0x334155;
      wallFaceCol = 0xeef2f6;
      wallTrimCol = 0x64748b;
    } else if (bDef.id === 'b9' || mainRoomKind === 'dorm_room') {
      wallTopCol = 0x2f4f44;
      wallFaceCol = 0xdbeae0;
      wallTrimCol = 0x4f7668;
    }

    const wallAoGfx = this.add.graphics().setDepth(14);
    const wallGfx = this.add.graphics();
    for (const wall of layout.walls) {
      const isHoriz = wall.w >= wall.h;
      const faceH = isHoriz ? WALL_FACE_H : 12;
      // Soft ground Ambient Occlusion shadow cast by wall
      if (isHoriz) {
        wallAoGfx.fillStyle(0x0f172a, 0.16);
        wallAoGfx.fillRect(wall.x, wall.y + wall.h + faceH - 22, wall.w, 8);
        wallAoGfx.fillStyle(0x0f172a, 0.07);
        wallAoGfx.fillRect(wall.x, wall.y + wall.h + faceH - 14, wall.w, 8);
      } else {
        wallAoGfx.fillStyle(0x0f172a, 0.14);
        wallAoGfx.fillRect(wall.x + wall.w, wall.y, 10, wall.h);
      }

      wallGfx.fillStyle(0x1f1612, 1);
      wallGfx.fillRect(wall.x, wall.y - 12, wall.w, wall.h);
      wallGfx.fillStyle(wallTopCol, 1);
      wallGfx.fillRect(wall.x + 2, wall.y - 10, Math.max(0, wall.w - 4), Math.max(0, wall.h - 4));

      if (isHoriz) {
        wallGfx.fillStyle(wallFaceCol, 1);
        wallGfx.fillRect(wall.x, wall.y + wall.h - 12, wall.w, faceH - 12);
        wallGfx.fillStyle(wallTrimCol, 1);
        wallGfx.fillRect(wall.x, wall.y + wall.h + faceH - 30, wall.w, 6);
        wallGfx.fillStyle(0x000000, 0.18);
        wallGfx.fillRect(wall.x, wall.y + wall.h + faceH - 24, wall.w, 4);
      }
    }
    wallGfx.setDepth(35);
    this.interiorContainer.add([wallAoGfx, wallGfx]);

    const curHour = (this.gameMinutes / 60) % 24;
    const isDaylight = curHour >= 6 && curHour < 18;
    const winGfx = this.add.graphics().setDepth(42);
    const sunBeamGfx = this.add.graphics().setDepth(16);
    for (const win of layout.windows) {
      winGfx.fillStyle(0x4a2b13, 1);
      winGfx.fillRect(win.x, win.y - 6, win.w, win.h + 18);
      winGfx.fillStyle(isDaylight ? 0x38bdf8 : 0x1e3a8a, 0.68);
      winGfx.fillRect(win.x + 4, win.y - 2, win.w - 8, win.h + 10);
      winGfx.lineStyle(2, 0xe0f2fe, 0.9);
      winGfx.strokeRect(win.x + 4, win.y - 2, win.w - 8, win.h + 10);

      // Slanted sunlight / moonlight beam onto the floor
      sunBeamGfx.fillStyle(isDaylight ? 0xfffbeb : 0x93c5fd, isDaylight ? 0.11 : 0.07);
      if (win.w >= win.h) {
        const beamDir = win.y < h / 2 ? 1 : -1;
        sunBeamGfx.fillTriangle(
          win.x + 6,
          win.y + win.h,
          win.x + win.w - 6,
          win.y + win.h,
          win.x + win.w + 34,
          win.y + win.h + beamDir * 115
        );
        sunBeamGfx.fillTriangle(
          win.x + 6,
          win.y + win.h,
          win.x + win.w + 34,
          win.y + win.h + beamDir * 115,
          win.x + 36,
          win.y + win.h + beamDir * 115
        );
      } else {
        const beamDir = win.x < w / 2 ? 1 : -1;
        sunBeamGfx.fillRect(win.x + (beamDir > 0 ? win.w : -90), win.y + 8, 90, win.h - 16);
      }
    }
    this.interiorContainer.add([sunBeamGfx, winGfx]);

    // Soft warm overhead ceiling light pools over social & study rooms
    const roomLightGfx = this.add.graphics().setDepth(15);
    for (const r of layout.rooms) {
      if (r.kind === 'utility' || r.kind === 'pool_swim') continue;
      const lCol = r.kind === 'cafe' || r.kind === 'billiard' ? 0xfde68a : r.kind === 'medical' ? 0xe0f2fe : 0xfef9c3;
      const lAlpha = r.kind === 'billiard' ? 0.11 : 0.08;
      roomLightGfx.fillStyle(lCol, lAlpha);
      roomLightGfx.fillCircle(r.x + r.w / 2, r.y + r.h / 2, Math.min(r.w, r.h) * 0.42);
    }
    this.interiorContainer.add(roomLightGfx);

    const furnTexMap: Record<DecorationKind, string> = {
      bookshelf: 'furn_bookshelf',
      study_desk: 'furn_study_desk',
      class_desk: 'furn_class_desk',
      chalkboard: 'furn_chalkboard',
      bunk_bed: 'furn_bunk_bed',
      pc_desk: 'furn_pc_desk',
      anime_poster: 'furn_anime_poster',
      billiard_table: 'furn_billiard',
      vending: 'furn_vending',
      locker: 'furn_locker',
      rug_red: 'furn_rug_red',
      potted_plant: 'prop_potted_plant',
      cafe_counter: 'furn_cafe_counter',
      cafe_table: 'furn_cafe_table',
      canteen_counter: 'furn_canteen_counter',
      canteen_table: 'furn_canteen_table',
      book_island: 'furn_book_island',
      checkout: 'furn_checkout',
      shelf_retail: 'furn_shelf_retail',
      server_rack: 'furn_server_rack',
      lab_bench: 'furn_lab_bench',
      stage_podium: 'furn_stage_podium',
      auditorium_row: 'furn_auditorium_row',
      hospital_bed: 'furn_hospital_bed',
      barber_station: 'furn_barber_station',
      photocopier: 'furn_photocopier',
      hoop_sport: 'furn_hoop_sport',
      mixue_counter: 'furn_mixue_counter',
      bakery_case: 'furn_bakery_case',
      dorm_desk: 'furn_dorm_desk',
      cnc_machine: 'furn_cnc_machine',
      oscilloscope_bench: 'furn_oscilloscope_bench',
      lounge_sofa: 'furn_lounge_sofa',
      trophy_case: 'furn_trophy_case',
      reception_desk: 'furn_reception_desk',
      dining_table_vn: 'furn_dining_table_vn',
      ac_unit: 'furn_ac_unit',
      wall_clock: 'furn_wall_clock',
      hust_banner: 'furn_hust_banner',
      menu_board: 'furn_menu_board',
      info_stand: 'furn_info_stand',
      qr_gate: 'furn_qr_gate',
      water_cooler: 'furn_water_cooler',
      trash_can: 'furn_trash_can',
    };

    const wallMountedKinds = new Set<DecorationKind>([
      'chalkboard',
      'anime_poster',
      'ac_unit',
      'wall_clock',
      'hust_banner',
      'menu_board',
    ]);
    for (const dec of layout.decorations) {
      const key = furnTexMap[dec.kind];
      if (!key || !this.textures.exists(key)) continue;
      const spr = this.add.image(dec.x, dec.y, key).setOrigin(0, 0);
      if (dec.kind === 'rug_red') spr.setDepth(12);
      else if (wallMountedKinds.has(dec.kind)) spr.setDepth(46);
      else if (dec.kind === 'qr_gate') spr.setDepth(44);
      else spr.setDepth(dec.y + spr.height * 0.78);
      this.interiorContainer.add(spr);
    }

    // Replace debug boxes with bespoke pixel-art stands/gates & sleek interactive sparkles
    const propGfx = this.add.graphics().setDepth(48);
    for (const p of layout.props) {
      if (p.kind === 'info_board' && this.textures.exists('furn_info_stand')) {
        const stand = this.add
          .image(p.x + p.w / 2, p.y + p.h / 2, 'furn_info_stand')
          .setOrigin(0.5, 0.5)
          .setDepth(p.y + p.h * 0.78);
        this.interiorContainer.add(stand);
      } else if (p.kind === 'guard_qr' && this.textures.exists('furn_qr_gate')) {
        const gate = this.add
          .image(p.x + p.w / 2, p.y + p.h / 2, 'furn_qr_gate')
          .setOrigin(0.5, 0.5)
          .setDepth(p.y + p.h * 0.7);
        this.interiorContainer.add(gate);
      } else if (p.kind === 'balcony') {
        propGfx.lineStyle(3, 0x334155, 0.95);
        propGfx.strokeRect(p.x, p.y + 4, p.w, 12);
        for (let bx = p.x + 8; bx < p.x + p.w; bx += 12) {
          propGfx.lineBetween(bx, p.y + 4, bx, p.y + 16);
        }
      } else if (p.kind === 'npc') {
        propGfx.fillStyle(0xb91c1c, 0.9);
        propGfx.fillRoundedRect(p.x, p.y, p.w, p.h, 6);
        propGfx.lineStyle(2, 0xfef08a, 0.9);
        propGfx.strokeRoundedRect(p.x, p.y, p.w, p.h, 6);
      }

      // Subtle glowing interaction pip (bottom HUD shows exact prompt on approach — zero label clutter!)
      if (p.kind !== 'billiard_table') {
        propGfx.fillStyle(0xfef08a, 0.88);
        propGfx.fillCircle(p.x + p.w / 2, p.y + 6, 4);
        propGfx.lineStyle(1.5, 0x0f172a, 0.85);
        propGfx.strokeCircle(p.x + p.w / 2, p.y + 6, 4);
      }
    }
    this.interiorContainer.add(propGfx);

    for (const npc of layout.npcs) {
      const spr = this.add.image(npc.x, npc.y, `npc_${npc.spriteKind}`).setOrigin(0.5, 0.9).setDepth(npc.y);
      const badge = this.getNpcQuestBadge(npc);
      const lbl = this.makeSharpText(npc.x, npc.y - 50, `${npc.name} 💬`, {
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#fef08a',
        backgroundColor: '#0f172ae6',
        padding: { x: 6, y: 3 },
      })
        .setOrigin(0.5)
        .setDepth(5200);
      this.interiorContainer.add([spr, lbl]);
      if (badge) {
        const qTag = this.makeSharpText(npc.x + lbl.width / 2 + 12, npc.y - 50, badge.text, {
          fontSize: '11px',
          fontStyle: 'bold',
          color: badge.color,
          backgroundColor: '#7f1d1dee',
          padding: { x: 5, y: 2 },
        })
          .setOrigin(0.5)
          .setDepth(5210);
        this.interiorContainer.add(qTag);
      }
    }

    this.interiorDynamicGfx = this.add.graphics().setDepth(4500);
    this.interiorContainer.add(this.interiorDynamicGfx);

    for (const r of layout.rooms) {
      // Only label distinct inner sub-rooms (top HUD banner already names main hall / single-room shops!)
      if (layout.rooms.length <= 1 || r.kind === 'hall' || r.kind === 'corridor' || r.kind === 'utility') continue;
      const t = this.makeSharpText(r.x + r.w / 2, r.y + 24, r.label, {
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#f8fafc',
        backgroundColor: '#0f172ab8',
        padding: { x: 6, y: 2 },
      })
        .setOrigin(0.5)
        .setDepth(5150);
      this.interiorContainer.add(t);
    }

    for (const st of layout.stairwells) {
      const upTxt = layout.floor < st.maxFloor ? '▲ Giữ E Lên' : 'Đỉnh';
      const dnTxt = layout.floor > st.minFloor ? '▼ Giữ Q Xuống' : 'Đáy';
      const t = this.makeSharpText(st.x + st.w / 2, st.y + st.h / 2, `${st.label}\n${upTxt} | ${dnTxt}`, {
        fontSize: '10.5px',
        fontStyle: 'bold',
        align: 'center',
        color: '#0f172a',
        backgroundColor: '#fef9c3ee',
        padding: { x: 6, y: 4 },
      })
        .setOrigin(0.5)
        .setDepth(5200);
      this.interiorContainer.add(t);
    }

    for (const el of layout.elevators) {
      const t = this.makeSharpText(el.x + el.w / 2, el.y - 24, `${el.label}: T?`, {
        fontFamily: 'monospace',
        fontSize: '11.5px',
        fontStyle: 'bold',
        color: '#fde047',
        backgroundColor: '#090d16ee',
        padding: { x: 7, y: 3 },
      })
        .setOrigin(0.5)
        .setDepth(5200);
      this.interiorContainer.add(t);
      this.interiorLabelTexts.set(el.cabinId, t);
    }

    for (const ex of layout.exits) {
      const t = this.makeSharpText(ex.x + ex.w / 2, ex.y + ex.h / 2, `RA NGOÀI: ${ex.label}`, {
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ffffff',
        padding: { x: 6, y: 3 },
      })
        .setOrigin(0.5)
        .setDepth(5200);
      this.interiorContainer.add(t);
    }

    // Only label billiard tables & TQB QR gate in-world; other props stay sleek and announce via HUD prompt on approach
    for (const p of layout.props) {
      if (p.kind !== 'billiard_table' && p.kind !== 'guard_qr') continue;
      const t = this.makeSharpText(p.x + p.w / 2, p.y - 10, p.label, {
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#fef08a',
        backgroundColor: '#0f172ad4',
        padding: { x: 5, y: 2 },
      })
        .setOrigin(0.5)
        .setDepth(5180);
      this.interiorContainer.add(t);
    }

    this.cameras.main.setBounds(-180, -140, w + 360, h + 280);
    this.cameras.main.setZoom(this.gameplayZoom);
  }

  private drawInteriorDynamics(dt: number): void {
    const layout = this.navigator.getCurrentFloorLayout();
    const bDef = this.navigator.getCurrentBuilding();
    if (!layout || !bDef || !this.interiorDynamicGfx) return;

    const g = this.interiorDynamicGfx;
    g.clear();

    if (bDef.id === 'tqb' && layout.floor === 1 && !this.tqbQrUnlocked) {
      g.fillStyle(0xdc2626, 0.9);
      g.fillRect(435, 114, 110, 14);
      g.lineStyle(2, 0xfef08a, 1);
      g.strokeRect(435, 114, 110, 14);
    }

    for (const door of layout.doors) {
      let state = this.doorStates.get(door.id);
      if (!state) {
        state = { isOpen: Boolean(door.initiallyOpen), progress: door.initiallyOpen ? 1 : 0 };
        this.doorStates.set(door.id, state);
      }
      const target = state.isOpen ? 1 : 0;
      if (state.progress !== target) {
        const dir = target > state.progress ? 1 : -1;
        state.progress = Phaser.Math.Clamp(state.progress + dir * dt * 3.4, 0, 1);
      }

      g.fillStyle(0x000000, 0.18);
      g.fillRect(door.x, door.y + door.h, door.w, 6);
      g.fillStyle(0x4a2b13, 1);
      g.fillRect(door.x - 4, door.y - 6, 6, door.h + 18);
      g.fillRect(door.x + door.w - 2, door.y - 6, 6, door.h + 18);

      const angle = -state.progress * (Math.PI * 0.48);
      const leafLen = door.w;
      const hx = door.x;
      const hy = door.y + 4;
      const ex = hx + Math.cos(angle) * leafLen;
      const ey = hy + Math.sin(angle) * leafLen;

      g.lineStyle(12, 0x9c5d31, 1);
      g.beginPath();
      g.moveTo(hx, hy);
      g.lineTo(ex, ey);
      g.strokePath();
      g.lineStyle(2, 0x2b1e19, 1);
      g.beginPath();
      g.moveTo(hx, hy);
      g.lineTo(ex, ey);
      g.strokePath();
      g.fillStyle(0xfacc15, 1);
      g.fillCircle(hx + Math.cos(angle) * (leafLen * 0.8), hy + Math.sin(angle) * (leafLen * 0.8), 3);
    }

    for (const el of layout.elevators) {
      const cabin = this.elevatorSystem.getCabin(el.cabinId);
      const isHere = cabin && Math.round(cabin.currentFloor) === layout.floor && cabin.state !== 'moving';
      const doorOpen = isHere ? cabin.doorProgress : 0;

      g.fillStyle(0x475569, 1);
      g.fillRect(el.x - 4, el.y - 12, el.w + 8, el.h + 12);
      const isQueued = cabin?.queue.includes(layout.floor);
      g.fillStyle(isQueued ? 0xfacc15 : 0xef4444, 1);
      g.fillCircle(el.x + el.w + 8, el.y + el.h - 14, 4);

      g.fillStyle(isHere ? 0xfef3c7 : 0x0f172a, 1);
      g.fillRect(el.x + 4, el.y - 4, el.w - 8, el.h);
      if (isHere) {
        g.fillStyle(0xbae6fd, 0.85);
        g.fillRect(el.x + 22, el.y + 2, el.w - 44, 18);
      }

      const halfW = (el.w - 8) / 2;
      const closedLeafW = Math.max(2, halfW * (1 - doorOpen));
      g.fillStyle(0x94a3b8, 1);
      g.fillRect(el.x + 4, el.y - 4, closedLeafW, el.h);
      g.fillRect(el.x + el.w - 4 - closedLeafW, el.y - 4, closedLeafW, el.h);
      g.lineStyle(2, isHere && doorOpen > 0.7 ? 0x22c55e : 0x334155, 1);
      g.strokeRect(el.x + 4, el.y - 4, el.w - 8, el.h);

      if (isHere && doorOpen > 0.75) {
        g.lineStyle(3, 0x4ade80, 0.75);
        g.strokeRoundedRect(el.x - 6, el.y - 14, el.w + 12, el.h + 16, 4);
      }

      const lbl = this.interiorLabelTexts.get(el.cabinId);
      if (lbl && cabin) {
        const fl = Math.round(cabin.currentFloor);
        const arrow = cabin.direction > 0 ? '▲' : cabin.direction < 0 ? '▼' : '●';
        const status = isHere && doorOpen > 0.7 ? 'MỞ CỬA (TING!)' : `${String(fl).padStart(2, '0')} ${arrow}`;
        lbl.setText(`${el.label}: ${status}`);
      }
    }
  }

  // =========================================================================
  // UPDATE LOOP
  // =========================================================================
  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);

    if (!this.isTalking) {
      this.gameMinutes = (this.gameMinutes + dt * (40 / 60)) % (24 * 60);
    }
    this.elevatorSystem.setGameMinutes(this.gameMinutes);
    this.elevatorSystem.update(dt);

    if (this.staminaRegenCooldown > 0) {
      this.staminaRegenCooldown = Math.max(0, this.staminaRegenCooldown - dt);
    }

    if (this.ridingCabinId) {
      const cabin = this.elevatorSystem.getCabin(this.ridingCabinId);
      if (cabin && this.navigator.location.mode === 'interior') {
        const fl = Math.round(cabin.currentFloor);
        if (fl !== this.navigator.location.floor && cabin.state === 'moving') {
          this.navigator.location.floor = fl;
        }
      }
    }

    if (this.navigator.location.mode === 'overworld') {
      this.updateOutdoorNpcVisibility();
      this.updateOverworldMovement(dt);
      this.updateAmbientNpcs(dt);
      this.updateTraffic(dt);
      this.updateSecurityChase(dt);
      this.updateActiveDelivery(dt);
      this.updateOverworldWaterAnim(dt);
      this.updateRainWeather(dt);
      this.updateNightLighting();
      this.drawGpsGuide();
      this.drawStoryAndDeliveryBeacons(this.time.now);
    } else {
      this.storyBeaconGfx?.clear();
      this.updateInteriorMovement(dt);
      this.drawInteriorDynamics(dt);
      this.updateNightLighting(true);
    }

    this.detectNearbyInteraction();
    this.updateHoldInputs(dt);

    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.12) {
      this.hudSyncTimer = 0;
      this.emitHudSnapshot();
    }

    this.minimapTimer += dt;
    if (this.minimapTimer >= 0.1) {
      this.minimapTimer = 0;
      if (this.minimapVisible) {
        this.renderMinimap();
      }
    }
  }

  private updateHoldInputs(dt: number): void {
    this.holdRingGfx.clear();
    const act = this.currentInteraction;
    const primaryDown =
      (this.keys.E.isDown || this.keys.SPACE.isDown) && !this.ridingCabinId && !this.interiorTransitionLock && !this.isUiBlocked();
    const secondaryDown =
      this.keys.Q.isDown && !this.ridingCabinId && !this.interiorTransitionLock && !this.isUiBlocked();

    if (!act || act.kind === 'npc') {
      this.holdPrimaryTime = 0;
      this.holdPrimaryTriggered = false;
      this.holdSecondaryTime = 0;
      this.holdSecondaryTriggered = false;
      return;
    }

    if (primaryDown) {
      if (!this.holdPrimaryTriggered) {
        this.holdPrimaryTime += dt;
        const pct = Math.min(1, this.holdPrimaryTime / HOLD_DURATION);
        this.drawHoldProgressRing(pct, 0xfacc15);
        if (this.holdPrimaryTime >= HOLD_DURATION) {
          this.holdPrimaryTriggered = true;
          this.handlePrimaryAction();
        }
      }
    } else {
      this.holdPrimaryTime = 0;
      this.holdPrimaryTriggered = false;
    }

    if (secondaryDown && act.kind === 'stair') {
      if (!this.holdSecondaryTriggered) {
        this.holdSecondaryTime += dt;
        const pct = Math.min(1, this.holdSecondaryTime / HOLD_DURATION);
        this.drawHoldProgressRing(pct, 0x38bdf8);
        if (this.holdSecondaryTime >= HOLD_DURATION) {
          this.holdSecondaryTriggered = true;
          this.handleSecondaryAction();
        }
      }
    } else {
      this.holdSecondaryTime = 0;
      this.holdSecondaryTriggered = false;
    }
  }

  private drawHoldProgressRing(pct: number, color: number): void {
    const cx = this.playerX;
    const cy = this.playerY - 52;
    const r = 13;
    this.holdRingGfx.fillStyle(0x0f172a, 0.85);
    this.holdRingGfx.fillCircle(cx, cy, r + 3);
    this.holdRingGfx.lineStyle(2, 0x475569, 0.8);
    this.holdRingGfx.strokeCircle(cx, cy, r);
    this.holdRingGfx.lineStyle(4, color, 1);
    this.holdRingGfx.beginPath();
    this.holdRingGfx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2, false);
    this.holdRingGfx.strokePath();
  }

  // Calm, grounded walking & jogging speeds (no hyper-speed!)
  private getMovementInput(dt: number): { dx: number; dy: number; moving: boolean; sprinting: boolean } {
    if (this.ridingCabinId || this.interiorTransitionLock || this.isUiBlocked()) {
      return { dx: 0, dy: 0, moving: false, sprinting: false };
    }
    let vx = 0;
    let vy = 0;
    if (this.keys.W.isDown) vy -= 1;
    if (this.keys.S.isDown) vy += 1;
    if (this.keys.A.isDown) vx -= 1;
    if (this.keys.D.isDown) vx += 1;

    const moving = vx !== 0 || vy !== 0;
    if (!moving) {
      if (this.staminaRegenCooldown <= 0) {
        this.stamina = Math.min(this.maxStamina, this.stamina + dt * 5.0);
      }
      return { dx: 0, dy: 0, moving: false, sprinting: false };
    }

    const len = Math.hypot(vx, vy);
    vx /= len;
    vy /= len;

    if (Math.abs(vx) >= Math.abs(vy)) {
      this.facingDir = vx > 0 ? 'right' : 'left';
    } else {
      this.facingDir = vy > 0 ? 'down' : 'up';
    }

    const sprinting = this.keys.SHIFT.isDown && (this.vehicleMode !== 'foot' || this.stamina > 4);
    if (this.vehicleMode === 'foot') {
      if (sprinting) {
        const drainRate = this.hasRunningShoes ? 5.2 : 8.5;
        this.stamina = Math.max(0, this.stamina - dt * drainRate);
      } else if (this.staminaRegenCooldown <= 0) {
        this.stamina = Math.min(this.maxStamina, this.stamina + dt * 2.4);
      }
    } else if (this.staminaRegenCooldown <= 0) {
      this.stamina = Math.min(this.maxStamina, this.stamina + dt * 3.8);
    }

    let speed = this.navigator.location.mode === 'overworld' ? 118 : 108;
    if (this.navigator.location.mode === 'overworld' && this.vehicleMode === 'bike') {
      speed = 228;
    } else if (this.navigator.location.mode === 'overworld' && this.vehicleMode === 'moto') {
      speed = 308;
    } else if (sprinting) {
      speed = speed * (this.hasRunningShoes ? 1.54 : 1.42);
    } else if (this.stamina < 15) {
      speed = speed * 0.78;
    }
    return { dx: vx * speed * dt, dy: vy * speed * dt, moving: true, sprinting };
  }

  private updatePlayerVisual(moving: boolean): void {
    let key: string;
    if (this.navigator.location.mode === 'overworld' && this.vehicleMode !== 'foot') {
      key = `player_${this.vehicleMode}_${this.facingDir}`;
    } else {
      const frame = moving ? Math.floor(this.walkAnimTimer) % 4 : 0;
      key = `player_${this.facingDir}_${frame}`;
    }
    if (this.playerSprite.texture.key !== key && this.textures.exists(key)) {
      this.playerSprite.setTexture(key);
    }
    this.playerSprite.setScale(1.0);
    this.playerSprite.setPosition(Math.round(this.playerX), Math.round(this.playerY));
    this.playerSprite.setDepth(this.playerY);
  }

  private updateOverworldMovement(dt: number): void {
    const { dx, dy, moving, sprinting } = this.getMovementInput(dt);
    if (moving) {
      // Sub-step high vehicle speeds so Wave Red & Bicycle never tunnel through thin fences
      const steps = Math.hypot(dx, dy) > 8 ? 2 : 1;
      const sx = dx / steps;
      const sy = dy / steps;
      for (let i = 0; i < steps; i++) {
        const nextX = Phaser.Math.Clamp(this.playerX + sx, 24, this.mapData.meta.width - 24);
        if (!this.collidesOverworld(nextX, this.playerY)) {
          this.playerX = nextX;
        }
        const nextY = Phaser.Math.Clamp(this.playerY + sy, 24, this.mapData.meta.height - 24);
        if (!this.collidesOverworld(this.playerX, nextY)) {
          this.playerY = nextY;
        }
      }
      this.walkAnimTimer += dt * (sprinting ? 8.2 : 5.6);
    } else {
      this.walkAnimTimer = 0;
    }
    this.updatePlayerVisual(moving);
  }

  private collidesOverworld(px: number, py: number): boolean {
    const gx = Math.floor(px / this.gridCell);
    const gy = Math.floor(py / this.gridCell);
    const checked = new Set<number>();

    for (let ox = -1; ox <= 1; ox++) {
      for (let oy = -1; oy <= 1; oy++) {
        const list = this.buildingGrid.get(`${gx + ox},${gy + oy}`);
        if (!list) continue;
        for (const b of list) {
          if (checked.has(b.id)) continue;
          checked.add(b.id);
          const [minX, minY, maxX, maxY] = b.bounds;
          if (
            px + this.playerRadius < minX ||
            px - this.playerRadius > maxX ||
            py + this.playerRadius < minY ||
            py - this.playerRadius > maxY
          ) {
            continue;
          }
          if (this.circleIntersectsPolygon(px, py, this.playerRadius, b.polygon)) {
            return true;
          }
        }
      }
    }

    for (const w of this.mapData.waters) {
      if (this.circleIntersectsPolygon(px, py, this.playerRadius, w.polygon)) {
        return true;
      }
    }

    for (const f of this.mapData.fences ?? []) {
      const dx = f.x2 - f.x1;
      const dy = f.y2 - f.y1;
      const len2 = dx * dx + dy * dy;
      const t = len2 > 0 ? Math.max(0, Math.min(1, ((px - f.x1) * dx + (py - f.y1) * dy) / len2)) : 0;
      const d = Math.hypot(px - (f.x1 + t * dx), py - (f.y1 + t * dy));
      if (d < this.playerRadius + 4) {
        return true;
      }
    }
    return false;
  }

  private findSafeOverworldPos(x: number, y: number): Point2D {
    if (!this.collidesOverworld(x, y)) return [x, y];
    for (const r of [14, 26, 40, 56, 74, 96]) {
      for (let a = 0; a < 360; a += 30) {
        const rad = (a * Math.PI) / 180;
        const cx = Phaser.Math.Clamp(x + Math.cos(rad) * r, 32, this.mapData.meta.width - 32);
        const cy = Phaser.Math.Clamp(y + Math.sin(rad) * r, 32, this.mapData.meta.height - 32);
        if (!this.collidesOverworld(cx, cy)) return [cx, cy];
      }
    }
    return [x, y];
  }

  private circleIntersectsPolygon(cx: number, cy: number, r: number, poly: Point2D[]): boolean {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i];
      const [xj, yj] = poly[j];
      const intersect = yi > cy !== yj > cy && cx < ((xj - xi) * (cy - yi)) / (yj - yi + 1e-9) + xi;
      if (intersect) inside = !inside;
    }
    if (inside) return true;

    const r2 = r * r;
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i];
      const [x2, y2] = poly[(i + 1) % poly.length];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len2 = dx * dx + dy * dy;
      const t = len2 > 0 ? Math.max(0, Math.min(1, ((cx - x1) * dx + (cy - y1) * dy) / len2)) : 0;
      const dist2 = (cx - (x1 + t * dx)) ** 2 + (cy - (y1 + t * dy)) ** 2;
      if (dist2 < r2) return true;
    }
    return false;
  }

  private updateInteriorMovement(dt: number): void {
    const layout = this.navigator.getCurrentFloorLayout();
    const bDef = this.navigator.getCurrentBuilding();
    if (!layout || !bDef) return;

    const { dx, dy, moving, sprinting } = this.getMovementInput(dt);
    const { w, h } = layout.bounds;

    if (moving) {
      const nextX = Phaser.Math.Clamp(this.playerX + dx, 24, w - 24);
      if (!this.collidesInterior(nextX, this.playerY, layout, bDef.id)) {
        this.playerX = nextX;
      }
      const nextY = Phaser.Math.Clamp(this.playerY + dy, 24, h - 24);
      if (!this.collidesInterior(this.playerX, nextY, layout, bDef.id)) {
        this.playerY = nextY;
      }
      this.walkAnimTimer += dt * (sprinting ? 8.2 : 5.6);
    } else {
      this.walkAnimTimer = 0;
    }

    this.updatePlayerVisual(moving);
  }

  private collidesInterior(px: number, py: number, layout: FloorLayout, buildingId: EnterableBuildingId): boolean {
    const r = this.playerRadius;
    const hitRect = (rect: Rect) =>
      px + r > rect.x && px - r < rect.x + rect.w && py + r > rect.y && py - r < rect.y + rect.h;

    for (const wall of layout.walls) {
      if (hitRect(wall)) return true;
    }
    for (const door of layout.doors) {
      const st = this.doorStates.get(door.id);
      const progress = st ? st.progress : door.initiallyOpen ? 1 : 0;
      if (progress < 0.65 && hitRect({ x: door.x, y: door.y, w: door.w, h: door.h })) {
        return true;
      }
    }
    if (buildingId === 'tqb' && layout.floor === 1 && !this.tqbQrUnlocked) {
      if (hitRect({ x: 435, y: 112, w: 110, h: 18 })) return true;
    }
    for (const prop of layout.props) {
      if (prop.kind === 'billiard_table') {
        if (hitRect({ x: prop.x + 4, y: prop.y + 4, w: prop.w - 8, h: Math.max(prop.h, 64) })) return true;
      } else if (prop.kind !== 'balcony' && prop.kind !== 'guard_qr' && hitRect(prop)) {
        return true;
      }
    }
    for (const dec of layout.decorations) {
      if (dec.kind === 'billiard_table' && hitRect({ x: dec.x + 4, y: dec.y + 4, w: 96, h: 64 })) {
        return true;
      }
      if (dec.kind === 'vending' && hitRect({ x: dec.x + 4, y: dec.y + 6, w: 28, h: 38 })) {
        return true;
      }
      if (
        (dec.kind === 'cafe_counter' || dec.kind === 'canteen_counter' || dec.kind === 'mixue_counter') &&
        hitRect({ x: dec.x + 4, y: dec.y + 8, w: 136, h: 36 })
      ) {
        return true;
      }
      if (dec.kind === 'bakery_case' && hitRect({ x: dec.x + 4, y: dec.y + 6, w: 108, h: 36 })) return true;
      if (dec.kind === 'book_island' && hitRect({ x: dec.x + 6, y: dec.y + 6, w: 76, h: 34 })) return true;
      if (dec.kind === 'shelf_retail' && hitRect({ x: dec.x + 6, y: dec.y + 6, w: 80, h: 34 })) return true;
      if (dec.kind === 'checkout' && hitRect({ x: dec.x + 6, y: dec.y + 8, w: 80, h: 28 })) return true;
      if (dec.kind === 'server_rack' && hitRect({ x: dec.x + 4, y: dec.y + 6, w: 40, h: 52 })) return true;
      if (dec.kind === 'lab_bench' && hitRect({ x: dec.x + 6, y: dec.y + 8, w: 116, h: 30 })) return true;
      if (dec.kind === 'hospital_bed' && hitRect({ x: dec.x + 8, y: dec.y + 8, w: 42, h: 54 })) return true;
      if (dec.kind === 'photocopier' && hitRect({ x: dec.x + 6, y: dec.y + 6, w: 44, h: 38 })) return true;
      if (dec.kind === 'stage_podium' && hitRect({ x: dec.x + 6, y: dec.y + 8, w: 138, h: 38 })) return true;
      if (dec.kind === 'cafe_table' && hitRect({ x: dec.x + 6, y: dec.y + 8, w: 42, h: 28 })) return true;
      if (dec.kind === 'canteen_table' && hitRect({ x: dec.x + 8, y: dec.y + 8, w: 68, h: 26 })) return true;
      if (dec.kind === 'cnc_machine' && hitRect({ x: dec.x + 4, y: dec.y + 8, w: 88, h: 38 })) return true;
      if (dec.kind === 'oscilloscope_bench' && hitRect({ x: dec.x + 6, y: dec.y + 8, w: 106, h: 32 })) return true;
      if (dec.kind === 'lounge_sofa' && hitRect({ x: dec.x + 6, y: dec.y + 8, w: 92, h: 32 })) return true;
      if (dec.kind === 'trophy_case' && hitRect({ x: dec.x + 6, y: dec.y + 8, w: 64, h: 46 })) return true;
      if (dec.kind === 'reception_desk' && hitRect({ x: dec.x + 6, y: dec.y + 8, w: 112, h: 32 })) return true;
      if (dec.kind === 'dining_table_vn' && hitRect({ x: dec.x + 6, y: dec.y + 8, w: 64, h: 30 })) return true;
      if (dec.kind === 'water_cooler' && hitRect({ x: dec.x + 4, y: dec.y + 18, w: 20, h: 24 })) return true;
      if (dec.kind === 'info_stand' && hitRect({ x: dec.x + 6, y: dec.y + 14, w: 40, h: 30 })) return true;
      if (dec.kind === 'trash_can' && hitRect({ x: dec.x + 4, y: dec.y + 6, w: 14, h: 16 })) return true;
    }
    return false;
  }

  private updateAmbientNpcs(dt: number): void {
    const fg = this.guardFlashlight;
    fg.clear();

    const h = Math.floor(this.gameMinutes / 60) % 24;
    const isNight = h >= 18 || h < 6;

    for (const npc of this.npcs) {
      npc.animTimer += dt * 4.8;
      if (npc.patrolAxis === 'x') {
        npc.x += npc.vx * dt;
        if (Math.abs(npc.x - npc.patrolOrigin[0]) > npc.patrolRange) npc.vx *= -1;
      } else {
        npc.y += npc.vy * dt;
        if (Math.abs(npc.y - npc.patrolOrigin[1]) > npc.patrolRange) npc.vy *= -1;
      }

      if (npc.sprite) {
        const dir =
          npc.patrolAxis === 'x'
            ? npc.vx >= 0
              ? 'right'
              : 'left'
            : npc.vy >= 0
              ? 'down'
              : 'up';
        const frame = Math.floor(npc.animTimer) % 4;
        const key = `walker_${npc.variant}_${dir}_${frame}`;
        if (npc.sprite.texture.key !== key) npc.sprite.setTexture(key);
        npc.sprite.setPosition(Math.round(npc.x), Math.round(npc.y));
        npc.sprite.setDepth(npc.y);
      }

      if (npc.label === 'Bảo vệ B9' && isNight) {
        const dir = npc.vx >= 0 ? 0 : Math.PI;
        fg.fillStyle(0xfef08a, 0.26);
        fg.beginPath();
        fg.moveTo(npc.x, npc.y - 10);
        fg.arc(npc.x, npc.y - 10, 155, dir - 0.36, dir + 0.36, false);
        fg.closePath();
        fg.fillPath();
      }
    }
  }

  private initTrafficVehicles(): void {
    const W = this.mapData.meta.width;
    const H = this.mapData.meta.height;
    const specs: Omit<TrafficVehicle, 'sprite'>[] = [
      // Đường Đại Cồ Việt (Eastbound y=250, Westbound y=188)
      { x: 400, y: 250, dir: 'e', speed: 125, kind: 'bus', variant: 0, minBound: -120, maxBound: W + 120 },
      { x: 1250, y: 250, dir: 'e', speed: 155, kind: 'moto', variant: 0, minBound: -80, maxBound: W + 80 },
      { x: 2600, y: 250, dir: 'e', speed: 145, kind: 'moto', variant: 1, minBound: -80, maxBound: W + 80 },
      { x: 3500, y: 188, dir: 'w', speed: 120, kind: 'bus', variant: 0, minBound: -120, maxBound: W + 120 },
      { x: 1900, y: 188, dir: 'w', speed: 165, kind: 'moto', variant: 2, minBound: -80, maxBound: W + 80 },
      { x: 920, y: 188, dir: 'w', speed: 150, kind: 'moto', variant: 0, minBound: -80, maxBound: W + 80 },
      // Đường Giải Phóng (Southbound x=626, Northbound x=694)
      { x: 626, y: 780, dir: 's', speed: 120, kind: 'bus', variant: 0, minBound: 140, maxBound: H + 120 },
      { x: 626, y: 2150, dir: 's', speed: 150, kind: 'moto', variant: 1, minBound: 140, maxBound: H + 80 },
      { x: 694, y: 2950, dir: 'n', speed: 125, kind: 'bus', variant: 0, minBound: 140, maxBound: H + 120 },
      { x: 694, y: 1320, dir: 'n', speed: 160, kind: 'moto', variant: 2, minBound: 140, maxBound: H + 80 },
      { x: 694, y: 2350, dir: 'n', speed: 145, kind: 'moto', variant: 0, minBound: 140, maxBound: H + 80 },
      // Phố Trần Đại Nghĩa (Southbound x=2806, Northbound x=2854)
      { x: 2806, y: 650, dir: 's', speed: 135, kind: 'moto', variant: 0, minBound: 220, maxBound: 3300 },
      { x: 2806, y: 2280, dir: 's', speed: 140, kind: 'moto', variant: 2, minBound: 220, maxBound: 3300 },
      { x: 2854, y: 2740, dir: 'n', speed: 138, kind: 'moto', variant: 1, minBound: 220, maxBound: 3300 },
      { x: 2854, y: 1260, dir: 'n', speed: 142, kind: 'moto', variant: 0, minBound: 220, maxBound: 3300 },
      // Phố Tạ Quang Bửu E-W (y=1668 / 1712)
      { x: 3150, y: 1712, dir: 'e', speed: 128, kind: 'moto', variant: 1, minBound: 2820, maxBound: W + 60 },
      { x: 4050, y: 1668, dir: 'w', speed: 132, kind: 'moto', variant: 2, minBound: 2820, maxBound: W + 60 },
      // Phố Lê Thanh Nghị (y=3256 / 3304)
      { x: 1120, y: 3304, dir: 'e', speed: 135, kind: 'moto', variant: 0, minBound: -60, maxBound: W + 60 },
      { x: 3120, y: 3304, dir: 'e', speed: 142, kind: 'moto', variant: 2, minBound: -60, maxBound: W + 60 },
      { x: 3680, y: 3256, dir: 'w', speed: 138, kind: 'moto', variant: 1, minBound: -60, maxBound: W + 60 },
    ];

    this.trafficVehicles = specs.map((s) => {
      const texKey = s.kind === 'bus' ? `veh_bus_${s.dir}` : `veh_moto_${s.variant}_${s.dir}`;
      const spr = this.add.image(s.x, s.y, texKey).setOrigin(0.5, 0.85).setDepth(s.y);
      this.overworldDepthObjs.push(spr);
      return { ...s, sprite: spr };
    });
  }

  private updateTraffic(dt: number): void {
    const px = this.playerX;
    const py = this.playerY;
    for (const v of this.trafficVehicles) {
      // Courtesy slow-down / yield if player stands directly in vehicle's path
      let blocked = false;
      if (v.dir === 'e' && Math.abs(py - v.y) < 26 && px > v.x && px - v.x < 72) blocked = true;
      else if (v.dir === 'w' && Math.abs(py - v.y) < 26 && px < v.x && v.x - px < 72) blocked = true;
      else if (v.dir === 's' && Math.abs(px - v.x) < 24 && py > v.y && py - v.y < 72) blocked = true;
      else if (v.dir === 'n' && Math.abs(px - v.x) < 24 && py < v.y && v.y - py < 72) blocked = true;

      if (!blocked) {
        if (v.dir === 'e') {
          v.x += v.speed * dt;
          if (v.x > v.maxBound) v.x = v.minBound;
        } else if (v.dir === 'w') {
          v.x -= v.speed * dt;
          if (v.x < v.minBound) v.x = v.maxBound;
        } else if (v.dir === 's') {
          v.y += v.speed * dt;
          if (v.y > v.maxBound) v.y = v.minBound;
        } else {
          v.y -= v.speed * dt;
          if (v.y < v.minBound) v.y = v.maxBound;
        }
      }
      if (v.sprite) {
        v.sprite.setPosition(Math.round(v.x), Math.round(v.y));
        v.sprite.setDepth(v.y);
      }
    }
  }

  private updateOverworldWaterAnim(dt: number): void {
    if (!this.waterShimmerGfx) return;
    this.waterAnimTimer += dt;
    // Update gentle ripples ~12fps for smooth look & tiny CPU cost
    if (Math.floor((this.waterAnimTimer - dt) * 12) === Math.floor(this.waterAnimTimer * 12)) return;

    const g = this.waterShimmerGfx;
    g.clear();
    const t = this.waterAnimTimer;

    // Animated ripples on Hồ Tiền
    for (const w of this.mapData.waters) {
      const xs = w.polygon.map((p) => p[0]);
      const ys = w.polygon.map((p) => p[1]);
      const x0 = Math.min(...xs) + 24;
      const x1 = Math.max(...xs) - 36;
      const y0 = Math.min(...ys) + 30;
      const y1 = Math.max(...ys) - 24;
      g.fillStyle(0xbae6fd, 0.36);
      for (let i = 0; i < 10; i++) {
        const rx = x0 + ((i * 73 + t * 14) % Math.max(40, x1 - x0));
        const ry = y0 + ((i * 41) % Math.max(40, y1 - y0));
        const rw = 10 + Math.sin(t * 2 + i) * 4;
        g.fillRect(rx, ry, rw, 2);
      }
    }

    // Animated fountain shimmer at Quảng trường C1
    const fountain = this.mapData.outdoorProps.find((p) => p.kind === 'fountain');
    if (fountain) {
      g.fillStyle(0xe0f2fe, 0.55);
      for (let k = 0; k < 4; k++) {
        const ang = t * 2.6 + (k * Math.PI) / 2;
        g.fillCircle(fountain.x + Math.cos(ang) * 14, fountain.y - 8 + Math.sin(ang) * 5, 2.2);
      }
    }
  }

  private getNpcQuestBadge(npc: NpcDef): { text: string; color: string } | null {
    if (!npc.questId) return null;
    const step = this.questSteps.get(npc.questId);
    if (step === 999) return null;
    if (step === undefined) return { text: '!', color: '#facc15' };
    return { text: '?', color: '#38bdf8' };
  }

  private isNpcVisibleNow(npc: NpcDef): boolean {
    if (!npc.visibleHours) return true;
    const h = Math.floor(this.gameMinutes / 60) % 24;
    return isHourInRange(h, npc.visibleHours[0], npc.visibleHours[1]);
  }

  private updateOutdoorNpcVisibility(): void {
    const isOver = this.navigator.location.mode === 'overworld';
    for (const entry of this.outdoorStoryEntries) {
      const show = isOver && this.isNpcVisibleNow(entry.npc);
      entry.sprite.setVisible(show);
      entry.label.setVisible(show);
      if (entry.questBadge) {
        const badge = this.getNpcQuestBadge(entry.npc);
        entry.questBadge.setVisible(show && Boolean(badge));
        if (badge) {
          entry.questBadge.setText(badge.text);
          entry.questBadge.setColor(badge.color);
        }
      }
    }
    for (const drop of this.overworldDrops) {
      if (drop.sprite) {
        drop.sprite.setVisible(isOver && !this.flags.has(drop.flag));
      }
    }
  }

  private updateRainWeather(dt: number): void {
    this.weatherTimer -= dt;
    if (this.weatherTimer <= 0) {
      this.isRaining = !this.isRaining;
      this.weatherTimer = this.isRaining ? 22 : 140;
      if (this.isRaining) {
        this.callbacks?.onToast(
          '🌦️ Trời Hà Nội chợt đổ cơn mưa rào nhẹ! Bạn có thể ghé Highlands hoặc giảng đường trú mưa.',
          'info'
        );
      } else {
        this.rainGfx.clear();
      }
    }
    if (!this.isRaining || this.navigator.location.mode !== 'overworld') {
      this.rainGfx.clear();
      return;
    }
    this.rainSeedOffset = (this.rainSeedOffset + dt * 380) % 2400;
    const cam = this.cameras.main.worldView;
    const g = this.rainGfx;
    g.clear();
    g.lineStyle(1.4, 0xbae6fd, 0.32);
    for (let i = 0; i < 68; i++) {
      const rx = cam.x + ((i * 97 + this.rainSeedOffset * 0.45) % Math.max(200, cam.width));
      const ry = cam.y + ((i * 61 + this.rainSeedOffset * 1.15) % Math.max(200, cam.height));
      g.lineBetween(rx, ry, rx - 5, ry + 13);
    }
  }

  private updateNightLighting(inside = false): void {
    const h = (this.gameMinutes / 60) % 24;
    let alpha = 0;
    let color = 0x081024;
    if (h >= 17 && h < 19) {
      color = 0x9a3412;
      alpha = inside ? 0.04 : ((h - 17) / 2) * 0.16;
    } else if (h >= 19 || h < 5.5) {
      color = 0x060b1c;
      alpha = inside ? 0.06 : 0.42;
    } else if (h >= 5.5 && h < 7) {
      color = 0x1e293b;
      alpha = inside ? 0.02 : (1 - (h - 5.5) / 1.5) * 0.25;
    }
    this.nightOverlay.setFillStyle(color, alpha);

    // Warm Hanoi streetlamp pools at dusk & night (skipped during bright daytime!)
    const showLamps = !inside && (h >= 17.5 || h < 6.2);
    if (!showLamps) {
      if (this.lastNightKey !== 'day') {
        this.lampGlowGfx.clear();
        this.lastNightKey = 'day';
      }
      return;
    }

    const cam = this.cameras.main.worldView;
    const nightBucket = h >= 19 || h < 5.5 ? 'dark' : 'dusk';
    const nextKey = `${nightBucket}_${Math.round(cam.x / 16)}_${Math.round(cam.y / 16)}`;
    if (nextKey === this.lastNightKey) return;
    this.lastNightKey = nextKey;

    this.lampGlowGfx.clear();
    const glowAlpha = nightBucket === 'dark' ? 0.22 : 0.12;
    for (const [lx, ly] of this.lampCoords) {
      if (lx < cam.x - 140 || lx > cam.right + 140 || ly < cam.y - 140 || ly > cam.bottom + 140) continue;
      this.lampGlowGfx.fillStyle(0xfde68a, glowAlpha * 0.55);
      this.lampGlowGfx.fillCircle(lx, ly - 24, 72);
      this.lampGlowGfx.fillStyle(0xfef3c7, glowAlpha);
      this.lampGlowGfx.fillCircle(lx, ly - 32, 34);
    }
  }

  private drawGpsGuide(): void {
    if (!this.gpsTarget) {
      if (this.lastGpsDrawKey !== '') {
        this.gpsGraphic.clear();
        this.lastGpsDrawKey = '';
      }
      return;
    }
    const nextKey = `${Math.round(this.playerX / 2)}_${Math.round(this.playerY / 2)}_${this.gpsTarget.x}_${this.gpsTarget.y}`;
    if (nextKey === this.lastGpsDrawKey) return;
    this.lastGpsDrawKey = nextKey;

    this.gpsGraphic.clear();
    this.gpsGraphic.lineStyle(5, 0xfacc15, 0.88);
    this.strokeDashedPath(this.gpsGraphic, [[this.playerX, this.playerY], [this.gpsTarget.x, this.gpsTarget.y]], 22, 14);
    this.gpsGraphic.fillStyle(0xfacc15, 0.95);
    this.gpsGraphic.fillCircle(this.gpsTarget.x, this.gpsTarget.y, 12);
  }

  private emitPromptIfChanged(prompt: string | null): void {
    if (prompt === this.lastPromptText) return;
    this.lastPromptText = prompt;
    this.callbacks?.onPromptChange(prompt);
  }

  // =========================================================================
  // INTERACTIONS (TAP [E] FOR NPCs, HOLD [E]/[Q] FOR DOORS/ELEVATORS/STAIRS)
  // =========================================================================
  private detectNearbyInteraction(): void {
    if (this.isTalking) {
      this.emitPromptIfChanged(null);
      this.proximityTag.setVisible(false);
      return;
    }
    let found: ActiveInteraction | null = null;

    if (this.navigator.location.mode === 'overworld') {
      for (const npc of this.outdoorStoryNpcs) {
        if (!this.isNpcVisibleNow(npc)) continue;
        if (Math.hypot(this.playerX - npc.x, this.playerY - npc.y) < 56) {
          found = {
            kind: 'npc',
            label: npc.name,
            prompt: `[E] Nói chuyện với ${npc.name} (${npc.role})`,
            npc,
          };
          break;
        }
      }

      if (!found) {
        for (const drop of this.overworldDrops) {
          if (this.flags.has(drop.flag)) continue;
          if (Math.hypot(this.playerX - drop.x, this.playerY - drop.y) < 46) {
            found = {
              kind: 'drop',
              label: drop.label,
              prompt: `✨ [E / Giữ E] Nhặt vật phẩm: ${drop.label}`,
              drop,
            };
            break;
          }
        }
      }

      if (!found) {
        let bestBld: { d: number; b: BuildingFeature } | null = null;
        for (const b of this.mapData.buildings) {
          if (!b.enterableId || !b.entrance) continue;
          const d = Math.hypot(this.playerX - b.entrance[0], this.playerY - b.entrance[1]);
          if (d < 68 && (!bestBld || d < bestBld.d)) {
            bestBld = { d, b };
          }
        }
        if (bestBld) {
          const b = bestBld.b;
          const def = getBuildingInterior(b.enterableId!);
          found = {
            kind: 'enter_building',
            label: b.name,
            prompt: `[Giữ E] Vào ${b.name} (${def.maxFloor}F)  •  [I] Ảnh & Thông tin`,
            buildingId: b.enterableId,
            entranceId: b.entranceId,
            buildingFeature: b,
          };
          // Show crisp floating shop/building nameplate right above doorway
          this.proximityTag.setText(`${b.name} (${def.maxFloor}F)`);
          this.proximityTag.setPosition(Math.round(b.entrance![0]), Math.round(b.entrance![1] - 42));
          this.proximityTag.setVisible(true);
        } else {
          this.proximityTag.setVisible(false);
        }
      } else {
        this.proximityTag.setVisible(false);
      }

      if (!found) {
        for (const lm of this.mapData.landmarks) {
          const d = Math.hypot(this.playerX - lm.x, this.playerY - lm.y);
          if (d < 72) {
            found = {
              kind: 'landmark',
              label: lm.name,
              prompt:
                lm.kind === 'fence'
                  ? `[C] Chui lỗ hổng song sắt KTX B9  •  [Giữ E] Thông tin: ${lm.name}`
                  : `[Giữ E / I] Xem ảnh thực tế & thông tin: ${lm.name}`,
              landmarkId: lm.id,
              landmarkMsg: `${lm.name}: ${lm.description}`,
            };
            break;
          }
        }
      }

      if (!found) {
        const nearFence = this.findNearestFence(this.playerX, this.playerY, 44);
        if (nearFence) {
          found = {
            kind: 'landmark',
            label: 'Hàng rào',
            prompt: '[C] Trèo qua hàng rào (-6 Thể lực)',
            landmarkId: 'any_fence',
          };
        }
      }
    } else {
      this.proximityTag.setVisible(false);
      const layout = this.navigator.getCurrentFloorLayout();
      if (layout) {
        for (const ex of layout.exits) {
          if (this.nearRect(ex.x, ex.y, ex.w, ex.h, 30)) {
            found = {
              kind: 'exit',
              label: ex.label,
              prompt: `[Giữ E] Mở cửa ra ngoài — ${ex.label}`,
              exit: ex,
            };
            break;
          }
        }
        if (!found) {
          for (const npc of layout.npcs) {
            if (Math.hypot(this.playerX - npc.x, this.playerY - npc.y) < 54) {
              found = {
                kind: 'npc',
                label: npc.name,
                prompt: `[E] Nói chuyện với ${npc.name} (${npc.role})`,
                npc,
              };
              break;
            }
          }
        }
        if (!found) {
          for (const el of layout.elevators) {
            if (this.nearRect(el.x, el.y, el.w, el.h, 34)) {
              const cabin = this.elevatorSystem.getCabin(el.cabinId);
              const isOpen = cabin && Math.round(cabin.currentFloor) === layout.floor && cabin.doorProgress > 0.65;
              found = {
                kind: 'elevator',
                label: el.label,
                prompt: isOpen
                  ? `[Giữ E] Bước vào ${el.label} (Đang mở cửa!)`
                  : `[Giữ E] Bấm gọi ${el.label} (Hiện ở Tầng ${cabin ? Math.round(cabin.currentFloor) : '?'})`,
                elevator: el,
              };
              break;
            }
          }
        }
        if (!found) {
          for (const door of layout.doors) {
            if (this.nearRect(door.x, door.y, door.w, door.h, 30)) {
              const st = this.doorStates.get(door.id);
              const isOpen = st?.isOpen ?? false;
              found = {
                kind: 'door',
                label: door.label,
                prompt: isOpen ? `[Giữ E] Đóng ${door.label}` : `[Giữ E] Mở ${door.label}`,
                door,
              };
              break;
            }
          }
        }
        if (!found) {
          for (const st of layout.stairwells) {
            if (this.nearRect(st.x, st.y, st.w, st.h, 16)) {
              const canUp = layout.floor < st.maxFloor;
              const canDown = layout.floor > st.minFloor;
              const parts: string[] = [];
              if (canUp) parts.push(`[Giữ E] Lên Tầng ${layout.floor + 1} (-4 Thể lực)`);
              if (canDown) parts.push(`[Giữ Q] Xuống Tầng ${layout.floor - 1}`);
              found = {
                kind: 'stair',
                label: st.label,
                prompt: `${st.label}: ${parts.join('  |  ')}`,
                stair: st,
              };
              break;
            }
          }
        }
        if (!found) {
          for (const p of layout.props) {
            if (this.nearRect(p.x, p.y, p.w, p.h, 28)) {
              found = {
                kind: 'prop',
                label: p.label,
                prompt:
                  p.requiresQrGate && !this.tqbQrUnlocked
                    ? `[Giữ E] Quét QR eHUST mở cổng  |  [C] Lén lách cổng`
                    : p.kind === 'billiard_table'
                      ? `🎱 [E / Giữ E] Chơi 8-Ball Pool — ${p.label}`
                      : `[Giữ E] Tương tác: ${p.label}`,
                prop: p,
              };
              break;
            }
          }
        }
      }
    }

    this.currentInteraction = found;
    this.emitPromptIfChanged(found ? found.prompt : null);
  }

  private nearRect(rx: number, ry: number, rw: number, rh: number, pad: number): boolean {
    return (
      this.playerX >= rx - pad &&
      this.playerX <= rx + rw + pad &&
      this.playerY >= ry - pad &&
      this.playerY <= ry + rh + pad
    );
  }

  private startDialogue(npc: NpcDef): void {
    if (this.vehicleMode !== 'foot') {
      this.vehicleMode = 'foot';
      this.updatePlayerVisual(false);
    }
    this.soundSystem.playClick();
    this.isTalking = true;
    this.callbacks?.onOpenDialogue(npc);
  }

  public endDialogue(): void {
    this.isTalking = false;
  }

  private isConditionMet(cond: {
    requireFlag?: string;
    forbidFlag?: string;
    requireItem?: string;
    forbidItem?: string;
    minKnowledge?: number;
    minMoney?: number;
    minDrl?: number;
    minAlert?: number;
    minHour?: number;
    maxHour?: number;
  }): boolean {
    if (cond.requireFlag && !this.flags.has(cond.requireFlag)) return false;
    if (cond.forbidFlag && this.flags.has(cond.forbidFlag)) return false;
    if (cond.requireItem && !this.items.has(cond.requireItem)) return false;
    if (cond.forbidItem && this.items.has(cond.forbidItem)) return false;
    if (cond.minKnowledge !== undefined && this.knowledge < cond.minKnowledge) return false;
    if (cond.minMoney !== undefined && this.money < cond.minMoney) return false;
    if (cond.minDrl !== undefined && this.drl < cond.minDrl) return false;
    if (cond.minAlert !== undefined && this.alertStars < cond.minAlert) return false;
    if (cond.minHour !== undefined || cond.maxHour !== undefined) {
      const h = Math.floor(this.gameMinutes / 60) % 24;
      if (!isHourInRange(h, cond.minHour, cond.maxHour)) return false;
    }
    return true;
  }

  public resolveDialogueNode(
    npc: NpcDef,
    nodeId: string
  ): { nodeId: string; text: string; choices: Array<{ choice: DialogueChoice; lockedReason?: string }> } {
    if (this.tqbQrUnlocked) this.flags.add('tqb_qr_unlocked');

    let curId = nodeId;
    for (let hop = 0; hop < 4; hop++) {
      const node = npc.nodes[curId];
      if (!node?.conditionalRedirects) break;
      const hit: ConditionalRedirect | undefined = node.conditionalRedirects.find((r) => this.isConditionMet(r));
      if (!hit || hit.targetNodeId === curId || !npc.nodes[hit.targetNodeId]) break;
      curId = hit.targetNodeId;
    }

    const activeNode = npc.nodes[curId] ?? npc.nodes[npc.startNodeId];
    const resolvedChoices: Array<{ choice: DialogueChoice; lockedReason?: string }> = [];
    for (const c of activeNode?.choices ?? []) {
      if (
        !this.isConditionMet({
          requireFlag: c.requireFlag,
          forbidFlag: c.forbidFlag,
          requireItem: c.requireItem,
          forbidItem: c.forbidItem,
          minHour: c.minHour,
          maxHour: c.maxHour,
          minAlert: c.minAlert,
        })
      ) {
        continue;
      }
      let lockedReason: string | undefined;
      if (c.minKnowledge !== undefined && this.knowledge < c.minKnowledge && !c.failNextId) {
        lockedReason = `Cần Kiến thức ≥ ${c.minKnowledge}`;
      } else if (c.minDrl !== undefined && this.drl < c.minDrl && !c.failNextId) {
        lockedReason = `Cần ĐRL ≥ ${c.minDrl}`;
      } else if (c.minMoney !== undefined && this.money < c.minMoney && !c.failNextId) {
        lockedReason = `Cần ${c.minMoney.toLocaleString('vi-VN')}đ`;
      }
      resolvedChoices.push({ choice: c, lockedReason });
    }

    return {
      nodeId: activeNode?.id ?? curId,
      text: activeNode?.text ?? '',
      choices: resolvedChoices,
    };
  }

  private setFlagAndCheckCombos(flag: string): void {
    this.flags.add(flag);
    if (flag === 'tqb_qr_unlocked') this.tqbQrUnlocked = true;

    if (
      !this.flags.has('all_cats_fed') &&
      this.flags.has('fed_cat_c1') &&
      this.flags.has('fed_cat_hotien') &&
      this.flags.has('fed_cat_b9')
    ) {
      this.flags.add('all_cats_fed');
      this.items.delete('ca_kho_meo');
      this.completeQuest('q_cat_king', true);
      this.unlockEasterEgg('ee_cat_emperor', true);
      this.drl += 5;
      this.stamina = Math.min(this.maxStamina, this.stamina + 20);
      this.callbacks?.onToast(
        '🐱👑 HOÀN THÀNH: Đã thu phục đủ 3 Hoàng thượng Mèo HUST! (+5 ĐRL, +20 Thể lực, mở Easter Egg)',
        'success'
      );
    }
  }

  private startQuest(questId: string, silent = false): void {
    if (this.questSteps.has(questId)) return;
    this.questSteps.set(questId, 1);
    const q = QUESTS.find((item) => item.id === questId);
    if (q && !silent) {
      this.callbacks?.onToast(`📋 Nhận nhiệm vụ: ${q.title} [J]`, 'info');
    }
  }

  private advanceQuest(questId: string, step: number): void {
    const cur = this.questSteps.get(questId) ?? 0;
    if (cur === 999) return;
    if (step > cur) {
      this.questSteps.set(questId, step);
    }
  }

  private completeQuest(questId: string, silent = false): void {
    if (this.questSteps.get(questId) === 999) return;
    this.questSteps.set(questId, 999);
    const q = QUESTS.find((item) => item.id === questId);
    if (q && !silent) {
      this.callbacks?.onToast(`✅ Hoàn thành nhiệm vụ: ${q.title}!`, 'success');
    }
  }

  private unlockEasterEgg(eggId: string, silent = false): void {
    if (this.easterEggs.has(eggId)) return;
    this.easterEggs.add(eggId);
    const egg = EASTER_EGGS.find((e) => e.id === eggId);
    if (egg && !silent) {
      this.callbacks?.onToast(`⭐ Mở khóa Bí mật: ${egg.icon} ${egg.title}!`, 'success');
    }
  }

  private trigger1956Secret(): void {
    if (this.easterEggs.has('ee_konami_hust')) {
      this.callbacks?.onToast('🎆 Mật mã thành lập ĐH Bách khoa Hà Nội (15/10/1956) đã kích hoạt trước đó!', 'info');
      return;
    }
    this.money += 195600;
    this.drl += 3;
    this.unlockEasterEgg('ee_konami_hust', true);
    this.callbacks?.onToast(
      '🎆 MẬT MÃ 1956 KÍCH HOẠT! Kỷ niệm thành lập ĐH Bách khoa Hà Nội (15/10/1956): +195.600đ & +3 ĐRL!',
      'success'
    );
    const ring = this.add.circle(this.playerX, this.playerY - 12, 10, 0xfacc15, 0.55).setDepth(9200);
    this.tweens.add({
      targets: ring,
      radius: 90,
      alpha: 0,
      duration: 650,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });
    this.emitHudSnapshot();
    this.saveProgress();
  }

  private cycleVehicleMode(): void {
    if (this.navigator.location.mode !== 'overworld') {
      this.callbacks?.onToast('Chỉ có thể lên Xe đạp / Xe máy khi ở ngoài sân trường!', 'info');
      return;
    }
    const order: VehicleMode[] = ['foot'];
    if (this.ownedBike) order.push('bike');
    if (this.ownedMoto) order.push('moto');

    if (order.length === 1) {
      this.callbacks?.onToast(
        'Chưa có phương tiện! Hoàn thành Chương 1 (vào Tòa nhà C1) để nhận Xe đạp miễn phí hoặc mua trên Điện thoại eHUST [P].',
        'info'
      );
      return;
    }

    const nextIdx = (order.indexOf(this.vehicleMode) + 1) % order.length;
    this.vehicleMode = order[nextIdx];
    this.updatePlayerVisual(false);
    this.soundSystem.playClick();
    if (this.vehicleMode === 'bike') {
      this.spawnFloatingText('🚲 Lên Xe đạp HUST!', '#38bdf8');
    } else if (this.vehicleMode === 'moto') {
      this.spawnFloatingText('🏍️ Lên Wave Đỏ Bách Khoa!', '#facc15');
    } else {
      this.spawnFloatingText('🚶 Đã xuống xe', '#e2e8f0');
    }
    this.emitHudSnapshot();
  }

  private honkVehicleHorn(): void {
    if (this.navigator.location.mode !== 'overworld' || this.vehicleMode === 'foot') return;
    this.soundSystem.playHorn(this.vehicleMode);
    this.spawnFloatingText(this.vehicleMode === 'bike' ? '🔔 Kính coong!' : '📣 Bíp bíp!!', '#fef08a');
  }

  private spawnFloatingText(text: string, color = '#4ade80'): void {
    const t = this.makeSharpText(this.playerX, this.playerY - 46, text, {
      fontSize: '12px',
      fontStyle: 'bold',
      color,
      backgroundColor: '#0f172ad4',
      padding: { x: 7, y: 3 },
    })
      .setOrigin(0.5)
      .setDepth(9200);
    this.tweens.add({
      targets: t,
      y: this.playerY - 88,
      alpha: 0,
      duration: 1100,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  private seedInitialStoryState(): void {
    if (this.phoneMessages.length === 0) {
      const ch1 = STORY_CHAPTERS[0];
      this.phoneMessages.push({
        id: 'sms_welcome',
        sender: 'eHUST Tổng đài SV',
        timeLabel: '08:15',
        text: 'Chào mừng Tân sinh viên K71 (IT1)! Bấm [P] để mở Điện thoại nhận nhiệm vụ Giao đồ kiếm tiền, mua Xe hoặc nghe Radio Lo-Fi.',
        unread: false,
      });
      this.phoneMessages.push({
        id: `sms_ch${ch1.chapter}`,
        sender: ch1.smsSender,
        timeLabel: '08:15',
        text: ch1.smsText,
        unread: true,
      });
    }
    if (!this.gpsTarget && this.storyChapter <= STORY_CHAPTERS.length) {
      const ch = STORY_CHAPTERS[this.storyChapter - 1];
      if (ch) this.gpsTarget = { ...ch.waypoint };
    }
  }

  private isStoryChapterConditionMet(chNum: number): boolean {
    switch (chNum) {
      case 1:
        return this.visitedBuildings.has('c1') || this.flags.has('c1_checked_in') || this.flags.has('did_svtn_c1');
      case 2:
        return (
          this.flags.has('helped_nam_d3d5') ||
          this.flags.has('scanned_d3d5_qr') ||
          this.questSteps.get('q_d3d5_maze') === 999
        );
      case 3:
        return (
          this.flags.has('found_vo_giai_tich') ||
          this.flags.has('returned_vo_k56') ||
          this.flags.has('sold_vo_k56') ||
          this.items.has('vo_giai_tich')
        );
      case 4: {
        const brokerCleared = this.flags.has('exposed_broker');
        const dormVisited =
          this.flags.has('talked_b9_mate') ||
          this.flags.has('delivered_b9_bread') ||
          (this.navigator.location.mode === 'interior' &&
            this.navigator.location.buildingId === 'b9' &&
            this.navigator.location.floor >= 3);
        return (brokerCleared && dormVisited) || this.flags.has('delivered_b9_bread');
      }
      case 5:
        return this.flags.has('helped_phuky_debt') || this.questSteps.get('q_phuky_debt') === 999;
      case 6:
        return (
          this.flags.has('passed_icpc_quiz') ||
          this.questSteps.get('q_soict_bug') === 999 ||
          (this.flags.has('talked_soict_prof') && this.knowledge >= 8)
        );
      default:
        return false;
    }
  }

  private checkStoryProgression(): void {
    if (this.storyChapter > STORY_CHAPTERS.length) return;
    const ch = STORY_CHAPTERS[this.storyChapter - 1];
    if (!ch || !this.isStoryChapterConditionMet(ch.chapter)) return;

    this.money += ch.rewardMoney;
    this.drl += ch.rewardDrl;
    this.knowledge += ch.rewardKnowledge;
    if (ch.unlockVehicle === 'bike') this.ownedBike = true;
    if (ch.unlockVehicle === 'moto') this.ownedMoto = true;

    this.soundSystem.playMissionPassed();
    this.callbacks?.onMissionBanner({
      badge: `HOÀN THÀNH ${ch.code}`,
      title: ch.title,
      subtitle: ch.rewardSummary,
      tone: 'gold',
    });

    this.storyChapter += 1;
    if (this.storyChapter <= STORY_CHAPTERS.length) {
      const next = STORY_CHAPTERS[this.storyChapter - 1];
      const h = Math.floor(this.gameMinutes / 60) % 24;
      const m = Math.floor(this.gameMinutes % 60);
      const timeLabel = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      this.phoneMessages.unshift({
        id: `sms_ch${next.chapter}_${Date.now()}`,
        sender: next.smsSender,
        timeLabel,
        text: next.smsText,
        unread: true,
      });
      this.time.delayedCall(1400, () => this.soundSystem.playSms());
      if (!this.activeDelivery) {
        this.gpsTarget = { ...next.waypoint };
      }
    } else {
      this.phoneMessages.unshift({
        id: `sms_legend_${Date.now()}`,
        sender: 'Hội Cựu SV & Đoàn TN HUST',
        timeLabel: 'VIP',
        text: 'Xin chúc mừng HUYỀN THOẠI K71! Bạn đã chinh phục toàn bộ 6 Chương Cốt truyện. Bây giờ hãy tự do lái Wave Đỏ, cày Giao đồ, sưu tầm đủ 8 Easter Eggs và 7 Nhiệm vụ nhé!',
        unread: true,
      });
      this.gpsTarget = null;
    }

    this.saveProgress();
    this.emitHudSnapshot();
  }

  private addAlertStars(delta: number, toastMsg?: string): void {
    const next = Math.min(5, Math.max(0, this.alertStars + delta));
    if (next > this.alertStars && delta > 0) {
      this.soundSystem.playAlertWhistle();
    }
    this.alertStars = next;
    this.escapeTimer = 0;
    if (toastMsg) {
      this.callbacks?.onToast(toastMsg, 'warn');
    }
  }

  private clearChaseGuards(): void {
    for (const g of this.chaseGuards) {
      g.sprite.destroy();
      g.halo.destroy();
    }
    this.chaseGuards = [];
    this.escapeTimer = 0;
  }

  private updateSecurityChase(dt: number): void {
    if (this.alertStars <= 0 || this.isTalking || this.isClimbingFence) {
      if (this.chaseGuards.length > 0 && this.alertStars <= 0) {
        this.clearChaseGuards();
      }
      return;
    }

    const desiredCount = Math.min(2, this.alertStars);
    while (this.chaseGuards.length < desiredCount) {
      const angle = (this.chaseGuards.length * Math.PI) + 0.7;
      const rawX = Phaser.Math.Clamp(this.playerX + Math.cos(angle) * 320, 80, this.mapData.meta.width - 80);
      const rawY = Phaser.Math.Clamp(this.playerY + Math.sin(angle) * 320, 80, this.mapData.meta.height - 80);
      const [sx, sy] = this.findSafeOverworldPos(rawX, rawY);
      const halo = this.add.circle(sx, sy - 16, 18, 0xef4444, 0.28).setDepth(sx - 1);
      const sprite = this.add.image(sx, sy, 'guard_chase_down_0').setOrigin(0.5, 0.9).setDepth(sy);
      this.chaseGuards.push({
        x: sx,
        y: sy,
        speed: 112 + this.alertStars * 16 + this.chaseGuards.length * 10,
        animTimer: 0,
        sprite,
        halo,
      });
    }

    let minDist = Infinity;
    const flashBlue = Math.floor(this.time.now / 260) % 2 === 0;
    for (const g of this.chaseGuards) {
      const dx = this.playerX - g.x;
      const dy = this.playerY - g.y;
      const dist = Math.hypot(dx, dy);
      if (dist < minDist) minDist = dist;

      if (dist < 24) {
        this.handleBusted();
        return;
      }

      if (dist > 1) {
        const vx = (dx / dist) * g.speed * dt;
        const vy = (dy / dist) * g.speed * dt;
        if (!this.collidesOverworld(g.x + vx, g.y)) g.x += vx;
        if (!this.collidesOverworld(g.x, g.y + vy)) g.y += vy;

        const dir =
          Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'right' : 'left') : dy >= 0 ? 'down' : 'up';
        g.animTimer += dt * 6.4;
        const frame = Math.floor(g.animTimer) % 4;
        const tex = `guard_chase_${dir}_${frame}`;
        if (g.sprite.texture.key !== tex && this.textures.exists(tex)) {
          g.sprite.setTexture(tex);
        }
      }
      g.sprite.setPosition(Math.round(g.x), Math.round(g.y));
      g.sprite.setDepth(g.y);
      g.halo.setPosition(Math.round(g.x), Math.round(g.y - 16));
      g.halo.setFillStyle(flashBlue ? 0x38bdf8 : 0xef4444, 0.28);
      g.halo.setDepth(g.y - 1);
    }

    if (minDist > 360) {
      this.escapeTimer += dt;
      if (this.escapeTimer >= this.escapeDuration) {
        this.alertStars = 0;
        this.clearChaseGuards();
        this.soundSystem.playPickup();
        this.spawnFloatingText('🕶️ Thoát truy đuổi!', '#38bdf8');
        this.callbacks?.onToast('🕶️ Bạn đã cắt đuôi Bảo vệ cơ động thành công! Hồ sơ trở lại An toàn.', 'success');
        this.emitHudSnapshot();
        this.saveProgress();
      }
    } else {
      this.escapeTimer = Math.max(0, this.escapeTimer - dt * 0.5);
    }
  }

  private handleBusted(): void {
    const fine = Math.min(this.money, this.alertStars * 50000);
    this.money = Math.max(0, this.money - fine);
    this.drl = Math.max(0, this.drl - 2);
    this.alertStars = 0;
    this.vehicleMode = 'foot';
    this.clearChaseGuards();
    this.soundSystem.playBusted();

    const [sx, sy] = this.findSafeOverworldPos(1455, 650);
    this.playerX = sx;
    this.playerY = sy;
    this.updatePlayerVisual(false);

    this.callbacks?.onMissionBanner({
      badge: 'BỊ LẬP BIÊN BẢN (BUSTED)',
      title: 'Phòng CTSV Tòa C1 Tạm Giữ!',
      subtitle: `Phạt hành chính -${fine.toLocaleString('vi-VN')}đ • -2 ĐRL • Xóa sao cảnh báo`,
      tone: 'danger',
    });
    this.emitHudSnapshot();
    this.saveProgress();
  }

  private updateActiveDelivery(dt: number): void {
    if (!this.activeDelivery || this.isTalking) return;
    this.activeDelivery.remainingSec -= dt;
    const job = this.activeDelivery.job;
    const dist = Math.hypot(this.playerX - job.dropoffX, this.playerY - job.dropoffY);
    if (dist < 68) {
      const speedBonus = this.activeDelivery.remainingSec > 12 ? 15000 : 0;
      const total = job.rewardMoney + speedBonus;
      this.money += total;
      this.drl += job.rewardDrl;
      this.deliveriesCompleted += 1;
      this.activeDelivery = null;
      this.soundSystem.playMissionPassed();
      this.spawnFloatingText(`+${total.toLocaleString('vi-VN')}đ!`, '#38bdf8');
      this.callbacks?.onMissionBanner({
        badge: 'GIAO HÀNG THÀNH CÔNG',
        title: job.dropoffName,
        subtitle: `+${total.toLocaleString('vi-VN')}đ${speedBonus ? ' (Gồm +15k thưởng nhanh!)' : ''} • +${job.rewardDrl} ĐRL`,
        tone: 'cyan',
      });
      if (this.storyChapter <= STORY_CHAPTERS.length) {
        this.gpsTarget = { ...STORY_CHAPTERS[this.storyChapter - 1].waypoint };
      } else {
        this.gpsTarget = null;
      }
      this.emitHudSnapshot();
      this.saveProgress();
      return;
    }

    if (this.activeDelivery.remainingSec <= 0) {
      this.activeDelivery = null;
      this.callbacks?.onToast('⏱️ Hết giờ giao đơn! Khách đã hủy đơn, hãy mở eHUST [P] nhận đơn khác nhé.', 'warn');
      if (this.storyChapter <= STORY_CHAPTERS.length) {
        this.gpsTarget = { ...STORY_CHAPTERS[this.storyChapter - 1].waypoint };
      }
      this.emitHudSnapshot();
    }
  }

  private drawStoryAndDeliveryBeacons(timeMs: number): void {
    if (!this.storyBeaconGfx) return;
    const g = this.storyBeaconGfx;
    g.clear();
    const pulse = 1 + Math.sin(timeMs / 240) * 0.16;

    if (this.storyChapter <= STORY_CHAPTERS.length) {
      const wp = STORY_CHAPTERS[this.storyChapter - 1].waypoint;
      g.lineStyle(3, 0xfacc15, 0.85);
      g.strokeCircle(wp.x, wp.y, 26 * pulse);
      g.fillStyle(0xfacc15, 0.18);
      g.fillCircle(wp.x, wp.y, 20 * pulse);
    }

    if (this.activeDelivery) {
      const job = this.activeDelivery.job;
      g.lineStyle(3.5, 0x38bdf8, 0.92);
      g.strokeCircle(job.dropoffX, job.dropoffY, 32 * pulse);
      g.fillStyle(0x38bdf8, 0.22);
      g.fillCircle(job.dropoffX, job.dropoffY, 24 * pulse);
    }
  }

  public startDeliveryJob(jobId?: string): void {
    const chosen =
      DELIVERY_JOBS.find((j) => j.id === jobId) ??
      DELIVERY_JOBS[Math.floor(Math.random() * DELIVERY_JOBS.length)];
    this.activeDelivery = { job: chosen, remainingSec: chosen.timeLimitSec };
    this.gpsTarget = { name: chosen.dropoffName, x: chosen.dropoffX, y: chosen.dropoffY };
    this.soundSystem.playClick();
    this.callbacks?.onToast(
      `🛵 Đã nhận đơn: ${chosen.title} (${chosen.timeLimitSec}s)! Theo vạch GPS vàng tới điểm giao!`,
      'success'
    );
    this.emitHudSnapshot();
  }

  public buyShopUpgrade(id: 'bike' | 'moto' | 'running_shoes' | 'calc_charm'): boolean {
    const up = SHOP_UPGRADES.find((u) => u.id === id);
    if (!up) return false;
    if (id === 'bike' && this.ownedBike) {
      this.callbacks?.onToast('Bạn đã sở hữu Xe đạp Thể thao HUST rồi!', 'info');
      return false;
    }
    if (id === 'moto' && this.ownedMoto) {
      this.callbacks?.onToast('Bạn đã sở hữu Xe máy Wave Đỏ rồi!', 'info');
      return false;
    }
    if (id === 'running_shoes' && this.hasRunningShoes) {
      this.callbacks?.onToast('Bạn đã trang bị Giày Chạy Bộ Bền Bỉ rồi!', 'info');
      return false;
    }
    if (this.money < up.price) {
      this.callbacks?.onToast(`Chưa đủ tiền (${up.price.toLocaleString('vi-VN')}đ)! Hãy chạy Ship Đồ [P] hoặc chơi Bi-a Phú Kỳ!`, 'warn');
      return false;
    }

    this.money -= up.price;
    if (id === 'bike') {
      this.ownedBike = true;
      if (this.navigator.location.mode === 'overworld') this.vehicleMode = 'bike';
    } else if (id === 'moto') {
      this.ownedMoto = true;
      if (this.navigator.location.mode === 'overworld') this.vehicleMode = 'moto';
    } else if (id === 'running_shoes') {
      this.hasRunningShoes = true;
      this.maxStamina = 140;
      this.stamina = 140;
    } else if (id === 'calc_charm') {
      this.knowledge += 3;
    }

    this.soundSystem.playPickup();
    this.updatePlayerVisual(false);
    this.callbacks?.onToast(`🛒 Đã mua ${up.icon} ${up.name}!`, 'success');
    this.emitHudSnapshot();
    this.saveProgress();
    return true;
  }

  public getPhoneState(): PhoneStateSnapshot {
    return {
      storyChapter: this.storyChapter,
      messages: [...this.phoneMessages],
      activeDelivery: this.activeDelivery
        ? { job: this.activeDelivery.job, remainingSec: this.activeDelivery.remainingSec }
        : null,
      deliveriesCompleted: this.deliveriesCompleted,
      ownedBike: this.ownedBike,
      ownedMoto: this.ownedMoto,
      hasRunningShoes: this.hasRunningShoes,
      money: this.money,
      soundMuted: this.soundSystem.muted,
      radioOn: this.soundSystem.radioOn,
      isRaining: this.isRaining,
    };
  }

  public markAllSmsRead(): void {
    let changed = false;
    for (const m of this.phoneMessages) {
      if (m.unread) {
        m.unread = false;
        changed = true;
      }
    }
    if (changed) {
      this.emitHudSnapshot();
      this.saveProgress();
    }
  }

  public toggleSoundMute(): void {
    this.soundSystem.setMuted(!this.soundSystem.muted);
    this.emitHudSnapshot();
  }

  public toggleRadio(): void {
    this.soundSystem.toggleRadio(!this.soundSystem.radioOn);
    this.emitHudSnapshot();
  }

  public toggleWeatherRain(): void {
    this.isRaining = !this.isRaining;
    this.weatherTimer = this.isRaining ? 30 : 140;
    if (!this.isRaining) this.rainGfx.clear();
    this.emitHudSnapshot();
  }

  public setStoryGps(): void {
    if (this.storyChapter <= STORY_CHAPTERS.length) {
      const ch = STORY_CHAPTERS[this.storyChapter - 1];
      this.gpsTarget = { ...ch.waypoint };
      this.callbacks?.onToast(`🧭 Đã ghim GPS mục tiêu ${ch.code}: ${ch.waypoint.name}`, 'info');
      this.emitHudSnapshot();
    }
  }

  public triggerVehicleToggleFromUi(): void {
    this.cycleVehicleMode();
  }

  public toggleMinimapVisible(): void {
    this.minimapVisible = !this.minimapVisible;
    this.soundSystem.playClick();
    if (this.minimapVisible) {
      this.renderMinimap();
    }
    this.emitHudSnapshot();
    this.saveProgress();
  }

  public toggleZenHud(): void {
    this.zenHud = !this.zenHud;
    this.soundSystem.playClick();
    this.callbacks?.onToast(
      this.zenHud ? '👁 Chế độ Gọn HUD [V]: Đã bật (thoáng tầm nhìn tối đa)!' : '👁 Đã khôi phục đầy đủ giao diện HUD [V].',
      'info'
    );
    this.emitHudSnapshot();
    this.saveProgress();
  }

  public getExamState(): ExamStateSnapshot {
    return {
      records: { ...this.examRecords },
      cpaSummary: computeCpa(this.examRecords),
      knowledge: this.knowledge,
      money: this.money,
      currentBuildingId: this.navigator.location.mode === 'interior' ? this.navigator.location.buildingId : null,
      studyBuffActive: this.studyBuffActive,
      items: Array.from(this.items),
      scholarshipTierClaimed: this.scholarshipTierClaimed,
    };
  }

  public payExamFeeIfNeeded(courseId: ExamCourseId): { ok: boolean; reason?: string; bonusSeconds: number } {
    const course = getCourseById(courseId);
    const existing = this.examRecords[courseId];
    const fee = !existing ? 0 : existing.passed ? course.improveFee : course.retakeFee;

    if (fee > 0 && this.money < fee) {
      const label = existing && !existing.passed ? 'học phí Học lại' : 'lệ phí Thi cải thiện';
      this.callbacks?.onToast(`Không đủ ${fee.toLocaleString('vi-VN')}đ đóng ${label} môn ${course.id}!`, 'warn');
      return { ok: false, reason: `Cần ${fee.toLocaleString('vi-VN')}đ`, bonusSeconds: 0 };
    }

    if (fee > 0) {
      this.money -= fee;
      this.emitHudSnapshot();
      this.saveProgress();
    }

    let bonusSeconds = 0;
    if (this.navigator.location.mode === 'interior' && this.navigator.location.buildingId === course.buildingId) {
      bonusSeconds += 10;
    }
    if (this.studyBuffActive || this.knowledge >= 6) {
      bonusSeconds += 10;
    }
    if ((courseId === 'MI1111' || courseId === 'MI1141') && (this.items.has('vo_giai_tich') || this.items.has('to_cong_thuc_bay'))) {
      bonusSeconds += 10;
    } else if (courseId === 'IT1110' && this.items.has('usb_icpc')) {
      bonusSeconds += 10;
    }
    this.startQuest('q_exam_season', true);
    return { ok: true, bonusSeconds };
  }

  public submitExamResult(
    courseId: ExamCourseId,
    correctCount: number,
    caughtCheating: boolean
  ): {
    grade: ReturnType<typeof scoreToHustGrade>;
    cpaAfter: number;
    scholarshipAward: number;
    scholarshipName?: string;
  } {
    const course = getCourseById(courseId);
    const prev = this.examRecords[courseId];
    this.stamina = Math.max(0, this.stamina - 8);
    this.studyBuffActive = false;

    if (caughtCheating) {
      const grade = scoreToHustGrade(0, 5);
      const bestCorrect = prev?.bestCorrect ?? 0;
      const keepPrevPassed = Boolean(prev?.passed);
      this.examRecords[courseId] = {
        courseId,
        bestCorrect,
        totalQuestions: 5,
        letterGrade: prev?.passed ? prev.letterGrade : grade.letter,
        gradePoint: prev?.passed ? prev.gradePoint : grade.point,
        attempts: (prev?.attempts ?? 0) + 1,
        passed: keepPrevPassed,
      };
      this.drl = Math.max(0, this.drl - 4);
      this.addAlertStars(2);
      this.soundSystem.playBusted();
      this.callbacks?.onMissionBanner({
        badge: 'ĐÌNH CHỈ PHÒNG THI',
        title: `Gian lận môn ${course.id} — ${course.name}`,
        subtitle: 'Điểm 0 (F) • -4 ĐRL • +2★ Bảo vệ đang chờ ngoài cửa!',
        tone: 'danger',
      });
      const summary = computeCpa(this.examRecords);
      this.emitHudSnapshot();
      this.saveProgress();
      return { grade, cpaAfter: summary.cpa, scholarshipAward: 0 };
    }

    const grade = scoreToHustGrade(correctCount, 5);
    const isBest = !prev || correctCount >= prev.bestCorrect;
    const finalCorrect = isBest ? correctCount : prev.bestCorrect;
    const finalGrade = scoreToHustGrade(finalCorrect, 5);
    const wasFirstPass = Boolean(!prev?.passed && finalGrade.passed);

    this.examRecords[courseId] = {
      courseId,
      bestCorrect: finalCorrect,
      totalQuestions: 5,
      letterGrade: finalGrade.letter,
      gradePoint: finalGrade.point,
      attempts: (prev?.attempts ?? 0) + 1,
      passed: finalGrade.passed,
    };

    if (wasFirstPass) {
      this.knowledge += 2;
      this.drl += 2;
    }

    const summary = computeCpa(this.examRecords);
    let scholarshipAward = 0;
    let scholarshipName: string | undefined;

    if (summary.passedCount === EXAM_COURSES.length) {
      this.completeQuest('q_exam_season', true);
      const tierTable = [
        { tier: 3, minCpa: 3.6, money: 600000, drl: 10, name: 'Học bổng Xuất sắc HUST (Loại A)' },
        { tier: 2, minCpa: 3.2, money: 400000, drl: 7, name: 'Học bổng Giỏi HUST (Loại B)' },
        { tier: 1, minCpa: 2.5, money: 200000, drl: 4, name: 'Học bổng Khuyến khích HUST' },
      ];
      const hit = tierTable.find((t) => summary.cpa >= t.minCpa);
      if (hit && hit.tier > this.scholarshipTierClaimed) {
        const prevMoney = [0, 200000, 400000, 600000][this.scholarshipTierClaimed] ?? 0;
        const prevDrl = [0, 4, 7, 10][this.scholarshipTierClaimed] ?? 0;
        scholarshipAward = Math.max(0, hit.money - prevMoney);
        const drlGain = Math.max(0, hit.drl - prevDrl);
        this.scholarshipTierClaimed = hit.tier;
        this.money += scholarshipAward;
        this.drl += drlGain;
        scholarshipName = hit.name;
      }
      if (summary.cpa >= 3.99) {
        this.unlockEasterEgg('ee_cpa_40', true);
      }
    } else if (summary.passedCount >= 1) {
      this.advanceQuest('q_exam_season', 2);
    }

    if (scholarshipAward > 0 && scholarshipName) {
      this.soundSystem.playMissionPassed();
      this.callbacks?.onMissionBanner({
        badge: `🎓 ĐỖ KỲ I • CPA ${summary.cpa.toFixed(2)}`,
        title: scholarshipName,
        subtitle: `+${scholarshipAward.toLocaleString('vi-VN')}đ Học bổng Bách khoa!`,
        tone: 'gold',
      });
    } else if (grade.passed) {
      this.soundSystem.playPickup();
      this.callbacks?.onToast(
        `🎓 ${course.id} (${course.name}): Đạt ${grade.letter} (${grade.point.toFixed(1)}) • CPA hiện tại: ${summary.cpa.toFixed(2)}`,
        'success'
      );
    } else {
      this.soundSystem.playBusted();
      this.callbacks?.onToast(
        `❌ ${course.id}: Trượt môn (${grade.letter})! Ôn lại kiến thức hoặc đóng học phí Thi lại ở Cổng Kỳ Thi [K].`,
        'warn'
      );
    }

    this.checkStoryProgression();
    this.emitHudSnapshot();
    this.saveProgress();
    return { grade, cpaAfter: summary.cpa, scholarshipAward, scholarshipName };
  }

  public getJournalState(): JournalStateSnapshot {
    return {
      flags: Array.from(this.flags),
      items: Array.from(this.items),
      questSteps: Object.fromEntries(this.questSteps),
      easterEggs: Array.from(this.easterEggs),
      currentHour: Math.floor(this.gameMinutes / 60) % 24,
    };
  }

  public applyDialogueChoice(choice: DialogueChoice): { nextNodeId?: string; stayOnSame?: boolean } {
    if (choice.moneyDelta && choice.moneyDelta < 0 && this.money < -choice.moneyDelta && !choice.failNextId) {
      this.callbacks?.onToast('Không đủ tiền mặt! Hãy thắng Bi-a Phú Kỳ hoặc làm nhiệm vụ để kiếm thêm nhé.', 'warn');
      return { stayOnSame: true };
    }

    if (choice.chance !== undefined && Math.random() >= choice.chance) {
      if (choice.failMoneyDelta) this.money = Math.max(0, this.money + choice.failMoneyDelta);
      if (choice.failStaminaDelta) {
        this.stamina = Phaser.Math.Clamp(this.stamina + choice.failStaminaDelta, 0, this.maxStamina);
      }
      if (choice.failAlertDelta) {
        this.addAlertStars(choice.failAlertDelta);
      }
      if (choice.failSetFlag) this.setFlagAndCheckCombos(choice.failSetFlag);
      if (choice.failToast) this.callbacks?.onToast(choice.failToast, 'warn');
      this.emitHudSnapshot();
      this.saveProgress();
      return { nextNodeId: choice.failNextId };
    }

    if (choice.moneyDelta) this.money = Math.max(0, this.money + choice.moneyDelta);
    if (choice.staminaDelta) {
      this.stamina = Phaser.Math.Clamp(this.stamina + choice.staminaDelta, 0, this.maxStamina);
    }
    if (choice.knowledgeDelta) this.knowledge += choice.knowledgeDelta;
    if (choice.drlDelta) this.drl += choice.drlDelta;
    if (choice.alertDelta) {
      this.addAlertStars(choice.alertDelta);
    }
    if (choice.consumeItem) this.items.delete(choice.consumeItem);
    if (choice.giveItem) this.items.add(choice.giveItem);
    if (choice.clearFlag) this.flags.delete(choice.clearFlag);
    if (choice.setFlag) this.setFlagAndCheckCombos(choice.setFlag);
    if (choice.startQuestId) this.startQuest(choice.startQuestId, Boolean(choice.toastMessage));
    if (choice.advanceQuest) this.advanceQuest(choice.advanceQuest.id, choice.advanceQuest.step);
    if (choice.completeQuestId) this.completeQuest(choice.completeQuestId, Boolean(choice.toastMessage));
    if (choice.unlockEasterEggId) this.unlockEasterEgg(choice.unlockEasterEggId, Boolean(choice.toastMessage));

    if (choice.toastMessage) {
      this.callbacks?.onToast(choice.toastMessage, choice.toastTone ?? 'info');
    }

    if (choice.action === 'unlock_tqb_qr') {
      this.tqbQrUnlocked = true;
      this.flags.add('tqb_qr_unlocked');
      this.callbacks?.onToast(
        choice.alertDelta ? 'Lách qua cổng TQB không quét thẻ! (+1★ Kỷ luật)' : 'Đã chào bác bảo vệ & quét mã QR eHUST thành công!',
        choice.alertDelta ? 'warn' : 'success'
      );
    } else if (choice.action === 'clear_alert') {
      this.alertStars = 0;
      this.clearChaseGuards();
    } else if (choice.action === 'open_map') {
      this.endDialogue();
      this.callbacks?.onOpenFullMap();
    } else if (choice.action === 'open_journal') {
      this.endDialogue();
      this.callbacks?.onOpenJournal();
    } else if (choice.action === 'open_exam') {
      const cid = choice.examCourseId;
      this.endDialogue();
      this.callbacks?.onOpenExam(cid);
    } else if (choice.action === 'fast_travel' && choice.travelTarget) {
      const target = choice.travelTarget;
      this.endDialogue();
      this.fastTravelTo(target.x, target.y, target.label);
    }

    if (this.navigator.location.mode === 'overworld') {
      this.updateOutdoorNpcVisibility();
    } else {
      this.rebuildInteriorGraphics();
    }
    this.checkStoryProgression();
    this.emitHudSnapshot();
    this.saveProgress();
    return { nextNodeId: choice.nextId };
  }

  private loadProgress(): void {
    try {
      const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<{
        money: number;
        stamina: number;
        knowledge: number;
        drl: number;
        alertStars: number;
        tqbQrUnlocked: boolean;
        visited: string[];
        flags: string[];
        items: string[];
        questSteps: Record<string, number>;
        easterEggs: string[];
        storyChapter: number;
        ownedBike: boolean;
        ownedMoto: boolean;
        hasRunningShoes: boolean;
        deliveriesCompleted: number;
        phoneMessages: PhoneMessage[];
        examRecords: Record<string, ExamRecord>;
        scholarshipTierClaimed: number;
        minimapVisible: boolean;
        zenHud: boolean;
        studyBuffActive: boolean;
      }>;
      if (typeof saved.hasRunningShoes === 'boolean' && saved.hasRunningShoes) {
        this.hasRunningShoes = true;
        this.maxStamina = 140;
      }
      if (typeof saved.money === 'number') this.money = Math.max(0, saved.money);
      if (typeof saved.stamina === 'number') this.stamina = Phaser.Math.Clamp(saved.stamina, 10, this.maxStamina);
      if (typeof saved.knowledge === 'number') this.knowledge = Math.max(0, saved.knowledge);
      if (typeof saved.drl === 'number') this.drl = Math.max(0, saved.drl);
      if (typeof saved.alertStars === 'number') this.alertStars = Phaser.Math.Clamp(saved.alertStars, 0, 5);
      if (typeof saved.storyChapter === 'number') this.storyChapter = Math.max(1, saved.storyChapter);
      if (typeof saved.ownedBike === 'boolean') this.ownedBike = saved.ownedBike;
      if (typeof saved.ownedMoto === 'boolean') this.ownedMoto = saved.ownedMoto;
      if (typeof saved.deliveriesCompleted === 'number') this.deliveriesCompleted = Math.max(0, saved.deliveriesCompleted);
      if (typeof saved.scholarshipTierClaimed === 'number') this.scholarshipTierClaimed = Math.max(0, saved.scholarshipTierClaimed);
      if (typeof saved.minimapVisible === 'boolean') this.minimapVisible = saved.minimapVisible;
      if (typeof saved.zenHud === 'boolean') this.zenHud = saved.zenHud;
      if (typeof saved.studyBuffActive === 'boolean') this.studyBuffActive = saved.studyBuffActive;
      if (saved.examRecords && typeof saved.examRecords === 'object') {
        this.examRecords = saved.examRecords;
      }
      if (Array.isArray(saved.phoneMessages) && saved.phoneMessages.length > 0) {
        this.phoneMessages = saved.phoneMessages;
      }
      if (typeof saved.tqbQrUnlocked === 'boolean') {
        this.tqbQrUnlocked = saved.tqbQrUnlocked;
        if (saved.tqbQrUnlocked) this.flags.add('tqb_qr_unlocked');
      }
      if (Array.isArray(saved.visited)) {
        this.visitedBuildings = new Set(saved.visited.filter((v): v is string => typeof v === 'string'));
      }
      if (Array.isArray(saved.flags)) {
        this.flags = new Set(saved.flags.filter((v): v is string => typeof v === 'string'));
      }
      if (Array.isArray(saved.items)) {
        this.items = new Set(saved.items.filter((v): v is string => typeof v === 'string'));
      }
      if (saved.questSteps && typeof saved.questSteps === 'object') {
        this.questSteps = new Map(
          Object.entries(saved.questSteps).filter((e): e is [string, number] => typeof e[1] === 'number')
        );
      }
      if (Array.isArray(saved.easterEggs)) {
        this.easterEggs = new Set(saved.easterEggs.filter((v): v is string => typeof v === 'string'));
      }
    } catch {
      // Ignore corrupted localStorage payloads
    }
  }

  private saveProgress(): void {
    try {
      window.localStorage.setItem(
        SAVE_STORAGE_KEY,
        JSON.stringify({
          money: this.money,
          stamina: Math.round(this.stamina),
          knowledge: this.knowledge,
          drl: this.drl,
          alertStars: this.alertStars,
          tqbQrUnlocked: this.tqbQrUnlocked,
          visited: Array.from(this.visitedBuildings),
          flags: Array.from(this.flags),
          items: Array.from(this.items),
          questSteps: Object.fromEntries(this.questSteps),
          easterEggs: Array.from(this.easterEggs),
          storyChapter: this.storyChapter,
          ownedBike: this.ownedBike,
          ownedMoto: this.ownedMoto,
          hasRunningShoes: this.hasRunningShoes,
          deliveriesCompleted: this.deliveriesCompleted,
          phoneMessages: this.phoneMessages.slice(0, 24),
          examRecords: this.examRecords,
          scholarshipTierClaimed: this.scholarshipTierClaimed,
          minimapVisible: this.minimapVisible,
          zenHud: this.zenHud,
          studyBuffActive: this.studyBuffActive,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  private handlePrimaryAction(): void {
    const act = this.currentInteraction;
    if (!act) return;

    if (act.kind === 'enter_building' && act.buildingId) {
      this.enterBuilding(act.buildingId, act.entranceId);
      return;
    }

    if (act.kind === 'door' && act.door) {
      const cur = this.doorStates.get(act.door.id) ?? { isOpen: false, progress: 0 };
      cur.isOpen = !cur.isOpen;
      this.doorStates.set(act.door.id, cur);
      this.callbacks?.onToast(cur.isOpen ? `Đã mở ${act.door.label}.` : `Đã đóng ${act.door.label}.`, 'info');
      return;
    }

    if (act.kind === 'exit' && act.exit) {
      const res = this.navigator.tryExitToOverworld(act.exit);
      if (!res.ok || !res.overworldSpawn) {
        this.callbacks?.onToast(res.reason ?? 'Chỉ có thể ra ngoài từ Tầng 1!', 'warn');
        return;
      }
      this.exitToOverworld(res.overworldSpawn, act.exit.label);
      return;
    }

    if (act.kind === 'stair' && act.stair) {
      this.climbStairs(act.stair, 1);
      return;
    }

    if (act.kind === 'elevator' && act.elevator) {
      const layout = this.navigator.getCurrentFloorLayout();
      if (!layout) return;
      const cabin = this.elevatorSystem.getCabin(act.elevator.cabinId);
      if (!cabin) return;

      const isOpenHere = Math.round(cabin.currentFloor) === layout.floor && cabin.doorProgress > 0.65;
      if (isOpenHere) {
        this.ridingCabinId = cabin.cabinId;
        this.elevatorSystem.startBoardingClose(cabin.cabinId);
        this.callbacks?.onOpenElevator(cabin);
      } else {
        this.elevatorSystem.callElevator(cabin.cabinId, layout.floor);
        this.callbacks?.onToast(
          `Đã bấm gọi ${cabin.label} đến Tầng ${layout.floor}${this.elevatorSystem.getIsRushHour() ? ' (Giờ cao điểm, thang hơi chậm!)' : ''}.`,
          'info'
        );
      }
      return;
    }

    if (act.kind === 'drop' && act.drop) {
      const d = act.drop;
      if (this.flags.has(d.flag)) return;
      this.flags.add(d.flag);
      if (d.itemId) this.items.add(d.itemId);
      if (d.moneyDelta) this.money += d.moneyDelta;
      if (d.knowledgeDelta) this.knowledge += d.knowledgeDelta;
      if (d.drlDelta) this.drl += d.drlDelta;
      this.updateOutdoorNpcVisibility();
      this.callbacks?.onToast(d.message, 'success');
      this.emitHudSnapshot();
      this.saveProgress();
      return;
    }

    if (act.kind === 'prop' && act.prop) {
      if (act.prop.kind === 'billiard_table') {
        this.openPoolForProp(act.prop);
        return;
      }
      if (act.prop.requiresQrGate && !this.tqbQrUnlocked) {
        this.callbacks?.onOpenQrGate();
        return;
      }
      if (act.prop.onceFlag && this.flags.has(act.prop.onceFlag)) {
        this.callbacks?.onToast(`Bạn đã thu thập bí mật tại ${act.prop.label} rồi!`, 'info');
        return;
      }
      if (act.prop.moneyDelta && act.prop.moneyDelta < 0 && this.money < -act.prop.moneyDelta) {
        this.callbacks?.onToast('Không đủ tiền mặt! Ghé Quán ăn/Cà phê hoặc thắng Bi-a Phú Kỳ để kiếm thêm nhé.', 'warn');
        return;
      }
      if (act.prop.moneyDelta) {
        this.money = Math.max(0, this.money + act.prop.moneyDelta);
      }
      if (act.prop.staminaDelta) {
        this.stamina = Phaser.Math.Clamp(this.stamina + act.prop.staminaDelta, 0, this.maxStamina);
      }
      if (act.prop.knowledgeDelta) {
        this.knowledge += act.prop.knowledgeDelta;
      }
      if (act.prop.drlDelta) {
        this.drl += act.prop.drlDelta;
      }
      if (act.prop.kind === 'qr_attendance' && this.navigator.location.buildingId === 'd3_d5') {
        this.setFlagAndCheckCombos('scanned_d3d5_qr');
      }
      if (act.prop.kind === 'desk') {
        this.studyBuffActive = true;
      }
      if (act.prop.setFlag) this.setFlagAndCheckCombos(act.prop.setFlag);
      if (act.prop.giveItem) this.items.add(act.prop.giveItem);
      if (act.prop.advanceQuest) this.advanceQuest(act.prop.advanceQuest.id, act.prop.advanceQuest.step);
      if (act.prop.unlockEasterEggId) this.unlockEasterEgg(act.prop.unlockEasterEggId, true);
      if (act.prop.giveItem) this.soundSystem.playPickup();
      const extraStudy = act.prop.kind === 'desk' && !act.prop.giveItem ? ' (+10s Buff Ôn thi [K]!)' : '';
      this.callbacks?.onToast(act.prop.message + extraStudy, act.prop.giveItem ? 'success' : 'info');
      this.checkStoryProgression();
      this.emitHudSnapshot();
      this.saveProgress();
      return;
    }

    if (act.kind === 'landmark') {
      if (act.landmarkId) {
        const lm = this.mapData.landmarks.find((l) => l.id === act.landmarkId);
        if (lm) {
          this.callbacks?.onOpenPlaceInfo(getPlaceInfoForLandmark(lm));
          return;
        }
      }
      if (act.landmarkMsg) this.callbacks?.onToast(act.landmarkMsg, 'info');
    }
  }

  public openActivePlaceInfo(): void {
    const act = this.currentInteraction;
    if (act?.kind === 'landmark' && act.landmarkId) {
      const lm = this.mapData.landmarks.find((l) => l.id === act.landmarkId);
      if (lm) {
        if (lm.id === 'gate_parabol' && !this.easterEggs.has('ee_parabol_photo')) {
          this.drl += 2;
          this.unlockEasterEgg('ee_parabol_photo');
          this.emitHudSnapshot();
          this.saveProgress();
        }
        this.callbacks?.onOpenPlaceInfo(getPlaceInfoForLandmark(lm));
        return;
      }
    }
    if (act?.kind === 'enter_building' && act.buildingFeature) {
      this.callbacks?.onOpenPlaceInfo(getPlaceInfoForBuilding(act.buildingFeature));
      return;
    }
    if (this.navigator.location.mode === 'interior' && this.navigator.location.buildingId) {
      this.openInfoForBuildingId(this.navigator.location.buildingId);
      return;
    }
    let bestLm: { d: number; item: (typeof MAP_DATA.landmarks)[number] } | null = null;
    for (const lm of this.mapData.landmarks) {
      const d = Math.hypot(this.playerX - lm.x, this.playerY - lm.y);
      if (d < 260 && (!bestLm || d < bestLm.d)) bestLm = { d, item: lm };
    }
    let bestBld: { d: number; item: BuildingFeature } | null = null;
    for (const b of this.mapData.buildings) {
      if (!b.name) continue;
      const d = Math.hypot(this.playerX - b.center[0], this.playerY - b.center[1]);
      if (d < 260 && (!bestBld || d < bestBld.d)) bestBld = { d, item: b };
    }
    if (bestLm && (!bestBld || bestLm.d <= bestBld.d)) {
      this.callbacks?.onOpenPlaceInfo(getPlaceInfoForLandmark(bestLm.item));
    } else if (bestBld) {
      this.callbacks?.onOpenPlaceInfo(getPlaceInfoForBuilding(bestBld.item));
    } else {
      this.callbacks?.onToast('Hãy lại gần cổng, bia đá hoặc tòa nhà để xem ảnh thực tế [Giữ E / I].', 'info');
    }
  }

  public openInfoForBuildingId(buildingId: string): void {
    const b = this.mapData.buildings.find((item) => item.enterableId === buildingId || String(item.id) === buildingId);
    if (b) {
      this.callbacks?.onOpenPlaceInfo(getPlaceInfoForBuilding(b));
    }
  }

  public enterBuildingFromUi(buildingId: string, entranceId?: string): void {
    if (this.navigator.location.mode === 'overworld') {
      const b = this.mapData.buildings.find((item) => item.enterableId === buildingId);
      if (b?.entrance) {
        this.playerX = b.entrance[0];
        this.playerY = b.entrance[1];
      }
      this.enterBuilding(buildingId, entranceId ?? b?.entranceId);
    }
  }

  private handleSecondaryAction(): void {
    const act = this.currentInteraction;
    if (act?.kind === 'stair' && act.stair) {
      this.climbStairs(act.stair, -1);
    }
  }

  private findNearestFence(
    px: number,
    py: number,
    maxDist: number
  ): { fence: NonNullable<HustMapData['fences']>[number]; dist: number; isHoriz: boolean } | null {
    let best: { fence: NonNullable<HustMapData['fences']>[number]; dist: number; isHoriz: boolean } | null = null;
    for (const f of this.mapData.fences ?? []) {
      const dx = f.x2 - f.x1;
      const dy = f.y2 - f.y1;
      const len2 = dx * dx + dy * dy;
      const t = len2 > 0 ? Math.max(0, Math.min(1, ((px - f.x1) * dx + (py - f.y1) * dy) / len2)) : 0;
      const dist = Math.hypot(px - (f.x1 + t * dx), py - (f.y1 + t * dy));
      if (dist <= maxDist && (!best || dist < best.dist)) {
        best = { fence: f, dist, isHoriz: Math.abs(dx) >= Math.abs(dy) };
      }
    }
    return best;
  }

  private handleClimbOrSneakAction(): void {
    if (this.isTalking || this.isClimbingFence) return;
    const act = this.currentInteraction;
    if (act?.kind === 'prop' && act.prop?.requiresQrGate && !this.tqbQrUnlocked) {
      this.tqbQrUnlocked = true;
      this.flags.add('tqb_qr_unlocked');
      this.addAlertStars(1, 'Bạn lén lách qua cổng TQB mà không chào bảo vệ! (+1★ Kỷ luật)');
      this.emitHudSnapshot();
      return;
    }

    if (this.navigator.location.mode !== 'overworld') return;
    if (this.vehicleMode !== 'foot') {
      this.vehicleMode = 'foot';
      this.updatePlayerVisual(false);
    }

    // 1) Special free squeeze through the bent-bar gap behind KTX B9
    if (act?.kind === 'landmark' && act.landmarkId === 'fence_b9') {
      const fenceLm = this.mapData.landmarks.find((l) => l.id === 'fence_b9');
      const gapX = fenceLm?.x ?? this.playerX;
      const gapY = fenceLm?.y ?? 792;
      const targetY = this.playerY < gapY ? gapY + 34 : gapY - 34;
      const [sx, sy] = this.findSafeOverworldPos(gapX, targetY);
      this.playerX = sx;
      this.playerY = sy;
      this.updatePlayerVisual(false);

      const h = Math.floor(this.gameMinutes / 60) % 24;
      if (h >= 23 || h < 5) {
        const guard = this.npcs.find((n) => n.label === 'Bảo vệ B9');
        const facingHole = guard
          ? (guard.vx >= 0 && guard.x < gapX && gapX - guard.x < 155) ||
            (guard.vx < 0 && guard.x > gapX && guard.x - gapX < 155)
          : false;
        if (facingHole) {
          this.addAlertStars(1, 'Đèn pin bảo vệ rọi trúng khi chui qua lỗ hổng song sắt B9! (+1★ Kỷ luật)');
          this.emitHudSnapshot();
          this.saveProgress();
        } else {
          this.setFlagAndCheckCombos('sneaked_b9_night');
          this.unlockEasterEgg('ee_b9_ninja', true);
          if (this.questSteps.get('q_night_b9_stealth') === 2 || this.items.has('banh_mi_dem')) {
            this.advanceQuest('q_night_b9_stealth', 3);
          }
          this.callbacks?.onToast(
            '🥷 Lách qua lỗ hổng song sắt KTX B9 thành công (mở khóa Easter Egg Ninja 23h15)!',
            'success'
          );
          this.emitHudSnapshot();
          this.saveProgress();
        }
      } else {
        this.callbacks?.onToast('Đã chui qua khe song sắt KTX B9! (Ban đêm 23h cần canh đèn pin bảo vệ)', 'info');
      }
      return;
    }

    // 2) Universal vault/climb over ANY fence in the overworld!
    const nearFence = this.findNearestFence(this.playerX, this.playerY, 50);
    if (!nearFence) {
      this.callbacks?.onToast('Hãy đứng sát hàng rào để bấm [C] trèo qua!', 'info');
      return;
    }
    if (this.stamina < 6) {
      this.callbacks?.onToast('Không đủ thể lực để trèo rào! (Cần 6 Thể lực)', 'warn');
      return;
    }

    const { fence: f, isHoriz } = nearFence;
    const rawTargetX = isHoriz
      ? Phaser.Math.Clamp(this.playerX, Math.min(f.x1, f.x2) + 8, Math.max(f.x1, f.x2) - 8)
      : this.playerX < f.x1
        ? f.x1 + 34
        : f.x1 - 34;
    const rawTargetY = isHoriz
      ? this.playerY < f.y1
        ? f.y1 + 34
        : f.y1 - 34
      : Phaser.Math.Clamp(this.playerY, Math.min(f.y1, f.y2) + 8, Math.max(f.y1, f.y2) - 8);

    const [sx, sy] = this.findSafeOverworldPos(rawTargetX, rawTargetY);
    const crossed = isHoriz
      ? (this.playerY < f.y1 && sy > f.y1 + 8) || (this.playerY > f.y1 && sy < f.y1 - 8)
      : (this.playerX < f.x1 && sx > f.x1 + 8) || (this.playerX > f.x1 && sx < f.x1 - 8);
    if (!crossed) {
      this.callbacks?.onToast('Phía bên kia hàng rào bị vướng vật cản, hãy dịch sang một chút để trèo!', 'warn');
      return;
    }

    const startX = this.playerX;
    const startY = this.playerY;
    const dx = sx - startX;
    const dy = sy - startY;
    if (Math.abs(dx) >= Math.abs(dy)) {
      this.facingDir = dx >= 0 ? 'right' : 'left';
    } else {
      this.facingDir = dy >= 0 ? 'down' : 'up';
    }

    this.stamina = Math.max(0, this.stamina - 6);
    this.staminaRegenCooldown = 1.2;
    this.isClimbingFence = true;
    this.emitHudSnapshot();

    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 280,
      ease: 'Sine.easeInOut',
      onUpdate: (tween) => {
        const t = tween.getValue() ?? 0;
        this.playerX = startX + dx * t;
        this.playerY = startY + dy * t;
        const arcLift = Math.sin(t * Math.PI) * 24;
        const key = `player_${this.facingDir}_1`;
        if (this.playerSprite.texture.key !== key) this.playerSprite.setTexture(key);
        this.playerSprite.setPosition(Math.round(this.playerX), Math.round(this.playerY - arcLift));
        this.playerSprite.setDepth(Math.max(startY, sy) + 25);
      },
      onComplete: () => {
        this.isClimbingFence = false;
        this.playerX = sx;
        this.playerY = sy;
        this.updatePlayerVisual(false);

        const h = Math.floor(this.gameMinutes / 60) % 24;
        const guard = this.npcs.find((n) => n.label === 'Bảo vệ B9');
        const caughtByGuard =
          (h >= 23 || h < 5) && guard && Math.hypot(guard.x - sx, guard.y - sy) < 175;
        if (caughtByGuard) {
          this.alertStars = Math.min(5, this.alertStars + 1);
          this.callbacks?.onToast('Trèo rào ban đêm bị bác bảo vệ phát hiện! (-6 Thể lực • +1★ Kỷ luật)', 'warn');
        } else {
          this.callbacks?.onToast('Đã trèo qua hàng rào thành công! (-6 Thể lực)', 'success');
        }
        this.emitHudSnapshot();
      },
    });
  }

  private climbStairs(stair: StairwellDef, delta: 1 | -1): void {
    if (delta > 0 && this.stamina < 4) {
      this.callbacks?.onToast('Hết thể lực để leo thang bộ! Hãy nghỉ một lát hoặc đi thang máy.', 'warn');
      return;
    }
    const res = this.navigator.useStairs(stair, delta);
    if (!res.ok || !res.spawn || !res.newFloor) {
      this.callbacks?.onToast(res.reason ?? 'Không thể đi hướng này.', 'warn');
      return;
    }

    this.stamina = Math.max(0, this.stamina - res.staminaCost);
    if (res.staminaCost > 0) this.staminaRegenCooldown = 2.0;
    this.interiorTransitionLock = true;
    this.cameras.main.fadeOut(140, 10, 14, 24);
    this.time.delayedCall(150, () => {
      this.playerX = res.spawn![0];
      this.playerY = res.spawn![1];
      this.updatePlayerVisual(false);
      this.rebuildInteriorGraphics();
      this.cameras.main.fadeIn(140, 10, 14, 24);
      this.interiorTransitionLock = false;
      this.emitHudSnapshot();
      const layout = this.navigator.getCurrentFloorLayout();
      const costText = res.staminaCost > 0 ? ` (-${res.staminaCost} Thể lực)` : '';
      this.callbacks?.onToast(
        `${delta > 0 ? '▲ Leo lên' : '▼ Đi xuống'} ${layout?.title ?? `Tầng ${res.newFloor}`}${costText}`,
        'success'
      );
    });
  }

  public enterBuilding(buildingId: EnterableBuildingId, entranceId?: string): void {
    this.overworldSavedPos = [this.playerX, this.playerY];
    this.interiorTransitionLock = true;
    this.cameras.main.fadeOut(150, 10, 14, 24);
    this.time.delayedCall(160, () => {
      const entered = this.navigator.enterBuilding(buildingId, entranceId);
      if (entered.def.hasElevators) {
        this.elevatorSystem.ensureBuildingElevators(entered.def.id, entered.def.maxFloor, entered.def.shortName);
      }
      this.setOverworldVisible(false);
      this.clearChaseGuards();
      this.vehicleMode = 'foot';
      this.interiorContainer.setVisible(true);
      this.playerX = entered.spawn[0];
      this.playerY = entered.spawn[1];
      this.facingDir = 'down';
      this.updatePlayerVisual(false);
      this.rebuildInteriorGraphics();
      this.cameras.main.fadeIn(150, 10, 14, 24);
      this.interiorTransitionLock = false;
      const isFirstVisit = !this.visitedBuildings.has(buildingId);
      if (isFirstVisit) {
        this.visitedBuildings.add(buildingId);
        this.drl += 1;
      }
      this.checkStoryProgression();
      this.saveProgress();
      this.emitHudSnapshot();
      this.callbacks?.onToast(
        isFirstVisit
          ? `Khám phá mới: ${entered.def.name} (${this.visitedBuildings.size}/${this.totalEnterableBuildings}) • +1 ĐRL!`
          : `Đã mở cửa vào ${entered.def.name} — ${entered.layout.title}`,
        isFirstVisit ? 'success' : 'info'
      );
    });
  }

  public exitToOverworld(spawn: Point2D, exitLabel: string): void {
    this.interiorTransitionLock = true;
    this.cameras.main.fadeOut(150, 10, 14, 24);
    this.time.delayedCall(160, () => {
      this.interiorContainer.setVisible(false);
      this.setOverworldVisible(true);
      const [sx, sy] = this.findSafeOverworldPos(spawn[0], spawn[1]);
      this.playerX = sx;
      this.playerY = sy;
      this.facingDir = 'down';
      this.updatePlayerVisual(false);
      this.cameras.main.setBounds(0, 0, this.mapData.meta.width, this.mapData.meta.height);
      this.cameras.main.setZoom(this.gameplayZoom);
      this.cameras.main.fadeIn(150, 10, 14, 24);
      this.interiorTransitionLock = false;
      this.emitHudSnapshot();
      this.callbacks?.onToast(`Đã ra khỏi tòa nhà qua ${exitLabel}.`, 'info');
    });
  }

  // =========================================================================
  // MINIMAP-ONLY ZOOM & EXTERNAL HUD ACTIONS
  // =========================================================================
  public zoomMinimapBy(factor: number): number {
    this.minimapZoom = Phaser.Math.Clamp(this.minimapZoom * factor, 0.055, 0.28);
    this.renderMinimap();
    return this.minimapZoom;
  }

  public getMinimapZoomPct(): number {
    return Math.round((this.minimapZoom / 0.11) * 100);
  }

  public selectElevatorDestination(cabinId: string, floor: number): void {
    this.elevatorSystem.callElevator(cabinId, floor);
  }

  public stepOutOfElevator(cabinId: string): void {
    const cabin = this.elevatorSystem.getCabin(cabinId);
    if (!cabin) {
      this.ridingCabinId = null;
      return;
    }
    const targetFloor = Math.round(cabin.currentFloor);
    const res = this.navigator.exitViaElevator(cabinId, targetFloor);
    this.ridingCabinId = null;
    if (res.ok && res.spawn) {
      this.playerX = res.spawn[0];
      this.playerY = res.spawn[1];
      this.updatePlayerVisual(false);
      this.rebuildInteriorGraphics();
      this.emitHudSnapshot();
      this.callbacks?.onToast(`Bước ra khỏi thang máy tại Tầng ${targetFloor}.`, 'success');
    }
  }

  public unlockTqbQrGate(): void {
    this.tqbQrUnlocked = true;
    this.flags.add('tqb_qr_unlocked');
    this.callbacks?.onToast('Đã chào bác bảo vệ & quét mã QR eHUST thành công! Cổng Thư viện TQB đã mở.', 'success');
    this.emitHudSnapshot();
    this.saveProgress();
  }

  public setGameTimePreset(hour: number, minute: number): void {
    this.gameMinutes = hour * 60 + minute;
    this.elevatorSystem.setGameMinutes(this.gameMinutes);
    this.emitHudSnapshot();
  }

  public setGpsTarget(target: { name: string; x: number; y: number } | null): void {
    this.gpsTarget = target;
    this.emitHudSnapshot();
  }

  public fastTravelTo(x: number, y: number, label: string): void {
    if (this.navigator.location.mode === 'interior') {
      this.navigator.location = { mode: 'overworld', buildingId: null, floor: 1 };
      this.interiorContainer.setVisible(false);
      this.setOverworldVisible(true);
      this.cameras.main.setBounds(0, 0, this.mapData.meta.width, this.mapData.meta.height);
      this.cameras.main.setZoom(this.gameplayZoom);
    }
    const [sx, sy] = this.findSafeOverworldPos(x, y);
    this.playerX = sx;
    this.playerY = sy;
    this.updatePlayerVisual(false);
    this.emitHudSnapshot();
    this.callbacks?.onToast(`Đi nhanh tới ${label}.`, 'info');
  }

  public getElevatorCabin(cabinId: string): ElevatorCabinState | undefined {
    return this.elevatorSystem.getCabin(cabinId);
  }

  private openPoolForProp(prop: InteractableProp): void {
    const floor = this.navigator.location.floor;
    const isStakesFloor = this.navigator.location.buildingId === 'phu_ky' && floor === 2;
    this.callbacks?.onOpenPoolGame({
      tableId: prop.id,
      tableLabel: prop.label,
      isStakesFloor,
      opponentName: isStakesFloor ? 'Hùng "Rồng"' : 'Bạn phòng B9',
    });
  }

  public finishPoolMatch(outcome: 'win' | 'lose', isStakesFloor: boolean): void {
    this.stamina = Math.max(0, this.stamina - 5);
    if (outcome === 'win') {
      const reward = isStakesFloor ? 100000 : 50000;
      this.money += reward;
      this.drl = Math.min(100, this.drl + (isStakesFloor ? 0 : 1));
      if (isStakesFloor) {
        this.setFlagAndCheckCombos('helped_phuky_debt');
        this.completeQuest('q_phuky_debt', true);
        this.unlockEasterEgg('ee_phuky_shark', true);
        this.drl = Math.min(100, this.drl + 3);
      }
      this.callbacks?.onToast(
        isStakesFloor
          ? `🎱 Thắng kèo Tầng 2 Phú Kỳ! Nhận +${reward.toLocaleString('vi-VN')}đ, +3 ĐRL & giải cứu bạn phòng!`
          : `🎱 Thắng bạn cùng phòng! Nhận +${reward.toLocaleString('vi-VN')}đ tiền cà phê (+1 ĐRL).`,
        'success'
      );
    } else if (isStakesFloor) {
      const loss = Math.min(this.money, 50000);
      this.money -= loss;
      this.callbacks?.onToast(
        `🎱 Thua kèo Bi-a Độ Tầng 2 (-${loss.toLocaleString('vi-VN')}đ). Gỡ lại hoặc hỏi thăm bạn phòng nhé!`,
        'warn'
      );
    } else {
      this.callbacks?.onToast('🎱 Thua nhẹ ván giao hữu! Bấm Chơi lại nếu muốn phục thù.', 'info');
    }
    this.checkStoryProgression();
    this.emitHudSnapshot();
    this.saveProgress();
  }

  private resolveCurrentZoneName(px: number, py: number): string {
    for (const z of this.mapData.zones ?? []) {
      if (px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) {
        return z.name;
      }
    }
    return 'Khuôn viên ĐH Bách khoa Hà Nội';
  }

  private emitHudSnapshot(): void {
    const bDef = this.navigator.getCurrentBuilding();
    const layout = this.navigator.getCurrentFloorLayout();
    const cabins = bDef ? this.elevatorSystem.getCabinsForBuilding(bDef.id) : [];
    const wx = this.navigator.location.mode === 'overworld' ? this.playerX : this.overworldSavedPos[0];
    const wy = this.navigator.location.mode === 'overworld' ? this.playerY : this.overworldSavedPos[1];

    let questsCompleted = 0;
    let activeQuestTitle: string | null = null;
    let activeQuestStepText: string | null = null;
    for (const q of QUESTS) {
      const st = this.questSteps.get(q.id);
      if (st === 999) {
        questsCompleted++;
      } else if (st !== undefined && !activeQuestTitle) {
        activeQuestTitle = q.title;
        const stepObj = q.steps.find((s) => s.step === st) ?? q.steps[0];
        activeQuestStepText = stepObj ? `Bước ${stepObj.step}/${q.steps.length}: ${stepObj.text}` : null;
      }
    }

    const curChapter = STORY_CHAPTERS[this.storyChapter - 1];
    const storyTitle = curChapter
      ? `${curChapter.code}: ${curChapter.title}`
      : 'FREE-ROAM: Huyền Thoại Bách Khoa K71';
    const storyObjective = curChapter
      ? curChapter.objective
      : 'Đã hoàn thành 6 Chương Cốt truyện! Tự do lái Wave Đỏ, chạy Ship Đồ [P] & săn 8 Easter Eggs.';
    const unreadSmsCount = this.phoneMessages.filter((m) => m.unread).length;

    const cpaSummary = computeCpa(this.examRecords);

    this.callbacks?.onStateChange({
      mode: this.navigator.location.mode,
      buildingId: this.navigator.location.buildingId,
      buildingName: bDef?.name ?? 'ĐH Bách khoa Hà Nội',
      zoneName: this.resolveCurrentZoneName(wx, wy),
      floor: this.navigator.location.floor,
      maxFloor: bDef?.maxFloor ?? 1,
      floorTitle: layout?.title ?? 'Ngoài trời',
      floorSubtitle: layout?.subtitle ?? 'Phố xá & Khuôn viên HUST',
      skybridgeTag: layout?.skybridgeTag,
      money: this.money,
      stamina: this.stamina,
      maxStamina: this.maxStamina,
      knowledge: this.knowledge,
      drl: this.drl,
      gameMinutes: this.gameMinutes,
      isRushHour: this.elevatorSystem.getIsRushHour(),
      tqbQrUnlocked: this.tqbQrUnlocked,
      alertStars: this.alertStars,
      playerX: wx,
      playerY: wy,
      gpsTarget: this.gpsTarget,
      elevators: cabins.map((c) => ({ ...c })),
      visitedCount: this.visitedBuildings.size,
      totalBuildings: this.totalEnterableBuildings,
      questsCompleted,
      questsTotal: QUESTS.length,
      easterEggsFound: this.easterEggs.size,
      easterEggsTotal: EASTER_EGGS.length,
      activeQuestTitle,
      activeQuestStepText,
      isRaining: this.isRaining,
      storyChapter: this.storyChapter,
      storyTitle,
      storyObjective,
      vehicleMode: this.vehicleMode,
      ownedBike: this.ownedBike,
      ownedMoto: this.ownedMoto,
      unreadSmsCount,
      activeDelivery: this.activeDelivery
        ? {
            title: this.activeDelivery.job.title,
            dropoffName: this.activeDelivery.job.dropoffName,
            remainingSec: Math.max(0, Math.ceil(this.activeDelivery.remainingSec)),
            rewardMoney: this.activeDelivery.job.rewardMoney,
          }
        : null,
      wantedCooldownPct: this.alertStars > 0 ? Math.min(1, this.escapeTimer / this.escapeDuration) : 0,
      soundMuted: this.soundSystem.muted,
      radioOn: this.soundSystem.radioOn,
      cpa: cpaSummary.cpa,
      examsPassed: cpaSummary.passedCount,
      examsTotal: EXAM_COURSES.length,
      minimapVisible: this.minimapVisible,
      zenHud: this.zenHud,
      studyBuffActive: this.studyBuffActive,
    });
  }

  private buildStaticMinimapCache(): void {
    const s = this.minimapStaticScale;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.ceil(this.mapData.meta.width * s));
    canvas.height = Math.max(1, Math.ceil(this.mapData.meta.height * s));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(s, s);
    ctx.fillStyle = '#1b2824';
    ctx.fillRect(0, 0, this.mapData.meta.width, this.mapData.meta.height);

    for (const l of this.mapData.leisures) {
      ctx.fillStyle = l.kind === 'stadium' ? '#2d6a4f' : '#264632';
      ctx.beginPath();
      l.polygon.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#38bdf8';
    for (const w of this.mapData.waters) {
      ctx.beginPath();
      w.polygon.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();
    }

    for (const r of this.mapData.roads) {
      ctx.strokeStyle = r.highway === 'primary' ? '#94a3b8' : r.highway === 'secondary' ? '#64748b' : '#475569';
      ctx.lineWidth = r.highway === 'primary' ? 120 : r.highway === 'secondary' ? 88 : 44;
      ctx.beginPath();
      r.points.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
    }

    for (const b of this.mapData.buildings) {
      const isFlagship = ['tqb', 'd3_d5', 'c7', 'b9', 'c1', 'phu_ky'].includes(b.enterableId ?? '');
      ctx.fillStyle = isFlagship
        ? '#f59e0b'
        : b.category === 'hospital'
          ? '#60a5fa'
          : b.category === 'academic' || b.category === 'library'
            ? '#eab308'
            : '#cbd5e1';
      ctx.beginPath();
      b.polygon.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();
    }

    this.minimapStaticCanvas = canvas;
  }

  // =========================================================================
  // LIVE MINIMAP RENDERER (Supports Minimap-Only Zoom!)
  // =========================================================================
  private renderMinimap(): void {
    const canvas = this.callbacks?.getMinimapCanvas();
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cw = canvas.width;
    const ch = canvas.height;
    ctx.clearRect(0, 0, cw, ch);

    if (this.navigator.location.mode === 'interior') {
      const layout = this.navigator.getCurrentFloorLayout();
      if (!layout) return;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, cw, ch);

      const scale = Math.min((cw - 16) / layout.bounds.w, (ch - 16) / layout.bounds.h);
      const ox = (cw - layout.bounds.w * scale) / 2;
      const oy = (ch - layout.bounds.h * scale) / 2;

      for (const r of layout.rooms) {
        ctx.fillStyle = r.kind === 'skybridge' ? '#38bdf8' : '#334155';
        ctx.fillRect(ox + r.x * scale, oy + r.y * scale, r.w * scale, r.h * scale);
      }
      for (const d of layout.doors) {
        const st = this.doorStates.get(d.id);
        ctx.fillStyle = st?.isOpen ? '#4ade80' : '#f97316';
        ctx.fillRect(ox + d.x * scale, oy + d.y * scale, Math.max(4, d.w * scale), Math.max(4, d.h * scale));
      }
      for (const st of layout.stairwells) {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(ox + st.x * scale, oy + st.y * scale, st.w * scale, st.h * scale);
      }
      for (const el of layout.elevators) {
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(ox + el.x * scale, oy + el.y * scale, el.w * scale, el.h * scale);
      }
      for (const ex of layout.exits) {
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(ox + ex.x * scale, oy + ex.y * scale, ex.w * scale, ex.h * scale);
      }
      for (const npc of layout.npcs) {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(ox + npc.x * scale - 2, oy + npc.y * scale - 2, 4, 4);
      }
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(ox + this.playerX * scale, oy + this.playerY * scale, 4, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    // Overworld Minimap (pre-rendered offscreen cache + dynamic GPS/player)
    ctx.fillStyle = '#1b2824';
    ctx.fillRect(0, 0, cw, ch);

    ctx.save();
    ctx.translate(cw / 2, ch / 2);
    ctx.scale(this.minimapZoom, this.minimapZoom);
    ctx.translate(-this.playerX, -this.playerY);

    if (this.minimapStaticCanvas) {
      ctx.drawImage(this.minimapStaticCanvas, 0, 0, this.mapData.meta.width, this.mapData.meta.height);
    }

    if (this.gpsTarget) {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.moveTo(this.playerX, this.playerY);
      ctx.lineTo(this.gpsTarget.x, this.gpsTarget.y);
      ctx.stroke();
    }

    // GTA Radar Blips: Story Waypoint (Gold), Delivery (Cyan), Chase Guards (Red/Blue)
    if (this.storyChapter <= STORY_CHAPTERS.length) {
      const wp = STORY_CHAPTERS[this.storyChapter - 1].waypoint;
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(wp.x, wp.y, 46, 0, Math.PI * 2);
      ctx.fill();
    }
    if (this.activeDelivery) {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(this.activeDelivery.job.dropoffX, this.activeDelivery.job.dropoffY, 52, 0, Math.PI * 2);
      ctx.fill();
    }
    const flash = Math.floor(this.time.now / 250) % 2 === 0;
    for (const g of this.chaseGuards) {
      ctx.fillStyle = flash ? '#ef4444' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(g.x, g.y, 40, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Player beacon
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cw / 2, ch / 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}
