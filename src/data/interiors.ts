import { buildNpcsForArchetype } from './dialogues';
import rawMapData from './hustMapData.json';
import {
  BuildingArchetype,
  BuildingFeature,
  DecorationDef,
  DoorDef,
  ElevatorDoorDef,
  ExitDoorDef,
  FloorLayout,
  HustMapData,
  InteractableProp,
  InteriorBuildingDef,
  Point2D,
  Rect,
  RoomDef,
  StairwellDef,
} from '../types/map';

const MAP_DATA = rawMapData as HustMapData;

function resolveEntrance(entranceId: string, fallback: Point2D): Point2D {
  const b = MAP_DATA.buildings.find((item) => item.entranceId === entranceId && item.entrance);
  return b?.entrance ? [...b.entrance] : fallback;
}

const WALL_T = 20;

function perimeterWalls(w: number, h: number, doorCutouts: { side: 'top' | 'bottom' | 'left' | 'right'; start: number; end: number }[]): Rect[] {
  const walls: Rect[] = [];
  const buildSegments = (total: number, cuts: { start: number; end: number }[]) => {
    const sorted = [...cuts].sort((a, b) => a.start - b.start);
    const segs: [number, number][] = [];
    let cursor = 0;
    for (const c of sorted) {
      if (c.start > cursor) segs.push([cursor, c.start]);
      cursor = Math.max(cursor, c.end);
    }
    if (cursor < total) segs.push([cursor, total]);
    return segs;
  };

  for (const [s, e] of buildSegments(w, doorCutouts.filter((c) => c.side === 'top'))) {
    walls.push({ x: s, y: 0, w: e - s, h: WALL_T });
  }
  for (const [s, e] of buildSegments(w, doorCutouts.filter((c) => c.side === 'bottom'))) {
    walls.push({ x: s, y: h - WALL_T, w: e - s, h: WALL_T });
  }
  for (const [s, e] of buildSegments(h, doorCutouts.filter((c) => c.side === 'left'))) {
    walls.push({ x: 0, y: s, w: WALL_T, h: e - s });
  }
  for (const [s, e] of buildSegments(h, doorCutouts.filter((c) => c.side === 'right'))) {
    walls.push({ x: w - WALL_T, y: s, w: WALL_T, h: e - s });
  }
  return walls;
}

function hWallWithDoor(x1: number, x2: number, y: number, doorCenterX: number, doorWidth = 68): Rect[] {
  const d1 = Math.max(x1, doorCenterX - doorWidth / 2);
  const d2 = Math.min(x2, doorCenterX + doorWidth / 2);
  const out: Rect[] = [];
  if (d1 > x1) out.push({ x: x1, y, w: d1 - x1, h: WALL_T });
  if (x2 > d2) out.push({ x: d2, y, w: x2 - d2, h: WALL_T });
  return out;
}

function vWallWithDoor(x: number, y1: number, y2: number, doorCenterY: number, doorHeight = 68): Rect[] {
  const d1 = Math.max(y1, doorCenterY - doorHeight / 2);
  const d2 = Math.min(y2, doorCenterY + doorHeight / 2);
  const out: Rect[] = [];
  if (d1 > y1) out.push({ x, y: y1, w: WALL_T, h: d1 - y1 });
  if (y2 > d2) out.push({ x, y: d2, w: WALL_T, h: y2 - d2 });
  return out;
}

// =========================================================================
// 1. THƯ VIỆN TẠ QUANG BỬU (TQB) — 10 TẦNG
// =========================================================================
function buildTqbFloors(): Record<number, FloorLayout> {
  const W = 980;
  const H = 740;
  const floors: Record<number, FloorLayout> = {};
  const tqbExitPos = resolveEntrance('main_tqb', [3980, 3670]);

  for (let f = 1; f <= 10; f++) {
    const stairwells: StairwellDef[] = [
      { id: 'tqb_stair_w', label: 'Thang bộ Tây', x: 48, y: 270, w: 92, h: 118, minFloor: 1, maxFloor: 10 },
      { id: 'tqb_stair_e', label: 'Thang bộ Đông', x: W - 140, y: 270, w: 92, h: 118, minFloor: 1, maxFloor: 10 },
    ];
    const elevators: ElevatorDoorDef[] = [
      { bankId: 'tqb_bank', cabinId: 'tqb_e1', label: 'Thang máy A', x: 370, y: 242, w: 96, h: 50, minFloor: 1, maxFloor: 10 },
      { bankId: 'tqb_bank', cabinId: 'tqb_e2', label: 'Thang máy B', x: 514, y: 242, w: 96, h: 50, minFloor: 1, maxFloor: 10 },
    ];

    const windows: Rect[] = [
      { x: 180, y: 0, w: 220, h: 20 },
      { x: 580, y: 0, w: 220, h: 20 },
      { x: 200, y: H - 20, w: 580, h: 20 },
    ];

    if (f === 1) {
      const exits: ExitDoorDef[] = [
        { id: 'exit_tqb_main', label: 'Cửa chính TQB (ra quảng trường)', x: 440, y: 12, w: 100, h: 28, entranceKey: 'main_tqb', overworldSpawn: tqbExitPos },
      ];
      const rooms: RoomDef[] = [
        { id: 'tqb_f1_lobby', label: 'Sảnh chính & Cổng kiểm soát QR eHUST', kind: 'hall', x: 20, y: 20, w: W - 40, h: 108, floorColor: 0xe8e2d5 },
        { id: 'tqb_f1_inner', label: 'Sảnh Thang máy & Thang bộ TQB', kind: 'corridor', x: 20, y: 128, w: W - 40, h: H - 148, floorColor: 0xdde3ea },
        { id: 'tqb_f1_info', label: 'Quầy Hỗ trợ Tân Sinh viên', kind: 'utility', x: 140, y: 500, w: 230, h: 190, floorColor: 0xd4e4d7 },
        { id: 'tqb_f1_cafeteria', label: 'Khu Tra cứu & In ấn', kind: 'library', x: 610, y: 500, w: 230, h: 190, floorColor: 0xe3dccb },
      ];
      const walls: Rect[] = [
        ...perimeterWalls(W, H, [{ side: 'top', start: 440, end: 540 }]),
        ...hWallWithDoor(20, W - 20, 114, 490, 110),
        { x: 340, y: 210, w: 300, h: 32 },
      ];
      const decorations: DecorationDef[] = [
        { kind: 'rug_red', x: 430, y: 40 },
        { kind: 'rug_red', x: 430, y: 315 },
        { kind: 'hust_banner', x: 240, y: 120 },
        { kind: 'hust_banner', x: 644, y: 120 },
        { kind: 'wall_clock', x: 478, y: 214 },
        { kind: 'ac_unit', x: 356, y: 212 },
        { kind: 'ac_unit', x: 564, y: 212 },
        { kind: 'reception_desk', x: 165, y: 26 },
        { kind: 'lounge_sofa', x: 300, y: 515 },
        { kind: 'water_cooler', x: 36, y: 155 },
        { kind: 'trash_can', x: 118, y: 158 },
        { kind: 'potted_plant', x: 316, y: 215 },
        { kind: 'potted_plant', x: 644, y: 215 },
        { kind: 'potted_plant', x: 42, y: 40 },
        { kind: 'potted_plant', x: W - 68, y: 40 },
        { kind: 'bookshelf', x: 640, y: 510 },
        { kind: 'bookshelf', x: 740, y: 510 },
        { kind: 'study_desk', x: 160, y: 540 },
        { kind: 'vending', x: 700, y: 580 },
      ];
      const props: InteractableProp[] = [
        {
          id: 'tqb_guard_qr',
          kind: 'guard_qr',
          label: 'Cổng quét QR eHUST',
          x: 435,
          y: 94,
          w: 110,
          h: 34,
          requiresQrGate: true,
          message: 'Nói chuyện với Bác Hùng bảo vệ hoặc quét QR eHUST để qua cổng kiểm soát!',
        },
        {
          id: 'tqb_info_desk',
          kind: 'info_board',
          label: 'Bảng sơ đồ 10 tầng Thư viện TQB',
          x: 230,
          y: 540,
          w: 80,
          h: 48,
          message: 'Tầng 1: Sảnh & Nhập học | Tầng 2–3: Sảnh đọc | Tầng 4–8: Tự học đại cương | Tầng 9–10: Tầng chuyên khảo view Hồ Tiền.',
        },
        {
          id: 'tqb_vending',
          kind: 'vending',
          label: 'Máy bán nước tự động TQB',
          x: 696,
          y: 580,
          w: 44,
          h: 52,
          staminaDelta: 12,
          message: 'Mua lon cà phê sữa 10.000đ ở máy tự động TQB (+12 Thể lực)!',
        },
      ];
      floors[f] = {
        floor: f,
        title: 'Tầng 1 — Sảnh chính & Cổng QR',
        subtitle: 'Nói chuyện Bác Hùng bảo vệ hoặc giữ [E] quét QR eHUST vào sảnh thang máy',
        bounds: { x: 0, y: 0, w: W, h: H },
        rooms,
        walls,
        windows,
        doors: [],
        decorations,
        npcs: buildNpcsForArchetype('tqb', 'Thư viện Tạ Quang Bửu', 'tqb', f, 10),
        stairwells,
        elevators,
        exits,
        props,
        defaultSpawn: [490, 58],
      };
    } else {
      const zoneName =
        f <= 3
          ? 'Sảnh đọc mở & Kệ sách tra cứu'
          : f <= 8
            ? 'Phòng Tự học Giải tích & Đại số'
            : 'Tầng Chuyên khảo Toàn cảnh Hồ Tiền';
      const rooms: RoomDef[] = [
        { id: `tqb_f${f}_corr`, label: `Hành lang Thang máy Tầng ${f}`, kind: 'corridor', x: 20, y: 20, w: W - 40, h: 380, floorColor: 0xdde3ea },
        { id: `tqb_f${f}_left`, label: `Phòng TQB-${f}01 (${zoneName})`, kind: 'library', x: 20, y: 400, w: 436, h: H - 420, floorColor: 0xeae4d3 },
        { id: `tqb_f${f}_right`, label: `Phòng TQB-${f}02 (Khu Yên tĩnh)`, kind: 'library', x: 524, y: 400, w: 436, h: H - 420, floorColor: 0xe6e0cf },
        { id: `tqb_f${f}_mid`, label: 'Sảnh nghỉ', kind: 'hall', x: 456, y: 400, w: 68, h: H - 420, floorColor: 0xd8dfe7 },
      ];
      const walls: Rect[] = [
        ...perimeterWalls(W, H, []),
        { x: 340, y: 210, w: 300, h: 32 },
        ...hWallWithDoor(160, 456, 400, 300, 72),
        ...hWallWithDoor(524, W - 160, 400, 700, 72),
        ...vWallWithDoor(456, 400, H - 20, 560, 76),
        ...vWallWithDoor(512, 400, H - 20, 560, 76),
      ];
      const doors: DoorDef[] = [
        { id: `tqb_f${f}_door_l`, label: `Cửa Phòng TQB-${f}01`, x: 264, y: 400, w: 72, h: 20, orientation: 'horizontal' },
        { id: `tqb_f${f}_door_r`, label: `Cửa Phòng TQB-${f}02`, x: 664, y: 400, w: 72, h: 20, orientation: 'horizontal' },
      ];
      const decorations: DecorationDef[] = [
        { kind: 'rug_red', x: 430, y: 315 },
        { kind: 'wall_clock', x: 479, y: 214 },
        { kind: 'ac_unit', x: 200, y: 404 },
        { kind: 'ac_unit', x: 600, y: 404 },
        { kind: 'hust_banner', x: 230, y: 120 },
        { kind: 'water_cooler', x: 32, y: 210 },
        { kind: 'trash_can', x: 924, y: 216 },
        { kind: 'lounge_sofa', x: 185, y: 280 },
        { kind: 'potted_plant', x: 316, y: 215 },
        { kind: 'potted_plant', x: 644, y: 215 },
        { kind: 'potted_plant', x: 36, y: 430 },
        { kind: 'potted_plant', x: W - 62, y: 430 },
        { kind: 'bookshelf', x: 60, y: 435 },
        { kind: 'bookshelf', x: 145, y: 435 },
        { kind: 'bookshelf', x: 350, y: 435 },
        { kind: 'bookshelf', x: 560, y: 435 },
        { kind: 'bookshelf', x: 760, y: 435 },
        { kind: 'bookshelf', x: 845, y: 435 },
        { kind: 'study_desk', x: 110, y: 550 },
        { kind: 'study_desk', x: 240, y: 550 },
        { kind: 'study_desk', x: 620, y: 550 },
        { kind: 'study_desk', x: 760, y: 550 },
      ];
      const props: InteractableProp[] = [
        {
          id: `tqb_f${f}_desk1`,
          kind: 'desk',
          label: `Bàn tự học TQB-${f}01`,
          x: 235,
          y: 545,
          w: 76,
          h: 50,
          staminaDelta: -3,
          message: `Ngồi ôn Giải tích & Đại số tại TQB-${f}01. Không khí yên tĩnh giúp vào đầu rất nhanh!`,
        },
        {
          id: `tqb_f${f}_desk2`,
          kind: 'desk',
          label: f >= 9 ? `Kệ sách tầng ${f} (Tìm Vở Thủ khoa)` : `Kệ sách tầng ${f}`,
          x: 755,
          y: 435,
          w: 80,
          h: 56,
          ...(f >= 9
            ? {
                giveItem: 'vo_giai_tich',
                onceFlag: 'found_vo_giai_tich',
                setFlag: 'found_vo_giai_tich',
                unlockEasterEggId: 'ee_tqb_k56',
                advanceQuest: { id: 'q_tqb_notebook', step: 2 },
                knowledgeDelta: 2,
                message:
                  '📖 Phát hiện quyển "Vở Giải tích Thủ khoa K56" kẹt sâu trong kệ sách view Hồ Tiền! Kẹp bên trong có mảnh giấy: "N.V.T - K56 - BK Alumni House" (+2 Kiến thức).',
              }
            : {
                message:
                  'Kệ sách giáo trình Bách khoa. Bạn tìm thấy vài ghi chú công thức viết tay của khóa trước!',
              }),
        },
      ];
      floors[f] = {
        floor: f,
        title: `Tầng ${f} — ${zoneName}`,
        subtitle: f >= 9 ? 'Tầng cao nhìn toàn cảnh Hồ Tiền & Cổng Parabol' : 'Giữ [E] mở cửa phòng tự học hoặc đi thang máy/thang bộ xuống Tầng 1',
        bounds: { x: 0, y: 0, w: W, h: H },
        rooms,
        walls,
        windows,
        doors,
        decorations,
        npcs: buildNpcsForArchetype('tqb', 'Thư viện Tạ Quang Bửu', 'tqb', f, 10),
        stairwells,
        elevators,
        exits: [],
        props,
        defaultSpawn: [490, 330],
      };
    }
  }
  return floors;
}

