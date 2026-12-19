export type BuildingCategory =
  | 'library'
  | 'academic'
  | 'dorm'
  | 'sport'
  | 'service'
  | 'hospital'
  | 'entertainment'
  | 'surrounding';

export type BuildingArchetype =
  | 'tqb'
  | 'd3_d5'
  | 'c7'
  | 'b9'
  | 'c1'
  | 'phu_ky'
  | 'soict_b1'
  | 'union_c2'
  | 'chem_lab'
  | 'lecture_hall'
  | 'library'
  | 'dorm'
  | 'canteen_cafe'
  | 'shop_service'
  | 'sport_hall'
  | 'medical'
  | 'apartment_civic';

export type EnterableBuildingId = string;

export type Point2D = [number, number];

export interface BuildingFeature {
  id: number;
  name: string;
  category: BuildingCategory;
  archetype?: BuildingArchetype;
  spriteKey?: string;
  levels: number;
  polygon: Point2D[];
  center: Point2D;
  bounds: [number, number, number, number]; // minX, minY, maxX, maxY
  enterableId?: EnterableBuildingId;
  entrance?: Point2D;
  entranceId?: string;
}

export interface RoadFeature {
  id: number;
  name: string;
  highway: string;
  points: Point2D[];
}

export interface AreaFeature {
  id: number;
  name: string;
  kind: string;
  polygon: Point2D[];
  center: Point2D;
}

export interface TreeProp {
  x: number;
  y: number;
  kind: 'big' | 'flamboyant' | 'bush';
}

export interface OutdoorProp {
  x: number;
  y: number;
  kind:
    | 'bench'
    | 'lamp'
    | 'bike_row'
    | 'tea_stall'
    | 'flowers'
    | 'bus_stop'
    | 'flagpole'
    | 'fountain'
    | 'trash_bin'
    | 'guard_booth'
    | 'atm_kiosk'
    | 'sign_parking'
    | 'food_cart';
}

export interface GroundSurface {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'plaza' | 'sidewalk' | 'courtyard' | 'park' | 'parking';
  curb?: boolean;
}

export interface CrosswalkDef {
  x: number;
  y: number;
  w: number;
  h: number;
  orientation: 'horizontal' | 'vertical';
}

export interface FenceSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  style?: 'campus' | 'hospital' | 'park';
}

