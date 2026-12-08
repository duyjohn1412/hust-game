export interface PoolMatchConfig {
  tableId: string;
  tableLabel: string;
  isStakesFloor: boolean;
  opponentName: string;
}

export interface PoolHudElements {
  turnBadge: HTMLElement;
  playerGroupBadge: HTMLElement;
  botGroupBadge: HTMLElement;
  playerBallsList: HTMLElement;
  botBallsList: HTMLElement;
  statusEl: HTMLElement;
  powerSlider: HTMLInputElement;
  powerLabel: HTMLElement;
  shootBtn: HTMLButtonElement;
  replayBtn: HTMLButtonElement;
}

type BallGroup = 'solid' | 'stripe';

interface PoolBall {
  num: number; // 0 = cue, 1..7 = solid, 8 = black, 9..15 = stripe
  x: number;
  y: number;
  vx: number;
  vy: number;
  pocketed: boolean;
  color: string;
}

const BALL_COLORS: Record<number, string> = {
  0: '#f8fafc',
  1: '#facc15',
  2: '#2563eb',
  3: '#dc2626',
  4: '#7e22ce',
  5: '#f97316',
  6: '#16a34a',
  7: '#7f1d1d',
  8: '#111827',
  9: '#facc15',
  10: '#2563eb',
  11: '#dc2626',
  12: '#7e22ce',
  13: '#f97316',
  14: '#16a34a',
  15: '#7f1d1d',
};

const W = 760;
const H = 400;
const RAIL = 34;
const FELT_L = RAIL;
const FELT_R = W - RAIL;
const FELT_T = RAIL;
const FELT_B = H - RAIL;
const FELT_W = FELT_R - FELT_L;
const FELT_H = FELT_B - FELT_T;
const BALL_R = 10.5;
const POCKET_R = 19;

const POCKETS: Array<[number, number]> = [
  [FELT_L + 2, FELT_T + 2],
  [W / 2, FELT_T - 3],
  [FELT_R - 2, FELT_T + 2],
  [FELT_L + 2, FELT_B - 2],
  [W / 2, FELT_B + 3],
  [FELT_R - 2, FELT_B - 2],
];

export class PoolGameController {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: PoolMatchConfig;
  private hud: PoolHudElements;
  private onMatchEnd: (outcome: 'win' | 'lose') => void;

  private balls: PoolBall[] = [];
  private aimAngle = 0; // Direction cue ball travels
  private dragPulling = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private powerPct = 68;

  private rafId: number | null = null;
  private lastTs = 0;
  private moving = false;
  private turn: 'player' | 'bot' = 'player';
  private playerGroup: BallGroup | null = null;
  private botGroup: BallGroup | null = null;
  private ballInHand = false;
  private matchEnded = false;

  // Turn tracking
  private shotPocketedNums: number[] = [];
  private cuePocketedInShot = false;
  private botTimer: number | null = null;
  private destroyed = false;

  constructor(
    canvas: HTMLCanvasElement,
    config: PoolMatchConfig,
    hud: PoolHudElements,
    onMatchEnd: (outcome: 'win' | 'lose') => void
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.config = config;
    this.hud = hud;
    this.onMatchEnd = onMatchEnd;

    this.bindEvents();
    this.resetMatch();
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  public destroy(): void {
    this.destroyed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this.botTimer !== null) window.clearTimeout(this.botTimer);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerup', this.onPointerUp);
    this.hud.shootBtn.removeEventListener('click', this.onShootBtnClick);
    this.hud.replayBtn.removeEventListener('click', this.onReplayClick);
    this.hud.powerSlider.removeEventListener('input', this.onPowerInput);
  }