// =========================================================================
// 2. CỤM MÊ CUNG LIÊN THÔNG D3 – D3-5 – D5 (5 TẦNG)
// =========================================================================
function buildD3D5Floors(): Record<number, FloorLayout> {
  const W = 1040;
  const H = 820;
  const floors: Record<number, FloorLayout> = {};
  const d3Exit = resolveEntrance('north_d3', [4880, 3440]);
  const d5Exit = resolveEntrance('south_d5', [4820, 4120]);

  for (let f = 1; f <= 5; f++) {
    const stairwells: StairwellDef[] = [
      { id: 'd3_stair_n', label: 'Thang bộ Bắc D3', x: 60, y: 90, w: 86, h: 110, minFloor: 1, maxFloor: 5 },
      { id: 'd5_stair_s', label: 'Thang bộ Nam D5', x: 60, y: H - 200, w: 86, h: 110, minFloor: 1, maxFloor: 5 },
      { id: 'd35_stair_mid', label: 'Thang bộ Nút D3-5', x: 840, y: 350, w: 86, h: 110, minFloor: 1, maxFloor: 5 },
    ];

    if (f === 1) {
      const rooms: RoomDef[] = [
        { id: 'd3_f1_wing', label: 'Tòa D3 — Tầng 1 (Cánh Bắc)', kind: 'corridor', x: 20, y: 20, w: W - 40, h: 236, floorColor: 0xe3dfd5 },
        { id: 'd35_f1_yard', label: 'Sân trong giữa D3 và D5 (Chỉ thông ở Tầng 2–5 qua cầu D3-5)', kind: 'utility', x: 20, y: 256, w: 786, h: 308, floorColor: 0x76a85a },
        { id: 'd35_f1_east_alcove', label: 'Sảnh chân cầu thang D3-5 (Nối nội bộ D5 Tầng 1)', kind: 'corridor', x: 806, y: 256, w: 214, h: 308, floorColor: 0xd9d5ca },
        { id: 'd5_f1_wing', label: 'Tòa D5 — Tầng 1 (Cánh Nam)', kind: 'corridor', x: 20, y: 564, w: W - 40, h: 236, floorColor: 0xe3dfd5 },
      ];
      const walls: Rect[] = [
        ...perimeterWalls(W, H, [
          { side: 'top', start: 460, end: 560 },
          { side: 'bottom', start: 460, end: 560 },
        ]),
        { x: 20, y: 256, w: W - 40, h: 20 },
        { x: 20, y: 548, w: 786, h: 20 },
        { x: 790, y: 276, w: 20, h: 272 },
      ];
      const exits: ExitDoorDef[] = [
        { id: 'north_d3', label: 'Cửa Bắc D3 (Hướng sang C7)', x: 460, y: 12, w: 100, h: 32, entranceKey: 'north_d3', overworldSpawn: d3Exit },
        { id: 'south_d5', label: 'Cửa Nam D5 (Hướng Trần Đại Nghĩa)', x: 460, y: H - 44, w: 100, h: 32, entranceKey: 'south_d5', overworldSpawn: d5Exit },
      ];
      const decorations: DecorationDef[] = [
        { kind: 'hust_banner', x: 240, y: 24 },
        { kind: 'hust_banner', x: 680, y: 24 },
        { kind: 'wall_clock', x: 498, y: 260 },
        { kind: 'water_cooler', x: 190, y: 120 },
        { kind: 'water_cooler', x: 190, y: 675 },
        { kind: 'trash_can', x: 808, y: 125 },
        { kind: 'lounge_sofa', x: 640, y: 95 },
        { kind: 'lounge_sofa', x: 640, y: 675 },
        { kind: 'potted_plant', x: 170, y: 40 },
        { kind: 'potted_plant', x: 850, y: 40 },
        { kind: 'potted_plant', x: 170, y: 740 },
        { kind: 'potted_plant', x: 850, y: 740 },
      ];
      const props: InteractableProp[] = [
        {
          id: 'd3_f1_board',
          kind: 'info_board',
          label: 'Bảng sơ đồ Mê cung D3 – D3-5 – D5',
          x: 280,
          y: 120,
          w: 96,
          h: 48,
          message: 'Mẹo Bách khoa: Tầng 1 D3 và D5 bị ngăn bởi sân giữa! Muốn sang tòa kia trong nhà, hãy leo lên Tầng 2–5 rồi băng qua cầu nối D3-5 phía Đông.',
        },
        {
          id: 'd5_f1_board',
          kind: 'info_board',
          label: 'Bảng thông báo Giảng đường D5',
          x: 280,
          y: 660,
          w: 96,
          h: 48,
          message: 'Khu D5: Các phòng D5-201..504. Lên Tầng 2 để sang D3 qua cầu nối D3-5.',
        },
      ];
      floors[f] = {
        floor: f,
        title: 'Tầng 1 — Sảnh D3 (Bắc) & Sảnh D5 (Nam)',
        subtitle: 'Tầng 1 hai tòa tách rời — lên Tầng 2–5 để đi qua cầu nối D3-5',
        bounds: { x: 0, y: 0, w: W, h: H },
        rooms,
        walls,
        windows: [{ x: 20, y: 256, w: 786, h: 20 }],
        doors: [],
        decorations,
        npcs: buildNpcsForArchetype('d3_d5', 'Cụm D3–D5', 'd3_d5', f, 5),
        stairwells,
        elevators: [],
        exits,
        props,
        defaultSpawn: [510, 82],
      };
    } else {
      const rooms: RoomDef[] = [
        { id: `d3_f${f}_corr`, label: `Hành lang D3 Tầng ${f}`, kind: 'corridor', x: 20, y: 20, w: W - 40, h: 116, floorColor: 0xdce1e8 },
        { id: `d3_f${f}_r1`, label: `Giảng đường D3-${f}01`, kind: 'classroom', x: 180, y: 136, w: 300, h: 140, floorColor: 0xece5d4 },
        { id: `d3_f${f}_r2`, label: `Giảng đường D3-${f}02`, kind: 'classroom', x: 500, y: 136, w: 300, h: 140, floorColor: 0xece5d4 },
        { id: `d35_f${f}_bridge`, label: `Cầu nối trên cao D3-5 (Tầng ${f})`, kind: 'skybridge', x: 806, y: 136, w: 214, h: 428, floorColor: 0xcfddec },
        { id: `d35_f${f}_void`, label: 'Khoảng không nhìn xuống sân cây xanh D3–D5', kind: 'utility', x: 20, y: 276, w: 786, h: 288, floorColor: 0x3b5e3b },
        { id: `d5_f${f}_r1`, label: `Giảng đường D5-${f}01`, kind: 'classroom', x: 180, y: 564, w: 300, h: 120, floorColor: 0xece5d4 },
        { id: `d5_f${f}_r2`, label: `Giảng đường D5-${f}02`, kind: 'classroom', x: 500, y: 564, w: 300, h: 120, floorColor: 0xece5d4 },
        { id: `d5_f${f}_corr`, label: `Hành lang D5 Tầng ${f}`, kind: 'corridor', x: 20, y: 684, w: W - 40, h: 116, floorColor: 0xdce1e8 },
      ];
      const walls: Rect[] = [
        ...perimeterWalls(W, H, []),
        ...hWallWithDoor(180, 480, 136, 330, 68),
        ...hWallWithDoor(500, 800, 136, 650, 68),
        { x: 480, y: 136, w: 20, h: 140 },
        { x: 20, y: 276, w: 786, h: 20 },
        { x: 790, y: 276, w: 20, h: 288 },
        { x: 20, y: 544, w: 786, h: 20 },
        ...hWallWithDoor(180, 480, 684, 330, 68),
        ...hWallWithDoor(500, 800, 684, 650, 68),
        { x: 480, y: 564, w: 20, h: 120 },
      ];
      const doors: DoorDef[] = [
        { id: `d3_f${f}_d1`, label: `Cửa D3-${f}01`, x: 296, y: 136, w: 68, h: 20, orientation: 'horizontal' },
        { id: `d3_f${f}_d2`, label: `Cửa D3-${f}02`, x: 616, y: 136, w: 68, h: 20, orientation: 'horizontal' },
        { id: `d5_f${f}_d1`, label: `Cửa D5-${f}01`, x: 296, y: 684, w: 68, h: 20, orientation: 'horizontal' },
        { id: `d5_f${f}_d2`, label: `Cửa D5-${f}02`, x: 616, y: 684, w: 68, h: 20, orientation: 'horizontal' },
      ];
      const decorations: DecorationDef[] = [
        { kind: 'chalkboard', x: 280, y: 156 },
        { kind: 'chalkboard', x: 600, y: 156 },
        { kind: 'ac_unit', x: 205, y: 142 },
        { kind: 'ac_unit', x: 525, y: 142 },
        { kind: 'wall_clock', x: 468, y: 144 },
        { kind: 'class_desk', x: 210, y: 210 },
        { kind: 'class_desk', x: 360, y: 210 },
        { kind: 'class_desk', x: 530, y: 210 },
        { kind: 'class_desk', x: 680, y: 210 },
        { kind: 'chalkboard', x: 280, y: 564 },
        { kind: 'chalkboard', x: 600, y: 564 },
        { kind: 'ac_unit', x: 205, y: 550 },
        { kind: 'ac_unit', x: 525, y: 550 },
        { kind: 'class_desk', x: 210, y: 620 },
        { kind: 'class_desk', x: 360, y: 620 },
        { kind: 'class_desk', x: 530, y: 620 },
        { kind: 'class_desk', x: 680, y: 620 },
        { kind: 'water_cooler', x: 840, y: 145 },
        { kind: 'trash_can', x: 880, y: 150 },
        { kind: 'potted_plant', x: 820, y: 150 },
        { kind: 'potted_plant', x: 820, y: 510 },
      ];
      const windows: Rect[] = [
        { x: 790, y: 296, w: 20, h: 248 },
        { x: 1020, y: 220, w: 20, h: 360 },
      ];
      const props: InteractableProp[] = [
        {
          id: `d3_f${f}_qr`,
          kind: 'qr_attendance',
          label: `Màn chiếu điểm danh D3-${f}01`,
          x: 280,
          y: 162,
          w: 96,
          h: 36,
          message: `Giảng đường D3-${f}01 (Giải tích / Đại số). Màn chiếu đang bật đồng hồ đếm ngược QR điểm danh!`,
        },
        {
          id: `d5_f${f}_qr`,
          kind: 'qr_attendance',
          label: `Giảng đường D5-${f}02`,
          x: 600,
          y: 570,
          w: 96,
          h: 36,
          message: `Giảng đường D5-${f}02. Từ đây đi qua cầu nối D3-5 là sang được bên D3 mà không cần xuống tầng 1!`,
        },
      ];
      floors[f] = {
        floor: f,
        title: `Tầng ${f} — Cụm Liên thông D3 ↔ D3-5 ↔ D5`,
        subtitle: `Giữ [E] mở cửa giảng đường hoặc băng qua cầu nối D3-5 ở phía Đông`,
        skybridgeTag: `Cầu nối D3-5 (Độ cao Tầng ${f})`,
        bounds: { x: 0, y: 0, w: W, h: H },
        rooms,
        walls,
        windows,
        doors,
        decorations,
        npcs: buildNpcsForArchetype('d3_d5', 'Cụm D3–D5', 'd3_d5', f, 5),
        stairwells,
        elevators: [],
        exits: [],
        props,
        defaultSpawn: [180, 90],
      };
    }
  }
  return floors;
}

