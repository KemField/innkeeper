// Inn keeper — Belépési pont
import { SoundFX } from './audio.js';
import { TavernGame } from './game.js';
import { MetaStorage } from './storage.js';
import { TavernUI } from './ui.js';

const storage = new MetaStorage();
const sfx = new SoundFX();
const ui = new TavernUI(storage, sfx);
const canvas = document.getElementById('game-canvas');

const game = new TavernGame(canvas, storage, sfx, {
  onStateChange: () => ui.refreshHUD(),
  onSelectBuild: (typeId) => ui.setSelectedBuild(typeId),
  onSelectTower: (tower) => ui.showInspector(tower),
  onAbilityTick: (cds) => ui.updateAbilities(cds),
  onUpdateGuestBars: (items) => ui.updateGuestBars(items),
  onFloatingText: (x, y, z, text, kind) => ui.spawnFloatingText(x, y, z, text, kind),
  onBanner: (text, style) => ui.showBanner(text, style),
  onUpstairsEntered: (info) => ui.showUpstairsBedroom(info),
  onUpstairsAction: (actionId) => ui.handleUpstairsAction(actionId),
  onBankruptcy: (info) => ui.showBankruptcyModal(info),
  onOpenSlotMachine: () => ui.openSlotMachine(),
  onWorldOverlayTick: () => ui.updateWorldOverlays(),
  onTutorialEvent: (ev, payload) => ui.handleTutorialEvent(ev, payload),
  onTutorialTick: () => ui.updateTutorialSpotlight(),
});

ui.attachGame(game);

// Debug / tesztelési hozzáférés fejlesztéshez (nem zavarja a játékmenetet)
window.__kocsmaGame = game;
window.__kocsmaStorage = storage;