  public resetMatch(): void {
    if (this.botTimer !== null) {
      window.clearTimeout(this.botTimer);
      this.botTimer = null;
    }
    this.balls = [];
    this.moving = false;
    this.turn = 'player';
    this.playerGroup = null;
    this.botGroup = null;
    this.ballInHand = false;
    this.matchEnded = false;
    this.shotPocketedNums = [];
    this.cuePocketedInShot = false;
    this.aimAngle = 0;
    this.powerPct = Number(this.hud.powerSlider.value) || 72;
    this.hud.replayBtn.hidden = true;

    // Cue ball on left head string
    const cueX = FELT_L + FELT_W * 0.25;
    const cueY = H / 2;
    this.balls.push({ num: 0, x: cueX, y: cueY, vx: 0, vy: 0, pocketed: false, color: BALL_COLORS[0] });

    // Authentic 8-ball triangle rack: apex=1, center(row 2, col 1)=8, opposing back corners=solid/stripe
    const rackNums = [
      1,
      9, 2,
      3, 8, 10,
      11, 4, 12, 5,
      6, 13, 7, 14, 15,
    ];
    const apexX = FELT_L + FELT_W * 0.72;
    const apexY = H / 2;
    const dx = BALL_R * 1.76;
    const dy = BALL_R * 2.04;
    let idx = 0;
    for (let col = 0; col < 5; col++) {
      for (let row = 0; row <= col; row++) {
        const num = rackNums[idx++];
        const bx = apexX + col * dx;
        const by = apexY + (row - col / 2) * dy;
        this.balls.push({ num, x: bx, y: by, vx: 0, vy: 0, pocketed: false, color: BALL_COLORS[num] });
      }
    }

    this.setStatus(`Cơ phá bi! Di chuyển chuột để ngắm trên ${this.config.tableLabel}, kéo hoặc bấm "Đánh cơ!" để bắn.`);
    this.syncHud();
  }

  private bindEvents(): void {
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    this.canvas.addEventListener('pointermove', this.onPointerMove);
    this.canvas.addEventListener('pointerup', this.onPointerUp);
    this.hud.shootBtn.addEventListener('click', this.onShootBtnClick);
    this.hud.replayBtn.addEventListener('click', this.onReplayClick);
    this.hud.powerSlider.addEventListener('input', this.onPowerInput);
  }

