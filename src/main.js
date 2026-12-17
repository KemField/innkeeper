// Inn keeper — Belépési pont
import { SoundFX } from './audio.js';
import { TavernGame } from './game.js';
import { SettingsStore } from './settings.js';
import { MetaStorage } from './storage.js';
import { TavernUI } from './ui.js';

const settings = new SettingsStore();
const storage = new MetaStorage();
const sfx = new SoundFX();
sfx.applySettings(settings.data);

const ui = new TavernUI(storage, sfx, settings);
const canvas = document.getElementById('game-canvas');

const game = new TavernGame(
  canvas,
  storage,
  sfx,
  {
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
    onOpenBank: () => ui.openBankModal(),
    onOpenGuests: () => ui.openGuestList(),
    onFpsTick: (fps) => ui.updateFpsDisplay(fps),
    onWorldOverlayTick: () => ui.updateWorldOverlays(),
    onTutorialEvent: (ev, payload) => ui.handleTutorialEvent(ev, payload),
    onTutorialTick: () => ui.updateTutorialSpotlight(),
  },
  settings
);

ui.attachGame(game);
game.applySettings(settings.data);
ui.applySettings(settings.data);

settings.subscribe((data, changedKey) => {
  sfx.applySettings(data);
  game.applySettings(data, changedKey);
  ui.applySettings(data, changedKey);
});