// =========================================================================
// 3. TÒA NHÀ C7 HIỆN ĐẠI — 10 TẦNG
// =========================================================================
function buildC7Floors(): Record<number, FloorLayout> {
  const W = 860;
  const H = 680;
  const floors: Record<number, FloorLayout> = {};
  const c7Exit = resolveEntrance('main_c7', [4600, 2670]);

  for (let f = 1; f <= 10; f++) {
    const stairwells: StairwellDef[] = [
      { id: 'c7_stair_n', label: 'Thang bộ Bắc C7', x: 52, y: 70, w: 86, h: 110, minFloor: 1, maxFloor: 10 },
      { id: 'c7_stair_s', label: 'Thang bộ Nam C7', x: 52, y: H - 180, w: 86, h: 110, minFloor: 1, maxFloor: 10 },
    ];
    const elevators: ElevatorDoorDef[] = [
      { bankId: 'c7_bank', cabinId: 'c7_e1', label: 'Thang máy C7-1', x: 320, y: 150, w: 92, h: 50, minFloor: 1, maxFloor: 10 },
      { bankId: 'c7_bank', cabinId: 'c7_e2', label: 'Thang máy C7-2', x: 448, y: 150, w: 92, h: 50, minFloor: 1, maxFloor: 10 },
    ];

    const isGround = f === 1;
    const roomKind = f <= 6 ? 'classroom' : 'lab';
    const roomTitle = isGround
      ? 'Sảnh kính Tòa C7 & Màn hình Lịch học'
      : f <= 6
        ? `Giảng đường C7-${f}01..${f}02`
        : `Phòng Lab CNTT & Khoa/Trường C7-${f}01`;

    const rooms: RoomDef[] = [
      { id: `c7_f${f}_hall`, label: `Sảnh thang máy C7 Tầng ${f}`, kind: 'corridor', x: 20, y: 20, w: W - 40, h: 266, floorColor: 0xdce5ec },
      { id: `c7_f${f}_r1`, label: isGround ? 'Khu chờ Thang máy giờ cao điểm' : `Phòng C7-${f}01`, kind: roomKind, x: 180, y: 286, w: 300, h: H - 306, floorColor: f <= 6 ? 0xebe6da : 0xd9e8e6 },
      { id: `c7_f${f}_r2`, label: isGround ? 'Bảng điện tử Lịch học' : `Phòng C7-${f}02`, kind: roomKind, x: 510, y: 286, w: 330, h: H - 306, floorColor: f <= 6 ? 0xebe6da : 0xd9e8e6 },
    ];
    const walls: Rect[] = [
      ...perimeterWalls(W, H, isGround ? [{ side: 'left', start: 280, end: 380 }] : []),
      { x: 295, y: 114, w: 270, h: 36 },
      ...hWallWithDoor(180, 480, 286, 330, 72),
      ...hWallWithDoor(510, W - 20, 286, 660, 72),
      { x: 480, y: 286, w: 30, h: H - 306 },
    ];
    const doors: DoorDef[] = isGround
      ? []
      : [
          { id: `c7_f${f}_d1`, label: `Cửa Phòng C7-${f}01`, x: 294, y: 286, w: 72, h: 20, orientation: 'horizontal' },
          { id: `c7_f${f}_d2`, label: `Cửa Phòng C7-${f}02`, x: 624, y: 286, w: 72, h: 20, orientation: 'horizontal' },
        ];
    const decorations: DecorationDef[] = isGround
      ? [
          { kind: 'rug_red', x: 370, y: 222 },
          { kind: 'reception_desk', x: 358, y: 66 },
          { kind: 'hust_banner', x: 185, y: 26 },
          { kind: 'hust_banner', x: 590, y: 26 },
          { kind: 'wall_clock', x: 418, y: 118 },
          { kind: 'ac_unit', x: 298, y: 118 },
          { kind: 'water_cooler', x: 750, y: 80 },
          { kind: 'trash_can', x: 790, y: 85 },
          { kind: 'lounge_sofa', x: 220, y: 315 },
          { kind: 'potted_plant', x: 264, y: 120 },
          { kind: 'potted_plant', x: 576, y: 120 },
          { kind: 'vending', x: 230, y: 420 },
        ]
      : [
          { kind: 'potted_plant', x: 264, y: 120 },
          { kind: 'potted_plant', x: 576, y: 120 },
          { kind: 'wall_clock', x: 418, y: 118 },
          { kind: 'ac_unit', x: 215, y: 290 },
          { kind: 'ac_unit', x: 545, y: 290 },
          { kind: 'water_cooler', x: 750, y: 80 },
          { kind: f >= 7 ? 'oscilloscope_bench' : 'class_desk', x: 235, y: 400 },
          { kind: f >= 7 ? 'pc_desk' : 'class_desk', x: 370, y: 400 },
          { kind: f >= 7 ? 'oscilloscope_bench' : 'class_desk', x: 550, y: 400 },
          { kind: f >= 7 ? 'server_rack' : 'class_desk', x: 710, y: 400 },
          { kind: 'chalkboard', x: 280, y: 310 },
          { kind: 'chalkboard', x: 620, y: 310 },
        ];
    const props: InteractableProp[] = [
      {
        id: `c7_f${f}_prop`,
        kind: isGround ? 'info_board' : 'qr_attendance',
        label: isGround ? 'Màn hình chờ Thang máy C7' : `Phòng ${roomTitle}`,
        x: 620,
        y: 440,
        w: 96,
        h: 48,
        message: isGround
          ? 'Tòa C7 (10 tầng) — nơi đặt Văn phòng Trường Cơ khí (SME), Trường Điện–Điện tử (SEEE) & Khoa Ngoại ngữ. Giờ cao điểm thang máy cực đông!'
          : f >= 7
            ? `Lab Điện–Điện tử & Viễn thông C7-${f}02: Máy hiện sóng số & bàn mạch thực hành SEEE.`
            : `Giảng đường hiện đại C7-${f}02: Điều hòa mát rượi, có màn hình chiếu lớn.`,
      },
      ...(isGround
        ? [
            {
              id: 'c7_f1_vending',
              kind: 'vending' as const,
              label: 'Máy bán nước C7 (10.000đ)',
              x: 230,
              y: 420,
              w: 44,
              h: 52,
              moneyDelta: -10000,
              staminaDelta: 18,
              message: 'Mua lon cà phê/nước ngọt lạnh ở sảnh C7 (-10.000đ, +18 Thể lực)!',
            },
          ]
        : []),
    ];

    floors[f] = {
      floor: f,
      title: `Tầng ${f} — ${roomTitle}`,
      subtitle: 'Tòa C7 (10 tầng) — Giữ [E] gọi/vào thang máy hoặc leo thang bộ',
      bounds: { x: 0, y: 0, w: W, h: H },
      rooms,
      walls,
      windows: [{ x: W - 20, y: 140, w: 20, h: 400 }],
      doors,
      decorations,
      npcs: buildNpcsForArchetype('c7', 'Tòa nhà C7', 'c7', f, 10),
      stairwells,
      elevators,
      exits: isGround
        ? [{ id: 'main_c7', label: 'Cửa Tây Tòa C7', x: 12, y: 280, w: 34, h: 100, entranceKey: 'main_c7', overworldSpawn: c7Exit }]
        : [],
      props,
      defaultSpawn: isGround ? [86, 330] : [430, 236],
    };
  }
  return floors;
}

