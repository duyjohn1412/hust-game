import Phaser from 'phaser';
import './style.css';
import { HustWorldScene } from './scenes/HustWorldScene';
import { HudController } from './ui/HudController';

const hud = new HudController();
const worldScene = new HustWorldScene();

worldScene.setCallbacks({
  onStateChange: (snap) => hud.updateSnapshot(snap),
  onPromptChange: (prompt) => hud.setPrompt(prompt),
  onToast: (msg, tone) => hud.showToast(msg, tone),
  onOpenElevator: (cabin) => hud.openElevatorModal(cabin),
  onOpenQrGate: () => hud.openQrGateModal(),
  onOpenFullMap: () => hud.openFullMap(),
  onOpenDialogue: (npc) => hud.openDialogue(npc),
  onOpenPlaceInfo: (info) => hud.openPlaceInfo(info),
  onOpenPoolGame: (config) => hud.openPoolModal(config),
  onOpenJournal: () => hud.openJournal(),
  onOpenPhone: () => hud.openPhone(),
  onOpenExam: (courseId) => hud.openExamModal(courseId),
  onMissionBanner: (payload) => hud.showMissionBanner(payload),
  getMinimapCanvas: () => hud.getMinimapCanvas(),
});

hud.attachScene(worldScene);

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-root',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#1e293b',
  pixelArt: true,
  antialias: false,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [worldScene],
});