export interface MapZoneDef {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LandmarkPoint {
  id: string;
  name: string;
  kind: 'gate' | 'fence' | 'sport' | 'bus' | 'hospital' | 'entertainment' | 'monument' | 'parking';
  x: number;
  y: number;
  enterableId?: EnterableBuildingId;
  entranceId?: string;
  description: string;
}

export interface PlacePhotoItem {
  url: string;
  caption: string;
}

export interface PlaceInfoEntry {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  photoUrl?: string;
  gallery?: PlacePhotoItem[];
  photoCredit?: string;
  address: string;
  hours?: string;
  description: string;
  facts: string[];
  relatedPlaces?: string[];
  missingPhotoHint?: string;
  enterableBuildingId?: EnterableBuildingId;
  entranceId?: string;
}

export interface HustMapData {
  meta: {
    width: number;
    height: number;
    scalePxPerMeter: number;
    latMin: number;
    latMax: number;
    lonMin: number;
    lonMax: number;
    spawn: Point2D;
  };
  buildings: BuildingFeature[];
  roads: RoadFeature[];
  waters: AreaFeature[];
  leisures: AreaFeature[];
  trees: TreeProp[];
  outdoorProps: OutdoorProp[];
  landmarks: LandmarkPoint[];
  surfaces?: GroundSurface[];
  crosswalks?: CrosswalkDef[];
  fences?: FenceSegment[];
  zones?: MapZoneDef[];
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RoomDef {
  id: string;
  label: string;
  kind:
    | 'hall'
    | 'corridor'
    | 'classroom'
    | 'library'
    | 'dorm_room'
    | 'lab'
    | 'billiard'
    | 'utility'
    | 'skybridge'
    | 'cafe'
    | 'canteen'
    | 'shop'
    | 'auditorium'
    | 'medical'
    | 'sport'
    | 'pool_swim';
  x: number;
  y: number;
  w: number;
  h: number;
  floorColor?: number;
}

export interface StairwellDef {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minFloor: number;
  maxFloor: number;
}

export interface ElevatorDoorDef {
  bankId: string;
  cabinId: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minFloor: number;
  maxFloor: number;
}

export interface DoorDef {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  orientation: 'horizontal' | 'vertical';
  initiallyOpen?: boolean;
}

export type DecorationKind =
  | 'bookshelf'
  | 'study_desk'
  | 'class_desk'
  | 'chalkboard'
  | 'bunk_bed'
  | 'pc_desk'
  | 'anime_poster'
  | 'billiard_table'
  | 'vending'
  | 'locker'
  | 'rug_red'
  | 'potted_plant'
  | 'cafe_counter'
  | 'cafe_table'
  | 'canteen_counter'
  | 'canteen_table'
  | 'book_island'
  | 'checkout'
  | 'shelf_retail'
  | 'server_rack'
  | 'lab_bench'
  | 'stage_podium'
  | 'auditorium_row'
  | 'hospital_bed'
  | 'barber_station'
  | 'photocopier'
  | 'hoop_sport'
  | 'mixue_counter'
  | 'bakery_case'
  | 'dorm_desk'
  | 'cnc_machine'
  | 'oscilloscope_bench'
  | 'lounge_sofa'
  | 'trophy_case'
  | 'reception_desk'
  | 'dining_table_vn'
  | 'ac_unit'
  | 'wall_clock'
  | 'hust_banner'
  | 'menu_board'
  | 'info_stand'
  | 'qr_gate'
  | 'water_cooler'
  | 'trash_can';

export interface DecorationDef {
  kind: DecorationKind;
  x: number;
  y: number;
  w?: number;
  h?: number;
  label?: string;
}

export interface ExitDoorDef {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  entranceKey?: string;
  overworldSpawn?: Point2D;
}

export interface InteractableProp {
  id: string;
  kind: 'guard_qr' | 'info_board' | 'desk' | 'bed' | 'poster' | 'billiard_table' | 'qr_attendance' | 'vending' | 'balcony' | 'npc';
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  message: string;
  staminaDelta?: number;
  moneyDelta?: number;
  knowledgeDelta?: number;
  drlDelta?: number;
  requiresQrGate?: boolean;
  setFlag?: string;
  giveItem?: string;
  requireFlag?: string;
  onceFlag?: string;
  unlockEasterEggId?: string;
  advanceQuest?: { id: string; step: number };
}

export type NpcSpriteKind =
  | 'guard'
  | 'lecturer'
  | 'staff'
  | 'student'
  | 'tattoo'
  | 'doctor'
  | 'cat'
  | 'broker'
  | 'hoodie'
  | 'alumni'
  | 'vendor';

export interface DialogueChoice {
  label: string;
  nextId?: string;
  moneyDelta?: number;
  staminaDelta?: number;
  knowledgeDelta?: number;
  drlDelta?: number;
  alertDelta?: number;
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
  chance?: number;
  failNextId?: string;
  failMoneyDelta?: number;
  failStaminaDelta?: number;
  failAlertDelta?: number;
  failSetFlag?: string;
  failToast?: string;
  setFlag?: string;
  clearFlag?: string;
  giveItem?: string;
  consumeItem?: string;
  startQuestId?: string;
  advanceQuest?: { id: string; step: number };
  completeQuestId?: string;
  unlockEasterEggId?: string;
  toastMessage?: string;
  toastTone?: 'info' | 'warn' | 'success';
  action?: 'unlock_tqb_qr' | 'open_map' | 'clear_alert' | 'open_journal' | 'fast_travel' | 'open_exam';
  examCourseId?: ExamCourseId;
  travelTarget?: { x: number; y: number; label: string };
}

export interface ConditionalRedirect {
  requireFlag?: string;
  forbidFlag?: string;
  requireItem?: string;
  minHour?: number;
  maxHour?: number;
  minAlert?: number;
  minKnowledge?: number;
  targetNodeId: string;
}

export interface DialogueNode {
  id: string;
  text: string;
  choices: DialogueChoice[];
  conditionalRedirects?: ConditionalRedirect[];
}

export interface NpcDef {
  id: string;
  name: string;
  role: string;
  spriteKind: NpcSpriteKind;
  x: number;
  y: number;
  floor?: number;
  startNodeId: string;
  nodes: Record<string, DialogueNode>;
  visibleHours?: [number, number];
  questId?: string;
}

export interface GameItemDef {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface QuestStepDef {
  step: number;
  text: string;
  gps?: { name: string; x: number; y: number };
}

export interface QuestDef {
  id: string;
  title: string;
  category: 'main' | 'side' | 'secret';
  giver: string;
  summary: string;
  rewardText: string;
  steps: QuestStepDef[];
}

export interface EasterEggDef {
  id: string;
  title: string;
  icon: string;
  hint: string;
  story: string;
  rewardText: string;
}

export type VehicleMode = 'foot' | 'bike' | 'moto';

export interface StoryChapterDef {
  chapter: number;
  code: string;
  title: string;
  objective: string;
  hint: string;
  smsSender: string;
  smsText: string;
  waypoint: { name: string; x: number; y: number };
  rewardMoney: number;
  rewardDrl: number;
  rewardKnowledge: number;
  unlockVehicle?: 'bike' | 'moto';
  rewardSummary: string;
}

export interface PhoneMessage {
  id: string;
  sender: string;
  timeLabel: string;
  text: string;
  unread?: boolean;
}

export interface DeliveryJobDef {
  id: string;
  title: string;
  pickupName: string;
  dropoffName: string;
  dropoffX: number;
  dropoffY: number;
  timeLimitSec: number;
  rewardMoney: number;
  rewardDrl: number;
}

export interface ShopUpgradeDef {
  id: 'bike' | 'moto' | 'running_shoes' | 'calc_charm';
  icon: string;
  name: string;
  price: number;
  description: string;
  oneTime: boolean;
}

export type ExamCourseId = 'MI1111' | 'MI1141' | 'IT1110' | 'PH1110';

export interface ExamQuestionDef {
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface ExamCourseDef {
  id: ExamCourseId;
  name: string;
  credits: number;
  buildingId: string;
  buildingName: string;
  roomLabel: string;
  gps: { name: string; x: number; y: number };
  retakeFee: number;
  improveFee: number;
  questions: ExamQuestionDef[];
}

export interface ExamRecord {
  courseId: ExamCourseId;
  bestCorrect: number;
  totalQuestions: number;
  letterGrade: string;
  gradePoint: number;
  attempts: number;
  passed: boolean;
}

export interface FloorLayout {
  floor: number;
  title: string;
  subtitle: string;
  bounds: Rect;
  rooms: RoomDef[];
  walls: Rect[];
  windows: Rect[];
  doors: DoorDef[];
  decorations: DecorationDef[];
  npcs: NpcDef[];
  skybridgeTag?: string;
  stairwells: StairwellDef[];
  elevators: ElevatorDoorDef[];
  exits: ExitDoorDef[];
  props: InteractableProp[];
  defaultSpawn: Point2D;
}

export interface InteriorBuildingDef {
  id: EnterableBuildingId;
  name: string;
  shortName: string;
  maxFloor: number;
  description: string;
  hasElevators: boolean;
  requiresQrAtFloor1?: boolean;
  floors: Record<number, FloorLayout>;
  entranceSpawns: Record<string, { floor: number; x: number; y: number }>;
}

export type ElevatorStateType = 'idle' | 'moving' | 'doors_opening' | 'doors_open' | 'doors_closing';

export interface ElevatorCabinState {
  cabinId: string;
  bankId: string;
  buildingId: EnterableBuildingId;
  label: string;
  minFloor: number;
  maxFloor: number;
  currentFloor: number;
  targetFloor: number | null;
  queue: number[];
  direction: -1 | 0 | 1;
  state: ElevatorStateType;
  doorProgress: number; // 0 closed .. 1 open
  stateTimer: number;
  secondsPerFloor: number;
  rushLoad: number;
}