// =========================================================================
// 4. KÝ TÚC XÁ B9 ĐH BÁCH KHOA — 4 TẦNG
// =========================================================================
function buildB9Floors(): Record<number, FloorLayout> {
  const W = 900;
  const H = 580;
  const floors: Record<number, FloorLayout> = {};
  const b9Exit = resolveEntrance('main_b9', [6840, 2070]);

  for (let f = 1; f <= 4; f++) {
    const stairwells: StairwellDef[] = [
      { id: 'b9_stair_w', label: 'Thang bộ Tây B9', x: 46, y: 190, w: 86, h: 110, minFloor: 1, maxFloor: 4 },
      { id: 'b9_stair_e', label: 'Thang bộ Đông B9', x: W - 132, y: 190, w: 86, h: 110, minFloor: 1, maxFloor: 4 },
    ];
    const isGround = f === 1;
    const rooms: RoomDef[] = isGround
      ? [
          { id: 'b9_f1_hall', label: 'Sảnh KTX B9 & Bốt trực Bảo vệ (Đóng cổng 23h00)', kind: 'hall', x: 20, y: 20, w: W - 40, h: 246, floorColor: 0xe4dfd3 },
          { id: 'b9_f1_wash', label: 'Khu Máy giặt & Cây nước nóng lạnh', kind: 'utility', x: 20, y: 266, w: 416, h: H - 286, floorColor: 0xd5e3e0 },
          { id: 'b9_f1_b102', label: 'Phòng Quản lý & Bảng tin B9', kind: 'dorm_room', x: 460, y: 266, w: W - 480, h: H - 286, floorColor: 0xe6decb },
        ]
      : [
          { id: `b9_f${f}_corr`, label: `Hành lang KTX B9 Tầng ${f}`, kind: 'corridor', x: 20, y: 20, w: W - 40, h: 166, floorColor: 0xd9dfe6 },
          { id: `b9_f${f}_r1`, label: `Phòng B9-${f}01`, kind: 'dorm_room', x: 160, y: 186, w: 260, h: H - 270, floorColor: 0xebe3d3 },
          { id: `b9_f${f}_r2`, label: f === 3 ? 'Phòng B9-302 (Phòng của bạn)' : `Phòng B9-${f}02`, kind: 'dorm_room', x: 440, y: 186, w: 300, h: H - 270, floorColor: f === 3 ? 0xf3e8d2 : 0xebe3d3 },
          { id: `b9_f${f}_balc`, label: `Ban công phơi đồ Tầng ${f} (Nhìn ra hàng rào đêm B9)`, kind: 'skybridge', x: 160, y: H - 84, w: 580, h: 64, floorColor: 0xa6b5b1 },
        ];

    const walls: Rect[] = isGround
      ? [
          ...perimeterWalls(W, H, [{ side: 'top', start: 400, end: 500 }]),
          ...hWallWithDoor(20, 436, 266, 220, 72),
          ...hWallWithDoor(460, W - 20, 266, 650, 72),
          { x: 436, y: 266, w: 24, h: H - 286 },
        ]
      : [
          ...perimeterWalls(W, H, []),
          ...hWallWithDoor(160, 420, 186, 280, 68),
          ...hWallWithDoor(440, 740, 186, 580, 68),
          { x: 420, y: 186, w: 20, h: H - 270 },
          ...hWallWithDoor(440, 740, H - 92, 580, 68),
        ];

    const doors: DoorDef[] = isGround
      ? [
          { id: 'b9_f1_d1', label: 'Cửa Khu Máy giặt', x: 184, y: 266, w: 72, h: 20, orientation: 'horizontal' },
          { id: 'b9_f1_d2', label: 'Cửa Phòng Quản lý B9', x: 614, y: 266, w: 72, h: 20, orientation: 'horizontal' },
        ]
      : [
          { id: `b9_f${f}_d1`, label: `Cửa Phòng B9-${f}01`, x: 246, y: 186, w: 68, h: 20, orientation: 'horizontal' },
          { id: `b9_f${f}_d2`, label: `Cửa Phòng B9-${f}02`, x: 546, y: 186, w: 68, h: 20, orientation: 'horizontal' },
          { id: `b9_f${f}_dbalc`, label: 'Cửa ra Ban công', x: 546, y: H - 92, w: 68, h: 20, orientation: 'horizontal' },
        ];

    const decorations: DecorationDef[] = isGround
      ? [
          { kind: 'rug_red', x: 390, y: 50 },
          { kind: 'reception_desk', x: 540, y: 48 },
          { kind: 'hust_banner', x: 225, y: 24 },
          { kind: 'wall_clock', x: 355, y: 24 },
          { kind: 'water_cooler', x: 148, y: 95 },
          { kind: 'trash_can', x: 745, y: 95 },
          { kind: 'potted_plant', x: 180, y: 40 },
          { kind: 'potted_plant', x: 700, y: 40 },
          { kind: 'vending', x: 180, y: 360 },
          { kind: 'locker', x: 490, y: 310 },
          { kind: 'locker', x: 530, y: 310 },
        ]
      : f === 3
        ? [
            { kind: 'bunk_bed', x: 185, y: 240 },
            { kind: 'locker', x: 360, y: 230 },
            { kind: 'bunk_bed', x: 465, y: 270 },
            { kind: 'pc_desk', x: 635, y: 265 },
            { kind: 'locker', x: 695, y: 225 },
            { kind: 'ac_unit', x: 545, y: 192 },
            { kind: 'wall_clock', x: 295, y: 192 },
            { kind: 'trash_can', x: 705, y: 420 },
            { kind: 'rug_red', x: 530, y: 375 },
            { kind: 'anime_poster', x: 625, y: 210 },
            { kind: 'anime_poster', x: 658, y: 210 },
            { kind: 'anime_poster', x: 470, y: 210 },
            { kind: 'potted_plant', x: 710, y: H - 72 },
          ]
        : [
            { kind: 'bunk_bed', x: 185, y: 240 },
            { kind: 'bunk_bed', x: 465, y: 240 },
            { kind: 'locker', x: 360, y: 230 },
            { kind: 'ac_unit', x: 545, y: 192 },
            { kind: 'pc_desk', x: 630, y: 260 },
            { kind: 'potted_plant', x: 180, y: 40 },
          ];

    const props: InteractableProp[] = isGround
      ? [
          {
            id: 'b9_guard_desk',
            kind: 'info_board',
            label: 'Bốt trực Bảo vệ KTX B9',
            x: 240,
            y: 96,
            w: 110,
            h: 48,
            message: 'Nội quy KTX B9: Đóng cổng lúc 23h00. Ai về muộn sẽ bị ghi tên trừ ĐRL... trừ khi biết đường hàng rào phía sau!',
          },
          {
            id: 'b9_laundry',
            kind: 'vending',
            label: 'Máy giặt & Cây nước B9',
            x: 176,
            y: 360,
            w: 44,
            h: 52,
            staminaDelta: 8,
            message: 'Uống ngụm nước mát ở cây nước sảnh B9 (+8 Thể lực).',
          },
        ]
      : f === 3
        ? [
            {
              id: 'b9_302_bed',
              kind: 'bed',
              label: 'Giường tầng của bạn (B9-302)',
              x: 465,
              y: 270,
              w: 62,
              h: 76,
              staminaDelta: 40,
              message: 'Nằm nghỉ trên giường tầng B9-302 (+40 Thể lực). Tiếng bạn cùng phòng rủ đi bi-a Phú Kỳ vọng sang!',
            },
            {
              id: 'b9_302_poster',
              kind: 'poster',
              label: 'Góc bàn PC & Poster Anime',
              x: 630,
              y: 260,
              w: 66,
              h: 50,
              message: 'Góc bàn huyền thoại của dân IT1 Bách khoa: dán 3 tấm poster anime chật tường và bộ đề Giải tích 1 đang mở dở.',
            },
            {
              id: 'b9_302_balcony',
              kind: 'balcony',
              label: 'Lan can ban công Tầng 3',
              x: 520,
              y: H - 64,
              w: 120,
              h: 36,
              message: 'Nhìn từ tầng 3 xuống góc sân sau B9: thấy rõ đoạn hàng rào trèo đêm và ánh đèn pin bác bảo vệ đi tuần!',
            },
          ]
        : [
            {
              id: `b9_f${f}_door`,
              kind: 'info_board',
              label: `Phòng nội trú B9-${f}02`,
              x: 540,
              y: 300,
              w: 90,
              h: 48,
              message: `Phòng B9-${f}02: Sinh viên Bách khoa đang cày đồ án và leo rank.`,
            },
          ];

    floors[f] = {
      floor: f,
      title: isGround ? 'Tầng 1 — Sảnh KTX B9' : f === 3 ? 'Tầng 3 — Phòng B9-302 (Phòng của bạn)' : `Tầng ${f} — Khu phòng KTX B9`,
      subtitle: 'Ký túc xá B9 ĐH Bách khoa — Giữ [E] mở cửa phòng B9-302, trò chuyện bạn phòng hoặc leo thang bộ',
      bounds: { x: 0, y: 0, w: W, h: H },
      rooms,
      walls,
      windows: [{ x: 160, y: H - 20, w: 580, h: 20 }],
      doors,
      decorations,
      npcs: buildNpcsForArchetype('b9', 'Ký túc xá B9', 'b9', f, 4),
      stairwells,
      elevators: [],
      exits: isGround
        ? [{ id: 'main_b9', label: 'Cửa chính KTX B9', x: 400, y: 12, w: 100, h: 32, entranceKey: 'main_b9', overworldSpawn: b9Exit }]
        : [],
      props,
      defaultSpawn: isGround ? [450, 74] : [180, 90],
    };
  }
  return floors;
}

// =========================================================================
// 5. TÒA NHÀ C1 CỔ ĐIỂN — 4 TẦNG
// =========================================================================
function buildC1Floors(): Record<number, FloorLayout> {
  const W = 940;
  const H = 560;
  const floors: Record<number, FloorLayout> = {};
  const c1Exit = resolveEntrance('main_c1', [2950, 1230]);

  for (let f = 1; f <= 4; f++) {
    const stairwells: StairwellDef[] = [
      { id: 'c1_stair_mid', label: 'Cầu thang đá trung tâm C1', x: 425, y: 210, w: 90, h: 110, minFloor: 1, maxFloor: 4 },
    ];
    const isGround = f === 1;
    floors[f] = {
      floor: f,
      title: isGround ? 'Tầng 1 — Đại sảnh Tòa C1 (Hành chính)' : `Tầng ${f} — Tòa C1 (${f === 2 ? 'Phòng Đào tạo' : f === 3 ? 'Phòng CTSV' : 'Hội trường & Văn phòng'})`,
      subtitle: 'Kiến trúc cổ điển 4 tầng đối diện Đài phun nước Bách khoa',
      bounds: { x: 0, y: 0, w: W, h: H },
      rooms: [
        { id: `c1_f${f}_main`, label: isGround ? 'Đại sảnh C1 cổ điển' : `Hành lang C1 Tầng ${f}`, kind: 'hall', x: 20, y: 20, w: W - 40, h: H - 40, floorColor: 0xe9e1cf },
      ],
      walls: perimeterWalls(W, H, isGround ? [{ side: 'bottom', start: 420, end: 520 }] : []),
      windows: [
        { x: 160, y: 0, w: 620, h: 20 },
        { x: 160, y: H - 20, w: 220, h: 20 },
      ],
      doors: [],
      decorations: [
        { kind: 'rug_red', x: 410, y: 360 },
        { kind: 'reception_desk', x: 620, y: 100 },
        { kind: 'trophy_case', x: 185, y: 65 },
        { kind: 'hust_banner', x: 325, y: 24 },
        { kind: 'wall_clock', x: 560, y: 24 },
        { kind: 'ac_unit', x: 740, y: 24 },
        { kind: 'water_cooler', x: 775, y: 110 },
        { kind: 'lounge_sofa', x: 155, y: 380 },
        { kind: 'potted_plant', x: 375, y: 210 },
        { kind: 'potted_plant', x: 540, y: 210 },
        { kind: 'study_desk', x: 675, y: 245 },
        { kind: 'bookshelf', x: 95, y: 120 },
      ],
      npcs: buildNpcsForArchetype('c1', 'Tòa nhà C1', 'c1', f, 4),
      stairwells,
      elevators: [],
      exits: isGround
        ? [{ id: 'main_c1', label: 'Cửa Nam Tòa C1 (ra Đài phun nước)', x: 420, y: H - 44, w: 100, h: 32, entranceKey: 'main_c1', overworldSpawn: c1Exit }]
        : [],
      props: [
        {
          id: `c1_f${f}_office`,
          kind: 'info_board',
          label: f === 3 ? 'Phòng Công tác Sinh viên (CTSV)' : 'Văn phòng Tòa C1',
          x: 190,
          y: 295,
          w: 60,
          h: 52,
          message:
            f === 3
              ? 'Phòng CTSV: Nơi xét Điểm rèn luyện, cấp giấy xác nhận sinh viên — và cũng là nơi triệu tập nếu ăn 4★–5★ Kỷ luật!'
              : `Khu hành chính Tòa C1 Tầng ${f}. Cầu thang đá rộng rãi mang đậm dấu ấn Bách khoa thập niên 60.`,
        },
      ],
      defaultSpawn: isGround ? [470, H - 82] : [470, 140],
    };
  }
  return floors;
}