  private canvasCoords(e: PointerEvent): { x: number; y: number } {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * W,
      y: ((e.clientY - r.top) / r.height) * H,
    };
  }

  private onPowerInput = (): void => {
    this.powerPct = Number(this.hud.powerSlider.value);
    this.hud.powerLabel.textContent = `${this.powerPct}%`;
  };

  private onShootBtnClick = (): void => {
    if (this.moving || this.turn !== 'player' || this.matchEnded || this.ballInHand) return;
    this.fireCueShot(this.aimAngle, this.powerPct);
  };

  private onReplayClick = (): void => {
    this.resetMatch();
  };

  private onPointerDown = (e: PointerEvent): void => {
    if (this.moving || this.turn !== 'player' || this.matchEnded) return;
    const pt = this.canvasCoords(e);

    if (this.ballInHand) {
      const clampedX = Math.max(FELT_L + BALL_R + 2, Math.min(FELT_R - BALL_R - 2, pt.x));
      const clampedY = Math.max(FELT_T + BALL_R + 2, Math.min(FELT_B - BALL_R - 2, pt.y));
      const overlaps = this.balls.some(
        (b) => !b.pocketed && b.num !== 0 && Math.hypot(b.x - clampedX, b.y - clampedY) < BALL_R * 2.1
      );
      if (overlaps) {
        this.setStatus('Không thể đặt bi trắng đè lên bi khác — chọn chỗ trống trên mặt nỉ!');
        return;
      }
      const cue = this.balls[0];
      cue.x = clampedX;
      cue.y = clampedY;
      cue.vx = 0;
      cue.vy = 0;
      cue.pocketed = false;
      this.ballInHand = false;
      this.setStatus('Đã đặt lại bi trắng! Ngắm đường cơ và bắn.');
      this.syncHud();
      return;
    }

    const cue = this.balls[0];
    this.aimAngle = Math.atan2(pt.y - cue.y, pt.x - cue.x);
    this.dragPulling = true;
    this.dragStartX = pt.x;
    this.dragStartY = pt.y;
    this.canvas.setPointerCapture(e.pointerId);
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (this.moving || this.turn !== 'player' || this.matchEnded) return;
    const pt = this.canvasCoords(e);
    const cue = this.balls[0];

    if (this.ballInHand) {
      cue.x = Math.max(FELT_L + BALL_R + 2, Math.min(FELT_R - BALL_R - 2, pt.x));
      cue.y = Math.max(FELT_T + BALL_R + 2, Math.min(FELT_B - BALL_R - 2, pt.y));
      return;
    }

    if (this.dragPulling) {
      const pullDist = Math.hypot(pt.x - this.dragStartX, pt.y - this.dragStartY);
      if (pullDist > 10) {
        // Pull-back power control
        this.powerPct = Math.round(Math.min(100, Math.max(15, (pullDist / 130) * 100)));
        this.hud.powerSlider.value = String(this.powerPct);
        this.hud.powerLabel.textContent = `${this.powerPct}%`;
      }
      return;
    }

    this.aimAngle = Math.atan2(pt.y - cue.y, pt.x - cue.x);
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (!this.dragPulling) return;
    this.dragPulling = false;
    const pt = this.canvasCoords(e);
    const pullDist = Math.hypot(pt.x - this.dragStartX, pt.y - this.dragStartY);
    if (pullDist > 16) {
      this.fireCueShot(this.aimAngle, this.powerPct);
    }
  };

  private fireCueShot(angle: number, powerPct: number): void {
    const cue = this.balls[0];
    if (cue.pocketed) return;
    const speed = 260 + (powerPct / 100) * 860;
    cue.vx = Math.cos(angle) * speed;
    cue.vy = Math.sin(angle) * speed;
    this.moving = true;
    this.shotPocketedNums = [];
    this.cuePocketedInShot = false;
    this.hud.shootBtn.disabled = true;
    this.setStatus(
      this.turn === 'player'
        ? `Bạn vừa đánh cơ (${powerPct}%)...`
        : `${this.config.opponentName} đang tung cơ...`
    );
  }

  private loop = (ts: number): void => {
    if (this.destroyed) return;
    const dt = Math.min(0.035, Math.max(0.004, (ts - this.lastTs) / 1000));
    this.lastTs = ts;

    if (this.moving) {
      this.stepPhysics(dt);
    }
    this.render();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private stepPhysics(dt: number): void {
    const subSteps = 4;
    const hdt = dt / subSteps;

    for (let s = 0; s < subSteps; s++) {
      // Integrate positions & rolling friction
      for (const b of this.balls) {
        if (b.pocketed) continue;
        b.x += b.vx * hdt;
        b.y += b.vy * hdt;

        const damp = Math.pow(0.42, hdt);
        b.vx *= damp;
        b.vy *= damp;
        if (Math.hypot(b.vx, b.vy) < 8) {
          b.vx = 0;
          b.vy = 0;
        }

        // Check pocket capture BEFORE wall bounce so corner shots sink cleanly
        let sunk = false;
        for (const [px, py] of POCKETS) {
          if (Math.hypot(b.x - px, b.y - py) < POCKET_R) {
            b.pocketed = true;
            b.vx = 0;
            b.vy = 0;
            if (b.num === 0) {
              this.cuePocketedInShot = true;
            } else {
              this.shotPocketedNums.push(b.num);
            }
            sunk = true;
            break;
          }
        }
        if (sunk) continue;

        // Cushion rebounds
        if (b.x - BALL_R < FELT_L) {
          b.x = FELT_L + BALL_R;
          b.vx = Math.abs(b.vx) * 0.84;
        } else if (b.x + BALL_R > FELT_R) {
          b.x = FELT_R - BALL_R;
          b.vx = -Math.abs(b.vx) * 0.84;
        }
        if (b.y - BALL_R < FELT_T) {
          b.y = FELT_T + BALL_R;
          b.vy = Math.abs(b.vy) * 0.84;
        } else if (b.y + BALL_R > FELT_B) {
          b.y = FELT_B - BALL_R;
          b.vy = -Math.abs(b.vy) * 0.84;
        }
      }

      // Ball-to-ball elastic collisions
      const minD = BALL_R * 2;
      for (let i = 0; i < this.balls.length; i++) {
        const a = this.balls[i];
        if (a.pocketed) continue;
        for (let j = i + 1; j < this.balls.length; j++) {
          const b = this.balls[j];
          if (b.pocketed) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.0001 && dist < minD) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minD - dist) * 0.502;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const dvx = a.vx - b.vx;
            const dvy = a.vy - b.vy;
            const rel = dvx * nx + dvy * ny;
            if (rel > 0) {
              const imp = rel * 0.96;
              a.vx -= imp * nx;
              a.vy -= imp * ny;
              b.vx += imp * nx;
              b.vy += imp * ny;
            }
          }
        }
      }
    }

    const anyMoving = this.balls.some((b) => !b.pocketed && (b.vx !== 0 || b.vy !== 0));
    if (!anyMoving) {
      this.moving = false;
      this.resolveTurnAfterStop();
    }
  }

  private getRemaining(group: BallGroup): number[] {
    return this.balls
      .filter((b) => !b.pocketed && (group === 'solid' ? b.num >= 1 && b.num <= 7 : b.num >= 9 && b.num <= 15))
      .map((b) => b.num);
  }

  private resolveTurnAfterStop(): void {
    const shooter = this.turn;
    const other: 'player' | 'bot' = shooter === 'player' ? 'bot' : 'player';
    const eightSunk = this.shotPocketedNums.includes(8);

    // Check 8-ball pocketed
    if (eightSunk) {
      const shooterGroup = shooter === 'player' ? this.playerGroup : this.botGroup;
      const cleared = shooterGroup ? this.getRemaining(shooterGroup).length === 0 : false;
      const validWin = cleared && !this.cuePocketedInShot;
      const winner = validWin ? shooter : other;
      this.finishMatch(winner === 'player' ? 'win' : 'lose', winner, validWin);
      return;
    }

    // Group assignment on first legal non-8 ball pocketed (when no scratch)
    const objectPots = this.shotPocketedNums.filter((n) => n !== 8);
    if (!this.playerGroup && objectPots.length > 0 && !this.cuePocketedInShot) {
      const firstGroup: BallGroup = objectPots[0] <= 7 ? 'solid' : 'stripe';
      if (shooter === 'player') {
        this.playerGroup = firstGroup;
        this.botGroup = firstGroup === 'solid' ? 'stripe' : 'solid';
      } else {
        this.botGroup = firstGroup;
        this.playerGroup = firstGroup === 'solid' ? 'stripe' : 'solid';
      }
    }

    if (this.cuePocketedInShot) {
      // Scratch foul -> pass turn and restore cue ball
      this.turn = other;
      if (this.turn === 'player') {
        this.ballInHand = true;
        const cue = this.balls[0];
        cue.pocketed = false;
        cue.x = FELT_L + FELT_W * 0.25;
        cue.y = H / 2;
        this.setStatus('Phạm lỗi rơi Bi Trắng! Bấm vào khoảng trống trên mặt bàn để đặt lại bi và đánh.');
      } else {
        const cue = this.balls[0];
        cue.pocketed = false;
        cue.x = FELT_L + FELT_W * 0.25;
        cue.y = H / 2;
        this.setStatus(`Bạn làm rơi Bi Trắng! ${this.config.opponentName} giành quyền đánh.`);
        this.scheduleBotTurn();
      }
      this.syncHud();
      return;
    }

    // Did shooter legally sink at least one of their target balls?
    const shooterGroup = shooter === 'player' ? this.playerGroup : this.botGroup;
    const pottedOwn =
      objectPots.length > 0 &&
      (!shooterGroup ||
        objectPots.some((n) => (shooterGroup === 'solid' ? n >= 1 && n <= 7 : n >= 9 && n <= 15)));

    if (pottedOwn) {
      this.setStatus(
        shooter === 'player'
          ? `Tuyệt vời! Bạn ăn bi (${objectPots.join(', ')}) — tiếp tục lượt của Bạn!`
          : `${this.config.opponentName} ăn bi (${objectPots.join(', ')}) và đánh tiếp!`
      );
    } else {
      this.turn = other;
      this.setStatus(
        this.turn === 'player'
          ? `Tới lượt Bạn! Hãy ngắm mục tiêu${this.playerGroup ? (this.playerGroup === 'solid' ? ' (Bi Trơn 1–7)' : ' (Bi Sọc 9–15)') : ''}.`
          : `Tới lượt ${this.config.opponentName}...`
      );
    }

    this.syncHud();
    if (this.turn === 'bot') {
      this.scheduleBotTurn();
    }
  }

  private scheduleBotTurn(): void {
    if (this.matchEnded || this.destroyed) return;
    if (this.botTimer !== null) window.clearTimeout(this.botTimer);
    this.botTimer = window.setTimeout(() => {
      if (this.destroyed || this.matchEnded || this.turn !== 'bot') return;
      this.executeBotShot();
    }, 850);
  }

  private executeBotShot(): void {
    const cue = this.balls[0];
    if (cue.pocketed) {
      cue.pocketed = false;
      cue.x = FELT_L + FELT_W * 0.25;
      cue.y = H / 2;
    }

    let targets: PoolBall[] = [];
    if (this.botGroup) {
      const remNums = this.getRemaining(this.botGroup);
      targets = remNums.length > 0
        ? this.balls.filter((b) => remNums.includes(b.num))
        : this.balls.filter((b) => b.num === 8 && !b.pocketed);
    } else {
      targets = this.balls.filter((b) => !b.pocketed && b.num !== 0 && b.num !== 8);
    }

    let bestAngle = 0;
    let bestScore = -1e9;
    for (const t of targets) {
      for (const [px, py] of POCKETS) {
        const toPocketAngle = Math.atan2(py - t.y, px - t.x);
        const ghostX = t.x - Math.cos(toPocketAngle) * BALL_R * 2;
        const ghostY = t.y - Math.sin(toPocketAngle) * BALL_R * 2;
        const cueAngle = Math.atan2(ghostY - cue.y, ghostX - cue.x);
        const diff = Math.abs(Math.atan2(Math.sin(cueAngle - toPocketAngle), Math.cos(cueAngle - toPocketAngle)));
        const d1 = Math.hypot(ghostX - cue.x, ghostY - cue.y);
        const d2 = Math.hypot(px - t.x, py - t.y);
        const score = (Math.PI - diff) * 120 - (d1 + d2) * 0.18;
        if (diff < 1.15 && score > bestScore) {
          bestScore = score;
          bestAngle = cueAngle;
        }
      }
    }

    if (bestScore < -1e8 && targets.length > 0) {
      const t = targets[0];
      bestAngle = Math.atan2(t.y - cue.y, t.x - cue.x);
    }

    // Slight natural human-like aim jitter (tighter on Floor 2 stakes!)
    const jitter = this.config.isStakesFloor ? 0.035 : 0.075;
    this.aimAngle = bestAngle + (Math.random() - 0.5) * jitter;
    this.fireCueShot(this.aimAngle, 58 + Math.round(Math.random() * 24));
  }

  private finishMatch(outcome: 'win' | 'lose', winner: 'player' | 'bot', clean8Ball: boolean): void {
    this.matchEnded = true;
    this.hud.shootBtn.disabled = true;
    this.hud.replayBtn.hidden = false;
    if (winner === 'player') {
      this.setStatus(
        clean8Ball
          ? `🎉 Chiến thắng tuyệt đối! Bạn dứt điểm Bi số 8 chuẩn xác và hạ ${this.config.opponentName}!`
          : `🎉 Chiến thắng! ${this.config.opponentName} phạm lỗi ăn Bi số 8 sớm!`
      );
    } else {
      this.setStatus(
        clean8Ball
          ? `💥 ${this.config.opponentName} đánh rơi Bi số 8 kết thúc ván!`
          : `💥 Thua cuộc! Bạn đánh rơi Bi số 8 trước khi dọn hết bi mục tiêu.`
      );
    }
    this.syncHud();
    this.onMatchEnd(outcome);
  }

  private syncHud(): void {
    this.hud.shootBtn.disabled = this.moving || this.turn !== 'player' || this.matchEnded || this.ballInHand;
    this.hud.turnBadge.textContent =
      this.matchEnded
        ? 'Kết thúc ván'
        : this.turn === 'player'
          ? 'Lượt của Bạn'
          : `Lượt ${this.config.opponentName}`;
    this.hud.turnBadge.className = `pool-turn-pill ${this.turn === 'player' ? 'is-player' : 'is-bot'}`;

    const groupLabel = (g: BallGroup | null) =>
      g === 'solid' ? 'Bi Trơn (1–7)' : g === 'stripe' ? 'Bi Sọc (9–15)' : 'Chưa phân loại';

    this.hud.playerGroupBadge.textContent = `Bạn: ${groupLabel(this.playerGroup)}`;
    this.hud.botGroupBadge.textContent = `${this.config.opponentName}: ${groupLabel(this.botGroup)}`;

    const renderGroupChips = (container: HTMLElement, g: BallGroup | null) => {
      container.innerHTML = '';
      if (!g) return;
      const nums = g === 'solid' ? [1, 2, 3, 4, 5, 6, 7] : [9, 10, 11, 12, 13, 14, 15];
      const rem = this.getRemaining(g);
      const list = rem.length > 0 ? rem : [8];
      for (const n of list) {
        const chip = document.createElement('span');
        chip.className = `pool-chip${n >= 9 ? ' is-stripe' : ''}`;
        chip.style.background = BALL_COLORS[n];
        chip.textContent = String(n);
        container.append(chip);
      }
      if (list.length === nums.length) return;
    };

    renderGroupChips(this.hud.playerBallsList, this.playerGroup);
    renderGroupChips(this.hud.botBallsList, this.botGroup);
  }

  private setStatus(msg: string): void {
    this.hud.statusEl.textContent = msg;
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, W, H);

    // Outer mahogany wood rails
    ctx.fillStyle = '#4a2511';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#2a1206';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, W - 4, H - 4);

    // Brass corner trims
    ctx.fillStyle = '#d4af37';
    for (const [cx, cy] of [[0, 0], [W - 22, 0], [0, H - 22], [W - 22, H - 22]]) {
      ctx.fillRect(cx, cy, 22, 22);
    }

    // Inner cushion bevel
    ctx.fillStyle = '#0f5132';
    ctx.fillRect(FELT_L - 6, FELT_T - 6, FELT_W + 12, FELT_H + 12);

    // Emerald cloth felt
    const grad = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.55);
    grad.addColorStop(0, '#1e8449');
    grad.addColorStop(1, '#145a32');
    ctx.fillStyle = grad;
    ctx.fillRect(FELT_L, FELT_T, FELT_W, FELT_H);

    // Head string & foot spot
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(FELT_L + FELT_W * 0.25, FELT_T);
    ctx.lineTo(FELT_L + FELT_W * 0.25, FELT_B);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(FELT_L + FELT_W * 0.72, H / 2, 3, 0, Math.PI * 2);
    ctx.fill();

    // 6 Pockets
    for (const [px, py] of POCKETS) {
      ctx.fillStyle = '#030712';
      ctx.beginPath();
      ctx.arc(px, py, POCKET_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Aim trajectory + cue stick when stationary on player's turn
    const cue = this.balls[0];
    if (!this.moving && !this.matchEnded && !this.ballInHand && !cue.pocketed && this.turn === 'player') {
      this.drawAimGuide(cue);
    }

    // Draw all active balls
    for (const b of this.balls) {
      if (b.pocketed) continue;
      this.drawBall(b);
    }

    if (this.ballInHand && this.turn === 'player') {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(cue.x, cue.y, BALL_R + 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  private drawAimGuide(cue: PoolBall): void {
    const ctx = this.ctx;
    const dx = Math.cos(this.aimAngle);
    const dy = Math.sin(this.aimAngle);

    // Find closest ray intersection with felt bounds or first ball
    let hitDist = 520;
    let hitBall: PoolBall | null = null;
    for (const b of this.balls) {
      if (b.pocketed || b.num === 0) continue;
      const vx = b.x - cue.x;
      const vy = b.y - cue.y;
      const proj = vx * dx + vy * dy;
      if (proj <= 0) continue;
      const perp2 = vx * vx + vy * vy - proj * proj;
      const rSum = BALL_R * 2;
      if (perp2 < rSum * rSum) {
        const d = proj - Math.sqrt(rSum * rSum - perp2);
        if (d > 0 && d < hitDist) {
          hitDist = d;
          hitBall = b;
        }
      }
    }

    const gx = cue.x + dx * hitDist;
    const gy = cue.y + dy * hitDist;

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(cue.x, cue.y);
    ctx.lineTo(gx, gy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Ghost impact circle
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(gx, gy, BALL_R, 0, Math.PI * 2);
    ctx.stroke();

    // Target deflection hint line
    if (hitBall) {
      const tx = hitBall.x - gx;
      const ty = hitBall.y - gy;
      const tl = Math.hypot(tx, ty) || 1;
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
      ctx.beginPath();
      ctx.moveTo(hitBall.x, hitBall.y);
      ctx.lineTo(hitBall.x + (tx / tl) * 58, hitBall.y + (ty / tl) * 58);
      ctx.stroke();
    }

    // Cue stick behind cue ball (pull-back shows current powerPct)
    const pullOffset = BALL_R + 8 + (this.powerPct / 100) * 34;
    const stickLen = 135;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cue.x - dx * pullOffset, cue.y - dy * pullOffset);
    ctx.lineTo(cue.x - dx * (pullOffset + stickLen), cue.y - dy * (pullOffset + stickLen));
    ctx.stroke();
    // White cue tip
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cue.x - dx * pullOffset, cue.y - dy * pullOffset);
    ctx.lineTo(cue.x - dx * (pullOffset + 6), cue.y - dy * (pullOffset + 6));
    ctx.stroke();
    ctx.restore();
  }

  private drawBall(b: PoolBall): void {
    const ctx = this.ctx;
    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.arc(b.x + 2, b.y + 3, BALL_R, 0, Math.PI * 2);
    ctx.fill();

    // Base fill
    ctx.fillStyle = b.num >= 9 ? '#f8fafc' : b.color;
    ctx.beginPath();
    ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2);
    ctx.fill();

    // Stripe band for 9..15
    if (b.num >= 9) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x - BALL_R, b.y - BALL_R * 0.52, BALL_R * 2, BALL_R * 1.04);
      ctx.restore();
    }

    // Crisp rim
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2);
    ctx.stroke();

    // Specular highlight
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(b.x - BALL_R * 0.34, b.y - BALL_R * 0.34, BALL_R * 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Number circle on numbered balls
    if (b.num > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(b.x, b.y, 4.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 7.5px Roboto, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(b.num), b.x, b.y + 0.5);
    }
  }
}
