import Phaser from 'phaser';
import { NpcSpriteKind } from '../types/map';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function register(scene: Phaser.Scene, key: string, canvas: HTMLCanvasElement): void {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  scene.textures.addCanvas(key, canvas);
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// =============================================================================
// 1. NATURAL, NON-PLASTIC 64x64 SEAMLESS GROUND & INTERIOR TILES
// =============================================================================
function buildTiles(scene: Phaser.Scene): void {
  // 1. Lush Natural Olive-Emerald Hanoi Campus Grass (64x64 — NO white polka dots!)
  {
    const [c, ctx] = makeCanvas(64, 64);
    const rnd = seededRand(4041);
    px(ctx, 0, 0, 64, 64, '#6b8e42');
    for (let y = 0; y < 64; y += 2) {
      for (let x = 0; x < 64; x += 2) {
        const v = rnd();
        if (v < 0.22) px(ctx, x, y, 2, 2, '#5e8138');
        else if (v < 0.34) px(ctx, x, y, 2, 2, '#547532');
        else if (v > 0.80) px(ctx, x, y, 2, 2, '#789c4c');
        else if (v > 0.93) px(ctx, x, y, 2, 2, '#82a754');
      }
    }
    // Organic grass blade tufts (muted natural tones, no glaring dots)
    const tufts = [
      [8, 12], [26, 6], [48, 14], [14, 34], [38, 28], [54, 42], [20, 52], [44, 56],
    ];
    for (const [tx, ty] of tufts) {
      px(ctx, tx, ty, 2, 4, '#4b6c2c');
      px(ctx, tx + 2, ty + 1, 2, 3, '#4b6c2c');
      px(ctx, tx + 2, ty - 1, 2, 2, '#84aa56');
    }
    // Subtle tiny muted yellow clover
    px(ctx, 30, 44, 2, 2, '#cbd47a');
    px(ctx, 56, 22, 2, 2, '#c8d178');
    register(scene, 'tile_grass', c);
  }

  // 2. Warm Hanoi Sandstone & Terracotta Plaza Paving Brick (64x64)
  {
    const [c, ctx] = makeCanvas(64, 64);
    const rnd = seededRand(5052);
    px(ctx, 0, 0, 64, 64, '#9b8669');
    const tones = ['#c8b392', '#bfa987', '#cfbc9c', '#b7a07e', '#c5af8d'];
    for (let row = 0; row < 8; row++) {
      const y = row * 8;
      const offset = (row % 2) * 8;
      for (let x = -8; x < 64; x += 16) {
        const bx = x + offset;
        const tone = tones[Math.floor(rnd() * tones.length)];
        px(ctx, bx + 1, y + 1, 14, 6, tone);
        px(ctx, bx + 1, y + 1, 14, 1, '#dad0bc');
        px(ctx, bx + 1, y + 6, 14, 1, '#8c7659');
        if (rnd() > 0.78) {
          px(ctx, bx + 3 + Math.floor(rnd() * 8), y + 3, 2, 2, '#a89374');
        }
      }
    }
    register(scene, 'tile_paving', c);
  }

  // 3. Authentic Hanoi Terrazzo Concrete Sidewalk Slabs (64x64)
  {
    const [c, ctx] = makeCanvas(64, 64);
    const rnd = seededRand(6063);
    px(ctx, 0, 0, 64, 64, '#a69f94');
    for (let gy = 0; gy < 64; gy += 16) {
      for (let gx = 0; gx < 64; gx += 16) {
        const shade = (gx + gy) % 32 === 0 ? '#cbc4b8' : '#c3bcb0';
        px(ctx, gx + 1, gy + 1, 14, 14, shade);
        px(ctx, gx + 1, gy + 1, 14, 1, '#dad4c8');
        px(ctx, gx + 1, gy + 14, 14, 1, '#aea79c');
        for (let k = 0; k < 4; k++) {
          px(ctx, gx + 2 + Math.floor(rnd() * 11), gy + 2 + Math.floor(rnd() * 11), 2, 1, rnd() > 0.5 ? '#b3aca0' : '#d5cfc3');
        }
      }
    }
    register(scene, 'tile_sidewalk', c);
  }

  // 4. Weathered Urban Hanoi Asphalt (64x64)
  {
    const [c, ctx] = makeCanvas(64, 64);
    const rnd = seededRand(7074);
    px(ctx, 0, 0, 64, 64, '#454a53');
    for (let i = 0; i < 160; i++) {
      const rx = Math.floor(rnd() * 62);
      const ry = Math.floor(rnd() * 62);
      const roll = rnd();
      px(ctx, rx, ry, 2, 2, roll < 0.45 ? '#3d414a' : roll < 0.85 ? '#4e545e' : '#585f6b');
    }
    register(scene, 'tile_asphalt', c);
  }

  // 5. Shimmering Hồ Tiền Lake Water (64x64)
  {
    const [c, ctx] = makeCanvas(64, 64);
    const rnd = seededRand(8085);
    px(ctx, 0, 0, 64, 64, '#2f7292');
    for (let y = 0; y < 64; y += 4) {
      for (let x = 0; x < 64; x += 8) {
        if (rnd() > 0.52) px(ctx, x, y, 6, 2, '#3a84a6');
      }
    }
    px(ctx, 10, 14, 10, 2, '#62b2d0');
    px(ctx, 40, 32, 12, 2, '#62b2d0');
    px(ctx, 18, 50, 8, 2, '#57a6c4');
    px(ctx, 12, 14, 4, 1, '#9ad7ec');
    px(ctx, 44, 32, 4, 1, '#9ad7ec');
    register(scene, 'tile_water', c);
  }

  // 6. Warm Wood Floorboards (Interior, 32x32)
  {
    const [c, ctx] = makeCanvas(32, 32);
    px(ctx, 0, 0, 32, 32, '#b97a49');
    const planks = ['#c68652', '#b47241', '#bd7c49', '#ae6d3d'];
    for (let row = 0; row < 4; row++) {
      const y = row * 8;
      px(ctx, 0, y, 32, 7, planks[row]);
      px(ctx, 0, y, 32, 1, '#d89b67');
      px(ctx, 0, y + 7, 32, 1, '#583217');
      const joint = (row * 11 + 5) % 30;
      px(ctx, joint, y, 1, 8, '#583217');
      px(ctx, (joint + 16) % 32, y + 2, 4, 1, '#9c5d31');
    }
    register(scene, 'tile_wood', c);
  }

  // 7. Stone Lobby Tile (Interior, 32x32)
  {
    const [c, ctx] = makeCanvas(32, 32);
    px(ctx, 0, 0, 32, 32, '#cbd5e1');
    px(ctx, 1, 1, 14, 14, '#e7edf5');
    px(ctx, 17, 1, 14, 14, '#dce4ee');
    px(ctx, 1, 17, 14, 14, '#dce4ee');
    px(ctx, 17, 17, 14, 14, '#e7edf5');
    px(ctx, 0, 15, 32, 2, '#94a3b8');
    px(ctx, 15, 0, 2, 32, '#94a3b8');
    register(scene, 'tile_stone_lobby', c);
  }

  // 8. Classroom Tile (Interior, 32x32)
  {
    const [c, ctx] = makeCanvas(32, 32);
    px(ctx, 0, 0, 32, 32, '#d5c7ad');
    px(ctx, 1, 1, 14, 14, '#ede2cc');
    px(ctx, 17, 1, 14, 14, '#e4d7bd');
    px(ctx, 1, 17, 14, 14, '#e4d7bd');
    px(ctx, 17, 17, 14, 14, '#ede2cc');
    px(ctx, 0, 15, 32, 2, '#b8a88b');
    px(ctx, 15, 0, 2, 32, '#b8a88b');
    register(scene, 'tile_classroom', c);
  }

  // 9. Moody Billiard Floor (Interior, 32x32)
  {
    const [c, ctx] = makeCanvas(32, 32);
    px(ctx, 0, 0, 32, 32, '#2d2420');
    for (let row = 0; row < 4; row++) {
      const y = row * 8;
      px(ctx, 0, y, 32, 7, row % 2 === 0 ? '#3f322c' : '#362a24');
      px(ctx, 0, y + 7, 32, 1, '#1e1613');
      px(ctx, (row * 9 + 7) % 30, y, 1, 8, '#1e1613');
    }
    register(scene, 'tile_billiard_floor', c);
  }

  // 10. Balcony Concrete Tile (Interior, 32x32)
  {
    const [c, ctx] = makeCanvas(32, 32);
    px(ctx, 0, 0, 32, 32, '#94a3a0');
    px(ctx, 1, 1, 14, 14, '#a6b5b1');
    px(ctx, 17, 17, 14, 14, '#a6b5b1');
    px(ctx, 17, 1, 14, 14, '#9eada9');
    px(ctx, 1, 17, 14, 14, '#9eada9');
    register(scene, 'tile_balcony', c);
  }

  // 11. Warm Herringbone Café Wood (64x64)
  {
    const [c, ctx] = makeCanvas(64, 64);
    px(ctx, 0, 0, 64, 64, '#5a3820');
    const planks = ['#9c653b', '#a87044', '#8f5932', '#b37b4d'];
    for (let y = 0; y < 64; y += 8) {
      const off = ((y / 8) % 2) * 16;
      for (let x = -16; x < 64; x += 32) {
        const col = planks[((x + y) >> 3) & 3];
        px(ctx, x + off + 1, y + 1, 30, 6, col);
        px(ctx, x + off + 1, y + 1, 30, 1, '#c48d5d');
        px(ctx, x + off + 1, y + 6, 30, 1, '#704425');
      }
    }
    register(scene, 'tile_cafe_wood', c);
  }

  // 12. Hanoi Retro Canteen Checker Tile (64x64)
  {
    const [c, ctx] = makeCanvas(64, 64);
    px(ctx, 0, 0, 64, 64, '#9ea89e');
    for (let gy = 0; gy < 64; gy += 16) {
      for (let gx = 0; gx < 64; gx += 16) {
        const isLight = ((gx + gy) / 16) % 2 === 0;
        px(ctx, gx + 1, gy + 1, 14, 14, isLight ? '#ede7d8' : '#b7d1be');
        px(ctx, gx + 1, gy + 1, 14, 1, isLight ? '#f8f4ea' : '#cfe5d5');
      }
    }
    register(scene, 'tile_canteen_checker', c);
  }

  // 13. Clinical Hospital White-Mint Floor (64x64)
  {
    const [c, ctx] = makeCanvas(64, 64);
    px(ctx, 0, 0, 64, 64, '#cbd5e1');
    for (let gy = 0; gy < 64; gy += 16) {
      for (let gx = 0; gx < 64; gx += 16) {
        const col = ((gx + gy) / 16) % 2 === 0 ? '#f1f5f9' : '#e2f1ef';
        px(ctx, gx + 1, gy + 1, 14, 14, col);
        px(ctx, gx + 2, gy + 2, 4, 2, '#ffffff');
      }
    }
    register(scene, 'tile_hospital_tile', c);
  }

  // 14. Hardwood Indoor Sports Court (64x64)
  {
    const [c, ctx] = makeCanvas(64, 64);
    px(ctx, 0, 0, 64, 64, '#9a6838');
    for (let y = 0; y < 64; y += 8) {
      const col = (y / 8) % 2 === 0 ? '#d49a56' : '#c98e4c';
      px(ctx, 0, y + 1, 64, 6, col);
      px(ctx, 0, y + 1, 64, 1, '#e5b273');
    }
    px(ctx, 0, 31, 64, 2, '#f8fafc');
    register(scene, 'tile_gym_court', c);
  }

  // 15. Cool Slate-Epoxy Engineering Lab Floor (64x64)
  {
    const [c, ctx] = makeCanvas(64, 64);
    px(ctx, 0, 0, 64, 64, '#64748b');
    for (let gy = 0; gy < 64; gy += 32) {
      for (let gx = 0; gx < 64; gx += 32) {
        px(ctx, gx + 1, gy + 1, 30, 30, '#cbd5e1');
        px(ctx, gx + 2, gy + 2, 28, 2, '#e2e8f0');
        px(ctx, gx + 15, gy + 15, 2, 2, '#94a3b8');
      }
    }
    register(scene, 'tile_lab_epoxy', c);
  }

  // 16. Bright Bookstore / Mall Stone Floor (64x64)
  {
    const [c, ctx] = makeCanvas(64, 64);
    px(ctx, 0, 0, 64, 64, '#b8b2a6');
    for (let gy = 0; gy < 64; gy += 16) {
      for (let gx = 0; gx < 64; gx += 16) {
        px(ctx, gx + 1, gy + 1, 14, 14, ((gx ^ gy) & 16) === 0 ? '#f3efe6' : '#e8e2d5');
        px(ctx, gx + 1, gy + 1, 14, 1, '#fbf9f3');
      }
    }
    register(scene, 'tile_shop_marble', c);
  }

  // 17. Crimson Auditorium Carpet Floor (64x64)
  {
    const [c, ctx] = makeCanvas(64, 64);
    px(ctx, 0, 0, 64, 64, '#6b161d');
    for (let gy = 0; gy < 64; gy += 16) {
      for (let gx = 0; gx < 64; gx += 16) {
        px(ctx, gx + 1, gy + 1, 14, 14, ((gx + gy) / 16) % 2 === 0 ? '#7f1d24' : '#731920');
        px(ctx, gx + 6, gy + 6, 4, 4, '#92262f');
      }
    }
    register(scene, 'tile_auditorium', c);
  }
}

// =============================================================================
// 2. LUSH LAYERED TREES & AUTHENTIC HANOI STREET PROPS
// =============================================================================
function drawTreeSprite(
  scene: Phaser.Scene,
  key: string,
  palette: { outline: string; deep: string; mid: string; light: string; hi: string },
  hasBlossoms: boolean
): void {
  // Drawn on a 36x44 pixel grid and scaled 2x -> 72x88 crisp pixel art!
  const [small, sctx] = makeCanvas(36, 44);

  // Soft ground canopy shadow
  sctx.fillStyle = 'rgba(24, 30, 18, 0.30)';
  sctx.beginPath();
  sctx.ellipse(18, 39, 13, 4.5, 0, 0, Math.PI * 2);
  sctx.fill();

  // Root flare & textured bark trunk
  px(sctx, 14, 24, 8, 15, '#2b1e19');
  px(sctx, 15, 24, 6, 14, '#6d4426');
  px(sctx, 16, 25, 2, 12, '#8b5a34');
  px(sctx, 13, 36, 10, 3, '#52321b');
  px(sctx, 14, 37, 2, 2, '#7d4f2c');
  px(sctx, 20, 37, 2, 2, '#7d4f2c');

  // Multi-lobe pixel foliage clusters (organic, NOT smooth vector circles)
  const blobs = [
    [18, 17, 12, 9],
    [10, 19, 7, 6],
    [26, 19, 7, 6],
    [18, 10, 9, 7],
    [12, 13, 6, 5],
    [24, 13, 6, 5],
  ];

  // Dark outline silhouette
  sctx.fillStyle = palette.outline;
  for (const [cx, cy, rx, ry] of blobs) {
    px(sctx, cx - rx - 1, cy - ry, (rx + 1) * 2, ry * 2, palette.outline);
    px(sctx, cx - rx, cy - ry - 1, rx * 2, (ry + 1) * 2, palette.outline);
  }
  // Deep shaded canopy base
  for (const [cx, cy, rx, ry] of blobs) {
    px(sctx, cx - rx, cy - ry + 1, rx * 2, ry * 2 - 1, palette.deep);
  }
  // Mid foliage clusters
  for (const [cx, cy, rx, ry] of blobs) {
    px(sctx, cx - rx + 1, cy - ry, rx * 2 - 2, ry * 2 - 3, palette.mid);
  }
  // Sunlit top-left leaf clusters
  const hiClusters = [
    [11, 7, 8, 4], [7, 13, 6, 4], [18, 6, 7, 4], [15, 13, 7, 4], [22, 11, 5, 4],
  ];
  for (const [hx, hy, hw, hh] of hiClusters) {
    px(sctx, hx, hy, hw, hh, palette.light);
    px(sctx, hx + 1, hy, Math.max(2, hw - 3), Math.max(1, hh - 2), palette.hi);
  }
  // Pixel leaf notches for crisp organic edges
  px(sctx, 11, 21, 3, 2, palette.deep);
  px(sctx, 22, 22, 3, 2, palette.deep);
  px(sctx, 16, 19, 4, 2, palette.deep);

  if (hasBlossoms) {
    // Iconic HUST red flamboyant (Hoa Phượng vĩ) blossom clusters!
    const blooms = [
      [10, 9], [16, 7], [22, 10], [8, 16], [15, 15], [24, 16], [12, 20], [20, 19],
    ];
    for (const [bx, by] of blooms) {
      px(sctx, bx, by, 3, 2, '#d93829');
      px(sctx, bx + 1, by, 2, 1, '#fb7159');
      px(sctx, bx, by + 1, 1, 1, '#fca5a5');
    }
  }

  const [out, octx] = makeCanvas(72, 88);
  octx.drawImage(small, 0, 0, 72, 88);
  register(scene, key, out);
}

function buildFoliageAndOutdoorProps(scene: Phaser.Scene): void {
  drawTreeSprite(
    scene,
    'tree_big',
    { outline: '#22331c', deep: '#315728', mid: '#4a7a36', light: '#6a9e46', hi: '#8cbf5c' },
    false
  );
  drawTreeSprite(
    scene,
    'tree_flamboyant',
    { outline: '#23341c', deep: '#355c2a', mid: '#50823a', light: '#70a44c', hi: '#92c262' },
    true
  );

  // Flowering Hedge Bush (34x26)
  {
    const [c, ctx] = makeCanvas(34, 26);
    ctx.fillStyle = 'rgba(20, 26, 16, 0.28)';
    ctx.beginPath();
    ctx.ellipse(17, 22, 13, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    px(ctx, 4, 6, 26, 15, '#22331c');
    px(ctx, 6, 4, 22, 17, '#22331c');
    px(ctx, 6, 7, 22, 12, '#36612b');
    px(ctx, 8, 6, 18, 9, '#558c3c');
    px(ctx, 10, 6, 10, 4, '#7bb354');
    px(ctx, 10, 10, 3, 3, '#e85d75');
    px(ctx, 20, 9, 3, 3, '#f3c654');
    px(ctx, 15, 14, 3, 3, '#e85d75');
    register(scene, 'tree_bush', c);
  }

  // Classic Vietnamese Stone Campus Bench — Ghế đá Bách Khoa (44x26)
  {
    const [c, ctx] = makeCanvas(44, 26);
    px(ctx, 4, 18, 36, 6, 'rgba(20, 20, 18, 0.28)');
    px(ctx, 5, 4, 34, 10, '#2b1e19');
    px(ctx, 6, 5, 32, 4, '#dcd6ca');
    px(ctx, 6, 10, 32, 4, '#c4bdb0');
    px(ctx, 4, 13, 36, 4, '#2b1e19');
    px(ctx, 5, 14, 34, 2, '#e6e0d4');
    px(ctx, 8, 17, 5, 6, '#57534e');
    px(ctx, 31, 17, 5, 6, '#57534e');
    register(scene, 'prop_bench', c);
  }

  // Hanoi Cast-Iron Streetlamp (24x60)
  {
    const [c, ctx] = makeCanvas(24, 60);
    px(ctx, 6, 53, 12, 5, 'rgba(18, 20, 22, 0.30)');
    px(ctx, 9, 14, 6, 42, '#242930');
    px(ctx, 10, 14, 3, 41, '#3d4550');
    px(ctx, 7, 48, 10, 8, '#1e232a');
    px(ctx, 8, 49, 8, 2, '#4f5866');
    // Lantern crown
    px(ctx, 4, 4, 16, 11, '#242930');
    px(ctx, 6, 6, 12, 8, '#fef08a');
    px(ctx, 8, 7, 8, 4, '#fffbeb');
    px(ctx, 6, 2, 12, 3, '#1e232a');
    register(scene, 'prop_lamp', c);
  }

  // Row of Parked Hanoi Motorbikes — Xe máy Wave / Vision (60x32)
  {
    const [c, ctx] = makeCanvas(60, 32);
    px(ctx, 3, 24, 54, 6, 'rgba(20, 20, 20, 0.26)');
    const colors = ['#c81e2b', '#26598f', '#d4d0c5'];
    for (let i = 0; i < 3; i++) {
      const bx = 4 + i * 18;
      // Wheels
      px(ctx, bx + 4, 20, 6, 8, '#1c1f24');
      px(ctx, bx + 6, 22, 2, 4, '#64748b');
      // Body fairing
      px(ctx, bx + 2, 8, 10, 14, '#2b1e19');
      px(ctx, bx + 3, 9, 8, 12, colors[i]);
      // Black saddle seat
      px(ctx, bx + 3, 14, 8, 5, '#1e293b');
      // Handlebars & headlight
      px(ctx, bx, 6, 14, 3, '#334155');
      px(ctx, bx + 5, 5, 4, 3, '#fef3c7');
    }
    register(scene, 'prop_bike_row', c);
  }

  // Authentic Hanoi Quán Trà Đá Vỉa Hè (48x38)
  {
    const [c, ctx] = makeCanvas(48, 38);
    px(ctx, 4, 29, 40, 7, 'rgba(20, 20, 18, 0.26)');
    // Wooden tea table
    px(ctx, 13, 8, 22, 15, '#2b1e19');
    px(ctx, 14, 9, 20, 9, '#a66b3a');
    px(ctx, 14, 18, 20, 4, '#754621');
    // Green iced tea pitcher, red thermos & glasses
    px(ctx, 16, 10, 6, 6, '#15803d');
    px(ctx, 17, 11, 3, 3, '#4ade80');
    px(ctx, 25, 9, 5, 7, '#b91c1c');
    px(ctx, 26, 8, 3, 2, '#f8fafc');
    px(ctx, 22, 14, 3, 3, '#fef9c3');
    // Low Vietnamese plastic stools (ghế nhựa xanh/đỏ)
    const stools = [
      [3, 18, '#2563eb', '#60a5fa'],
      [37, 18, '#dc2626', '#f87171'],
      [19, 26, '#2563eb', '#60a5fa'],
    ] as const;
    for (const [sx, sy, sc, shi] of stools) {
      px(ctx, sx, sy, 9, 9, '#2b1e19');
      px(ctx, sx + 1, sy + 1, 7, 5, sc);
      px(ctx, sx + 2, sy + 1, 5, 2, shi);
      px(ctx, sx + 1, sy + 6, 2, 3, sc);
      px(ctx, sx + 6, sy + 6, 2, 3, sc);
    }
    register(scene, 'prop_tea_stall', c);
  }

  // Stone-Bordered Flowerbed (40x24)
  {
    const [c, ctx] = makeCanvas(40, 24);
    px(ctx, 0, 4, 40, 18, '#2b1e19');
    px(ctx, 1, 5, 38, 16, '#b8b0a2');
    px(ctx, 3, 7, 34, 12, '#4f3524');
    px(ctx, 4, 6, 32, 11, '#3c6e2f');
    for (let x = 6; x < 34; x += 6) {
      px(ctx, x, 8, 3, 3, x % 12 === 6 ? '#e11d48' : '#f59e0b');
      px(ctx, x + 2, 12, 3, 3, '#f472b6');
    }
    register(scene, 'prop_flowers', c);
  }

  // Hanoi Bus Stop Shelter — Nhà chờ xe buýt (76x48)
  {
    const [c, ctx] = makeCanvas(76, 48);
    px(ctx, 4, 40, 68, 6, 'rgba(18, 20, 24, 0.28)');
    // Roof canopy (Hanoi Transerco blue & yellow stripe)
    px(ctx, 2, 4, 72, 12, '#1e3a5f');
    px(ctx, 4, 6, 68, 6, '#2563eb');
    px(ctx, 4, 12, 68, 3, '#facc15');
    // Support posts & glass back panel
    px(ctx, 6, 16, 4, 26, '#334155');
    px(ctx, 66, 16, 4, 26, '#334155');
    px(ctx, 10, 16, 56, 22, 'rgba(147, 197, 253, 0.45)');
    px(ctx, 14, 20, 18, 14, '#fef3c7'); // Route map board
    px(ctx, 16, 22, 14, 3, '#dc2626');
    // Bench inside shelter
    px(ctx, 36, 30, 26, 6, '#475569');
    px(ctx, 36, 30, 26, 2, '#94a3b8');
    register(scene, 'prop_bus_stop', c);
  }

  // Quảng trường C1 Flagpole — Cột cờ Bách Khoa (28x88)
  {
    const [c, ctx] = makeCanvas(28, 88);
    px(ctx, 4, 78, 20, 7, 'rgba(18, 20, 22, 0.28)');
    px(ctx, 6, 70, 16, 10, '#2b1e19');
    px(ctx, 7, 71, 14, 8, '#cbc4b8');
    px(ctx, 8, 71, 12, 2, '#e8e2d6');
    // Tall metallic pole
    px(ctx, 12, 8, 4, 64, '#64748b');
    px(ctx, 13, 8, 2, 64, '#e2e8f0');
    px(ctx, 11, 5, 6, 4, '#eab308');
    // Fluttering red flag with gold star
    px(ctx, 16, 10, 12, 9, '#b91c1c');
    px(ctx, 16, 10, 12, 2, '#dc2626');
    px(ctx, 20, 13, 3, 3, '#facc15');
    register(scene, 'prop_flagpole', c);
  }

  // Quảng trường C1 Stone Fountain — Đài phun nước (84x64)
  {
    const [c, ctx] = makeCanvas(84, 64);
    ctx.fillStyle = 'rgba(20, 22, 24, 0.26)';
    ctx.beginPath();
    ctx.ellipse(42, 48, 38, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    // Outer stone rim
    ctx.fillStyle = '#2b1e19';
    ctx.beginPath();
    ctx.ellipse(42, 42, 36, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c8c1b4';
    ctx.beginPath();
    ctx.ellipse(42, 40, 34, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // Sparkling water basin
    ctx.fillStyle = '#2f7fa3';
    ctx.beginPath();
    ctx.ellipse(42, 39, 28, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5bb4d4';
    ctx.beginPath();
    ctx.ellipse(42, 38, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Center tiered stone pedestal & water jet
    px(ctx, 37, 22, 10, 18, '#2b1e19');
    px(ctx, 38, 23, 8, 16, '#dad4c8');
    px(ctx, 33, 24, 18, 5, '#c8c1b4');
    // Water spray arcs
    px(ctx, 40, 10, 4, 13, '#bae6fd');
    px(ctx, 34, 14, 4, 3, '#e0f2fe');
    px(ctx, 46, 14, 4, 3, '#e0f2fe');
    px(ctx, 30, 20, 3, 12, '#7dd3fc');
    px(ctx, 51, 20, 3, 12, '#7dd3fc');
    register(scene, 'prop_fountain', c);
  }

  // Park Trash Bin (18x26)
  {
    const [c, ctx] = makeCanvas(18, 26);
    px(ctx, 3, 21, 12, 4, 'rgba(0,0,0,0.25)');
    px(ctx, 4, 6, 10, 16, '#2b1e19');
    px(ctx, 5, 7, 8, 14, '#15803d');
    px(ctx, 3, 4, 12, 4, '#22c55e');
    register(scene, 'prop_trash_bin', c);
  }

  // HUST Gate Guard Booth — Chốt bảo vệ cổng trường (44x56)
  {
    const [c, ctx] = makeCanvas(44, 56);
    px(ctx, 4, 48, 36, 6, 'rgba(18,20,24,0.3)');
    px(ctx, 6, 12, 32, 38, '#2b1e19');
    px(ctx, 8, 14, 28, 34, '#f8fafc');
    // Roof overhang & HUST crimson stripe
    px(ctx, 3, 5, 38, 10, '#7f1d1d');
    px(ctx, 4, 6, 36, 7, '#b91c1c');
    px(ctx, 6, 14, 32, 3, '#facc15');
    // Glass booth window + guard desk inside
    px(ctx, 11, 19, 22, 13, '#0f172a');
    px(ctx, 12, 20, 20, 11, '#7dd3fc');
    px(ctx, 14, 21, 6, 3, '#e0f2fe');
    px(ctx, 19, 24, 6, 7, '#1d4ed8');
    // Bottom crimson waist wall
    px(ctx, 8, 34, 28, 14, '#991b1b');
    px(ctx, 10, 36, 24, 4, '#b91c1c');
    register(scene, 'prop_guard_booth', c);
  }

  // Bank ATM Kiosk Cluster — Cây ATM BIDV/VietinBank/Agribank (44x50)
  {
    const [c, ctx] = makeCanvas(44, 50);
    px(ctx, 3, 42, 38, 6, 'rgba(16,18,24,0.28)');
    px(ctx, 4, 4, 36, 40, '#1e293b');
    // Top colorful bank header canopy
    px(ctx, 5, 5, 11, 7, '#0284c7');
    px(ctx, 17, 5, 11, 7, '#b91c1c');
    px(ctx, 29, 5, 10, 7, '#15803d');
    // Silver ATM machines & glowing screens
    for (const ax of [7, 23]) {
      px(ctx, ax, 14, 14, 28, '#cbd5e1');
      px(ctx, ax + 2, 16, 10, 8, '#0f172a');
      px(ctx, ax + 3, 17, 8, 6, '#38bdf8');
      px(ctx, ax + 2, 26, 10, 4, '#475569');
      px(ctx, ax + 3, 32, 8, 3, '#1e293b');
    }
    register(scene, 'prop_atm_kiosk', c);
  }

  // HUST Motorbike Parking Sign — Biển P Gửi xe máy (26x54)
  {
    const [c, ctx] = makeCanvas(26, 54);
    px(ctx, 6, 46, 14, 5, 'rgba(0,0,0,0.26)');
    px(ctx, 11, 20, 4, 28, '#334155');
    px(ctx, 12, 20, 2, 28, '#94a3b8');
    px(ctx, 3, 3, 20, 20, '#0f172a');
    px(ctx, 4, 4, 18, 18, '#1d4ed8');
    px(ctx, 5, 5, 16, 16, '#2563eb');
    // Crisp white "P"
    px(ctx, 9, 7, 3, 12, '#ffffff');
    px(ctx, 12, 7, 5, 3, '#ffffff');
    px(ctx, 15, 9, 3, 4, '#ffffff');
    px(ctx, 12, 12, 4, 2, '#ffffff');
    register(scene, 'prop_sign_parking', c);
  }

  // Hanoi Street Food Cart — Xe đẩy Bánh mì / Trà chanh (52x44)
  {
    const [c, ctx] = makeCanvas(52, 44);
    px(ctx, 4, 36, 44, 6, 'rgba(0,0,0,0.26)');
    // Umbrella / striped awning
    px(ctx, 6, 3, 40, 8, '#b91c1c');
    px(ctx, 10, 4, 7, 6, '#f8fafc');
    px(ctx, 22, 4, 7, 6, '#f8fafc');
    px(ctx, 34, 4, 7, 6, '#f8fafc');
    // Glass display case & wooden cart body
    px(ctx, 10, 11, 4, 10, '#64748b');
    px(ctx, 38, 11, 4, 10, '#64748b');
    px(ctx, 8, 14, 36, 10, '#e0f2fe');
    px(ctx, 12, 18, 9, 4, '#d97706');
    px(ctx, 25, 17, 10, 5, '#fbbf24');
    px(ctx, 6, 23, 40, 12, '#334155');
    px(ctx, 8, 25, 36, 8, '#facc15');
    // Wheels
    px(ctx, 10, 34, 6, 6, '#0f172a');
    px(ctx, 36, 34, 6, 6, '#0f172a');
    register(scene, 'prop_food_cart', c);
  }
}

// =============================================================================
// 3. REDESIGNED PROTAGONIST (FULL-RED HUST SHIRT + GLASSES + NATURAL WALK CYCLE!)
//    Drawn at 16x24 logical pixel art -> scaled 2x to crisp 32x48!
// =============================================================================
function drawHumanCharacter(
  scene: Phaser.Scene,
  keyPrefix: string,
  opts: {
    shirt: string;
    shirtHi: string;
    shirtShade: string;
    pants: string;
    pantsDark: string;
    shoe: string;
    hair: string;
    hairHi: string;
    skin: string;
    skinShade: string;
    glasses?: boolean;
    backpack?: boolean;
    hustCrest?: boolean;
    hat?: string;
    tattoo?: boolean;
  },
  animated: boolean
): void {
  const dirs = animated ? (['down', 'up', 'left', 'right'] as const) : (['down'] as const);
  const frames = animated ? [0, 1, 2, 3] : [0];

  for (const dir of dirs) {
    for (const frame of frames) {
      const [s, ctx] = makeCanvas(16, 24);
      // Natural stride bounce: subtle 1px lift on mid-stride (frames 1 & 3)
      const isLeftStep = frame === 1;
      const isRightStep = frame === 3;
      const bob = isLeftStep || isRightStep ? -1 : 0;

      // Ground contact shadow
      ctx.fillStyle = 'rgba(22, 18, 16, 0.32)';
      ctx.beginPath();
      ctx.ellipse(8, 22, 5, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();

      if (dir === 'down' || dir === 'up') {
        // --- LEGS (Anatomical forward/back stride with lifted back heel!) ---
        const lFootY = isLeftStep ? 20 : isRightStep ? 18 : 19;
        const rFootY = isRightStep ? 20 : isLeftStep ? 18 : 19;

        // Left leg
        px(ctx, 5, 15 + bob, 3, lFootY - (15 + bob) + 1, isRightStep ? opts.pantsDark : opts.pants);
        px(ctx, 5, lFootY, 3, 2, opts.shoe);
        px(ctx, 5, lFootY + 1, 3, 1, '#f1f5f9');

        // Right leg
        px(ctx, 8, 15 + bob, 3, rFootY - (15 + bob) + 1, isLeftStep ? opts.pantsDark : opts.pants);
        px(ctx, 8, rFootY, 3, 2, opts.shoe);
        px(ctx, 8, rFootY + 1, 3, 1, '#f1f5f9');

        // --- ARMS (Counter-swinging opposite to legs!) ---
        const lArmY = 10 + bob + (isRightStep ? 1 : isLeftStep ? -1 : 0);
        const rArmY = 10 + bob + (isLeftStep ? 1 : isRightStep ? -1 : 0);
        const armCol = opts.tattoo ? opts.skin : opts.shirtShade;
        px(ctx, 3, lArmY, 2, 5, '#2b1e19');
        px(ctx, 3, lArmY, 2, 4, armCol);
        px(ctx, 3, lArmY + 4, 2, 1, opts.skin);
        px(ctx, 11, rArmY, 2, 5, '#2b1e19');
        px(ctx, 11, rArmY, 2, 4, armCol);
        px(ctx, 11, rArmY + 4, 2, 1, opts.skin);
        if (opts.tattoo) {
          px(ctx, 3, lArmY + 1, 2, 2, '#1e293b');
          px(ctx, 11, rArmY + 1, 2, 2, '#1e293b');
        }

        // --- TORSO ---
        px(ctx, 4, 9 + bob, 8, 7, '#2b1e19');
        px(ctx, 5, 9 + bob, 6, 6, opts.shirt);
        px(ctx, 5, 9 + bob, 6, 2, opts.shirtHi);
        px(ctx, 5, 14 + bob, 6, 1, opts.shirtShade);

        if (dir === 'down') {
          px(ctx, 7, 9 + bob, 2, 1, opts.skinShade); // Collar V-neck
          if (opts.hustCrest) px(ctx, 9, 11 + bob, 1, 1, '#fef9c3');
          if (opts.backpack) {
            px(ctx, 5, 9 + bob, 1, 5, '#1e293b');
            px(ctx, 10, 9 + bob, 1, 5, '#1e293b');
          }
        } else if (opts.backpack) {
          // Student backpack visible from behind
          px(ctx, 5, 9 + bob, 6, 6, '#1e293b');
          px(ctx, 6, 10 + bob, 4, 4, '#334155');
          px(ctx, 6, 12 + bob, 4, 1, '#475569');
        }

        // --- HEAD & HAIR ---
        px(ctx, 4, 2 + bob, 8, 7, '#2b1e19');
        px(ctx, 5, 3 + bob, 6, 5, opts.skin);
        if (dir === 'up') {
          px(ctx, 4, 2 + bob, 8, 6, opts.hair);
          px(ctx, 5, 3 + bob, 5, 2, opts.hairHi);
        } else {
          px(ctx, 4, 1 + bob, 8, 3, opts.hair);
          px(ctx, 5, 2 + bob, 4, 1, opts.hairHi);
          px(ctx, 4, 4 + bob, 1, 2, opts.hair);
          px(ctx, 11, 4 + bob, 1, 2, opts.hair);
          // Eyes / Glasses
          if (opts.glasses) {
            px(ctx, 5, 5 + bob, 2, 2, '#0f172a');
            px(ctx, 9, 5 + bob, 2, 2, '#0f172a');
            px(ctx, 7, 5 + bob, 2, 1, '#0f172a');
            px(ctx, 5, 5 + bob, 1, 1, '#bae6fd');
            px(ctx, 9, 5 + bob, 1, 1, '#bae6fd');
          } else {
            px(ctx, 6, 5 + bob, 1, 2, '#1e293b');
            px(ctx, 9, 5 + bob, 1, 2, '#1e293b');
          }
        }
        if (opts.hat) {
          px(ctx, 4, 1 + bob, 8, 2, opts.hat);
          px(ctx, 5, 3 + bob, 6, 1, '#0f172a');
        }
      } else {
        // --- SIDE PROFILE (LEFT / RIGHT) — TRUE HORIZONTAL STRIDE! ---
        const flip = dir === 'left';
        const drawSide = (rx: number, ry: number, rw: number, rh: number, col: string) => {
          const x = flip ? 16 - rx - rw : rx;
          px(ctx, x, ry, rw, rh, col);
        };

        // Far arm (behind torso)
        const farArmShift = isLeftStep ? 2 : isRightStep ? -2 : 0;
        drawSide(7 + farArmShift, 10 + bob, 2, 4, opts.shirtShade);
        drawSide(7 + farArmShift, 14 + bob, 2, 1, opts.skinShade);

        // TRUE HORIZONTAL LEG STRIDE (front leg forward + back leg trailing!)
        if (isLeftStep) {
          // Far leg forward (+2px), Near leg back (-2px with lifted heel)
          drawSide(9, 15 + bob, 3, 5, opts.pantsDark);
          drawSide(10, 20, 3, 2, opts.shoe);
          drawSide(4, 15 + bob, 3, 4, opts.pants);
          drawSide(3, 19, 3, 2, opts.shoe);
        } else if (isRightStep) {
          // Far leg back (-2px), Near leg forward (+2px)
          drawSide(4, 15 + bob, 3, 4, opts.pantsDark);
          drawSide(3, 19, 3, 2, opts.shoe);
          drawSide(9, 15 + bob, 3, 5, opts.pants);
          drawSide(10, 20, 3, 2, opts.shoe);
        } else {
          // Neutral standing profile
          drawSide(6, 15, 4, 5, opts.pants);
          drawSide(6, 20, 5, 2, opts.shoe);
          drawSide(6, 21, 5, 1, '#f1f5f9');
        }

        // Backpack on back side
        if (opts.backpack) {
          drawSide(3, 9 + bob, 3, 6, '#1e293b');
          drawSide(4, 10 + bob, 2, 4, '#334155');
        }

        // Torso profile
        drawSide(5, 9 + bob, 6, 7, '#2b1e19');
        drawSide(6, 9 + bob, 5, 6, opts.shirt);
        drawSide(6, 9 + bob, 5, 2, opts.shirtHi);
        drawSide(6, 14 + bob, 5, 1, opts.shirtShade);

        // Near arm swinging smoothly across torso
        const nearArmShift = isLeftStep ? -2 : isRightStep ? 2 : 0;
        drawSide(7 + nearArmShift, 10 + bob, 2, 4, opts.tattoo ? opts.skin : opts.shirt);
        drawSide(7 + nearArmShift, 14 + bob, 2, 1, opts.skin);

        // Head profile (facing forward)
        drawSide(5, 2 + bob, 7, 7, '#2b1e19');
        drawSide(6, 3 + bob, 5, 5, opts.skin);
        // Hair crown & back
        drawSide(4, 1 + bob, 8, 3, opts.hair);
        drawSide(4, 3 + bob, 3, 4, opts.hair);
        drawSide(6, 2 + bob, 4, 1, opts.hairHi);
        // Side glasses / eye
        if (opts.glasses) {
          drawSide(9, 5 + bob, 3, 2, '#0f172a');
          drawSide(10, 5 + bob, 1, 1, '#bae6fd');
          drawSide(7, 5 + bob, 2, 1, '#0f172a');
        } else {
          drawSide(10, 5 + bob, 1, 2, '#1e293b');
        }
        if (opts.hat) {
          drawSide(4, 1 + bob, 9, 2, opts.hat);
        }
      }

      // Scale crisp 2x -> 32x48
      const [out, octx] = makeCanvas(32, 48);
      octx.drawImage(s, 0, 0, 32, 48);
      const key = animated ? `${keyPrefix}_${dir}_${frame}` : keyPrefix;
      register(scene, key, out);
    }
  }
}

function buildProtagonistSprites(scene: Phaser.Scene): void {
  drawHumanCharacter(
    scene,
    'player',
    {
      shirt: '#c81e2b',
      shirtHi: '#e13b44',
      shirtShade: '#961922',
      pants: '#283548',
      pantsDark: '#1b2432',
      shoe: '#c81e2b',
      hair: '#1f2630',
      hairHi: '#3d4859',
      skin: '#f4c7a1',
      skinShade: '#d9a47c',
      glasses: true,
      backpack: true,
      hustCrest: true,
    },
    true
  );

  // Ambient walking students/citizens (3 crisp color variants, fully animated!)
  const walkerPalettes = [
    { shirt: '#2b6cb0', shirtHi: '#4299e1', shirtShade: '#1e4e8c', pants: '#2d3748', pantsDark: '#1a202c', shoe: '#475569', hair: '#232020', hairHi: '#453e3e' },
    { shirt: '#2f855a', shirtHi: '#48bb78', shirtShade: '#22543d', pants: '#334155', pantsDark: '#1e293b', shoe: '#334155', hair: '#2c1e16', hairHi: '#4f3728' },
    { shirt: '#d97706', shirtHi: '#f59e0b', shirtShade: '#92400e', pants: '#1e293b', pantsDark: '#0f172a', shoe: '#1e293b', hair: '#1f2937', hairHi: '#374151' },
    { shirt: '#1d4ed8', shirtHi: '#3b82f6', shirtShade: '#1e3a8a', pants: '#0f172a', pantsDark: '#090d16', shoe: '#0f172a', hair: '#475569', hairHi: '#64748b' }, // Guard B9
  ];
  walkerPalettes.forEach((p, idx) => {
    drawHumanCharacter(
      scene,
      `walker_${idx}`,
      {
        ...p,
        skin: '#f4c7a1',
        skinShade: '#d9a47c',
        backpack: idx < 3,
        hat: idx === 3 ? '#1e3a8a' : undefined,
      },
      true
    );
  });
}

function buildNpcSprites(scene: Phaser.Scene): void {
  const styles: Record<
    Exclude<NpcSpriteKind, 'cat'>,
    {
      shirt: string;
      shirtHi: string;
      shirtShade: string;
      pants: string;
      hair: string;
      hat?: string;
      glasses?: boolean;
      tattoo?: boolean;
      backpack?: boolean;
    }
  > = {
    guard: { shirt: '#1d4ed8', shirtHi: '#3b82f6', shirtShade: '#1e3a8a', pants: '#111827', hair: '#475569', hat: '#1e3a8a' },
    lecturer: { shirt: '#e8eef5', shirtHi: '#ffffff', shirtShade: '#b8c4d4', pants: '#334155', hair: '#242930', glasses: true },
    staff: { shirt: '#d97706', shirtHi: '#f59e0b', shirtShade: '#9a4d06', pants: '#283548', hair: '#3b251c' },
    student: { shirt: '#15803d', shirtHi: '#22c55e', shirtShade: '#14532d', pants: '#1e293b', hair: '#1f2937', backpack: true },
    tattoo: { shirt: '#1f2937', shirtHi: '#374151', shirtShade: '#111827', pants: '#18181b', hair: '#991b1b', tattoo: true },
    doctor: { shirt: '#f1f5f9', shirtHi: '#ffffff', shirtShade: '#cbd5e1', pants: '#0369a1', hair: '#3b251c', glasses: true },
    broker: { shirt: '#881337', shirtHi: '#be123c', shirtShade: '#4c0519', pants: '#18181b', hair: '#0f172a', glasses: true },
    hoodie: { shirt: '#312e81', shirtHi: '#4f46e5', shirtShade: '#1e1b4b', pants: '#0f172a', hair: '#1f2937', glasses: true, backpack: true },
    alumni: { shirt: '#0f766e', shirtHi: '#14b8a6', shirtShade: '#115e59', pants: '#334155', hair: '#27272a', glasses: true },
    vendor: { shirt: '#b45309', shirtHi: '#f59e0b', shirtShade: '#78350f', pants: '#292524', hair: '#3b251c', hat: '#d4a359' },
  };

  (Object.keys(styles) as Array<Exclude<NpcSpriteKind, 'cat'>>).forEach((kind) => {
    const st = styles[kind];
    drawHumanCharacter(
      scene,
      `npc_${kind}`,
      {
        shirt: st.shirt,
        shirtHi: st.shirtHi,
        shirtShade: st.shirtShade,
        pants: st.pants,
        pantsDark: '#0f172a',
        shoe: '#334155',
        hair: st.hair,
        hairHi: '#52525b',
        skin: '#f4c7a1',
        skinShade: '#d9a47c',
        glasses: st.glasses,
        hat: st.hat,
        tattoo: st.tattoo,
        backpack: st.backpack,
      },
      false
    );
  });

  // Campus Cat ("Hoàng thượng Mèo Bách Khoa") 32x48 sprite with #2b1e19 outline
  {
    const [s, ctx] = makeCanvas(16, 24);
    ctx.fillStyle = 'rgba(22, 18, 16, 0.32)';
    ctx.beginPath();
    ctx.ellipse(8, 22, 5.5, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Curled orange-striped tail
    px(ctx, 11, 16, 4, 2, '#2b1e19');
    px(ctx, 12, 15, 2, 2, '#ea580c');
    px(ctx, 13, 14, 2, 2, '#f97316');

    // Chubby seated cat torso + white chest/paws
    px(ctx, 4, 13, 8, 9, '#2b1e19');
    px(ctx, 5, 14, 6, 7, '#f97316');
    px(ctx, 6, 15, 4, 5, '#fef3c7');
    px(ctx, 5, 20, 2, 2, '#ffffff');
    px(ctx, 9, 20, 2, 2, '#ffffff');
    // Red collar with golden bell
    px(ctx, 5, 13, 6, 1, '#dc2626');
    px(ctx, 7, 14, 2, 1, '#facc15');

    // Cat head + pointed ears + whisker stripes
    px(ctx, 4, 7, 8, 6, '#2b1e19');
    px(ctx, 4, 5, 2, 3, '#2b1e19');
    px(ctx, 10, 5, 2, 3, '#2b1e19');
    px(ctx, 5, 6, 1, 2, '#fb923c');
    px(ctx, 10, 6, 1, 2, '#fb923c');
    px(ctx, 5, 8, 6, 5, '#fb923c');
    px(ctx, 7, 8, 2, 2, '#c2410c');
    // Eyes & pink nose
    px(ctx, 6, 10, 1, 1, '#0f172a');
    px(ctx, 9, 10, 1, 1, '#0f172a');
    px(ctx, 7, 11, 2, 1, '#f472b6');
    px(ctx, 6, 12, 4, 1, '#ffffff');

    const [out, octx] = makeCanvas(32, 48);
    octx.drawImage(s, 0, 0, 32, 48);
    register(scene, 'npc_cat', out);
  }

  // Sparkling Collectible Drop Sprite (24x24)
  {
    const [c, ctx] = makeCanvas(24, 24);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
    ctx.beginPath();
    ctx.arc(12, 12, 10, 0, Math.PI * 2);
    ctx.fill();
    px(ctx, 7, 7, 10, 10, '#0f172a');
    px(ctx, 8, 8, 8, 8, '#facc15');
    px(ctx, 9, 9, 6, 4, '#fef08a');
    px(ctx, 11, 4, 2, 3, '#fef9c3');
    px(ctx, 11, 17, 2, 3, '#fef9c3');
    px(ctx, 4, 11, 3, 2, '#fef9c3');
    px(ctx, 17, 11, 3, 2, '#fef9c3');
    register(scene, 'prop_sparkle_drop', c);
  }
}

// =============================================================================
// 4. INTERIOR FURNITURE (Preserved & Polished)
// =============================================================================
function buildInteriorFurniture(scene: Phaser.Scene): void {
  {
    const [c, ctx] = makeCanvas(64, 56);
    px(ctx, 2, 48, 60, 7, 'rgba(0,0,0,0.28)');
    px(ctx, 2, 2, 60, 48, '#2b1e19');
    px(ctx, 4, 4, 56, 44, '#7c4720');
    px(ctx, 4, 4, 56, 6, '#9c5d31');
    const bookColors = ['#dc2626', '#2563eb', '#16a34a', '#f59e0b', '#7c3aed', '#0284c7'];
    for (const sy of [12, 24, 36]) {
      px(ctx, 6, sy, 52, 9, '#2b180a');
      for (let bx = 7; bx < 54; bx += 5) {
        const col = bookColors[(bx + sy) % bookColors.length];
        px(ctx, bx, sy + 1, 4, 8, col);
        px(ctx, bx + 1, sy + 2, 1, 6, 'rgba(255,255,255,0.25)');
      }
      px(ctx, 4, sy + 9, 56, 2, '#8b5127');
    }
    register(scene, 'furn_bookshelf', c);
  }

  {
    const [c, ctx] = makeCanvas(64, 44);
    px(ctx, 4, 34, 56, 8, 'rgba(0,0,0,0.26)');
    px(ctx, 4, 6, 56, 26, '#2b1e19');
    px(ctx, 6, 8, 52, 14, '#c68652');
    px(ctx, 6, 22, 52, 10, '#8d5127');
    px(ctx, 8, 28, 6, 10, '#5a3216');
    px(ctx, 50, 28, 6, 10, '#5a3216');
    px(ctx, 22, 10, 14, 10, '#f8fafc');
    px(ctx, 28, 10, 1, 10, '#94a3b8');
    px(ctx, 44, 6, 8, 8, '#16a34a');
    px(ctx, 46, 14, 4, 4, '#fbbf24');
    register(scene, 'furn_study_desk', c);
  }

  {
    const [c, ctx] = makeCanvas(56, 36);
    px(ctx, 2, 26, 52, 7, 'rgba(0,0,0,0.22)');
    px(ctx, 4, 4, 48, 16, '#2b1e19');
    px(ctx, 6, 6, 44, 9, '#d0915a');
    px(ctx, 6, 15, 44, 5, '#7c4720');
    px(ctx, 6, 22, 44, 7, '#a1622e');
    px(ctx, 8, 29, 4, 5, '#334155');
    px(ctx, 44, 29, 4, 5, '#334155');
    register(scene, 'furn_class_desk', c);
  }

  {
    const [c, ctx] = makeCanvas(96, 34);
    px(ctx, 0, 0, 96, 34, '#2b1e19');
    px(ctx, 2, 2, 92, 30, '#6b3e1e');
    px(ctx, 4, 4, 88, 24, '#14532d');
    px(ctx, 10, 9, 28, 2, '#e2e8f0');
    px(ctx, 10, 14, 42, 2, '#cbd5e1');
    px(ctx, 60, 11, 18, 2, '#fde047');
    px(ctx, 4, 28, 88, 3, '#9c5d31');
    register(scene, 'furn_chalkboard', c);
  }

  {
    const [c, ctx] = makeCanvas(56, 76);
    px(ctx, 4, 66, 48, 8, 'rgba(0,0,0,0.28)');
    px(ctx, 4, 4, 5, 66, '#2b1e19');
    px(ctx, 47, 4, 5, 66, '#2b1e19');
    px(ctx, 8, 8, 40, 26, '#334155');
    px(ctx, 10, 10, 36, 22, '#f8fafc');
    px(ctx, 12, 12, 16, 7, '#e2e8f0');
    px(ctx, 10, 19, 36, 13, '#dc2626');
    px(ctx, 8, 38, 40, 28, '#334155');
    px(ctx, 10, 40, 36, 22, '#f8fafc');
    px(ctx, 12, 42, 16, 7, '#e2e8f0');
    px(ctx, 10, 49, 36, 13, '#2563eb');
    px(ctx, 44, 16, 6, 48, '#94a3b8');
    register(scene, 'furn_bunk_bed', c);
  }

  {
    const [c, ctx] = makeCanvas(58, 44);
    px(ctx, 3, 35, 52, 7, 'rgba(0,0,0,0.26)');
    px(ctx, 4, 12, 50, 24, '#2b1e19');
    px(ctx, 6, 14, 46, 13, '#b97a49');
    px(ctx, 6, 27, 46, 9, '#7a4621');
    px(ctx, 16, 2, 26, 16, '#0f172a');
    px(ctx, 18, 4, 22, 11, '#38bdf8');
    px(ctx, 26, 18, 6, 3, '#475569');
    px(ctx, 18, 22, 20, 4, '#1e293b');
    register(scene, 'furn_pc_desk', c);
  }

  {
    const [c, ctx] = makeCanvas(28, 32);
    px(ctx, 0, 0, 28, 32, '#f8fafc');
    px(ctx, 2, 2, 24, 28, '#1e1b4b');
    px(ctx, 4, 4, 20, 12, '#ec4899');
    px(ctx, 8, 6, 12, 10, '#fbcfe8');
    px(ctx, 4, 16, 20, 12, '#38bdf8');
    px(ctx, 6, 24, 16, 3, '#fde047');
    register(scene, 'furn_anime_poster', c);
  }

  {
    const [c, ctx] = makeCanvas(104, 60);
    px(ctx, 4, 48, 96, 10, 'rgba(0,0,0,0.35)');
    px(ctx, 4, 4, 96, 46, '#2b1e19');
    px(ctx, 8, 8, 88, 34, '#6b3e1e');
    px(ctx, 12, 11, 80, 28, '#15803d');
    px(ctx, 12, 11, 80, 3, '#166534');
    px(ctx, 8, 42, 88, 7, '#4a2b13');
    for (const [pxx, pyy] of [[12, 11], [52, 11], [92, 11], [12, 39], [52, 39], [92, 39]]) {
      px(ctx, pxx - 2, pyy - 2, 5, 5, '#090d16');
    }
    px(ctx, 28, 24, 4, 4, '#f8fafc');
    px(ctx, 66, 20, 4, 4, '#ef4444');
    px(ctx, 70, 24, 4, 4, '#facc15');
    px(ctx, 70, 28, 4, 4, '#2563eb');
    px(ctx, 74, 24, 4, 4, '#0f172a');
    register(scene, 'furn_billiard', c);
  }

  {
    const [c, ctx] = makeCanvas(36, 50);
    px(ctx, 3, 42, 30, 6, 'rgba(0,0,0,0.28)');
    px(ctx, 4, 2, 28, 42, '#0284c7');
    px(ctx, 6, 5, 24, 22, '#bae6fd');
    px(ctx, 8, 8, 4, 5, '#ef4444');
    px(ctx, 14, 8, 4, 5, '#22c55e');
    px(ctx, 20, 8, 4, 5, '#f59e0b');
    px(ctx, 8, 16, 4, 5, '#3b82f6');
    px(ctx, 14, 16, 4, 5, '#ef4444');
    px(ctx, 8, 32, 20, 8, '#0f172a');
    register(scene, 'furn_vending', c);
  }

  {
    const [c, ctx] = makeCanvas(32, 48);
    px(ctx, 2, 41, 28, 6, 'rgba(0,0,0,0.25)');
    px(ctx, 3, 3, 26, 40, '#334155');
    px(ctx, 5, 5, 22, 36, '#64748b');
    px(ctx, 15, 5, 2, 36, '#334155');
    px(ctx, 8, 9, 4, 2, '#1e293b');
    px(ctx, 20, 9, 4, 2, '#1e293b');
    register(scene, 'furn_locker', c);
  }

  {
    const [c, ctx] = makeCanvas(120, 64);
    px(ctx, 0, 0, 120, 64, '#7f1d1d');
    px(ctx, 4, 4, 112, 56, '#aa1d2b');
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, 104, 48);
    px(ctx, 52, 24, 16, 16, '#991b1b');
    register(scene, 'furn_rug_red', c);
  }

  {
    const [c, ctx] = makeCanvas(26, 36);
    px(ctx, 5, 29, 16, 5, 'rgba(0,0,0,0.24)');
    px(ctx, 7, 20, 12, 11, '#9a3412');
    px(ctx, 6, 18, 14, 4, '#c2410c');
    px(ctx, 5, 6, 16, 14, '#166534');
    px(ctx, 7, 4, 12, 12, '#22c55e');
    px(ctx, 10, 6, 6, 6, '#4ade80');
    register(scene, 'prop_potted_plant', c);
  }

  // 18 Bespoke Interior Furniture Sprites (Unified 3/4 Top-Down + #2b1e19 Outlines)
  // 1. Café Espresso Counter (148x54)
  {
    const [c, ctx] = makeCanvas(148, 54);
    px(ctx, 4, 44, 140, 8, 'rgba(0,0,0,0.28)');
    px(ctx, 4, 8, 140, 38, '#2b1e19');
    px(ctx, 6, 10, 136, 16, '#d6a16c');
    px(ctx, 6, 26, 136, 18, '#5a321a');
    for (let x = 12; x < 136; x += 12) px(ctx, x, 28, 2, 14, '#3d200e');
    // Espresso machine + cups + glowing menu sign
    px(ctx, 20, 2, 30, 16, '#334155');
    px(ctx, 22, 4, 26, 10, '#cbd5e1');
    px(ctx, 26, 14, 6, 4, '#f8fafc');
    px(ctx, 36, 14, 6, 4, '#f8fafc');
    // Glass pastry display on right
    px(ctx, 96, 2, 34, 16, '#0f172a');
    px(ctx, 98, 4, 30, 11, '#bae6fd');
    px(ctx, 102, 9, 8, 5, '#d97706');
    px(ctx, 114, 9, 8, 5, '#ec4899');
    // Cash register
    px(ctx, 64, 5, 20, 12, '#1e293b');
    px(ctx, 66, 7, 16, 6, '#22c55e');
    register(scene, 'furn_cafe_counter', c);
  }

  // 2. Round Café Table with Chairs & Coffee (54x46)
  {
    const [c, ctx] = makeCanvas(54, 46);
    px(ctx, 6, 36, 42, 7, 'rgba(0,0,0,0.24)');
    // Left & right chairs
    px(ctx, 2, 16, 12, 18, '#2b1e19');
    px(ctx, 4, 18, 8, 12, '#991b1b');
    px(ctx, 40, 16, 12, 18, '#2b1e19');
    px(ctx, 42, 18, 8, 12, '#991b1b');
    // Round walnut tabletop
    px(ctx, 13, 8, 28, 26, '#2b1e19');
    px(ctx, 15, 10, 24, 18, '#b97a49');
    px(ctx, 17, 11, 20, 12, '#cf8f5b');
    px(ctx, 22, 14, 4, 4, '#f8fafc');
    px(ctx, 29, 16, 4, 4, '#f8fafc');
    px(ctx, 25, 28, 4, 10, '#475569');
    register(scene, 'furn_cafe_table', c);
  }

  // 3. Canteen Stainless Food Serving Counter (168x52)
  {
    const [c, ctx] = makeCanvas(168, 52);
    px(ctx, 4, 42, 160, 8, 'rgba(0,0,0,0.26)');
    px(ctx, 4, 6, 160, 38, '#334155');
    px(ctx, 6, 8, 156, 20, '#cbd5e1');
    px(ctx, 6, 28, 156, 14, '#94a3b8');
    // Colorful steel food trays (cơm, thịt kho, rau, canh)
    const trays = ['#f8fafc', '#dc2626', '#16a34a', '#f59e0b', '#fb7185', '#fde047'];
    for (let i = 0; i < 6; i++) {
      const tx = 12 + i * 24;
      px(ctx, tx, 11, 20, 13, '#475569');
      px(ctx, tx + 2, 13, 16, 9, trays[i]);
    }
    px(ctx, 6, 30, 156, 2, '#f8fafc');
    register(scene, 'furn_canteen_counter', c);
  }

  // 4. Student Canteen Table + Blue Plastic Stools (84x44)
  {
    const [c, ctx] = makeCanvas(84, 44);
    px(ctx, 6, 34, 72, 7, 'rgba(0,0,0,0.22)');
    // Blue stools
    for (const [sx, sy] of [[14, 4], [58, 4], [14, 30], [58, 30]]) {
      px(ctx, sx, sy, 12, 10, '#1e3a8a');
      px(ctx, sx + 1, sy + 1, 10, 6, '#3b82f6');
    }
    // Stainless steel table
    px(ctx, 8, 12, 68, 20, '#334155');
    px(ctx, 10, 14, 64, 12, '#e2e8f0');
    px(ctx, 10, 26, 64, 4, '#94a3b8');
    // Meal trays
    px(ctx, 20, 16, 14, 8, '#f8fafc');
    px(ctx, 50, 16, 14, 8, '#f8fafc');
    register(scene, 'furn_canteen_table', c);
  }

  // 5. Mixue Bright Red-White Soft-Serve Counter (140x52)
  {
    const [c, ctx] = makeCanvas(140, 52);
    px(ctx, 4, 42, 132, 8, 'rgba(0,0,0,0.26)');
    px(ctx, 4, 6, 132, 38, '#7f1d1d');
    px(ctx, 6, 8, 128, 14, '#ffffff');
    px(ctx, 6, 22, 128, 20, '#dc2626');
    px(ctx, 16, 28, 108, 4, '#ffffff');
    // Soft-serve machines
    px(ctx, 18, 2, 22, 14, '#cbd5e1');
    px(ctx, 22, 5, 6, 6, '#f472b6');
    px(ctx, 30, 5, 6, 6, '#fef08a');
    px(ctx, 98, 4, 24, 12, '#0284c7');
    px(ctx, 101, 6, 18, 8, '#bae6fd');
    register(scene, 'furn_mixue_counter', c);
  }

  // 6. Paris Gâteaux Illuminated Cake Showcase (116x52)
  {
    const [c, ctx] = makeCanvas(116, 52);
    px(ctx, 4, 42, 108, 8, 'rgba(0,0,0,0.26)');
    px(ctx, 4, 4, 108, 40, '#2b1e19');
    px(ctx, 6, 6, 104, 22, '#bae6fd');
    px(ctx, 6, 28, 104, 14, '#7c4720');
    px(ctx, 6, 26, 104, 3, '#facc15');
    // Tiered cakes & croissants
    px(ctx, 14, 12, 14, 11, '#fbcfe8');
    px(ctx, 18, 9, 6, 4, '#ec4899');
    px(ctx, 38, 14, 14, 9, '#fef08a');
    px(ctx, 62, 12, 14, 11, '#92400e');
    px(ctx, 86, 14, 14, 9, '#f59e0b');
    register(scene, 'furn_bakery_case', c);
  }

  // 7. ADCBook Book Display Island (88x50)
  {
    const [c, ctx] = makeCanvas(88, 50);
    px(ctx, 4, 40, 80, 8, 'rgba(0,0,0,0.24)');
    px(ctx, 4, 6, 80, 36, '#2b1e19');
    px(ctx, 6, 8, 76, 24, '#c68652');
    px(ctx, 6, 32, 76, 8, '#7c4720');
    const cols = ['#ef4444', '#2563eb', '#16a34a', '#f59e0b', '#7c3aed', '#0284c7'];
    for (let r = 0; r < 2; r++) {
      for (let col = 0; col < 6; col++) {
        px(ctx, 10 + col * 11, 10 + r * 10, 9, 8, cols[(col + r * 3) % cols.length]);
        px(ctx, 11 + col * 11, 11 + r * 10, 3, 2, '#f8fafc');
      }
    }
    register(scene, 'furn_book_island', c);
  }

  // 8. Retail Cashier Checkout Counter (92x46)
  {
    const [c, ctx] = makeCanvas(92, 46);
    px(ctx, 4, 36, 84, 7, 'rgba(0,0,0,0.26)');
    px(ctx, 4, 8, 84, 30, '#1e293b');
    px(ctx, 6, 10, 80, 12, '#e2e8f0');
    px(ctx, 6, 22, 80, 14, '#0284c7');
    px(ctx, 18, 3, 20, 13, '#0f172a');
    px(ctx, 20, 5, 16, 8, '#38bdf8');
    px(ctx, 54, 12, 18, 6, '#16a34a');
    register(scene, 'furn_checkout', c);
  }

  // 9. Convenience Store Retail Shelf (92x48)
  {
    const [c, ctx] = makeCanvas(92, 48);
    px(ctx, 4, 39, 84, 7, 'rgba(0,0,0,0.24)');
    px(ctx, 4, 3, 84, 38, '#334155');
    px(ctx, 6, 5, 80, 34, '#f8fafc');
    const items = ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#ec4899', '#f97316'];
    for (const sy of [8, 18, 28]) {
      px(ctx, 6, sy + 7, 80, 2, '#94a3b8');
      for (let i = 0; i < 8; i++) {
        px(ctx, 9 + i * 9, sy, 7, 7, items[(i + sy) % items.length]);
      }
    }
    register(scene, 'furn_shelf_retail', c);
  }

  // 10. SoICT Blinking Server Rack (48x68)
  {
    const [c, ctx] = makeCanvas(48, 68);
    px(ctx, 4, 58, 40, 8, 'rgba(0,0,0,0.32)');
    px(ctx, 4, 4, 40, 56, '#090d16');
    px(ctx, 7, 7, 34, 50, '#1e293b');
    for (let y = 10; y < 52; y += 8) {
      px(ctx, 9, y, 30, 6, '#0f172a');
      px(ctx, 11, y + 2, 16, 2, '#334155');
      px(ctx, 31, y + 2, 2, 2, y % 16 === 10 ? '#22c55e' : '#38bdf8');
      px(ctx, 35, y + 2, 2, 2, y % 24 === 10 ? '#facc15' : '#22c55e');
    }
    register(scene, 'furn_server_rack', c);
  }

  // 11. Science / Chemistry Lab Bench (128x48)
  {
    const [c, ctx] = makeCanvas(128, 48);
    px(ctx, 4, 38, 120, 8, 'rgba(0,0,0,0.26)');
    px(ctx, 4, 8, 120, 32, '#1e293b');
    px(ctx, 6, 10, 116, 14, '#334155');
    px(ctx, 6, 24, 116, 14, '#64748b');
    // Flasks & oscilloscope
    px(ctx, 20, 4, 16, 12, '#0f172a');
    px(ctx, 22, 6, 12, 8, '#22c55e');
    px(ctx, 56, 7, 6, 9, '#38bdf8');
    px(ctx, 68, 7, 6, 9, '#ec4899');
    px(ctx, 82, 5, 8, 11, '#facc15');
    px(ctx, 100, 6, 12, 10, '#cbd5e1');
    register(scene, 'furn_lab_bench', c);
  }

  // 12. Auditorium Stage & HUST Lectern Podium (150x58)
  {
    const [c, ctx] = makeCanvas(150, 58);
    px(ctx, 4, 48, 142, 8, 'rgba(0,0,0,0.32)');
    px(ctx, 4, 8, 142, 42, '#2b1e19');
    px(ctx, 6, 10, 138, 28, '#b97a49');
    px(ctx, 6, 38, 138, 10, '#7c4720');
    // Red backdrop banner & lectern
    px(ctx, 50, 4, 50, 16, '#991b1b');
    px(ctx, 68, 8, 14, 6, '#facc15');
    px(ctx, 62, 18, 26, 20, '#5a321a');
    px(ctx, 64, 20, 22, 6, '#aa1d2b');
    px(ctx, 73, 14, 4, 6, '#e2e8f0');
    register(scene, 'furn_stage_podium', c);
  }

  // 13. Red Velvet Auditorium Seat Row (164x34)
  {
    const [c, ctx] = makeCanvas(164, 34);
    px(ctx, 4, 25, 156, 7, 'rgba(0,0,0,0.26)');
    for (let i = 0; i < 6; i++) {
      const sx = 6 + i * 26;
      px(ctx, sx, 4, 22, 22, '#2b1e19');
      px(ctx, sx + 2, 6, 18, 11, '#b91c1c');
      px(ctx, sx + 2, 17, 18, 6, '#7f1d1d');
      px(ctx, sx, 13, 3, 10, '#475569');
      px(ctx, sx + 19, 13, 3, 10, '#475569');
    }
    register(scene, 'furn_auditorium_row', c);
  }

  // 14. Hospital Ward Bed & IV Stand (62x74)
  {
    const [c, ctx] = makeCanvas(62, 74);
    px(ctx, 6, 62, 48, 8, 'rgba(0,0,0,0.22)');
    px(ctx, 8, 6, 40, 58, '#475569');
    px(ctx, 10, 8, 36, 52, '#f8fafc');
    px(ctx, 14, 11, 28, 10, '#e2e8f0');
    px(ctx, 10, 24, 36, 36, '#38bdf8');
    px(ctx, 10, 24, 36, 4, '#bae6fd');
    // IV stand next to bed
    px(ctx, 52, 4, 3, 52, '#94a3b8');
    px(ctx, 49, 10, 9, 8, '#e0f2fe');
    register(scene, 'furn_hospital_bed', c);
  }

  // 15. Barber Mirror & Reclining Chair Station (66x54)
  {
    const [c, ctx] = makeCanvas(66, 54);
    px(ctx, 6, 44, 54, 7, 'rgba(0,0,0,0.24)');
    // Mirror + shelf
    px(ctx, 10, 2, 46, 24, '#2b1e19');
    px(ctx, 12, 4, 42, 18, '#bae6fd');
    px(ctx, 16, 7, 14, 3, '#ffffff');
    // Spinning barber pole
    px(ctx, 2, 6, 6, 20, '#ffffff');
    px(ctx, 2, 9, 6, 4, '#dc2626');
    px(ctx, 2, 16, 6, 4, '#2563eb');
    // Barber chair
    px(ctx, 22, 26, 22, 20, '#0f172a');
    px(ctx, 24, 28, 18, 12, '#7f1d1d');
    register(scene, 'furn_barber_station', c);
  }

  // 16. Heavy Xerox Photocopier (56x54)
  {
    const [c, ctx] = makeCanvas(56, 54);
    px(ctx, 4, 44, 48, 8, 'rgba(0,0,0,0.26)');
    px(ctx, 6, 4, 44, 42, '#475569');
    px(ctx, 8, 6, 40, 14, '#e2e8f0');
    px(ctx, 8, 20, 40, 24, '#cbd5e1');
    px(ctx, 12, 24, 32, 6, '#94a3b8');
    px(ctx, 12, 33, 32, 6, '#94a3b8');
    px(ctx, 36, 9, 8, 4, '#22c55e');
    register(scene, 'furn_photocopier', c);
  }

  // 17. Sports Basketball Hoop / Gym Rack (56x64)
  {
    const [c, ctx] = makeCanvas(56, 64);
    px(ctx, 14, 52, 28, 8, 'rgba(0,0,0,0.26)');
    px(ctx, 24, 24, 8, 30, '#334155');
    px(ctx, 8, 4, 40, 24, '#1e293b');
    px(ctx, 10, 6, 36, 20, '#f8fafc');
    px(ctx, 18, 10, 20, 12, '#ef4444');
    px(ctx, 20, 20, 16, 4, '#f97316');
    px(ctx, 22, 24, 12, 8, '#cbd5e1');
    register(scene, 'furn_hoop_sport', c);
  }

  // 18. Student Dorm Desk with Lamp & Books (64x46)
  {
    const [c, ctx] = makeCanvas(64, 46);
    px(ctx, 4, 36, 56, 7, 'rgba(0,0,0,0.24)');
    px(ctx, 4, 8, 56, 28, '#2b1e19');
    px(ctx, 6, 10, 52, 16, '#c68652');
    px(ctx, 6, 26, 52, 8, '#8d5127');
    px(ctx, 10, 12, 18, 11, '#0f172a');
    px(ctx, 12, 14, 14, 7, '#38bdf8');
    px(ctx, 34, 13, 10, 8, '#ef4444');
    px(ctx, 48, 6, 8, 10, '#facc15');
    register(scene, 'furn_dorm_desk', c);
  }

  // 19. Mechanical Engineering CNC Lathe Machine (96x54)
  {
    const [c, ctx] = makeCanvas(96, 54);
    px(ctx, 4, 44, 88, 7, 'rgba(0,0,0,0.28)');
    px(ctx, 6, 10, 84, 36, '#1e293b');
    px(ctx, 8, 12, 56, 22, '#2f684e');
    px(ctx, 8, 34, 80, 10, '#334155');
    // Chuck spindle & glass enclosure
    px(ctx, 14, 16, 44, 14, '#0f172a');
    px(ctx, 16, 18, 40, 10, '#7dd3fc');
    px(ctx, 22, 20, 12, 6, '#cbd5e1');
    px(ctx, 38, 22, 12, 3, '#f97316');
    // Digital control console on right
    px(ctx, 66, 8, 22, 26, '#475569');
    px(ctx, 69, 11, 16, 10, '#090d16');
    px(ctx, 71, 13, 12, 6, '#22c55e');
    px(ctx, 70, 24, 5, 4, '#ef4444');
    px(ctx, 78, 24, 5, 4, '#facc15');
    register(scene, 'furn_cnc_machine', c);
  }

  // 20. Electronics / Semiconductor Oscilloscope Bench (118x48)
  {
    const [c, ctx] = makeCanvas(118, 48);
    px(ctx, 4, 39, 110, 7, 'rgba(0,0,0,0.26)');
    px(ctx, 4, 12, 110, 28, '#1e293b');
    px(ctx, 6, 14, 106, 14, '#e2e8f0');
    px(ctx, 6, 28, 106, 10, '#475569');
    // Oscilloscope with glowing sine wave
    px(ctx, 14, 4, 28, 16, '#0f172a');
    px(ctx, 16, 6, 16, 10, '#064e3b');
    px(ctx, 17, 10, 4, 2, '#4ade80');
    px(ctx, 21, 8, 4, 2, '#4ade80');
    px(ctx, 25, 11, 5, 2, '#4ade80');
    px(ctx, 34, 7, 5, 4, '#38bdf8');
    // Soldering station & PCB
    px(ctx, 52, 8, 16, 12, '#0284c7');
    px(ctx, 74, 16, 22, 9, '#15803d');
    px(ctx, 78, 18, 6, 5, '#facc15');
    register(scene, 'furn_oscilloscope_bench', c);
  }

  // 21. Lounge Sofa & Low Coffee Table (104x48)
  {
    const [c, ctx] = makeCanvas(104, 48);
    px(ctx, 4, 38, 96, 7, 'rgba(0,0,0,0.24)');
    // Warm wooden-trimmed burgundy lounge sofa
    px(ctx, 6, 6, 92, 24, '#3a2216');
    px(ctx, 8, 8, 88, 10, '#991b1b');
    px(ctx, 10, 16, 40, 10, '#b91c1c');
    px(ctx, 54, 16, 40, 10, '#b91c1c');
    // Low oak coffee table in front
    px(ctx, 24, 29, 56, 12, '#2b1e19');
    px(ctx, 26, 30, 52, 8, '#c68652');
    px(ctx, 46, 31, 10, 5, '#f8fafc');
    register(scene, 'furn_lounge_sofa', c);
  }

  // 22. HUST Heritage & Trophy Glass Display Case (76x62)
  {
    const [c, ctx] = makeCanvas(76, 62);
    px(ctx, 6, 53, 64, 7, 'rgba(0,0,0,0.28)');
    px(ctx, 8, 4, 60, 50, '#2b1e19');
    px(ctx, 11, 7, 54, 42, '#7c4720');
    px(ctx, 13, 9, 50, 36, '#bae6fd');
    // Shelves & golden trophies
    px(ctx, 13, 21, 50, 2, '#4a2b13');
    px(ctx, 13, 34, 50, 2, '#4a2b13');
    px(ctx, 20, 12, 8, 9, '#facc15');
    px(ctx, 36, 11, 10, 10, '#fbbf24');
    px(ctx, 50, 13, 7, 8, '#e2e8f0');
    px(ctx, 18, 25, 16, 8, '#b91c1c');
    px(ctx, 42, 24, 10, 10, '#facc15');
    register(scene, 'furn_trophy_case', c);
  }

  // 23. Official Reception & Admin Desk (124x48)
  {
    const [c, ctx] = makeCanvas(124, 48);
    px(ctx, 4, 38, 116, 8, 'rgba(0,0,0,0.28)');
    px(ctx, 4, 10, 116, 30, '#2b1e19');
    px(ctx, 6, 12, 112, 11, '#f8fafc');
    px(ctx, 6, 23, 112, 15, '#7c2d12');
    px(ctx, 50, 26, 24, 9, '#facc15');
    px(ctx, 18, 4, 22, 12, '#0f172a');
    px(ctx, 20, 6, 18, 8, '#38bdf8');
    px(ctx, 88, 6, 16, 9, '#e2e8f0');
    register(scene, 'furn_reception_desk', c);
  }

  // 24. Hanoi Street Eatery Stainless Table (76x46)
  {
    const [c, ctx] = makeCanvas(76, 46);
    px(ctx, 6, 36, 64, 7, 'rgba(0,0,0,0.22)');
    // Blue plastic stools left & right
    px(ctx, 6, 16, 10, 14, '#2563eb');
    px(ctx, 60, 16, 10, 14, '#2563eb');
    px(ctx, 8, 18, 6, 6, '#60a5fa');
    px(ctx, 62, 18, 6, 6, '#60a5fa');
    // Stainless steel tabletop + condiment jars
    px(ctx, 18, 10, 40, 24, '#475569');
    px(ctx, 20, 12, 36, 18, '#e2e8f0');
    px(ctx, 26, 15, 7, 7, '#f8fafc');
    px(ctx, 35, 16, 5, 6, '#dc2626');
    px(ctx, 43, 15, 7, 7, '#facc15');
    register(scene, 'furn_dining_table_vn', c);
  }

  // 25. Wall-Mounted Split Air Conditioner (60x22)
  {
    const [c, ctx] = makeCanvas(60, 22);
    px(ctx, 2, 18, 56, 4, 'rgba(0,0,0,0.18)');
    px(ctx, 2, 2, 56, 16, '#64748b');
    px(ctx, 3, 3, 54, 13, '#f8fafc');
    px(ctx, 4, 4, 52, 4, '#ffffff');
    px(ctx, 6, 12, 48, 3, '#cbd5e1');
    px(ctx, 48, 9, 4, 2, '#22c55e');
    register(scene, 'furn_ac_unit', c);
  }

  // 26. Classroom & Hall Round Wall Clock (22x22)
  {
    const [c, ctx] = makeCanvas(22, 22);
    px(ctx, 3, 19, 16, 3, 'rgba(0,0,0,0.2)');
    px(ctx, 3, 2, 16, 16, '#2b1e19');
    px(ctx, 5, 4, 12, 12, '#f8fafc');
    px(ctx, 10, 5, 2, 6, '#0f172a');
    px(ctx, 11, 10, 4, 2, '#b91c1c');
    register(scene, 'furn_wall_clock', c);
  }

  // 27. HUST Crimson Wall Banner / Schedule Board (96x26)
  {
    const [c, ctx] = makeCanvas(96, 26);
    px(ctx, 3, 22, 90, 4, 'rgba(0,0,0,0.2)');
    px(ctx, 2, 2, 92, 20, '#451a03');
    px(ctx, 4, 4, 88, 16, '#991b1b');
    px(ctx, 6, 6, 84, 12, '#b91c1c');
    px(ctx, 14, 10, 68, 3, '#fef08a');
    px(ctx, 24, 14, 48, 2, '#fde047');
    register(scene, 'furn_hust_banner', c);
  }

  // 28. Cafe / Eatery Hanging Menu Board (88x28)
  {
    const [c, ctx] = makeCanvas(88, 28);
    px(ctx, 3, 24, 82, 4, 'rgba(0,0,0,0.2)');
    px(ctx, 2, 2, 84, 22, '#5a321a');
    px(ctx, 5, 5, 78, 16, '#0f172a');
    px(ctx, 9, 8, 28, 2, '#facc15');
    px(ctx, 9, 12, 44, 2, '#f8fafc');
    px(ctx, 9, 16, 36, 2, '#bae6fd');
    px(ctx, 60, 8, 18, 10, '#4ade80');
    register(scene, 'furn_menu_board', c);
  }

  // 29. Glass-Framed Interior Floor Information Stand (52x52)
  {
    const [c, ctx] = makeCanvas(52, 52);
    px(ctx, 6, 44, 40, 6, 'rgba(0,0,0,0.24)');
    // Legs
    px(ctx, 10, 34, 4, 12, '#2b1e19');
    px(ctx, 38, 34, 4, 12, '#2b1e19');
    // Board frame & bright map layout
    px(ctx, 6, 4, 40, 32, '#2b1e19');
    px(ctx, 8, 6, 36, 28, '#e2e8f0');
    px(ctx, 10, 8, 32, 6, '#991b1b');
    px(ctx, 16, 10, 20, 2, '#fef08a');
    px(ctx, 11, 16, 14, 14, '#93c5fd');
    px(ctx, 27, 16, 14, 6, '#cbd5e1');
    px(ctx, 27, 24, 14, 6, '#fbbf24');
    register(scene, 'furn_info_stand', c);
  }

  // 30. Thư viện TQB Stainless QR eHUST Turnstile Gate (110x30)
  {
    const [c, ctx] = makeCanvas(110, 30);
    px(ctx, 4, 23, 102, 5, 'rgba(0,0,0,0.24)');
    for (const gx of [4, 50, 94]) {
      px(ctx, gx, 4, 12, 20, '#334155');
      px(ctx, gx + 2, 6, 8, 14, '#e2e8f0');
      px(ctx, gx + 4, 7, 4, 4, '#22c55e');
    }
    // Red barrier arms
    px(ctx, 16, 11, 34, 4, '#ef4444');
    px(ctx, 62, 11, 32, 4, '#ef4444');
    register(scene, 'furn_qr_gate', c);
  }

  // 31. Office / Hall Water Cooler Dispenser (28x48)
  {
    const [c, ctx] = makeCanvas(28, 48);
    px(ctx, 5, 41, 18, 5, 'rgba(0,0,0,0.22)');
    // Blue 20L jug on top
    px(ctx, 7, 3, 14, 16, '#0284c7');
    px(ctx, 8, 4, 12, 14, '#38bdf8');
    px(ctx, 10, 6, 4, 8, '#bae6fd');
    // White body & red/blue taps
    px(ctx, 5, 18, 18, 24, '#64748b');
    px(ctx, 6, 19, 16, 22, '#f8fafc');
    px(ctx, 9, 24, 3, 3, '#ef4444');
    px(ctx, 16, 24, 3, 3, '#2563eb');
    px(ctx, 8, 29, 12, 3, '#cbd5e1');
    register(scene, 'furn_water_cooler', c);
  }

  // 32. Tidy Indoor Trash Bin (22x26)
  {
    const [c, ctx] = makeCanvas(22, 26);
    px(ctx, 4, 21, 14, 4, 'rgba(0,0,0,0.2)');
    px(ctx, 5, 6, 12, 16, '#334155');
    px(ctx, 6, 7, 10, 14, '#475569');
    px(ctx, 4, 4, 14, 3, '#94a3b8');
    register(scene, 'furn_trash_can', c);
  }
}

// =============================================================================
// 6. AUTHENTIC HANOI TRAFFIC VEHICLES (MOTORBIKES & TRANSERCO BUSES)
// =============================================================================
function buildTrafficVehicles(scene: Phaser.Scene): void {
  const motoColors = [
    ['#b91c1c', '#ef4444'], // Wave đỏ
    ['#e2e8f0', '#f8fafc'], // Vision trắng/kem
    ['#1d4ed8', '#3b82f6'], // Exciter xanh
  ];
  const helmets = ['#facc15', '#f8fafc', '#0f172a'];

  motoColors.forEach(([bodyDark, bodyLight], idx) => {
    const helm = helmets[idx % helmets.length];
    // East / West (40x26)
    for (const dir of ['e', 'w'] as const) {
      const [c, ctx] = makeCanvas(40, 26);
      if (dir === 'w') {
        ctx.translate(40, 0);
        ctx.scale(-1, 1);
      }
      px(ctx, 4, 19, 32, 5, 'rgba(0,0,0,0.28)');
      px(ctx, 6, 14, 8, 7, '#0f172a');
      px(ctx, 26, 14, 8, 7, '#0f172a');
      px(ctx, 7, 10, 24, 7, bodyDark);
      px(ctx, 12, 11, 14, 4, bodyLight);
      px(ctx, 27, 7, 5, 8, bodyLight);
      px(ctx, 31, 9, 3, 4, '#fef08a'); // Headlight
      // Rider with helmet
      px(ctx, 14, 5, 9, 9, '#1e293b');
      px(ctx, 16, 1, 7, 6, helm);
      register(scene, `veh_moto_${idx}_${dir}`, c);
    }
    // North / South (22x38)
    for (const dir of ['n', 's'] as const) {
      const [c, ctx] = makeCanvas(22, 38);
      px(ctx, 4, 29, 14, 6, 'rgba(0,0,0,0.28)');
      px(ctx, 8, 6, 6, 26, bodyDark);
      px(ctx, 9, 8, 4, 22, bodyLight);
      if (dir === 's') {
        px(ctx, 8, 30, 6, 3, '#fef08a');
        px(ctx, 6, 12, 10, 9, '#1e293b');
        px(ctx, 7, 8, 8, 7, helm);
      } else {
        px(ctx, 8, 5, 6, 3, '#ef4444');
        px(ctx, 6, 14, 10, 9, '#1e293b');
        px(ctx, 7, 9, 8, 7, helm);
      }
      register(scene, `veh_moto_${idx}_${dir}`, c);
    }
  });

  // Hanoi Transerco Bus (Yellow-Red-Cream)
  for (const dir of ['e', 'w'] as const) {
    const [c, ctx] = makeCanvas(96, 36);
    if (dir === 'w') {
      ctx.translate(96, 0);
      ctx.scale(-1, 1);
    }
    px(ctx, 4, 28, 88, 6, 'rgba(0,0,0,0.32)');
    px(ctx, 4, 4, 88, 25, '#0f172a');
    px(ctx, 6, 6, 84, 13, '#facc15');
    px(ctx, 6, 19, 84, 8, '#b91c1c');
    // Windows & windshield
    for (let wx = 10; wx <= 64; wx += 14) {
      px(ctx, wx, 8, 11, 9, '#bae6fd');
    }
    px(ctx, 78, 7, 10, 12, '#7dd3fc');
    px(ctx, 87, 21, 3, 4, '#fef08a');
    px(ctx, 14, 25, 10, 7, '#0f172a');
    px(ctx, 68, 25, 10, 7, '#0f172a');
    register(scene, `veh_bus_${dir}`, c);
  }
  for (const dir of ['n', 's'] as const) {
    const [c, ctx] = makeCanvas(34, 84);
    px(ctx, 3, 74, 28, 7, 'rgba(0,0,0,0.32)');
    px(ctx, 4, 4, 26, 72, '#0f172a');
    px(ctx, 6, 6, 22, 68, '#facc15');
    px(ctx, 6, 56, 22, 16, '#b91c1c');
    if (dir === 's') {
      px(ctx, 8, 52, 18, 12, '#bae6fd');
      px(ctx, 7, 68, 4, 4, '#fef08a');
      px(ctx, 23, 68, 4, 4, '#fef08a');
    } else {
      px(ctx, 8, 10, 18, 10, '#bae6fd');
      px(ctx, 7, 6, 4, 4, '#ef4444');
      px(ctx, 23, 6, 4, 4, '#ef4444');
    }
    register(scene, `veh_bus_${dir}`, c);
  }
}

function buildPlayerVehiclesAndGuards(scene: Phaser.Scene): void {
  // 1. Player riding Campus Bicycle (player_bike_{down,up,left,right})
  for (const dir of ['down', 'up', 'left', 'right'] as const) {
    if (dir === 'left' || dir === 'right') {
      const [c, ctx] = makeCanvas(44, 44);
      if (dir === 'left') {
        ctx.translate(44, 0);
        ctx.scale(-1, 1);
      }
      // Shadow
      ctx.fillStyle = 'rgba(20, 16, 14, 0.34)';
      ctx.beginPath();
      ctx.ellipse(22, 40, 16, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      // Back & front wheels
      for (const wx of [11, 33]) {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(wx, 33, 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(wx, 33, 4.5, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Teal-silver bicycle frame + handlebars
      ctx.strokeStyle = '#0ea5e9';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(11, 33);
      ctx.lineTo(20, 22);
      ctx.lineTo(31, 22);
      ctx.lineTo(22, 33);
      ctx.closePath();
      ctx.stroke();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(33, 33);
      ctx.lineTo(29, 16);
      ctx.lineTo(33, 15);
      ctx.stroke();
      // Rider in HUST red hoodie & blue jeans
      px(ctx, 16, 20, 8, 9, '#1e293b');
      px(ctx, 16, 11, 9, 10, '#c81e2b');
      px(ctx, 18, 12, 6, 4, '#e13b44');
      px(ctx, 22, 14, 8, 3, '#f4c7a1'); // arm reaching handlebar
      px(ctx, 17, 3, 9, 8, '#1f2630'); // hair
      px(ctx, 20, 5, 6, 5, '#f4c7a1'); // face
      px(ctx, 23, 6, 3, 2, '#0f172a'); // glasses
      register(scene, `player_bike_${dir}`, c);
    } else {
      const [c, ctx] = makeCanvas(32, 52);
      ctx.fillStyle = 'rgba(20, 16, 14, 0.34)';
      ctx.beginPath();
      ctx.ellipse(16, 47, 7, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Tire + mudguard
      px(ctx, 14, 34, 4, 13, '#0f172a');
      px(ctx, 15, 35, 2, 11, '#475569');
      // Handlebars
      px(ctx, 7, 22, 18, 3, '#cbd5e1');
      px(ctx, 6, 21, 3, 4, '#0f172a');
      px(ctx, 23, 21, 3, 4, '#0f172a');
      // Legs + red torso
      px(ctx, 11, 24, 4, 12, '#283548');
      px(ctx, 17, 24, 4, 12, '#283548');
      px(ctx, 10, 15, 12, 11, '#c81e2b');
      px(ctx, 11, 16, 10, 4, '#e13b44');
      // Head
      px(ctx, 11, 5, 10, 10, '#1f2630');
      if (dir === 'down') {
        px(ctx, 12, 8, 8, 6, '#f4c7a1');
        px(ctx, 12, 10, 3, 2, '#0f172a');
        px(ctx, 17, 10, 3, 2, '#0f172a');
      }
      register(scene, `player_bike_${dir}`, c);
    }
  }

  // 2. Player riding Red Hanoi Honda Wave (player_moto_{down,up,left,right})
  for (const dir of ['down', 'up', 'left', 'right'] as const) {
    if (dir === 'left' || dir === 'right') {
      const [c, ctx] = makeCanvas(48, 44);
      if (dir === 'left') {
        ctx.translate(48, 0);
        ctx.scale(-1, 1);
      }
      ctx.fillStyle = 'rgba(18, 14, 12, 0.38)';
      ctx.beginPath();
      ctx.ellipse(24, 40, 19, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Tires & silver exhaust
      for (const wx of [11, 37]) {
        px(ctx, wx - 5, 29, 10, 10, '#0f172a');
        px(ctx, wx - 2, 32, 4, 4, '#94a3b8');
      }
      px(ctx, 6, 32, 14, 3, '#cbd5e1');
      // Wave Red cowling & black seat
      px(ctx, 9, 22, 29, 9, '#991b1b');
      px(ctx, 12, 23, 24, 6, '#dc2626');
      px(ctx, 10, 19, 13, 4, '#1e293b');
      px(ctx, 31, 14, 8, 12, '#dc2626');
      px(ctx, 38, 17, 4, 5, '#fef08a'); // headlight
      // Rider with yellow-red helmet
      px(ctx, 16, 20, 7, 10, '#1e293b');
      px(ctx, 15, 11, 9, 10, '#c81e2b');
      px(ctx, 21, 14, 9, 3, '#f4c7a1');
      px(ctx, 16, 2, 10, 9, '#0f172a');
      px(ctx, 17, 3, 8, 5, '#facc15');
      px(ctx, 20, 7, 5, 3, '#f4c7a1');
      register(scene, `player_moto_${dir}`, c);
    } else {
      const [c, ctx] = makeCanvas(32, 54);
      ctx.fillStyle = 'rgba(18, 14, 12, 0.38)';
      ctx.beginPath();
      ctx.ellipse(16, 49, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      px(ctx, 12, 35, 8, 14, '#0f172a');
      px(ctx, 9, 24, 14, 14, '#dc2626');
      if (dir === 'down') {
        px(ctx, 12, 29, 8, 5, '#fef08a'); // bright headlight
      } else {
        px(ctx, 12, 30, 8, 4, '#ef4444'); // taillight
      }
      px(ctx, 7, 21, 18, 4, '#1e293b');
      px(ctx, 10, 14, 12, 11, '#c81e2b');
      px(ctx, 10, 4, 12, 9, '#facc15');
      px(ctx, 12, 5, 8, 3, '#dc2626');
      if (dir === 'down') {
        px(ctx, 12, 9, 8, 4, '#f4c7a1');
      }
      register(scene, `player_moto_${dir}`, c);
    }
  }

  // 3. Mobile Patrol Security Chase Guard (guard_chase_{down,up,left,right})
  drawHumanCharacter(
    scene,
    'guard_chase',
    {
      shirt: '#0284c7',
      shirtHi: '#38bdf8',
      shirtShade: '#0369a1',
      pants: '#0f172a',
      pantsDark: '#020617',
      shoe: '#0f172a',
      hair: '#334155',
      hairHi: '#64748b',
      skin: '#f4c7a1',
      skinShade: '#d9a47c',
      hat: '#0f172a',
      glasses: true,
    },
    true
  );
}

export function buildPixelArtAtlas(scene: Phaser.Scene): void {
  buildTiles(scene);
  buildFoliageAndOutdoorProps(scene);
  buildProtagonistSprites(scene);
  buildNpcSprites(scene);
  buildInteriorFurniture(scene);
  buildTrafficVehicles(scene);
  buildPlayerVehiclesAndGuards(scene);
}