// =========================================================================
// 6. BILLIARDS PHÚ KỲ (148 LÊ THANH NGHỊ) — 2 TẦNG
// =========================================================================
function buildPhuKyFloors(): Record<number, FloorLayout> {
  const W = 760;
  const H = 540;
  const phuKyExit = resolveEntrance('main_phuky', [5250, 6810]);
  const stairwells: StairwellDef[] = [
    { id: 'pk_stair', label: 'Cầu thang lên Tầng 2', x: W - 120, y: 180, w: 84, h: 110, minFloor: 1, maxFloor: 2 },
  ];

  return {
    1: {
      floor: 1,
      title: 'Tầng 1 — Billiards Phú Kỳ (Khu Bàn Sinh viên)',
      subtitle: '148 Lê Thanh Nghị — 50.000đ/giờ, tấp nập sinh viên Bách-Kinh-Xây',
      bounds: { x: 0, y: 0, w: W, h: H },
      rooms: [
        { id: 'pk_f1_main', label: 'Khu 6 Bàn Bi-a Tầng 1', kind: 'billiard', x: 20, y: 20, w: W - 40, h: H - 40, floorColor: 0x26342c },
      ],
      walls: perimeterWalls(W, H, [{ side: 'bottom', start: 330, end: 430 }]),
      windows: [{ x: 120, y: H - 20, w: 180, h: 20 }],
      doors: [],
      decorations: [
        { kind: 'reception_desk', x: 120, y: 44 },
        { kind: 'menu_board', x: 345, y: 24 },
        { kind: 'ac_unit', x: 560, y: 24 },
        { kind: 'wall_clock', x: 480, y: 24 },
        { kind: 'billiard_table', x: 180, y: 160 },
        { kind: 'billiard_table', x: 360, y: 160 },
        { kind: 'billiard_table', x: 180, y: 310 },
        { kind: 'billiard_table', x: 360, y: 310 },
        { kind: 'vending', x: 40, y: 220 },
        { kind: 'trash_can', x: 48, y: 280 },
        { kind: 'potted_plant', x: 540, y: 40 },
      ],
      npcs: buildNpcsForArchetype('phu_ky', 'Billiards Phú Kỳ', 'phu_ky', 1, 2),
      stairwells,
      elevators: [],
      exits: [{ id: 'main_phuky', label: 'Ra Phố Lê Thanh Nghị', x: 330, y: H - 44, w: 100, h: 32, entranceKey: 'main_phuky', overworldSpawn: phuKyExit }],
      props: [
        {
          id: 'pk_table_1',
          kind: 'billiard_table',
          label: 'Bàn Bi-a Sinh viên #1',
          x: 180,
          y: 160,
          w: 104,
          h: 56,
          message: 'Bắt đầu ván 8-Ball Pool giao hữu cùng bạn phòng KTX B9!',
        },
        {
          id: 'pk_table_2',
          kind: 'billiard_table',
          label: 'Bàn Bi-a Sinh viên #2',
          x: 360,
          y: 160,
          w: 104,
          h: 56,
          message: 'Bắt đầu ván 8-Ball Pool giao hữu cùng bạn phòng KTX B9!',
        },
        {
          id: 'pk_table_3',
          kind: 'billiard_table',
          label: 'Bàn Bi-a Sinh viên #3',
          x: 180,
          y: 310,
          w: 104,
          h: 56,
          message: 'Bắt đầu ván 8-Ball Pool giao hữu cùng bạn phòng KTX B9!',
        },
        {
          id: 'pk_table_4',
          kind: 'billiard_table',
          label: 'Bàn Bi-a Sinh viên #4',
          x: 360,
          y: 310,
          w: 104,
          h: 56,
          message: 'Bắt đầu ván 8-Ball Pool giao hữu cùng bạn phòng KTX B9!',
        },
      ],
      defaultSpawn: [380, H - 80],
    },
    2: {
      floor: 2,
      title: 'Tầng 2 — Khu Góc khuất (Bi-a Độ & Nhóm Xăm trổ)',
      subtitle: 'Không gian tách biệt trên gác — nói chuyện với dân chơi xăm trổ để điều tra',
      bounds: { x: 0, y: 0, w: W, h: H },
      rooms: [
        { id: 'pk_f2_main', label: 'Phòng VIP & Bàn Đánh độ Tầng 2', kind: 'billiard', x: 20, y: 20, w: W - 40, h: H - 40, floorColor: 0x2a2326 },
      ],
      walls: perimeterWalls(W, H, []),
      windows: [{ x: 120, y: 0, w: 400, h: 20 }],
      doors: [],
      decorations: [
        { kind: 'rug_red', x: 220, y: 225 },
        { kind: 'billiard_table', x: 230, y: 220 },
        { kind: 'billiard_table', x: 420, y: 310 },
        { kind: 'potted_plant', x: 44, y: 44 },
      ],
      npcs: buildNpcsForArchetype('phu_ky', 'Billiards Phú Kỳ', 'phu_ky', 2, 2),
      stairwells,
      elevators: [],
      exits: [],
      props: [
        {
          id: 'pk_vip_table',
          kind: 'billiard_table',
          label: 'Bàn Bi-a Độ Góc khuất',
          x: 230,
          y: 220,
          w: 104,
          h: 56,
          message: 'Chơi 8-Ball Pool kèo Tầng 2 với Hùng "Rồng"!',
        },
        {
          id: 'pk_f2_table_2',
          kind: 'billiard_table',
          label: 'Bàn VIP #2',
          x: 420,
          y: 310,
          w: 104,
          h: 56,
          message: 'Chơi 8-Ball Pool kèo Tầng 2 trên bàn VIP #2!',
        },
      ],
      defaultSpawn: [W - 180, 230],
    },
  };
}

