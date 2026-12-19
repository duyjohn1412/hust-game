import { EXAM_COURSES, getCourseById } from '../data/exams';
import { getBuildingInterior } from '../data/interiors';
import { getPlaceInfoForBuilding } from '../data/placeInfo';
import { EASTER_EGGS, GAME_ITEMS, QUESTS } from '../data/quests';
import { DELIVERY_JOBS, SHOP_UPGRADES, STORY_CHAPTERS } from '../data/story';
import { PoolGameController, PoolMatchConfig } from '../minigames/PoolGame';
import { GameSnapshot, HustWorldScene } from '../scenes/HustWorldScene';
import { BuildingFeature, DialogueChoice, ElevatorCabinState, ExamCourseId, NpcDef, PlaceInfoEntry } from '../types/map';

interface DirectoryEntry {
  name: string;
  subtitle: string;
  x: number;
  y: number;
  category: string;
  priority: number;
}

const FLAGSHIP_NAMES = ['Tạ Quang Bửu', 'C1', 'D3', 'D5', 'C7', 'Nhà B1', 'B9', 'Phú Kỳ', 'Highlands', 'Bạch Mai'];

function normalizeSearch(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export class HudController {
  private scene!: HustWorldScene;

  private minimapBox = document.getElementById('minimap-box') as HTMLElement;
  private minimapCollapsedPill = document.getElementById('minimap-collapsed-pill') as HTMLButtonElement;
  private minimapCanvas = document.getElementById('minimap-canvas') as HTMLCanvasElement;
  private minimapLabel = document.getElementById('minimap-label') as HTMLElement;
  private clockText = document.getElementById('hud-clock') as HTMLElement;
  private rushBadge = document.getElementById('hud-rush') as HTMLElement;
  private moneyText = document.getElementById('hud-money') as HTMLElement;
  private staminaBar = document.getElementById('hud-stamina-bar') as HTMLElement;
  private staminaText = document.getElementById('hud-stamina-text') as HTMLElement;
  private starsText = document.getElementById('hud-stars') as HTMLElement;
  private knowledgeText = document.getElementById('hud-knowledge') as HTMLElement;
  private drlText = document.getElementById('hud-drl') as HTMLElement;
  private cpaText = document.getElementById('hud-cpa') as HTMLElement;
  private timePresetsBar = document.getElementById('time-presets-bar') as HTMLElement;
  private locationBanner = document.getElementById('location-banner') as HTMLElement;
  private promptBar = document.getElementById('prompt-bar') as HTMLElement;
  private toastEl = document.getElementById('toast-box') as HTMLElement;

  // RPG Dialogue panel
  private dialoguePanel = document.getElementById('dialogue-panel') as HTMLElement;
  private dlgNpcName = document.getElementById('dlg-npc-name') as HTMLElement;
  private dlgNpcRole = document.getElementById('dlg-npc-role') as HTMLElement;
  private dlgText = document.getElementById('dlg-text') as HTMLElement;
  private dlgChoicesEl = document.getElementById('dlg-choices') as HTMLElement;
  private dlgCloseBtn = document.getElementById('dlg-close-btn') as HTMLButtonElement;

  // Vertical floor stack panel
  private floorPanel = document.getElementById('floor-panel') as HTMLElement;
  private floorPanelTitle = document.getElementById('floor-panel-title') as HTMLElement;
  private floorStackList = document.getElementById('floor-stack-list') as HTMLElement;

  // Native <dialog> modals
  private mapDialog = document.getElementById('hustmap-dialog') as HTMLDialogElement;
  private fullMapCanvas = document.getElementById('fullmap-canvas') as HTMLCanvasElement;
  private directoryList = document.getElementById('directory-list') as HTMLElement;
  private dirSearchInput = document.getElementById('dir-search') as HTMLInputElement;
  private dirCountEl = document.getElementById('dir-count') as HTMLElement;
  private mapZoomInBtn = document.getElementById('map-zoom-in') as HTMLButtonElement;
  private mapZoomOutBtn = document.getElementById('map-zoom-out') as HTMLButtonElement;
  private mapZoomResetBtn = document.getElementById('map-zoom-reset') as HTMLButtonElement;
  private mapZoomLabel = document.getElementById('map-zoom-label') as HTMLElement;
  private mapSelectedBar = document.getElementById('map-selected-bar') as HTMLElement;
  private mapSelectedName = document.getElementById('map-selected-name') as HTMLElement;
  private mapSelectedSub = document.getElementById('map-selected-sub') as HTMLElement;
  private mapSelectedGpsBtn = document.getElementById('map-selected-gps') as HTMLButtonElement;
  private mapSelectedGoBtn = document.getElementById('map-selected-go') as HTMLButtonElement;
  private mapSelectedInfoBtn = document.getElementById('map-selected-info-btn') as HTMLButtonElement;

  private placeInfoDialog = document.getElementById('place-info-dialog') as HTMLDialogElement;
  private placeCategoryBadge = document.getElementById('place-category-badge') as HTMLElement;
  private placeInfoTitle = document.getElementById('place-info-title') as HTMLElement;
  private placePhotoWrap = document.getElementById('place-photo-wrap') as HTMLElement;
  private placePhotoImg = document.getElementById('place-photo-img') as HTMLImageElement;
  private placePhotoCaption = document.getElementById('place-photo-caption') as HTMLElement;
  private placePhotoCredit = document.getElementById('place-photo-credit') as HTMLElement;
  private placePhotoMissing = document.getElementById('place-photo-missing') as HTMLElement;
  private placeMissingHint = document.getElementById('place-missing-hint') as HTMLElement;
  private placeGallery = document.getElementById('place-gallery') as HTMLElement;
  private placeSubtitle = document.getElementById('place-subtitle') as HTMLElement;
  private placeAddress = document.getElementById('place-address') as HTMLElement;
  private placeHoursRow = document.getElementById('place-hours-row') as HTMLElement;
  private placeHours = document.getElementById('place-hours') as HTMLElement;
  private placeDescription = document.getElementById('place-description') as HTMLElement;
  private placeFacts = document.getElementById('place-facts') as HTMLElement;
  private placeRelatedWrap = document.getElementById('place-related-wrap') as HTMLElement;
  private placeRelated = document.getElementById('place-related') as HTMLElement;
  private placeEnterBtn = document.getElementById('place-enter-btn') as HTMLButtonElement;
  private activePlaceInfo: PlaceInfoEntry | null = null;

  private elevatorDialog = document.getElementById('elevator-dialog') as HTMLDialogElement;
  private elevatorLed = document.getElementById('elev-led') as HTMLElement;
  private elevatorStatus = document.getElementById('elev-status') as HTMLElement;
  private elevatorDoorLeft = document.getElementById('elev-door-left') as HTMLElement;
  private elevatorDoorRight = document.getElementById('elev-door-right') as HTMLElement;
  private elevatorDing = document.getElementById('elev-ding') as HTMLElement;
  private elevatorButtons = document.getElementById('elev-buttons') as HTMLElement;
  private elevatorExitBtn = document.getElementById('elev-exit-btn') as HTMLButtonElement;

  private qrDialog = document.getElementById('qr-dialog') as HTMLDialogElement;
  private qrUnlockBtn = document.getElementById('qr-unlock-btn') as HTMLButtonElement;

  private journalDialog = document.getElementById('journal-dialog') as HTMLDialogElement;
  private journalContent = document.getElementById('journal-content') as HTMLElement;
  private hudQuestSummary = document.getElementById('hud-quest-summary') as HTMLElement;
  private hudActiveQuest = document.getElementById('hud-active-quest') as HTMLElement;
  private activeJournalTab: 'quests' | 'eggs' | 'items' = 'quests';

  // eHUST Phone [P], Story Tracker Bar & Cinematic GTA Banner
  private phoneDialog = document.getElementById('phone-dialog') as HTMLDialogElement;
  private phoneContent = document.getElementById('phone-content') as HTMLElement;
  private phoneUnreadDot = document.getElementById('phone-unread-dot') as HTMLElement;
  private hudVehicleBtn = document.getElementById('hud-vehicle-btn') as HTMLButtonElement;
  private storyBar = document.getElementById('story-bar') as HTMLButtonElement;
  private storyBarTitle = document.getElementById('story-bar-title') as HTMLElement;
  private storyBarObj = document.getElementById('story-bar-obj') as HTMLElement;
  private liveEventPill = document.getElementById('live-event-pill') as HTMLElement;
  private missionBanner = document.getElementById('mission-banner') as HTMLElement;
  private missionBannerBadge = document.getElementById('mission-banner-badge') as HTMLElement;
  private missionBannerTitle = document.getElementById('mission-banner-title') as HTMLElement;
  private missionBannerSub = document.getElementById('mission-banner-sub') as HTMLElement;
  private missionBannerTimer: number | null = null;
  private activePhoneTab: 'sms' | 'delivery' | 'shop' | 'radio' = 'sms';

  // Exam Hall [K]
  private examDialog = document.getElementById('exam-dialog') as HTMLDialogElement;
  private examBody = document.getElementById('exam-body') as HTMLElement;
  private examTimerInterval: number | null = null;
  private activeExam: {
    courseId: ExamCourseId;
    questionIndex: number;
    correctCount: number;
    secondsLeft: number;
    fiftyUsed: boolean;
    cheatUsed: boolean;
    caughtCheating: boolean;
    answered: boolean;
    selectedIdx: number | null;
    eliminatedIndices: number[];
    feedbackText: string | null;
    finishedResult?: {
      grade: { letter: string; point: number; passed: boolean };
      cpaAfter: number;
      scholarshipAward: number;
      scholarshipName?: string;
    };
  } | null = null;

  private poolDialog = document.getElementById('pool-dialog') as HTMLDialogElement;
  private poolTitle = document.getElementById('pool-title') as HTMLElement;
  private poolCanvas = document.getElementById('pool-canvas') as HTMLCanvasElement;
  private poolTurnBadge = document.getElementById('pool-turn-badge') as HTMLElement;
  private poolPlayerGroup = document.getElementById('pool-player-group') as HTMLElement;
  private poolBotGroup = document.getElementById('pool-bot-group') as HTMLElement;
  private poolPlayerBalls = document.getElementById('pool-player-balls') as HTMLElement;
  private poolBotBalls = document.getElementById('pool-bot-balls') as HTMLElement;
  private poolStatus = document.getElementById('pool-status') as HTMLElement;
  private poolPowerSlider = document.getElementById('pool-power-slider') as HTMLInputElement;
  private poolPowerLabel = document.getElementById('pool-power-label') as HTMLElement;
  private poolShootBtn = document.getElementById('pool-shoot-btn') as HTMLButtonElement;
  private poolReplayBtn = document.getElementById('pool-replay-btn') as HTMLButtonElement;
  private poolGame: PoolGameController | null = null;

  private activeCabinId: string | null = null;
  private toastTimer: number | null = null;
  private lastSnapshot: GameSnapshot | null = null;
  private directoryEntries: DirectoryEntry[] = [];

  // Active RPG dialogue state
  private activeNpc: NpcDef | null = null;
  private activeChoices: Array<{ choice: DialogueChoice; lockedReason?: string }> = [];

  // HUSTMap interactive zoom/pan state
  private mapZoom = 1;
  private mapPanX = 0;
  private mapPanY = 0;
  private mapDragging = false;
  private mapMovedDist = 0;
  private dragLastX = 0;
  private dragLastY = 0;
  private selectedMapBuilding: BuildingFeature | null = null;

  public attachScene(scene: HustWorldScene): void {
    this.scene = scene;
    this.buildDirectory();
    this.bindEvents();
  }

  private buildDirectory(): void {
    const entries: DirectoryEntry[] = [];
    for (const b of this.scene.mapData.buildings) {
      if (b.enterableId && b.entrance) {
        const def = getBuildingInterior(b.enterableId);
        const isFlagship = FLAGSHIP_NAMES.some((kw) => b.name.includes(kw));
        entries.push({
          name: b.name,
          subtitle: `${def.maxFloor} tầng • ${def.hasElevators ? 'Thang máy + Thang bộ' : 'Thang bộ'}`,
          x: b.entrance[0],
          y: b.entrance[1],
          category: 'Có thể vào bên trong',
          priority: isFlagship ? 0 : 1,
        });
      }
    }
    for (const lm of this.scene.mapData.landmarks) {
      entries.push({
        name: lm.name,
        subtitle: lm.description,
        x: lm.x,
        y: lm.y,
        category: 'Địa danh thực tế',
        priority: 0,
      });
    }
    entries.sort((a, b) => a.priority - b.priority || a.name.localeCompare(b.name, 'vi'));
    this.directoryEntries = entries;
    this.renderDirectoryList('');
  }

  private renderDirectoryList(query: string): void {
    const q = normalizeSearch(query.trim());
    const filtered = q
      ? this.directoryEntries.filter(
          (item) => normalizeSearch(item.name).includes(q) || normalizeSearch(item.subtitle).includes(q),
        )
      : this.directoryEntries;

    this.dirCountEl.textContent = String(filtered.length);
    this.directoryList.innerHTML = '';

    for (const item of filtered) {
      const card = document.createElement('div');
      card.className = 'dir-item';

      const info = document.createElement('div');
      info.className = 'dir-info';
      const title = document.createElement('strong');
      title.textContent = item.name;
      const sub = document.createElement('small');
      sub.textContent = item.subtitle;
      info.append(title, sub);

      const actions = document.createElement('div');
      actions.className = 'dir-actions';

      const gpsBtn = document.createElement('button');
      gpsBtn.type = 'button';
      gpsBtn.className = 'btn-secondary';
      gpsBtn.textContent = 'Đặt GPS';
      gpsBtn.addEventListener('click', () => {
        this.scene.setGpsTarget({ name: item.name, x: item.x, y: item.y });
        this.mapDialog.close('gps');
        this.showToast(`Đã ghim GPS tới ${item.name}.`, 'info');
      });

      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'btn-primary';
      goBtn.textContent = 'Đi nhanh';
      goBtn.addEventListener('click', () => {
        this.scene.fastTravelTo(item.x, item.y, item.name);
        this.mapDialog.close('travel');
      });

      actions.append(gpsBtn, goBtn);
      card.append(info, actions);
      this.directoryList.append(card);
    }
  }

  private bindEvents(): void {
    document.getElementById('minimap-box')?.addEventListener('click', () => this.openFullMap());
    document.getElementById('btn-toggle-minimap')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.scene.toggleMinimapVisible();
    });
    this.minimapCollapsedPill?.addEventListener('click', () => {
      this.scene.toggleMinimapVisible();
    });
    document.getElementById('btn-open-map')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.openFullMap();
    });
    document.getElementById('minimap-zoom-in')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.scene.zoomMinimapBy(1.25);
    });
    document.getElementById('minimap-zoom-out')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.scene.zoomMinimapBy(1 / 1.25);
    });
    this.minimapCanvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.scene.zoomMinimapBy(e.deltaY < 0 ? 1.18 : 1 / 1.18);
      },
      { passive: false }
    );

    this.dirSearchInput.addEventListener('input', () => {
      this.renderDirectoryList(this.dirSearchInput.value);
    });

    // HUSTMap Zoom / Pan / Click controls
    this.mapZoomInBtn.addEventListener('click', () => this.zoomMapBy(1.35));
    this.mapZoomOutBtn.addEventListener('click', () => this.zoomMapBy(1 / 1.35));
    this.mapZoomResetBtn.addEventListener('click', () => this.resetMapView());

    this.fullMapCanvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const rect = this.fullMapCanvas.getBoundingClientRect();
        const cx = ((e.clientX - rect.left) / rect.width) * this.fullMapCanvas.width;
        const cy = ((e.clientY - rect.top) / rect.height) * this.fullMapCanvas.height;
        const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
        this.zoomMapBy(factor, cx, cy);
      },
      { passive: false },
    );

    this.fullMapCanvas.addEventListener('pointerdown', (e) => {
      this.mapDragging = true;
      this.mapMovedDist = 0;
      this.dragLastX = e.clientX;
      this.dragLastY = e.clientY;
      this.fullMapCanvas.setPointerCapture(e.pointerId);
    });

    this.fullMapCanvas.addEventListener('pointermove', (e) => {
      if (!this.mapDragging) return;
      const rect = this.fullMapCanvas.getBoundingClientRect();
      const scaleX = this.fullMapCanvas.width / rect.width;
      const scaleY = this.fullMapCanvas.height / rect.height;
      const dx = (e.clientX - this.dragLastX) * scaleX;
      const dy = (e.clientY - this.dragLastY) * scaleY;
      this.mapMovedDist += Math.hypot(dx, dy);
      this.mapPanX += dx;
      this.mapPanY += dy;
      this.dragLastX = e.clientX;
      this.dragLastY = e.clientY;
      this.renderFullMapCanvas();
    });

    this.fullMapCanvas.addEventListener('pointerup', (e) => {
      if (!this.mapDragging) return;
      this.mapDragging = false;
      if (this.mapMovedDist < 6) {
        const rect = this.fullMapCanvas.getBoundingClientRect();
        const cx = ((e.clientX - rect.left) / rect.width) * this.fullMapCanvas.width;
        const cy = ((e.clientY - rect.top) / rect.height) * this.fullMapCanvas.height;
        this.handleMapClick(cx, cy);
      }
    });

    this.mapSelectedGpsBtn.addEventListener('click', () => {
      const b = this.selectedMapBuilding;
      if (!b) return;
      const targetX = b.entrance?.[0] ?? b.center[0];
      const targetY = b.entrance?.[1] ?? b.center[1];
      this.scene.setGpsTarget({ name: b.name, x: targetX, y: targetY });
      this.mapDialog.close('gps');
      this.showToast(`Đã ghim GPS tới ${b.name}.`, 'info');
    });

    this.mapSelectedGoBtn.addEventListener('click', () => {
      const b = this.selectedMapBuilding;
      if (!b) return;
      const targetX = b.entrance?.[0] ?? b.center[0];
      const targetY = b.entrance?.[1] ?? b.center[1];
      this.scene.fastTravelTo(targetX, targetY, b.name);
      this.mapDialog.close('travel');
    });

    this.mapSelectedInfoBtn.addEventListener('click', () => {
      const b = this.selectedMapBuilding;
      if (!b) return;
      this.mapDialog.close('info');
      this.openPlaceInfo(getPlaceInfoForBuilding(b));
    });

    this.locationBanner.addEventListener('click', () => {
      this.scene.openActivePlaceInfo();
    });

    this.placeEnterBtn.addEventListener('click', () => {
      const info = this.activePlaceInfo;
      if (!info?.enterableBuildingId) return;
      this.placeInfoDialog.close('enter');
      this.scene.enterBuildingFromUi(info.enterableBuildingId, info.entranceId);
    });

    // Journal modal events
    document.getElementById('btn-open-journal')?.addEventListener('click', () => {
      this.openJournal();
    });
    document.querySelectorAll<HTMLButtonElement>('[data-journal-tab]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        const tab = tabBtn.dataset.journalTab as 'quests' | 'eggs' | 'items';
        this.activeJournalTab = tab;
        this.renderJournalContent();
      });
    });

    // eHUST Smartphone [P] + Story Tracker + Vehicle Toggle
    document.getElementById('btn-open-phone')?.addEventListener('click', () => {
      this.openPhone();
    });
    document.querySelectorAll<HTMLButtonElement>('[data-phone-tab]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        this.activePhoneTab = tabBtn.dataset.phoneTab as 'sms' | 'delivery' | 'shop' | 'radio';
        this.renderPhoneContent();
      });
    });
    this.hudVehicleBtn?.addEventListener('click', () => {
      this.scene.triggerVehicleToggleFromUi();
    });
    this.storyBar?.addEventListener('click', () => {
      this.scene.setStoryGps();
    });
    document.getElementById('btn-open-exam')?.addEventListener('click', () => {
      this.openExamModal();
    });
    document.getElementById('hud-cpa-btn')?.addEventListener('click', () => {
      this.openExamModal();
    });
    document.getElementById('btn-toggle-timebar')?.addEventListener('click', () => {
      if (this.timePresetsBar) {
        this.timePresetsBar.hidden = !this.timePresetsBar.hidden;
      }
    });
    document.getElementById('btn-toggle-zen')?.addEventListener('click', () => {
      this.scene.toggleZenHud();
    });

    // Dialogue controls
    this.dlgCloseBtn.addEventListener('click', () => this.closeDialogue());

    window.addEventListener('keydown', (e) => {
      if (!this.activeNpc || this.dialoguePanel.hidden) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        this.closeDialogue();
        return;
      }
      const idx = ['1', '2', '3', '4', '5', '6'].indexOf(e.key);
      if (idx >= 0 && this.activeChoices[idx] && !this.activeChoices[idx].lockedReason) {
        e.preventDefault();
        this.pickDialogueChoice(this.activeChoices[idx].choice);
      }
    });

    // Time presets for testing Rush Hour elevators & KTX B9 Night stealth
    document.querySelectorAll<HTMLButtonElement>('[data-time-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [h, m] = (btn.dataset.timePreset ?? '08:15').split(':').map(Number);
        this.scene.setGameTimePreset(h, m);
        this.showToast(`Đã chuyển giờ game sang ${btn.dataset.timePreset}`, 'info');
      });
    });

    this.elevatorExitBtn.addEventListener('click', () => {
      if (this.activeCabinId) {
        this.scene.stepOutOfElevator(this.activeCabinId);
        this.activeCabinId = null;
      }
      this.elevatorDialog.close('exit');
    });

    this.qrUnlockBtn.addEventListener('click', () => {
      this.scene.unlockTqbQrGate();
      this.qrDialog.close('unlocked');
    });

    // Ensure returnValue reset and light-dismiss fallback for browsers without closedby="any"
    for (const dlg of [this.mapDialog, this.elevatorDialog, this.qrDialog, this.placeInfoDialog, this.poolDialog, this.journalDialog, this.phoneDialog, this.examDialog]) {
      dlg.addEventListener('close', () => {
        if (dlg === this.elevatorDialog && this.activeCabinId) {
          this.scene.stepOutOfElevator(this.activeCabinId);
          this.activeCabinId = null;
        }
        if (dlg === this.poolDialog && this.poolGame) {
          this.poolGame.destroy();
          this.poolGame = null;
        }
        if (dlg === this.examDialog) {
          this.stopExamTimer();
          this.activeExam = null;
        }
        dlg.returnValue = '';
      });
    }

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent, dialog: HTMLDialogElement) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      for (const dialog of [this.mapDialog, this.qrDialog, this.placeInfoDialog, this.poolDialog, this.journalDialog, this.phoneDialog, this.examDialog]) {
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => {
          pressedOutside = outside(e, dialog);
        });
        dialog.addEventListener('pointerup', (e) => {
          if (pressedOutside && outside(e, dialog)) dialog.close();
        });
      }
    }
  }

  public getMinimapCanvas(): HTMLCanvasElement | null {
    return this.minimapCanvas;
  }

  public openDialogue(npc: NpcDef): void {
    this.activeNpc = npc;
    this.dlgNpcName.textContent = npc.name;
    this.dlgNpcRole.textContent = npc.role;
    this.renderDialogueNode(npc.startNodeId);
    this.dialoguePanel.hidden = false;
  }

  private renderDialogueNode(nodeId: string): void {
    if (!this.activeNpc) return;
    if (!this.activeNpc.nodes[nodeId]) {
      this.closeDialogue();
      return;
    }

    const resolved = this.scene.resolveDialogueNode(this.activeNpc, nodeId);
    this.dlgText.textContent = resolved.text;
    this.dlgChoicesEl.innerHTML = '';
    this.activeChoices = resolved.choices;

    resolved.choices.forEach(({ choice, lockedReason }, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dlg-choice-btn${lockedReason ? ' is-locked' : ''}`;
      if (lockedReason) {
        btn.disabled = true;
      }

      const keyTag = document.createElement('span');
      keyTag.className = 'dlg-key-tag';
      keyTag.textContent = String(idx + 1);

      const labelSpan = document.createElement('span');
      labelSpan.textContent = lockedReason ? `${choice.label} — [${lockedReason}]` : choice.label;

      btn.append(keyTag, labelSpan);
      if (!lockedReason) {
        btn.addEventListener('click', () => this.pickDialogueChoice(choice));
      }
      this.dlgChoicesEl.append(btn);
    });
  }

  private pickDialogueChoice(choice: DialogueChoice): void {
    const outcome = this.scene.applyDialogueChoice(choice);
    if (outcome.stayOnSame) return;
    if (outcome.nextNodeId && this.activeNpc?.nodes[outcome.nextNodeId]) {
      this.renderDialogueNode(outcome.nextNodeId);
    } else {
      this.closeDialogue();
    }
  }

  private closeDialogue(): void {
    if (!this.activeNpc && this.dialoguePanel.hidden) return;
    this.activeNpc = null;
    this.activeChoices = [];
    this.dialoguePanel.hidden = true;
    this.scene.endDialogue();
  }

  public updateSnapshot(snap: GameSnapshot): void {
    this.lastSnapshot = snap;

    const h = Math.floor(snap.gameMinutes / 60) % 24;
    const m = Math.floor(snap.gameMinutes % 60);
    const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const period = h >= 23 || h < 5 ? 'Đêm khuya' : h >= 18 ? 'Buổi tối' : h >= 12 ? 'Buổi chiều' : 'Buổi sáng';
    this.clockText.textContent = `${timeStr} • ${period}`;
    this.rushBadge.hidden = !snap.isRushHour;

    this.moneyText.textContent = `${snap.money.toLocaleString('vi-VN')}đ`;
    const pct = Math.round((snap.stamina / snap.maxStamina) * 100);
    this.staminaBar.style.width = `${pct}%`;
    this.staminaBar.style.backgroundColor = pct < 25 ? '#ef4444' : pct < 55 ? '#f59e0b' : '#22c55e';
    this.staminaText.textContent = `${Math.round(snap.stamina)}/${snap.maxStamina}`;

    this.starsText.textContent = snap.alertStars > 0 ? '★'.repeat(snap.alertStars) : 'An toàn';
    this.starsText.className = snap.alertStars > 0 ? 'hud-stars-warn' : 'hud-stars-ok';

    this.knowledgeText.textContent = String(snap.knowledge);
    this.drlText.textContent = String(snap.drl);
    if (this.cpaText) {
      this.cpaText.textContent = snap.cpa.toFixed(2);
    }

    if (this.minimapBox && this.minimapCollapsedPill) {
      this.minimapBox.hidden = !snap.minimapVisible;
      this.minimapCollapsedPill.hidden = snap.minimapVisible;
    }
    document.body.classList.toggle('zen-hud', snap.zenHud);

    this.hudQuestSummary.textContent = `📋 ${snap.questsCompleted}/${snap.questsTotal} ⭐ ${snap.easterEggsFound}/${snap.easterEggsTotal}`;
    if (snap.activeQuestTitle && snap.activeQuestStepText) {
      this.hudActiveQuest.hidden = false;
      this.hudActiveQuest.textContent = `▶ ${snap.activeQuestTitle}: ${snap.activeQuestStepText}`;
    } else {
      this.hudActiveQuest.hidden = true;
    }

    // Vehicle status pill & Unread SMS indicator
    if (this.hudVehicleBtn) {
      this.hudVehicleBtn.textContent =
        snap.vehicleMode === 'moto'
          ? '🏍️ Wave Đỏ [F]'
          : snap.vehicleMode === 'bike'
            ? '🚲 Xe đạp [F]'
            : snap.ownedMoto
              ? '🚶 Đi bộ (Có Wave Đỏ [F])'
              : snap.ownedBike
                ? '🚶 Đi bộ (Có Xe đạp [F])'
                : '🚶 Đi bộ';
    }
    if (this.phoneUnreadDot) {
      this.phoneUnreadDot.hidden = snap.unreadSmsCount <= 0;
    }

    // Story Tracker & Live GTA Event Pill (Delivery Countdown or Wanted Escape)
    if (this.storyBarTitle && this.storyBarObj) {
      this.storyBarTitle.textContent = snap.storyTitle;
      this.storyBarObj.textContent = snap.storyObjective;
    }
    if (this.liveEventPill) {
      if (snap.alertStars > 0) {
        this.liveEventPill.hidden = false;
        this.liveEventPill.className = 'live-event-pill is-wanted';
        const pct = Math.round(snap.wantedCooldownPct * 100);
        this.liveEventPill.textContent =
          pct > 0
            ? `🚨 BỊ BẢO VỆ TRUY ĐUỔI (${'★'.repeat(snap.alertStars)}) • Cắt đuôi: ${pct}%`
            : `🚨 BẢO VỆ ĐANG ĐUỔI (${'★'.repeat(snap.alertStars)})! Chạy xa >360px hoặc vào Tòa nhà để trốn!`;
      } else if (snap.activeDelivery) {
        this.liveEventPill.hidden = false;
        this.liveEventPill.className = 'live-event-pill';
        this.liveEventPill.textContent = `🛵 Giao → ${snap.activeDelivery.dropoffName} • Còn ${snap.activeDelivery.remainingSec}s (+${snap.activeDelivery.rewardMoney.toLocaleString('vi-VN')}đ)`;
      } else {
        this.liveEventPill.hidden = true;
      }
    }

    this.minimapLabel.textContent =
      snap.mode === 'interior'
        ? `${snap.buildingName} • T${snap.floor}`
        : `HUSTMap [M] • ${snap.visitedCount}/${snap.totalBuildings}`;

    this.locationBanner.textContent =
      snap.mode === 'interior'
        ? `${snap.buildingName} — ${snap.floorTitle}${snap.skybridgeTag ? ` • ${snap.skybridgeTag}` : ''}`
        : snap.zoneName;

    // Right-edge vertical floor stack when inside a building
    if (snap.mode === 'interior') {
      this.floorPanel.hidden = false;
      this.floorPanelTitle.textContent = `${snap.buildingName} (${snap.maxFloor}F)`;
      this.renderFloorStack(snap);
    } else {
      this.floorPanel.hidden = true;
    }

    // Live elevator modal refresh
    if (this.elevatorDialog.open && this.activeCabinId) {
      const cabin = this.scene.getElevatorCabin(this.activeCabinId);
      if (cabin) this.renderElevatorModal(cabin);
    }
  }

  private renderFloorStack(snap: GameSnapshot): void {
    this.floorStackList.innerHTML = '';
    for (let f = snap.maxFloor; f >= 1; f--) {
      const row = document.createElement('div');
      row.className = `floor-row${f === snap.floor ? ' is-current' : ''}`;

      const num = document.createElement('span');
      num.className = 'floor-num';
      num.textContent = `T${f}`;

      const tag = document.createElement('span');
      tag.className = 'floor-tag';
      const tags: string[] = [];
      if (f === 1) tags.push('Cổng ra');
      if (snap.buildingId === 'd3_d5' && f >= 2) tags.push('↔ D3-5');
      if (snap.buildingId === 'b9' && f === 3) tags.push('P.B9-302');
      for (const c of snap.elevators) {
        if (Math.round(c.currentFloor) === f) {
          tags.push(`🛗${c.label.includes('B') || c.label.includes('-2') ? '2' : '1'}`);
        }
      }
      tag.textContent = tags.join(' ');

      row.append(num, tag);
      this.floorStackList.append(row);
    }
  }

  public setPrompt(prompt: string | null): void {
    if (!prompt) {
      this.promptBar.hidden = true;
      return;
    }
    this.promptBar.hidden = false;
    this.promptBar.textContent = prompt;
  }

  public showToast(msg: string, tone: 'info' | 'warn' | 'success' = 'info'): void {
    this.toastEl.textContent = msg;
    this.toastEl.dataset.tone = tone;
    this.toastEl.hidden = false;
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.hidden = true;
    }, 5200);
  }

  public openElevatorModal(cabin: ElevatorCabinState): void {
    this.activeCabinId = cabin.cabinId;
    this.elevatorButtons.innerHTML = '';

    for (let f = cabin.maxFloor; f >= cabin.minFloor; f--) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'elev-floor-btn';
      btn.dataset.floor = String(f);
      btn.textContent = `Tầng ${f}`;
      btn.addEventListener('click', () => {
        if (!this.activeCabinId) return;
        this.scene.selectElevatorDestination(this.activeCabinId, f);
      });
      this.elevatorButtons.append(btn);
    }

    this.renderElevatorModal(cabin);
    if (!this.elevatorDialog.open) this.elevatorDialog.showModal();
  }

  private renderElevatorModal(cabin: ElevatorCabinState): void {
    const cur = Math.round(cabin.currentFloor);
    const arrow = cabin.direction > 0 ? '▲' : cabin.direction < 0 ? '▼' : '●';
    this.elevatorLed.textContent = `${String(cur).padStart(2, '0')} ${arrow}`;

    const stateLabels: Record<string, string> = {
      idle: 'Đang chờ lệnh chọn tầng',
      moving: `Đang di chuyển tới Tầng ${cabin.targetFloor ?? cur}...`,
      doors_opening: 'Đang mở cửa...',
      doors_open: 'Cửa đang mở — có thể bước ra!',
      doors_closing: 'Đang đóng cửa...',
    };
    this.elevatorStatus.textContent = stateLabels[cabin.state] ?? '';

    const canExit = cabin.state === 'doors_open' || cabin.state === 'doors_opening' || cabin.state === 'idle';
    this.elevatorExitBtn.disabled = !canExit;
    this.elevatorExitBtn.textContent = canExit ? `Bước ra tại Tầng ${cur}` : `Đợi tới Tầng ${cabin.targetFloor ?? cur}...`;

    const shiftPct = Math.round(cabin.doorProgress * 92);
    this.elevatorDoorLeft.style.transform = `translateX(-${shiftPct}%)`;
    this.elevatorDoorRight.style.transform = `translateX(${shiftPct}%)`;
    this.elevatorDing.hidden = !(cabin.state === 'doors_open' || (cabin.state === 'doors_opening' && cabin.doorProgress > 0.7));

    this.elevatorButtons.querySelectorAll<HTMLButtonElement>('.elev-floor-btn').forEach((btn) => {
      const f = Number(btn.dataset.floor);
      btn.classList.toggle('is-here', f === cur);
      btn.classList.toggle('is-queued', cabin.queue.includes(f) || cabin.targetFloor === f);
    });
  }

  public openQrGateModal(): void {
    if (!this.qrDialog.open) this.qrDialog.showModal();
  }

  public openPoolModal(config: PoolMatchConfig): void {
    if (this.poolGame) {
      this.poolGame.destroy();
      this.poolGame = null;
    }
    this.poolTitle.textContent = `${config.tableLabel} — Đối đầu ${config.opponentName}${config.isStakesFloor ? ' (Kèo Tầng 2)' : ' (Giao hữu)'}`;
    this.poolGame = new PoolGameController(
      this.poolCanvas,
      config,
      {
        turnBadge: this.poolTurnBadge,
        playerGroupBadge: this.poolPlayerGroup,
        botGroupBadge: this.poolBotGroup,
        playerBallsList: this.poolPlayerBalls,
        botBallsList: this.poolBotBalls,
        statusEl: this.poolStatus,
        powerSlider: this.poolPowerSlider,
        powerLabel: this.poolPowerLabel,
        shootBtn: this.poolShootBtn,
        replayBtn: this.poolReplayBtn,
      },
      (outcome) => this.scene.finishPoolMatch(outcome, config.isStakesFloor)
    );
    if (!this.poolDialog.open) this.poolDialog.showModal();
  }

  public openPlaceInfo(info: PlaceInfoEntry): void {
    this.activePlaceInfo = info;
    this.placeCategoryBadge.textContent = info.category;
    this.placeInfoTitle.textContent = info.title;
    this.placeSubtitle.textContent = info.subtitle;
    this.placeAddress.textContent = info.address;
    if (info.hours) {
      this.placeHoursRow.hidden = false;
      this.placeHours.textContent = info.hours;
    } else {
      this.placeHoursRow.hidden = true;
    }
    this.placeDescription.textContent = info.description;

    this.placeFacts.innerHTML = '';
    for (const fact of info.facts) {
      const li = document.createElement('li');
      li.textContent = fact;
      this.placeFacts.append(li);
    }

    this.placeRelated.innerHTML = '';
    if (info.relatedPlaces && info.relatedPlaces.length > 0) {
      this.placeRelatedWrap.hidden = false;
      for (const rel of info.relatedPlaces) {
        const chip = document.createElement('span');
        chip.className = 'place-chip';
        chip.textContent = rel;
        this.placeRelated.append(chip);
      }
    } else {
      this.placeRelatedWrap.hidden = true;
    }

    const photos = info.gallery && info.gallery.length > 0
      ? info.gallery
      : info.photoUrl
        ? [{ url: info.photoUrl, caption: info.subtitle }]
        : [];

    if (photos.length > 0) {
      this.placePhotoWrap.hidden = false;
      this.placePhotoMissing.hidden = true;
      this.placePhotoImg.src = photos[0].url;
      this.placePhotoImg.alt = info.title;
      this.placePhotoCaption.textContent = photos[0].caption;
      this.placePhotoCredit.textContent = info.photoCredit ? `Nguồn ảnh: ${info.photoCredit}` : '';

      this.placeGallery.innerHTML = '';
      if (photos.length > 1) {
        this.placeGallery.hidden = false;
        photos.forEach((p, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `place-thumb-btn${idx === 0 ? ' is-active' : ''}`;
          const img = document.createElement('img');
          img.src = p.url;
          img.alt = p.caption;
          btn.append(img);
          btn.addEventListener('click', () => {
            this.placePhotoImg.src = p.url;
            this.placePhotoCaption.textContent = p.caption;
            this.placeGallery.querySelectorAll('.place-thumb-btn').forEach((el, j) => {
              el.classList.toggle('is-active', j === idx);
            });
          });
          this.placeGallery.append(btn);
        });
      } else {
        this.placeGallery.hidden = true;
      }
    } else {
      this.placePhotoWrap.hidden = true;
      this.placeGallery.hidden = true;
      this.placePhotoMissing.hidden = false;
      this.placeMissingHint.textContent =
        info.missingPhotoHint ?? 'Chưa có ảnh thực tế cho địa điểm này. Bạn có thể chụp ngoài đời để bổ sung!';
    }

    this.placeEnterBtn.hidden = !(
      info.enterableBuildingId && this.lastSnapshot?.mode !== 'interior'
    );

    if (!this.placeInfoDialog.open) this.placeInfoDialog.showModal();
  }

  public showMissionBanner(payload: {
    badge: string;
    title: string;
    subtitle: string;
    tone: 'gold' | 'cyan' | 'danger';
  }): void {
    this.missionBannerBadge.textContent = payload.badge;
    this.missionBannerTitle.textContent = payload.title;
    this.missionBannerSub.textContent = payload.subtitle;
    this.missionBanner.className = `mission-banner tone-${payload.tone}`;
    this.missionBanner.hidden = false;
    if (this.missionBannerTimer !== null) window.clearTimeout(this.missionBannerTimer);
    this.missionBannerTimer = window.setTimeout(() => {
      this.missionBanner.hidden = true;
    }, 3900);
  }

  public openPhone(tab?: 'sms' | 'delivery' | 'shop' | 'radio'): void {
    if (tab) this.activePhoneTab = tab;
    if (this.activePhoneTab === 'sms') {
      this.scene.markAllSmsRead();
    }
    this.renderPhoneContent();
    if (!this.phoneDialog.open) this.phoneDialog.showModal();
  }

  private renderPhoneContent(): void {
    const ph = this.scene.getPhoneState();
    const unread = ph.messages.filter((m) => m.unread).length;

    document.querySelectorAll<HTMLButtonElement>('[data-phone-tab]').forEach((btn) => {
      const t = btn.dataset.phoneTab as 'sms' | 'delivery' | 'shop' | 'radio';
      btn.classList.toggle('is-active', t === this.activePhoneTab);
      if (t === 'sms') btn.textContent = unread > 0 ? `💬 Tin nhắn (${unread})` : '💬 Tin nhắn';
      if (t === 'delivery') btn.textContent = ph.activeDelivery ? '🛵 Đang giao!' : '🛵 Ship Đồ';
    });

    this.phoneContent.innerHTML = '';

    if (this.activePhoneTab === 'sms') {
      this.scene.markAllSmsRead();
      const curCh = STORY_CHAPTERS[ph.storyChapter - 1];
      if (curCh) {
        const chBox = document.createElement('div');
        chBox.className = 'quest-card is-active';
        chBox.innerHTML = `<div class="quest-head"><strong>🎯 ${curCh.code}: ${curCh.title}</strong><span class="quest-status active">Đang thực hiện</span></div><p class="quest-summary">${curCh.objective}</p><div class="quest-meta">Mẹo: ${curCh.hint}</div>`;
        const gpsBtn = document.createElement('button');
        gpsBtn.type = 'button';
        gpsBtn.className = 'btn-primary';
        gpsBtn.textContent = `🧭 Ghim GPS: ${curCh.waypoint.name}`;
        gpsBtn.addEventListener('click', () => {
          this.scene.setStoryGps();
          this.phoneDialog.close('gps');
        });
        chBox.append(gpsBtn);
        this.phoneContent.append(chBox);
      }

      for (const msg of ph.messages) {
        const card = document.createElement('div');
        card.className = `sms-card${msg.unread ? ' is-unread' : ''}`;
        const head = document.createElement('div');
        head.className = 'sms-head';
        const s = document.createElement('strong');
        s.textContent = msg.sender;
        const tm = document.createElement('span');
        tm.textContent = msg.timeLabel;
        head.append(s, tm);
        const body = document.createElement('p');
        body.textContent = msg.text;
        card.append(head, body);
        this.phoneContent.append(card);
      }
      return;
    }

    if (this.activePhoneTab === 'delivery') {
      const topNote = document.createElement('div');
      topNote.className = 'quest-meta';
      topNote.textContent = `Đã hoàn thành: ${ph.deliveriesCompleted} đơn • Giao còn >12 giây thưởng thêm +15.000đ tốc độ!`;
      this.phoneContent.append(topNote);

      for (const job of DELIVERY_JOBS) {
        const isCur = ph.activeDelivery?.job.id === job.id;
        const card = document.createElement('div');
        card.className = 'gig-card';
        const info = document.createElement('div');
        info.className = 'gig-info';
        const title = document.createElement('strong');
        title.textContent = `🛵 ${job.title}`;
        const sub = document.createElement('small');
        sub.textContent = `Nhận tại: ${job.pickupName} • Hạn ${job.timeLimitSec}s • Thưởng: +${job.rewardMoney.toLocaleString('vi-VN')}đ & +${job.rewardDrl} ĐRL`;
        info.append(title, sub);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = isCur ? 'btn-secondary' : 'btn-primary';
        btn.disabled = Boolean(ph.activeDelivery);
        btn.textContent = isCur ? `Còn ${Math.ceil(ph.activeDelivery!.remainingSec)}s` : 'Nhận đơn';
        btn.addEventListener('click', () => {
          this.scene.startDeliveryJob(job.id);
          this.phoneDialog.close('delivery');
        });
        card.append(info, btn);
        this.phoneContent.append(card);
      }
      return;
    }

    if (this.activePhoneTab === 'shop') {
      const bal = document.createElement('div');
      bal.className = 'quest-reward';
      bal.textContent = `Số dư ví sinh viên: ${ph.money.toLocaleString('vi-VN')}đ`;
      this.phoneContent.append(bal);

      for (const up of SHOP_UPGRADES) {
        const owned =
          (up.id === 'bike' && ph.ownedBike) ||
          (up.id === 'moto' && ph.ownedMoto) ||
          (up.id === 'running_shoes' && ph.hasRunningShoes);
        const card = document.createElement('div');
        card.className = 'shop-card';
        const info = document.createElement('div');
        info.className = 'shop-info';
        const title = document.createElement('strong');
        title.textContent = `${up.icon} ${up.name} — ${up.price.toLocaleString('vi-VN')}đ`;
        const desc = document.createElement('small');
        desc.textContent = up.description;
        info.append(title, desc);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = owned ? 'btn-secondary' : 'btn-primary';
        btn.disabled = owned;
        btn.textContent = owned ? 'Đã sở hữu' : 'Mua ngay';
        btn.addEventListener('click', () => {
          if (this.scene.buyShopUpgrade(up.id)) {
            this.renderPhoneContent();
          }
        });
        card.append(info, btn);
        this.phoneContent.append(card);
      }
      return;
    }

    // Radio & Tiện ích tab
    const row1 = document.createElement('div');
    row1.className = 'shop-card';
    row1.innerHTML = `<div class="shop-info"><strong>📻 Radio Lo-Fi Bách Khoa</strong><small>Nhạc hợp âm dịu nhẹ khi đạp xe / chạy Wave quanh Hồ Tiền & Đại lộ Parabol.</small></div>`;
    const radioBtn = document.createElement('button');
    radioBtn.type = 'button';
    radioBtn.className = ph.radioOn ? 'btn-primary' : 'btn-secondary';
    radioBtn.textContent = ph.radioOn ? '🔊 Đang bật' : '🔇 Đang tắt';
    radioBtn.addEventListener('click', () => {
      this.scene.toggleRadio();
      this.renderPhoneContent();
    });
    row1.append(radioBtn);

    const row2 = document.createElement('div');
    row2.className = 'shop-card';
    row2.innerHTML = `<div class="shop-info"><strong>🔔 Hiệu ứng Âm thanh (SFX)</strong><small>Còi xe máy, chuông xe đạp, tin nhắn SMS, nhiệm vụ hoàn thành & còi bảo vệ.</small></div>`;
    const muteBtn = document.createElement('button');
    muteBtn.type = 'button';
    muteBtn.className = !ph.soundMuted ? 'btn-primary' : 'btn-secondary';
    muteBtn.textContent = !ph.soundMuted ? '🔊 Đang bật' : '🔇 Đã tắt tiếng';
    muteBtn.addEventListener('click', () => {
      this.scene.toggleSoundMute();
      this.renderPhoneContent();
    });
    row2.append(muteBtn);

    const row3 = document.createElement('div');
    row3.className = 'shop-card';
    row3.innerHTML = `<div class="shop-info"><strong>🌦️ Thời tiết Khuôn viên Hà Nội</strong><small>Bật hoặc tắt mưa rào nhẹ để chụp ảnh không khí Hà Nội cực chill.</small></div>`;
    const rainBtn = document.createElement('button');
    rainBtn.type = 'button';
    rainBtn.className = ph.isRaining ? 'btn-primary' : 'btn-secondary';
    rainBtn.textContent = ph.isRaining ? '🌧️ Đang mưa' : '☀️ Trời tạnh';
    rainBtn.addEventListener('click', () => {
      this.scene.toggleWeatherRain();
      this.renderPhoneContent();
    });
    row3.append(rainBtn);

    this.phoneContent.append(row1, row2, row3);
  }

  public openExamModal(directCourseId?: ExamCourseId): void {
    if (!this.examDialog.open) {
      this.activeExam = null;
      this.stopExamTimer();
      this.examDialog.showModal();
    }
    if (directCourseId) {
      const state = this.scene.getExamState();
      const rec = state.records[directCourseId];
      if (rec && rec.gradePoint >= 4.0) {
        this.showToast(`Môn ${directCourseId} đã đạt tối đa A+ (4.0) rồi!`, 'success');
        this.renderExamBody();
        return;
      }
      this.startExamForCourse(directCourseId);
      return;
    }
    this.renderExamBody();
  }

  private stopExamTimer(): void {
    if (this.examTimerInterval !== null) {
      window.clearInterval(this.examTimerInterval);
      this.examTimerInterval = null;
    }
  }

  private startExamForCourse(courseId: ExamCourseId): void {
    const res = this.scene.payExamFeeIfNeeded(courseId);
    if (!res.ok) {
      this.renderExamBody();
      return;
    }
    this.stopExamTimer();
    const totalSeconds = 55 + res.bonusSeconds;
    this.activeExam = {
      courseId,
      questionIndex: 0,
      correctCount: 0,
      secondsLeft: totalSeconds,
      fiftyUsed: false,
      cheatUsed: false,
      caughtCheating: false,
      answered: false,
      selectedIdx: null,
      eliminatedIndices: [],
      feedbackText: res.bonusSeconds > 0 ? `💡 Nhận được +${res.bonusSeconds} giây cộng thêm từ chuẩn bị bài & dụng cụ!` : null,
    };

    this.examTimerInterval = window.setInterval(() => {
      if (!this.activeExam || this.activeExam.finishedResult || !this.examDialog.open) {
        this.stopExamTimer();
        return;
      }
      this.activeExam.secondsLeft = Math.max(0, this.activeExam.secondsLeft - 1);
      const timerEl = document.getElementById('exam-timer-pill');
      if (timerEl) {
        timerEl.textContent = `⏱ ${this.activeExam.secondsLeft}s`;
        timerEl.classList.toggle('is-low', this.activeExam.secondsLeft <= 12);
      }
      if (this.activeExam.secondsLeft <= 0) {
        this.finishCurrentExam(false);
      }
    }, 1000);

    this.renderExamBody();
  }

  private finishCurrentExam(caughtCheating: boolean): void {
    if (!this.activeExam || this.activeExam.finishedResult) return;
    this.stopExamTimer();
    const res = this.scene.submitExamResult(
      this.activeExam.courseId,
      caughtCheating ? 0 : this.activeExam.correctCount,
      caughtCheating
    );
    this.activeExam.caughtCheating = caughtCheating;
    this.activeExam.finishedResult = res;
    this.renderExamBody();
  }

  private renderExamBody(): void {
    if (!this.examBody) return;
    this.examBody.innerHTML = '';
    const state = this.scene.getExamState();

    // Active Exam Room or Result View
    if (this.activeExam) {
      const course = getCourseById(this.activeExam.courseId);

      if (this.activeExam.finishedResult) {
        const fin = this.activeExam.finishedResult;
        const card = document.createElement('div');
        card.className = 'exam-result-card';

        const sub = document.createElement('div');
        sub.style.fontSize = '12.5px';
        sub.style.color = '#94a3b8';
        sub.textContent = `${course.id} — ${course.name} (${course.roomLabel})`;

        const gradeEl = document.createElement('div');
        gradeEl.className = `exam-result-grade${fin.grade.passed ? '' : ' is-fail'}`;
        gradeEl.textContent = this.activeExam.caughtCheating
          ? 'F (ĐÌNH CHỈ THI!)'
          : `${fin.grade.letter} (${fin.grade.point.toFixed(1)})`;

        const detail = document.createElement('p');
        detail.style.margin = '0';
        detail.style.fontSize = '13px';
        detail.style.color = '#e2e8f0';
        detail.textContent = this.activeExam.caughtCheating
          ? `🚨 Giám thị bắt gặp bạn liếc bài! Điểm 0 (F), bị trừ -4 ĐRL và nhận +2★ Bảo vệ truy đuổi!`
          : `Đúng ${this.activeExam.correctCount}/${course.questions.length} câu • CPA tích lũy mới: ${fin.cpaAfter.toFixed(2)}/4.0`;

        card.append(sub, gradeEl, detail);

        if (fin.scholarshipAward > 0) {
          const sch = document.createElement('div');
          sch.className = 'quest-reward';
          sch.textContent = `🏆 Đạt chuẩn ${fin.scholarshipName ?? 'Học bổng'}: +${fin.scholarshipAward.toLocaleString('vi-VN')}đ vào ví sinh viên!`;
          card.append(sch);
        }

        const btnRow = document.createElement('div');
        btnRow.className = 'dir-actions';
        btnRow.style.justifyContent = 'center';
        btnRow.style.marginTop = '6px';

        const backBtn = document.createElement('button');
        backBtn.type = 'button';
        backBtn.className = 'btn-secondary';
        backBtn.textContent = '← Về Bảng Điểm CPA';
        backBtn.addEventListener('click', () => {
          this.activeExam = null;
          this.renderExamBody();
        });

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'btn-primary';
        closeBtn.textContent = this.activeExam.caughtCheating ? '🏃 Chạy trốn ngay!' : 'Hoàn tất';
        closeBtn.addEventListener('click', () => this.examDialog.close('done'));

        btnRow.append(backBtn, closeBtn);
        card.append(btnRow);
        this.examBody.append(card);
        return;
      }

      // Live Timed Question Screen
      const ex = this.activeExam;
      const q = course.questions[ex.questionIndex];

      const head = document.createElement('div');
      head.className = 'exam-room-head';
      const leftInfo = document.createElement('div');
      const strongTitle = document.createElement('strong');
      strongTitle.textContent = `${course.id} • ${course.name}`;
      strongTitle.style.color = '#fef08a';
      const subStep = document.createElement('span');
      subStep.textContent = ` — Câu ${ex.questionIndex + 1}/${course.questions.length} • Đúng: ${ex.correctCount}`;
      subStep.style.color = '#cbd5e1';
      leftInfo.append(strongTitle, subStep);

      const timerPill = document.createElement('span');
      timerPill.id = 'exam-timer-pill';
      timerPill.className = `exam-timer-pill${ex.secondsLeft <= 12 ? ' is-low' : ''}`;
      timerPill.textContent = `⏱ ${ex.secondsLeft}s`;
      head.append(leftInfo, timerPill);

      const qCard = document.createElement('div');
      qCard.className = 'exam-question-card';
      const qPrompt = document.createElement('h3');
      qPrompt.textContent = q.prompt;
      qCard.append(qPrompt);

      const optsWrap = document.createElement('div');
      optsWrap.className = 'exam-options';
      const labels = ['A', 'B', 'C', 'D'];
      q.options.forEach((optText, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'exam-option-btn';
        btn.textContent = `${labels[idx]}. ${optText}`;
        const isEliminated = ex.eliminatedIndices.includes(idx);
        btn.disabled = ex.answered || isEliminated;
        if (ex.answered) {
          if (idx === q.correctIndex) btn.classList.add('is-correct');
          else if (idx === ex.selectedIdx) btn.classList.add('is-wrong');
        }
        btn.addEventListener('click', () => {
          if (!this.activeExam || this.activeExam.answered) return;
          this.activeExam.answered = true;
          this.activeExam.selectedIdx = idx;
          if (idx === q.correctIndex) {
            this.activeExam.correctCount++;
            this.activeExam.feedbackText = `✅ Chính xác! ${q.explanation}`;
          } else {
            this.activeExam.feedbackText = `❌ Chưa đúng! ${q.explanation}`;
          }
          this.renderExamBody();
        });
        optsWrap.append(btn);
      });
      qCard.append(optsWrap);

      if (ex.feedbackText) {
        const expBox = document.createElement('div');
        expBox.className = 'exam-explain-box';
        expBox.textContent = ex.feedbackText;
        qCard.append(expBox);
      }

      const lifeRow = document.createElement('div');
      lifeRow.className = 'exam-lifelines';
      const leftBtns = document.createElement('div');
      leftBtns.className = 'exam-lifelines-left';

      const fiftyBtn = document.createElement('button');
      fiftyBtn.type = 'button';
      fiftyBtn.className = 'btn-secondary';
      fiftyBtn.disabled = ex.fiftyUsed || ex.answered;
      fiftyBtn.textContent = ex.fiftyUsed ? '🎯 50/50 (Đã dùng)' : '🎯 50/50 (Loại 2 đáp án)';
      fiftyBtn.addEventListener('click', () => {
        if (!this.activeExam || this.activeExam.fiftyUsed || this.activeExam.answered) return;
        const wrongIndices = q.options.map((_, i) => i).filter((i) => i !== q.correctIndex);
        for (let i = wrongIndices.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [wrongIndices[i], wrongIndices[j]] = [wrongIndices[j], wrongIndices[i]];
        }
        this.activeExam.eliminatedIndices = wrongIndices.slice(0, 2);
        this.activeExam.fiftyUsed = true;
        this.activeExam.feedbackText = '🎯 Đã loại bỏ 2 phương án sai!';
        this.renderExamBody();
      });

      const cheatBtn = document.createElement('button');
      cheatBtn.type = 'button';
      cheatBtn.className = 'btn-secondary';
      cheatBtn.disabled = ex.cheatUsed || ex.answered;
      cheatBtn.textContent = ex.cheatUsed ? '👀 Liếc bài (Đã dùng)' : '👀 Liếc bài bàn bên (Rủi ro)';
      cheatBtn.addEventListener('click', () => {
        if (!this.activeExam || this.activeExam.cheatUsed || this.activeExam.answered) return;
        this.activeExam.cheatUsed = true;
        const safe = Math.random() < 0.55;
        if (safe) {
          this.activeExam.answered = true;
          this.activeExam.selectedIdx = q.correctIndex;
          this.activeExam.correctCount++;
          this.activeExam.feedbackText = `🤫 Liếc trộm thành công! Giám thị không để ý. ${q.explanation}`;
          this.renderExamBody();
        } else {
          this.finishCurrentExam(true);
        }
      });

      leftBtns.append(fiftyBtn, cheatBtn);
      lifeRow.append(leftBtns);

      if (ex.answered) {
        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'btn-primary';
        const isLast = ex.questionIndex >= course.questions.length - 1;
        nextBtn.textContent = isLast ? '📩 Nộp bài & Chấm điểm' : 'Câu tiếp theo →';
        nextBtn.addEventListener('click', () => {
          if (!this.activeExam) return;
          if (this.activeExam.questionIndex >= course.questions.length - 1) {
            this.finishCurrentExam(false);
          } else {
            this.activeExam.questionIndex++;
            this.activeExam.answered = false;
            this.activeExam.selectedIdx = null;
            this.activeExam.eliminatedIndices = [];
            this.activeExam.feedbackText = null;
            this.renderExamBody();
          }
        });
        lifeRow.append(nextBtn);
      }

      this.examBody.append(head, qCard, lifeRow);
      return;
    }

    // Dashboard View
    const hero = document.createElement('div');
    hero.className = 'exam-hero';
    const heroMeta = document.createElement('div');
    heroMeta.className = 'exam-hero-meta';
    const heroH2 = document.createElement('h2');
    heroH2.textContent = `Hồ sơ Học vụ • ${state.cpaSummary.standing}`;
    const heroP = document.createElement('p');
    const buffTxt = state.studyBuffActive
      ? 'Đang có buff Ôn bài (+10s thời gian làm bài)'
      : 'Gợi ý: Ngồi bàn học Tạ Quang Bửu hoặc vào đúng Tòa thi để +10s!';
    const schTxt =
      state.scholarshipTierClaimed > 0
        ? `Học bổng cao nhất đã nhận: Mức ${state.scholarshipTierClaimed}`
        : 'Đạt CPA ≥ 2.50 / 3.20 / 3.60 để nhận Học bổng 200k – 600k!';
    heroP.textContent = `Đã qua: ${state.cpaSummary.passedCount}/${EXAM_COURSES.length} môn (${state.cpaSummary.totalCreditsPassed} TC) • Kiến thức: ${state.knowledge} KT. ${buffTxt}. ${schTxt}`;
    heroMeta.append(heroH2, heroP);

    const cpaBadge = document.createElement('div');
    cpaBadge.className = 'exam-cpa-badge';
    const cpaSpan = document.createElement('span');
    cpaSpan.textContent = 'CPA Hệ 4.0';
    const cpaStrong = document.createElement('strong');
    cpaStrong.textContent = state.cpaSummary.cpa.toFixed(2);
    const cpaSmall = document.createElement('small');
    cpaSmall.textContent = `${state.cpaSummary.passedCount}/${EXAM_COURSES.length} môn đạt`;
    cpaBadge.append(cpaSpan, cpaStrong, cpaSmall);

    hero.append(heroMeta, cpaBadge);
    this.examBody.append(hero);

    const grid = document.createElement('div');
    grid.className = 'exam-course-grid';

    for (const c of EXAM_COURSES) {
      const rec = state.records[c.id];
      const card = document.createElement('div');
      card.className = `exam-course-card${rec?.passed ? ' is-passed' : ''}`;

      const head = document.createElement('div');
      head.className = 'exam-course-head';
      const titleBox = document.createElement('div');
      const titleStrong = document.createElement('strong');
      titleStrong.textContent = `${c.id} — ${c.name} (${c.credits} TC)`;
      const subRoom = document.createElement('small');
      subRoom.textContent = `📍 ${c.roomLabel} (${c.buildingName})`;
      titleBox.append(titleStrong, subRoom);

      const pill = document.createElement('span');
      pill.className = 'exam-grade-pill';
      if (rec) {
        pill.textContent = `${rec.letterGrade} (${rec.gradePoint.toFixed(1)})`;
        if (rec.gradePoint >= 3.5) pill.classList.add('is-high');
        else if (rec.passed) pill.classList.add('is-mid');
        else pill.classList.add('is-fail');
      } else {
        pill.textContent = 'Chưa thi';
      }
      head.append(titleBox, pill);

      const foot = document.createElement('div');
      foot.className = 'exam-course-foot';
      const attemptsSpan = document.createElement('span');
      attemptsSpan.textContent = rec ? `Tốt nhất: ${rec.bestCorrect}/5 (${rec.attempts} lượt)` : 'Thi lần đầu: Miễn phí';

      const actBox = document.createElement('div');
      actBox.className = 'dir-actions';

      const gpsBtn = document.createElement('button');
      gpsBtn.type = 'button';
      gpsBtn.className = 'btn-secondary';
      gpsBtn.textContent = 'GPS';
      gpsBtn.addEventListener('click', () => {
        this.scene.setGpsTarget(c.gps);
        this.examDialog.close('gps');
        this.showToast(`Đã ghim GPS tới phòng thi ${c.name} (${c.gps.name}).`, 'info');
      });

      const takeBtn = document.createElement('button');
      takeBtn.type = 'button';
      takeBtn.className = rec && rec.gradePoint >= 4.0 ? 'btn-secondary' : 'btn-primary';
      if (!rec) {
        takeBtn.textContent = 'Vào Thi';
      } else if (!rec.passed) {
        takeBtn.textContent = `Thi lại (${Math.round(c.retakeFee / 1000)}k)`;
      } else if (rec.gradePoint < 4.0) {
        takeBtn.textContent = `Cải thiện (${Math.round(c.improveFee / 1000)}k)`;
      } else {
        takeBtn.textContent = '🏆 Đã A+';
        takeBtn.disabled = true;
      }
      takeBtn.addEventListener('click', () => {
        this.startExamForCourse(c.id);
      });

      actBox.append(gpsBtn, takeBtn);
      foot.append(attemptsSpan, actBox);
      card.append(head, foot);
      grid.append(card);
    }

    this.examBody.append(grid);
  }

  public openJournal(tab?: 'quests' | 'eggs' | 'items'): void {
    if (tab) this.activeJournalTab = tab;
    this.renderJournalContent();
    if (!this.journalDialog.open) this.journalDialog.showModal();
  }

  private renderJournalContent(): void {
    const st = this.scene.getJournalState();
    const doneQuests = QUESTS.filter((q) => st.questSteps[q.id] === 999).length;
    const foundEggs = st.easterEggs.length;
    const ownedItems = st.items.length;

    document.querySelectorAll<HTMLButtonElement>('[data-journal-tab]').forEach((btn) => {
      const t = btn.dataset.journalTab as 'quests' | 'eggs' | 'items';
      btn.classList.toggle('is-active', t === this.activeJournalTab);
      if (t === 'quests') btn.textContent = `📋 Nhiệm vụ (${doneQuests}/${QUESTS.length})`;
      if (t === 'eggs') btn.textContent = `⭐ Easter Eggs (${foundEggs}/${EASTER_EGGS.length})`;
      if (t === 'items') btn.textContent = `🎒 Ba lô (${ownedItems})`;
    });

    this.journalContent.innerHTML = '';

    if (this.activeJournalTab === 'quests') {
      const catLabel = { main: 'Chính tuyến', side: 'Nhiệm vụ phụ', secret: 'Nhiệm vụ ẩn' } as const;
      const sorted = [...QUESTS].sort((a, b) => {
        const sa = st.questSteps[a.id];
        const sb = st.questSteps[b.id];
        const rank = (s: number | undefined) => (s === 999 ? 2 : s !== undefined ? 0 : 1);
        return rank(sa) - rank(sb);
      });

      for (const q of sorted) {
        const step = st.questSteps[q.id];
        const isDone = step === 999;
        const isActive = step !== undefined && !isDone;

        const card = document.createElement('div');
        card.className = `quest-card${isDone ? ' is-done' : isActive ? ' is-active' : ''}`;

        const head = document.createElement('div');
        head.className = 'quest-head';
        const title = document.createElement('strong');
        title.textContent = `${q.title} • (${catLabel[q.category]})`;
        const pill = document.createElement('span');
        pill.className = `quest-status ${isDone ? 'done' : isActive ? 'active' : 'idle'}`;
        pill.textContent = isDone ? '✓ Hoàn thành' : isActive ? `Đang làm (${step}/${q.steps.length})` : 'Chưa nhận';
        head.append(title, pill);

        const meta = document.createElement('div');
        meta.className = 'quest-meta';
        meta.textContent = `Người giao: ${q.giver}`;

        const summary = document.createElement('p');
        summary.className = 'quest-summary';
        summary.textContent = q.summary;

        card.append(head, meta, summary);

        q.steps.forEach((s) => {
          const isCur = isActive && s.step === step;
          const stepDone = isDone || (isActive && s.step < step);
          if (!isActive && !isDone && s.step > 1) return;

          const row = document.createElement('div');
          row.className = `quest-step-row${isCur ? ' is-current' : ''}`;
          const txt = document.createElement('span');
          txt.textContent = `${stepDone ? '✓' : isCur ? '▶' : '•'} Bước ${s.step}: ${s.text}`;
          row.append(txt);

          if (s.gps && !isDone) {
            const gpsBtn = document.createElement('button');
            gpsBtn.type = 'button';
            gpsBtn.className = 'btn-secondary';
            gpsBtn.textContent = 'Đặt GPS';
            gpsBtn.addEventListener('click', () => {
              this.scene.setGpsTarget(s.gps!);
              this.journalDialog.close('gps');
              this.showToast(`Đã ghim GPS tới ${s.gps!.name}.`, 'info');
            });
            row.append(gpsBtn);
          }
          card.append(row);
        });

        const reward = document.createElement('div');
        reward.className = 'quest-reward';
        reward.textContent = `🎁 Phần thưởng: ${q.rewardText}`;
        card.append(reward);
        this.journalContent.append(card);
      }
      return;
    }

    if (this.activeJournalTab === 'eggs') {
      const grid = document.createElement('div');
      grid.className = 'egg-grid';
      for (const egg of EASTER_EGGS) {
        const found = st.easterEggs.includes(egg.id);
        const card = document.createElement('div');
        card.className = `egg-card${found ? ' is-found' : ''}`;
        const title = document.createElement('div');
        title.className = 'egg-title';
        title.textContent = `${found ? egg.icon : '🔒'} ${found ? egg.title : 'Bí mật chưa khám phá'}`;
        const desc = document.createElement('div');
        desc.className = 'egg-desc';
        desc.textContent = found ? egg.story : `Gợi ý: ${egg.hint}`;
        const reward = document.createElement('div');
        reward.className = 'quest-reward';
        reward.textContent = found ? `✓ ${egg.rewardText}` : `Phần thưởng: ${egg.rewardText}`;
        card.append(title, desc, reward);
        grid.append(card);
      }
      this.journalContent.append(grid);
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'item-grid';
    const allItems = Object.values(GAME_ITEMS);
    if (st.items.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'quest-summary';
      empty.textContent =
        'Ba lô đang trống! Hãy nhặt vật phẩm phát sáng trên sân trường, mua Cá khô cho mèo ở Circle K, hoặc tìm Vở Thủ khoa trên tầng 9 Thư viện TQB.';
      this.journalContent.append(empty);
    }
    for (const item of allItems) {
      const owned = st.items.includes(item.id);
      if (!owned) continue;
      const card = document.createElement('div');
      card.className = 'item-card is-owned';
      const title = document.createElement('div');
      title.className = 'egg-title';
      title.textContent = `${item.icon} ${item.name}`;
      const desc = document.createElement('div');
      desc.className = 'egg-desc';
      desc.textContent = item.description;
      card.append(title, desc);
      grid.append(card);
    }
    if (st.items.length > 0) this.journalContent.append(grid);
  }

  public openFullMap(): void {
    if (!this.mapDialog.open) {
      this.mapDialog.showModal();
    }
    this.renderFullMapCanvas();
  }

  private getMapTransform(): { baseScale: number; ox: number; oy: number; totalScale: number } {
    const cw = this.fullMapCanvas.width;
    const ch = this.fullMapCanvas.height;
    const data = this.scene.mapData;
    const baseScale = Math.min((cw - 24) / data.meta.width, (ch - 24) / data.meta.height);
    const totalScale = baseScale * this.mapZoom;
    const ox = (cw - data.meta.width * totalScale) / 2 + this.mapPanX;
    const oy = (ch - data.meta.height * totalScale) / 2 + this.mapPanY;
    return { baseScale, ox, oy, totalScale };
  }

  private zoomMapBy(factor: number, anchorX?: number, anchorY?: number): void {
    const cw = this.fullMapCanvas.width;
    const ch = this.fullMapCanvas.height;
    const ax = anchorX ?? cw / 2;
    const ay = anchorY ?? ch / 2;

    const before = this.getMapTransform();
    const worldX = (ax - before.ox) / before.totalScale;
    const worldY = (ay - before.oy) / before.totalScale;

    this.mapZoom = Math.min(5.5, Math.max(0.8, this.mapZoom * factor));
    const after = this.getMapTransform();

    // Adjust pan so the world coordinate under anchor stays fixed
    const newOx = ax - worldX * after.totalScale;
    const newOy = ay - worldY * after.totalScale;
    const centeredOx = (cw - this.scene.mapData.meta.width * after.totalScale) / 2;
    const centeredOy = (ch - this.scene.mapData.meta.height * after.totalScale) / 2;
    this.mapPanX = newOx - centeredOx;
    this.mapPanY = newOy - centeredOy;

    this.mapZoomLabel.textContent = `${Math.round(this.mapZoom * 100)}%`;
    this.renderFullMapCanvas();
  }

  private resetMapView(): void {
    this.mapZoom = 1;
    this.mapPanX = 0;
    this.mapPanY = 0;
    this.mapZoomLabel.textContent = '100%';
    this.renderFullMapCanvas();
  }

  private handleMapClick(canvasX: number, canvasY: number): void {
    const { ox, oy, totalScale } = this.getMapTransform();
    const wx = (canvasX - ox) / totalScale;
    const wy = (canvasY - oy) / totalScale;

    let best: BuildingFeature | null = null;
    let bestDist = 260 / Math.max(1, this.mapZoom);
    for (const b of this.scene.mapData.buildings) {
      const [minX, minY, maxX, maxY] = b.bounds;
      if (wx >= minX - 24 && wx <= maxX + 24 && wy >= minY - 24 && wy <= maxY + 24) {
        best = b;
        break;
      }
      const d = Math.hypot(wx - b.center[0], wy - b.center[1]);
      if (d < bestDist) {
        bestDist = d;
        best = b;
      }
    }

    if (best) {
      this.selectedMapBuilding = best;
      this.mapSelectedName.textContent = best.name;
      if (best.enterableId) {
        const def = getBuildingInterior(best.enterableId);
        this.mapSelectedSub.textContent = `${def.maxFloor} tầng • ${def.hasElevators ? 'Thang máy + Thang bộ' : 'Thang bộ'} • Có NPC bên trong`;
      } else {
        this.mapSelectedSub.textContent = `${best.levels} tầng • Khuôn viên thực tế HUST`;
      }
      this.mapSelectedBar.hidden = false;
      this.renderFullMapCanvas();
    }
  }

  private renderFullMapCanvas(): void {
    const ctx = this.fullMapCanvas.getContext('2d');
    if (!ctx) return;
    const cw = this.fullMapCanvas.width;
    const ch = this.fullMapCanvas.height;
    const data = this.scene.mapData;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, cw, ch);

    const { ox, oy, totalScale } = this.getMapTransform();
    this.mapZoomLabel.textContent = `${Math.round(this.mapZoom * 100)}%`;

    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(totalScale, totalScale);

    // Campus green core & park highlight (Main Campus + East KTX/Sports Complex)
    ctx.fillStyle = '#1b3526';
    ctx.fillRect(774, 332, 1966, 2280);
    ctx.fillRect(2920, 332, 1620, 2855);
    for (const l of data.leisures) {
      ctx.fillStyle = l.kind === 'stadium' ? '#2d6a4f' : '#1f442c';
      ctx.beginPath();
      l.polygon.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();
    }

    // Waters (Hồ Tiền)
    ctx.fillStyle = '#38bdf8';
    for (const w of data.waters) {
      ctx.beginPath();
      w.polygon.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();
    }

    // Roads
    for (const r of data.roads) {
      if (r.highway === 'footway' || r.highway === 'path') continue;
      ctx.strokeStyle = r.highway === 'primary' ? '#94a3b8' : r.highway === 'secondary' ? '#64748b' : '#475569';
      ctx.lineWidth = r.highway === 'primary' ? 110 : r.highway === 'secondary' ? 84 : 42;
      ctx.beginPath();
      r.points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
    }

    // Buildings
    for (const b of data.buildings) {
      const isSelected = this.selectedMapBuilding?.id === b.id;
      const isFlagship = ['tqb', 'd3_d5', 'c7', 'b9', 'c1', 'phu_ky'].includes(b.enterableId ?? '');
      ctx.fillStyle = isSelected
        ? '#fef08a'
        : isFlagship
          ? '#f59e0b'
          : b.category === 'hospital'
            ? '#60a5fa'
            : b.category === 'academic' || b.category === 'library'
              ? '#eab308'
              : '#cbd5e1';
      ctx.beginPath();
      b.polygon.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.fill();
      if (isSelected) {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 22 / this.mapZoom;
        ctx.stroke();
      }
    }

    // Crisp Vietnamese labels scaled against current mapZoom with collision culling
    const fontPx = Math.round(78 / Math.pow(this.mapZoom, 0.72));
    ctx.font = `700 ${fontPx}px "Be Vietnam Pro", "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    const placedBoxes: Array<{ x0: number; y0: number; x1: number; y1: number }> = [];
    const tryDrawMapLabel = (label: string, lx: number, ly: number, color = '#fef08a', force = false) => {
      const lw = ctx.measureText(label).width + 16;
      const lh = fontPx + 10;
      const box = { x0: lx - lw / 2, y0: ly - lh / 2, x1: lx + lw / 2, y1: ly + lh / 2 };
      if (!force) {
        for (const p of placedBoxes) {
          if (box.x0 < p.x1 && box.x1 > p.x0 && box.y0 < p.y1 && box.y1 > p.y0) {
            return;
          }
        }
      }
      placedBoxes.push(box);
      ctx.fillStyle = '#020617';
      ctx.fillText(label, lx + 4, ly + 4);
      ctx.fillStyle = color;
      ctx.fillText(label, lx, ly);
    };

    const getShortMapLabel = (name: string): string => {
      const base = name.split('(')[0].split('—')[0].trim();
      if (this.mapZoom >= 1.6) return base;
      if (base.includes('Thư viện Tạ Quang Bửu')) return 'Thư viện TQB';
      if (base.includes('Tòa nhà C1')) return 'Nhà C1';
      if (base.includes('Tòa nhà C2')) return 'Nhà C2';
      if (base.includes('Tòa nhà C7')) return 'Nhà C7';
      if (base.includes('Giảng đường D3')) return 'D3';
      if (base.includes('Giảng đường D5')) return 'D5';
      if (base.includes('Dãy nối D3-5')) return 'D3-5';
      if (base.includes('Giảng đường ')) return base.replace('Giảng đường ', '');
      if (base.includes('Nhà B1')) return 'Nhà B1 (SoICT)';
      if (base.includes('Highlands Coffee Bách Khoa')) return 'Highlands';
      if (base.includes('Highlands Coffee Lê Thanh Nghị')) return 'Highlands LTN';
      if (base.includes('ADCBook')) return 'ADCBook';
      if (base.includes('Billiards Phú Kỳ')) return 'Billiards Phú Kỳ';
      if (base.includes('Ký túc xá ')) return base.replace('Ký túc xá ', 'KTX ');
      if (base.includes('ĐH Xây dựng') && base.includes('H1')) return 'ĐH Xây dựng H1';
      if (base.includes('Khoa Khám bệnh')) return 'BV Bạch Mai';
      if (base.includes('Bể bơi')) return 'Bể bơi BK';
      if (base.includes('Nhà thi đấu')) return 'Nhà thi đấu';
      if (base.includes('Nhà TC')) return 'Nhà TC';
      return base;
    };

    const mapPriorityNames = [
      'Thư viện Tạ Quang Bửu', 'Tòa nhà C1', 'Tòa nhà C7', 'Giảng đường D3', 'Giảng đường D5',
      'KTX B9', 'Nhà B1', 'Billiards Phú Kỳ', 'Highlands Coffee Bách Khoa', 'ADCBook',
      'Bể bơi', 'Nhà thi đấu', 'Nhà TC', 'Nhà C3', 'Nhà C5', 'Nhà C10', 'Giảng đường D8',
      'Giảng đường D9', 'Nhà H1', 'Khoa Khám bệnh', 'Trung tâm Việt Đức', 'Ký túc xá B7', 'KTX B8',
    ];
    for (const lm of data.waters) {
      tryDrawMapLabel('Hồ Tiền', lm.center[0], lm.center[1], '#e0f2fe', true);
    }
    const svd = data.leisures.find((l) => l.id === 9101);
    if (svd) {
      tryDrawMapLabel('Sân vận động Bách Khoa', svd.center[0], svd.center[1], '#bbf7d0', true);
    }

    const sortedBuildings = [...data.buildings].sort((a, b) => {
      const pa = mapPriorityNames.some((kw) => a.name.includes(kw)) ? 0 : 1;
      const pb = mapPriorityNames.some((kw) => b.name.includes(kw)) ? 0 : 1;
      return pa - pb;
    });
    for (const b of sortedBuildings) {
      if (!b.enterableId || b.entranceId === 'mid_d35') continue;
      const isMajor = mapPriorityNames.some((kw) => b.name.includes(kw));
      if (!isMajor && this.mapZoom < 1.8) continue;
      tryDrawMapLabel(getShortMapLabel(b.name), b.center[0], b.center[1] - 10, '#fef08a', false);
    }

    // Player marker
    if (this.lastSnapshot) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(this.lastSnapshot.playerX, this.lastSnapshot.playerY, 90 / Math.sqrt(this.mapZoom), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 26 / Math.sqrt(this.mapZoom);
      ctx.stroke();
    }

    ctx.restore();
  }
}