// =========================================================================
// DYNAMIC GENERATOR FOR ALL OTHER 175+ ENTERABLE REAL OSM BUILDINGS
// =========================================================================
function buildGenericInterior(b: BuildingFeature): InteriorBuildingDef {
  const id = b.enterableId ?? `osm_${b.id}`;
  const arch: BuildingArchetype = b.archetype ?? 'lecture_hall';
  const n = b.name.toLowerCase();
  const exitSpawn: Point2D = b.entrance ? [...b.entrance] : [b.center[0], b.bounds[3] + 22];
  const entKey = b.entranceId ?? `ent_${b.id}`;

  // Route building to specific architectural template by name + archetype
  type BlueprintKind =
    | 'cafe'
    | 'mixue'
    | 'bakery'
    | 'canteen'
    | 'vn_eatery'
    | 'bookstore'
    | 'mart'
    | 'barber'
    | 'photo'
    | 'cyber'
    | 'soict'
    | 'auditorium'
    | 'mech_workshop'
    | 'elec_lab'
    | 'chem_lab'
    | 'alumni_lounge'
    | 'huce_arch'
    | 'pool_swim'
    | 'sport'
    | 'medical'
    | 'dorm'
    | 'lecture';

  let bp: BlueprintKind = 'lecture';
  if (n.includes('highlands') || n.includes('cà phê') || n.includes('trà chanh') || n.includes('trà sữa') || n.includes('gong cha') || n.includes('tocotoco')) {
    bp = 'cafe';
  } else if (n.includes('mixue')) {
    bp = 'mixue';
  } else if (n.includes('paris gâteaux') || n.includes('bánh mì')) {
    bp = 'bakery';
  } else if (n.includes('adcbook') || n.includes('nhà sách') || n.includes('hiệu sách')) {
    bp = 'bookstore';
  } else if (n.includes('winmart') || n.includes('sivimart') || n.includes('circle k') || n.includes('tạp hóa') || n.includes('nhà thuốc') || n.includes('hiệu thuốc') || n.includes('viettel') || n.includes('sim thẻ')) {
    bp = 'mart';
  } else if (n.includes('barber') || n.includes('cắt tóc')) {
    bp = 'barber';
  } else if (n.includes('photo') || n.includes('in ấn') || n.includes('in tuần') || n.includes('in tuân') || n.includes('giặt là') || n.includes('sửa xe')) {
    bp = 'photo';
  } else if (n.includes('net') || n.includes('cyber') || n.includes('vikings') || n.includes('laptop') || n.includes('linh kiện') || n.includes('gaming') || n.includes('sửa pc') || n.includes('điện thoại')) {
    bp = 'cyber';
  } else if (n.includes('phở') || n.includes('bún') || n.includes('cơm') || n.includes('kombo')) {
    bp = 'vn_eatery';
  } else if (n.includes('bể bơi')) {
    bp = 'pool_swim';
  } else if (arch === 'sport_hall' || n.includes('nhà thi đấu') || n.includes('nhà tc')) {
    bp = 'sport';
  } else if (arch === 'union_c2' || n.includes('hội trường')) {
    bp = n.includes('cao đẳng nghề') ? 'mech_workshop' : 'auditorium';
  } else if (arch === 'soict_b1' || n.includes('nhà b1')) {
    bp = 'soict';
  } else if (n.includes('xây dựng')) {
    bp = 'huce_arch';
  } else if (n.includes('cựu sinh viên') || n.includes('việt đức') || n.includes('nhà khách') || n.includes('phục vụ tổng hợp') || n.includes('nhà a17')) {
    bp = 'alumni_lounge';
  } else if (n.includes('nhà c3') || n.includes('c3b')) {
    bp = 'mech_workshop';
  } else if (n.includes('c10') || n.includes('itims') || n.includes('hitech') || n.includes('c6') || n.includes('c15') || n.includes('giảng đường d8')) {
    bp = 'elec_lab';
  } else if (arch === 'canteen_cafe' || n.includes('căng tin') || n.includes('căng-tin') || n.includes('nhà ăn') || n.includes('trà đá')) {
    bp = 'canteen';
  } else if (arch === 'chem_lab') {
    bp = 'chem_lab';
  } else if (arch === 'medical') {
    bp = 'medical';
  } else if (arch === 'dorm' || n.includes('nhà trọ') || n.includes('phòng trọ') || n.includes('nhà phố') || n.includes('tập thể') || n.includes('nhà ống')) {
    bp = 'dorm';
  }

  const isCompactShop = ['cafe', 'mixue', 'bakery', 'canteen', 'vn_eatery', 'bookstore', 'mart', 'barber', 'photo', 'cyber'].includes(bp);
  const maxFloor = isCompactShop ? Math.max(1, Math.min(3, b.levels || 2)) : Math.max(1, Math.min(12, b.levels || 3));
  const hasElevators = !isCompactShop && maxFloor >= 6;
  const W = isCompactShop ? 740 : 880;
  const H = isCompactShop ? 520 : 620;
  const spawnX = isCompactShop ? 370 : 440;
  const spawnY = H - 78;

  const roomKindMap: Record<BlueprintKind, RoomDef['kind']> = {
    cafe: 'cafe',
    mixue: 'shop',
    bakery: 'shop',
    canteen: 'canteen',
    vn_eatery: 'canteen',
    bookstore: 'shop',
    mart: 'shop',
    barber: 'cafe',
    photo: 'classroom',
    cyber: 'lab',
    soict: 'lab',
    auditorium: 'auditorium',
    mech_workshop: 'lab',
    elec_lab: 'lab',
    chem_lab: 'lab',
    alumni_lounge: 'library',
    huce_arch: 'classroom',
    pool_swim: 'pool_swim',
    sport: 'sport',
    medical: 'medical',
    dorm: 'dorm_room',
    lecture: 'classroom',
  };
  const rk = roomKindMap[bp];

  const floors: Record<number, FloorLayout> = {};
  for (let f = 1; f <= maxFloor; f++) {
    const isGround = f === 1;
    const stairwells: StairwellDef[] =
      maxFloor > 1
        ? isCompactShop
          ? [{ id: `${id}_stair_e`, label: 'Cầu thang lên tầng', x: W - 114, y: 120, w: 80, h: 105, minFloor: 1, maxFloor }]
          : [
              { id: `${id}_stair_w`, label: 'Thang bộ Trái', x: 42, y: 180, w: 84, h: 110, minFloor: 1, maxFloor },
              { id: `${id}_stair_e`, label: 'Thang bộ Phải', x: W - 126, y: 180, w: 84, h: 110, minFloor: 1, maxFloor },
            ]
        : [];
    const elevators: ElevatorDoorDef[] = hasElevators
      ? [
          { bankId: `${id}_bank`, cabinId: `${id}_e1`, label: 'Thang máy 1', x: 330, y: 150, w: 92, h: 50, minFloor: 1, maxFloor },
          { bankId: `${id}_bank`, cabinId: `${id}_e2`, label: 'Thang máy 2', x: 458, y: 150, w: 92, h: 50, minFloor: 1, maxFloor },
        ]
      : [];

    let rooms: RoomDef[] = [];
    let walls: Rect[] = [];
    let doors: DoorDef[] = [];
    let decorations: DecorationDef[] = [];
    const props: InteractableProp[] = [];
    const exitGapStart = isCompactShop ? 320 : 390;
    const exitGapEnd = isCompactShop ? 420 : 490;

    if (isCompactShop) {
      walls = perimeterWalls(W, H, isGround ? [{ side: 'bottom', start: exitGapStart, end: exitGapEnd }] : []);
      if (bp === 'cafe') {
        rooms = [{ id: `${id}_f${f}_cafe`, label: isGround ? `Quầy Pha chế & Bàn ${b.name}` : `Tầng ${f} — Góc chạy Deadline`, kind: rk, x: 20, y: 20, w: W - 40, h: H - 40 }];
        if (isGround) {
          decorations.push(
            { kind: 'cafe_counter', x: 220, y: 58 },
            { kind: 'menu_board', x: 246, y: 24 },
            { kind: 'wall_clock', x: 390, y: 24 },
            { kind: 'ac_unit', x: 490, y: 24 },
            { kind: 'trash_can', x: 468, y: 446 },
            { kind: 'rug_red', x: 310, y: 360 },
            { kind: 'cafe_table', x: 90, y: 185 },
            { kind: 'cafe_table', x: 90, y: 310 },
            { kind: 'cafe_table', x: 215, y: 235 },
            { kind: 'cafe_table', x: 465, y: 235 },
            { kind: 'cafe_table', x: 560, y: 310 },
            { kind: 'potted_plant', x: 42, y: 46 },
            { kind: 'potted_plant', x: 668, y: 46 }
          );
        } else {
          decorations.push(
            { kind: 'bookshelf', x: 60, y: 50 },
            { kind: 'ac_unit', x: 310, y: 24 },
            { kind: 'wall_clock', x: 420, y: 24 },
            { kind: 'cafe_table', x: 110, y: 180 },
            { kind: 'cafe_table', x: 260, y: 180 },
            { kind: 'cafe_table', x: 450, y: 180 },
            { kind: 'cafe_table', x: 110, y: 310 },
            { kind: 'cafe_table', x: 260, y: 310 },
            { kind: 'cafe_table', x: 450, y: 310 },
            { kind: 'potted_plant', x: 42, y: 430 }
          );
        }
      } else if (bp === 'mixue' || bp === 'bakery') {
        rooms = [{ id: `${id}_f${f}_sweet`, label: `${b.name} — Khu Phục vụ Tầng ${f}`, kind: rk, x: 20, y: 20, w: W - 40, h: H - 40 }];
        decorations.push(
          { kind: bp === 'mixue' ? 'mixue_counter' : 'bakery_case', x: 220, y: 58 },
          { kind: 'menu_board', x: 246, y: 24 },
          { kind: 'ac_unit', x: 480, y: 24 },
          { kind: 'trash_can', x: 468, y: 446 },
          ...(bp === 'bakery' ? [{ kind: 'bakery_case' as const, x: 380, y: 58 }] : [{ kind: 'vending' as const, x: 520, y: 58 }]),
          { kind: 'cafe_table', x: 95, y: 210 },
          { kind: 'cafe_table', x: 95, y: 330 },
          { kind: 'cafe_table', x: 235, y: 260 },
          { kind: 'cafe_table', x: 470, y: 260 },
          { kind: 'potted_plant', x: 44, y: 46 }
        );
      } else if (bp === 'canteen') {
        rooms = [{ id: `${id}_f${f}_cant`, label: `${b.name} — Quầy Cơm & Bàn Sinh viên`, kind: rk, x: 20, y: 20, w: W - 40, h: H - 40 }];
        decorations.push(
          { kind: 'canteen_counter', x: 190, y: 58 },
          { kind: 'canteen_counter', x: 380, y: 58 },
          { kind: 'menu_board', x: 230, y: 24 },
          { kind: 'menu_board', x: 410, y: 24 },
          { kind: 'trash_can', x: 468, y: 446 },
          { kind: 'vending', x: 46, y: 200 },
          { kind: 'canteen_table', x: 120, y: 190 },
          { kind: 'canteen_table', x: 120, y: 300 },
          { kind: 'canteen_table', x: 470, y: 190 },
          { kind: 'canteen_table', x: 470, y: 300 },
          { kind: 'potted_plant', x: 46, y: 46 }
        );
      } else if (bp === 'vn_eatery') {
        rooms = [{ id: `${id}_f${f}_eatery`, label: `${b.name} — Quán Ăn Phố Bách Khoa`, kind: rk, x: 20, y: 20, w: W - 40, h: H - 40 }];
        decorations.push(
          { kind: 'canteen_counter', x: 200, y: 58 },
          { kind: 'menu_board', x: 230, y: 24 },
          { kind: 'wall_clock', x: 420, y: 24 },
          { kind: 'trash_can', x: 468, y: 446 },
          { kind: 'vending', x: 520, y: 58 },
          { kind: 'dining_table_vn', x: 105, y: 195 },
          { kind: 'dining_table_vn', x: 245, y: 195 },
          { kind: 'dining_table_vn', x: 460, y: 195 },
          { kind: 'dining_table_vn', x: 105, y: 310 },
          { kind: 'dining_table_vn', x: 245, y: 310 },
          { kind: 'dining_table_vn', x: 460, y: 310 },
          { kind: 'potted_plant', x: 44, y: 46 }
        );
      } else if (bp === 'bookstore') {
        rooms = [{ id: `${id}_f${f}_book`, label: `${b.name} — Kệ Sách & Giáo trình HUST`, kind: rk, x: 20, y: 20, w: W - 40, h: H - 40 }];
        decorations.push(
          { kind: 'checkout', x: 70, y: 66 },
          { kind: 'bookshelf', x: 210, y: 52 },
          { kind: 'bookshelf', x: 310, y: 52 },
          { kind: 'bookshelf', x: 410, y: 52 },
          { kind: 'book_island', x: 150, y: 195 },
          { kind: 'book_island', x: 460, y: 195 },
          { kind: 'book_island', x: 150, y: 310 },
          { kind: 'book_island', x: 460, y: 310 },
          { kind: 'potted_plant', x: 42, y: 430 }
        );
      } else if (bp === 'mart') {
        rooms = [{ id: `${id}_f${f}_mart`, label: `${b.name} — Quầy Hàng & Tủ Lạnh`, kind: rk, x: 20, y: 20, w: W - 40, h: H - 40 }];
        decorations.push(
          { kind: 'checkout', x: 70, y: 68 },
          { kind: 'vending', x: 210, y: 54 },
          { kind: 'vending', x: 260, y: 54 },
          { kind: 'vending', x: 310, y: 54 },
          { kind: 'shelf_retail', x: 145, y: 185 },
          { kind: 'shelf_retail', x: 460, y: 185 },
          { kind: 'shelf_retail', x: 145, y: 295 },
          { kind: 'shelf_retail', x: 460, y: 295 }
        );
      } else if (bp === 'barber') {
        rooms = [{ id: `${id}_f${f}_barb`, label: `${b.name} — Ghế Cắt tóc & Gương`, kind: rk, x: 20, y: 20, w: W - 40, h: H - 40 }];
        decorations.push(
          { kind: 'barber_station', x: 100, y: 74 },
          { kind: 'barber_station', x: 240, y: 74 },
          { kind: 'barber_station', x: 440, y: 74 },
          { kind: 'checkout', x: 90, y: 290 },
          { kind: 'potted_plant', x: 560, y: 310 },
          { kind: 'rug_red', x: 310, y: 250 }
        );
      } else if (bp === 'photo') {
        rooms = [{ id: `${id}_f${f}_photo`, label: `${b.name} — Máy Photocopy & Tài liệu`, kind: rk, x: 20, y: 20, w: W - 40, h: H - 40 }];
        decorations.push(
          { kind: 'photocopier', x: 75, y: 68 },
          { kind: 'photocopier', x: 150, y: 68 },
          { kind: 'photocopier', x: 225, y: 68 },
          { kind: 'checkout', x: 370, y: 80 },
          { kind: 'bookshelf', x: 110, y: 240 },
          { kind: 'study_desk', x: 480, y: 250 },
          { kind: 'potted_plant', x: 46, y: 420 }
        );
      } else {
        // CyberGame / PC Repair / Tech Hub
        rooms = [{ id: `${id}_f${f}_cyber`, label: `${b.name} — Dàn Máy Gaming & Sửa PC`, kind: rk, x: 20, y: 20, w: W - 40, h: H - 40 }];
        decorations.push(
          { kind: 'checkout', x: 76, y: 64 },
          { kind: 'server_rack', x: 525, y: 54 },
          { kind: 'vending', x: 460, y: 58 },
          { kind: 'pc_desk', x: 110, y: 185 },
          { kind: 'pc_desk', x: 205, y: 185 },
          { kind: 'pc_desk', x: 465, y: 185 },
          { kind: 'pc_desk', x: 555, y: 185 },
          { kind: 'pc_desk', x: 110, y: 295 },
          { kind: 'pc_desk', x: 205, y: 295 },
          { kind: 'pc_desk', x: 465, y: 295 },
          { kind: 'pc_desk', x: 555, y: 295 }
        );
      }
    } else {
      // Large Campus / Hospital / Sport / Dorm Architecture (880 x 620)
      if (bp === 'auditorium' && isGround) {
        walls = perimeterWalls(W, H, [{ side: 'bottom', start: exitGapStart, end: exitGapEnd }]);
        rooms = [{ id: `${id}_f1_aud`, label: 'Hội trường Lớn C2 — Sân khấu & Khán phòng', kind: 'auditorium', x: 20, y: 20, w: W - 40, h: H - 40 }];
        decorations.push(
          { kind: 'stage_podium', x: 365, y: 54 },
          { kind: 'trophy_case', x: 75, y: 44 },
          { kind: 'potted_plant', x: 180, y: 60 },
          { kind: 'potted_plant', x: 670, y: 60 },
          { kind: 'auditorium_row', x: 190, y: 195 },
          { kind: 'auditorium_row', x: 526, y: 195 },
          { kind: 'auditorium_row', x: 190, y: 265 },
          { kind: 'auditorium_row', x: 526, y: 265 },
          { kind: 'auditorium_row', x: 190, y: 335 },
          { kind: 'auditorium_row', x: 526, y: 335 },
          { kind: 'auditorium_row', x: 190, y: 405 },
          { kind: 'auditorium_row', x: 526, y: 405 }
        );
      } else if (bp === 'pool_swim' && isGround) {
        walls = perimeterWalls(W, H, [{ side: 'bottom', start: exitGapStart, end: exitGapEnd }]);
        rooms = [
          { id: `${id}_f1_deck`, label: 'Sảnh Tủ đồ Bể bơi Bách Khoa', kind: 'hall', x: 20, y: 20, w: W - 40, h: 170 },
          { id: `${id}_f1_pool`, label: 'Hồ Bơi Tiêu chuẩn Bách Khoa', kind: 'pool_swim', x: 150, y: 190, w: 580, h: 310 },
          { id: `${id}_f1_walk`, label: 'Hành lang ven bể', kind: 'hall', x: 20, y: 500, w: W - 40, h: H - 520 },
        ];
        decorations.push(
          { kind: 'locker', x: 165, y: 48 },
          { kind: 'locker', x: 215, y: 48 },
          { kind: 'locker', x: 625, y: 48 },
          { kind: 'locker', x: 675, y: 48 },
          { kind: 'potted_plant', x: 44, y: 44 },
          { kind: 'potted_plant', x: 800, y: 44 }
        );
      } else if (bp === 'sport' && isGround) {
        walls = perimeterWalls(W, H, [{ side: 'bottom', start: exitGapStart, end: exitGapEnd }]);
        rooms = [{ id: `${id}_f1_court`, label: `Sân Thi đấu Đa năng ${b.name}`, kind: 'sport', x: 20, y: 20, w: W - 40, h: H - 40 }];
        decorations.push(
          { kind: 'hoop_sport', x: 160, y: 230 },
          { kind: 'hoop_sport', x: 660, y: 230 },
          { kind: 'trophy_case', x: 400, y: 32 },
          { kind: 'locker', x: 260, y: 42 },
          { kind: 'locker', x: 310, y: 42 },
          { kind: 'locker', x: 540, y: 42 },
          { kind: 'locker', x: 590, y: 42 },
          { kind: 'vending', x: 760, y: 440 }
        );
      } else {
        // Multi-room Campus Building (SoICT, Labs, Medical, Dorms, Lecture Halls)
        rooms = isGround
          ? [
              { id: `${id}_f1_hall`, label: `Sảnh đón ${b.name}`, kind: 'hall', x: 20, y: 20, w: W - 40, h: 246 },
              {
                id: `${id}_f1_r1`,
                label:
                  bp === 'soict'
                    ? 'Phòng Lab Lập trình & Máy chủ SoICT (P.505 VP Trường)'
                    : bp === 'mech_workshop'
                      ? 'Xưởng Thực hành Cơ khí & Máy CNC'
                      : bp === 'elec_lab'
                        ? 'Phòng Thí nghiệm Vi mạch – Vật liệu'
                        : bp === 'alumni_lounge'
                          ? `Sảnh Đón tiếp & Phòng Giao lưu ${b.name}`
                          : bp === 'huce_arch'
                            ? 'Xưởng Đồ án Kiến trúc – Kết cấu (ĐH Xây dựng)'
                            : bp === 'medical'
                              ? 'Phòng Khám & Điều trị Tầng 1'
                              : bp === 'dorm'
                                ? 'Phòng Sinh hoạt Chung & Quản lý KTX'
                                : n.includes('c9')
                                  ? 'Văn phòng Trường Kinh tế (SEM) & Giảng đường'
                                  : `Khu chức năng ${b.name}`,
                kind: rk,
                x: 160,
                y: 266,
                w: 560,
                h: H - 286,
              },
            ]
          : [
              { id: `${id}_f${f}_corr`, label: `Hành lang ${b.name} Tầng ${f}`, kind: 'corridor', x: 20, y: 20, w: W - 40, h: 226 },
              {
                id: `${id}_f${f}_r1`,
                label:
                  bp === 'soict'
                    ? `Lab Máy tính B1-${f}01`
                    : bp === 'mech_workshop'
                      ? `Xưởng Thực hành ${f}01`
                      : bp === 'elec_lab'
                        ? `Lab Thí nghiệm ${f}01`
                        : bp === 'medical'
                          ? `Phòng Bệnh ${f}01`
                          : bp === 'dorm'
                            ? `Phòng KTX ${f}01`
                            : n.includes('c9')
                              ? `Phòng Kinh tế C9-${f}01`
                              : `Phòng ${f}01`,
                kind: rk,
                x: 160,
                y: 266,
                w: 270,
                h: H - 286,
              },
              {
                id: `${id}_f${f}_r2`,
                label:
                  bp === 'soict'
                    ? `Phòng Server & AI B1-${f}02`
                    : bp === 'mech_workshop'
                      ? `Phòng Đồ án Cơ khí ${f}02`
                      : bp === 'elec_lab'
                        ? `Phòng Đo lường & Nano ${f}02`
                        : bp === 'medical'
                          ? `Phòng Xét nghiệm ${f}02`
                          : bp === 'dorm'
                            ? `Phòng KTX ${f}02`
                            : n.includes('c9')
                              ? `Phòng Quản trị C9-${f}02`
                              : `Phòng ${f}02`,
                kind: rk,
                x: 450,
                y: 266,
                w: 270,
                h: H - 286,
              },
            ];

        walls = isGround
          ? [
              ...perimeterWalls(W, H, [{ side: 'bottom', start: exitGapStart, end: exitGapEnd }]),
              ...(hasElevators ? [{ x: 305, y: 114, w: 270, h: 36 }] : []),
              ...hWallWithDoor(160, 720, 266, 440, 76),
              { x: 160, y: 266, w: 20, h: H - 286 },
              { x: 700, y: 266, w: 20, h: H - 286 },
            ]
          : [
              ...perimeterWalls(W, H, []),
              ...(hasElevators ? [{ x: 305, y: 114, w: 270, h: 36 }] : []),
              ...hWallWithDoor(160, 430, 266, 295, 70),
              ...hWallWithDoor(450, 720, 266, 585, 70),
              { x: 160, y: 266, w: 20, h: H - 286 },
              { x: 430, y: 266, w: 20, h: H - 286 },
              { x: 700, y: 266, w: 20, h: H - 286 },
            ];

        doors = isGround
          ? [{ id: `${id}_f1_d1`, label: `Cửa khu trong ${b.name}`, x: 402, y: 266, w: 76, h: 20, orientation: 'horizontal', initiallyOpen: bp === 'medical' }]
          : [
              { id: `${id}_f${f}_d1`, label: `Cửa Phòng ${f}01`, x: 260, y: 266, w: 70, h: 20, orientation: 'horizontal' },
              { id: `${id}_f${f}_d2`, label: `Cửa Phòng ${f}02`, x: 550, y: 266, w: 70, h: 20, orientation: 'horizontal' },
            ];

        if (bp === 'soict') {
          if (isGround) {
            decorations.push(
              { kind: 'rug_red', x: 380, y: 200 },
              { kind: 'chalkboard', x: 210, y: 292 },
              { kind: 'pc_desk', x: 205, y: 350 },
              { kind: 'pc_desk', x: 295, y: 350 },
              { kind: 'pc_desk', x: 515, y: 350 },
              { kind: 'pc_desk', x: 605, y: 350 },
              { kind: 'server_rack', x: 635, y: 440 },
              { kind: 'potted_plant', x: 185, y: 42 },
              { kind: 'potted_plant', x: 660, y: 42 }
            );
          } else {
            decorations.push(
              { kind: 'pc_desk', x: 200, y: 345 },
              { kind: 'pc_desk', x: 310, y: 345 },
              { kind: 'pc_desk', x: 200, y: 455 },
              { kind: 'pc_desk', x: 310, y: 455 },
              { kind: 'server_rack', x: 495, y: 335 },
              { kind: 'server_rack', x: 560, y: 335 },
              { kind: 'server_rack', x: 625, y: 335 },
              { kind: 'lab_bench', x: 515, y: 465 }
            );
          }
        } else if (bp === 'mech_workshop') {
          decorations.push(
            { kind: 'cnc_machine', x: 200, y: 340 },
            { kind: 'cnc_machine', x: 495, y: 340 },
            { kind: 'lab_bench', x: 200, y: 455 },
            { kind: 'chalkboard', x: 485, y: 292 },
            { kind: 'locker', x: 645, y: 450 },
            { kind: 'potted_plant', x: 185, y: 42 }
          );
        } else if (bp === 'elec_lab') {
          decorations.push(
            { kind: 'oscilloscope_bench', x: 200, y: 340 },
            { kind: 'oscilloscope_bench', x: 495, y: 340 },
            { kind: 'server_rack', x: 210, y: 445 },
            { kind: 'pc_desk', x: 525, y: 455 },
            { kind: 'locker', x: 645, y: 450 },
            { kind: 'potted_plant', x: 185, y: 42 }
          );
        } else if (bp === 'alumni_lounge') {
          if (isGround) {
            decorations.push(
              { kind: 'rug_red', x: 380, y: 122 },
              { kind: 'reception_desk', x: 185, y: 80 },
              { kind: 'trophy_case', x: 595, y: 55 },
              { kind: 'lounge_sofa', x: 215, y: 350 },
              { kind: 'lounge_sofa', x: 495, y: 350 },
              { kind: 'bookshelf', x: 540, y: 450 },
              { kind: 'potted_plant', x: 135, y: 42 },
              { kind: 'potted_plant', x: 705, y: 42 }
            );
          } else {
            decorations.push(
              { kind: 'lounge_sofa', x: 215, y: 345 },
              { kind: 'study_desk', x: 515, y: 345 },
              { kind: 'bookshelf', x: 210, y: 445 },
              { kind: 'trophy_case', x: 560, y: 435 }
            );
          }
        } else if (bp === 'huce_arch') {
          decorations.push(
            ...(isGround ? [{ kind: 'reception_desk' as const, x: 185, y: 80 }] : []),
            { kind: 'chalkboard', x: 215, y: 290 },
            { kind: 'bookshelf', x: 520, y: 292 },
            { kind: 'study_desk', x: 215, y: 365 },
            { kind: 'study_desk', x: 520, y: 365 },
            { kind: 'study_desk', x: 215, y: 460 },
            { kind: 'potted_plant', x: 660, y: 42 }
          );
        } else if (bp === 'chem_lab') {
          decorations.push(
            { kind: 'lab_bench', x: 200, y: 345 },
            { kind: 'lab_bench', x: 515, y: 345 },
            { kind: 'lab_bench', x: 200, y: 455 },
            { kind: 'server_rack', x: 515, y: 445 },
            { kind: 'locker', x: 645, y: 455 },
            { kind: 'potted_plant', x: 185, y: 42 }
          );
        } else if (bp === 'medical') {
          if (isGround) {
            decorations.push(
              { kind: 'checkout', x: 175, y: 120 },
              { kind: 'hospital_bed', x: 205, y: 335 },
              { kind: 'hospital_bed', x: 300, y: 335 },
              { kind: 'hospital_bed', x: 515, y: 335 },
              { kind: 'hospital_bed', x: 610, y: 335 },
              { kind: 'shelf_retail', x: 525, y: 465 },
              { kind: 'potted_plant', x: 675, y: 44 }
            );
          } else {
            decorations.push(
              { kind: 'hospital_bed', x: 210, y: 335 },
              { kind: 'hospital_bed', x: 315, y: 335 },
              { kind: 'lab_bench', x: 505, y: 345 },
              { kind: 'shelf_retail', x: 525, y: 465 },
              { kind: 'locker', x: 650, y: 345 }
            );
          }
        } else if (bp === 'dorm') {
          decorations.push(
            { kind: 'bunk_bed', x: 195, y: 325 },
            { kind: 'dorm_desk', x: 295, y: 335 },
            { kind: 'anime_poster', x: 315, y: 290 },
            { kind: 'bunk_bed', x: 500, y: 325 },
            { kind: 'dorm_desk', x: 595, y: 335 },
            { kind: 'locker', x: 635, y: 450 },
            { kind: 'potted_plant', x: 185, y: 42 }
          );
        } else {
          // Spacious Stepped Lecture Hall (Giảng đường)
          decorations.push(
            { kind: 'chalkboard', x: 215, y: 290 },
            { kind: 'chalkboard', x: 515, y: 290 },
            { kind: 'class_desk', x: 205, y: 365 },
            { kind: 'class_desk', x: 305, y: 365 },
            { kind: 'class_desk', x: 510, y: 365 },
            { kind: 'class_desk', x: 610, y: 365 },
            { kind: 'class_desk', x: 205, y: 455 },
            { kind: 'class_desk', x: 510, y: 455 },
            { kind: 'potted_plant', x: 185, y: 42 },
            { kind: 'potted_plant', x: 670, y: 42 }
          );
        }
      }
    }

    // Keep lobby rich on Ground Floor of every multi-room campus building
    if (!isCompactShop && bp !== 'auditorium' && bp !== 'pool_swim' && bp !== 'sport') {
      decorations.push(
        { kind: 'wall_clock', x: 190, y: 24 },
        { kind: 'hust_banner', x: 392, y: 24 },
        { kind: 'ac_unit', x: 580, y: 24 },
        { kind: 'water_cooler', x: 750, y: 60 },
        { kind: 'trash_can', x: 790, y: 65 }
      );
      if (isGround && bp !== 'alumni_lounge' && bp !== 'huce_arch' && bp !== 'medical') {
        decorations.push(
          { kind: 'reception_desk', x: 220, y: 56 },
          { kind: 'lounge_sofa', x: 540, y: 56 }
        );
      }
    }

    if (!isCompactShop) {
      const infoPos =
        bp === 'auditorium' || bp === 'sport' || bp === 'pool_swim'
          ? { x: 200, y: H - 96 }
          : { x: isGround ? 200 : 515, y: isGround ? H - 105 : 175 };
      props.push({
        id: `${id}_f${f}_info`,
        kind: 'info_board',
        label: `Bảng thông tin ${b.name}`,
        x: infoPos.x,
        y: infoPos.y,
        w: 60,
        h: 50,
        message: `${b.name} (${maxFloor} tầng) — Công trình thực tế ĐH Bách khoa Hà Nội & khu vực lân cận.`,
      });
      if (bp === 'soict' || bp === 'mech_workshop' || bp === 'elec_lab' || bp === 'huce_arch') {
        props.push({
          id: `${id}_f${f}_study_prop`,
          kind: 'desk',
          label:
            bp === 'soict'
              ? 'Máy trạm Lab SoICT (+1 Kiến thức)'
              : bp === 'mech_workshop'
                ? 'Xưởng thực hành CNC (+1 Kiến thức)'
                : bp === 'elec_lab'
                  ? 'Bàn thí nghiệm Vi mạch (+1 Kiến thức)'
                  : 'Bàn vẽ Kiến trúc – Kết cấu (+1 Kiến thức)',
          x: 255,
          y: 360,
          w: 84,
          h: 46,
          knowledgeDelta: 1,
          staminaDelta: -4,
          message: `Đã tự thực hành chuyên đề tại ${b.name} (+1 Kiến thức, -4 Thể lực)!`,
        });
      } else if (bp === 'alumni_lounge' && isGround) {
        props.push({
          id: `${id}_f1_heritage`,
          kind: 'poster',
          label: 'Góc trưng bày Truyền thống Bách Khoa',
          x: 595,
          y: 55,
          w: 76,
          h: 58,
          drlDelta: 1,
          message: `Tham quan phòng truyền thống & lịch sử kết nối tại ${b.name} (+1 ĐRL)!`,
        });
      }
      if (isGround && (bp === 'sport' || bp === 'soict' || bp === 'lecture' || bp === 'dorm')) {
        if (bp !== 'sport') {
          decorations.push({ kind: 'vending', x: 645, y: 120 });
        }
        props.push({
          id: `${id}_f1_vending`,
          kind: 'vending',
          label: 'Máy bán nước tự động (10.000đ)',
          x: bp === 'sport' ? 760 : 645,
          y: bp === 'sport' ? 440 : 120,
          w: 44,
          h: 52,
          moneyDelta: -10000,
          staminaDelta: 18,
          message: `Mua nước mát tại máy bán hàng tự động ${b.name} (-10.000đ, +18 Thể lực)!`,
        });
      }
    } else {
      props.push({
        id: `${id}_f${f}_info`,
        kind: 'info_board',
        label: `Menu / Thông tin ${b.name}`,
        x: 155,
        y: H - 96,
        w: 88,
        h: 38,
        message: `${b.name} — Chào mừng sinh viên Bách Khoa!`,
      });
    }

    // Keep NPC placement well inside walkable open tiles for every layout size
    const rawNpcs = buildNpcsForArchetype(id, b.name, arch, f, maxFloor);
    const adjustedNpcs = rawNpcs.map((npc, idx) => ({
      ...npc,
      x: isCompactShop ? (idx === 0 ? 310 : 515) : npc.x,
      y: isCompactShop ? (idx === 0 ? 142 : 200) : npc.y,
    }));

    floors[f] = {
      floor: f,
      title: `Tầng ${f}/${maxFloor} — ${b.name}`,
      subtitle: `${hasElevators ? 'Có thang máy & thang bộ • ' : maxFloor > 1 ? 'Có thang bộ • ' : ''}Nói chuyện [E] với NPC bên trong`,
      bounds: { x: 0, y: 0, w: W, h: H },
      rooms,
      walls,
      windows: [{ x: 160, y: 0, w: W - 320, h: 20 }],
      doors,
      decorations,
      npcs: adjustedNpcs,
      stairwells,
      elevators,
      exits: isGround
        ? [{ id: entKey, label: `Ra ngoài ${b.name}`, x: exitGapStart, y: H - 44, w: 100, h: 32, overworldSpawn: exitSpawn }]
        : [],
      props,
      defaultSpawn: [spawnX, spawnY],
    };
  }

  return {
    id,
    name: b.name,
    shortName: b.name,
    maxFloor,
    description: `${b.name} (${maxFloor} tầng)`,
    hasElevators,
    floors,
    entranceSpawns: {
      [entKey]: { floor: 1, x: spawnX, y: spawnY },
    },
  };
}

export const INTERIORS: Record<string, InteriorBuildingDef> = {
  tqb: {
    id: 'tqb',
    name: 'Thư viện Tạ Quang Bửu',
    shortName: 'Thư viện TQB',
    maxFloor: 10,
    description: 'Tòa thư viện 10 tầng biểu tượng — có bảo vệ, cổng QR eHUST, 2 thang máy & 2 cầu thang bộ.',
    hasElevators: true,
    requiresQrAtFloor1: true,
    floors: buildTqbFloors(),
    entranceSpawns: { main_tqb: { floor: 1, x: 490, y: 58 } },
  },
  d3_d5: {
    id: 'd3_d5',
    name: 'Cụm Giảng đường D3 – D3-5 – D5',
    shortName: 'D3–D5',
    maxFloor: 5,
    description: 'Mê cung giảng đường 5 tầng: Tầng 1 tách sân giữa, Tầng 2–5 thông nhau qua cầu nối D3-5.',
    hasElevators: false,
    floors: buildD3D5Floors(),
    entranceSpawns: {
      north_d3: { floor: 1, x: 510, y: 82 },
      south_d5: { floor: 1, x: 510, y: 740 },
    },
  },
  c7: {
    id: 'c7',
    name: 'Tòa nhà C7 (10 tầng)',
    shortName: 'Tòa C7',
    maxFloor: 10,
    description: 'Tòa nhà giảng đường & lab hiện đại 10 tầng với 2 thang máy chạy thời gian thực.',
    hasElevators: true,
    floors: buildC7Floors(),
    entranceSpawns: { main_c7: { floor: 1, x: 86, y: 330 } },
  },
  b9: {
    id: 'b9',
    name: 'Ký túc xá B9',
    shortName: 'KTX B9',
    maxFloor: 4,
    description: 'Khu nội trú 4 tầng (Phòng B9-302), bốt bảo vệ đóng cổng 23h00 và ban công nhìn ra hàng rào đêm.',
    hasElevators: false,
    floors: buildB9Floors(),
    entranceSpawns: { main_b9: { floor: 1, x: 450, y: 74 } },
  },
  c1: {
    id: 'c1',
    name: 'Tòa nhà C1 (Hành chính)',
    shortName: 'Tòa C1',
    maxFloor: 4,
    description: 'Tòa nhà cổ điển 4 tầng hướng Đài phun nước & Cổng Đại Cồ Việt.',
    hasElevators: false,
    floors: buildC1Floors(),
    entranceSpawns: { main_c1: { floor: 1, x: 470, y: 478 } },
  },
  phu_ky: {
    id: 'phu_ky',
    name: 'Billiards Phú Kỳ (148 LTN)',
    shortName: 'Bi-a Phú Kỳ',
    maxFloor: 2,
    description: 'Quán bi-a 2 tầng nổi tiếng khu Bách-Kinh-Xây (Tầng 2 có bàn đánh độ & nhóm xăm trổ).',
    hasElevators: false,
    floors: buildPhuKyFloors(),
    entranceSpawns: { main_phuky: { floor: 1, x: 380, y: 460 } },
  },
};

export function getBuildingInterior(buildingId: string): InteriorBuildingDef {
  if (INTERIORS[buildingId]) return INTERIORS[buildingId];
  const feat = MAP_DATA.buildings.find((b) => b.enterableId === buildingId);
  if (!feat) return INTERIORS.c1;
  const generated = buildGenericInterior(feat);
  INTERIORS[buildingId] = generated;
  return generated;
}
