// Perzisztens Beállítások kezelő (Grafika, Hang, UI, Játékmenet, Irányítás, Nyelv)
import { setLanguage } from './i18n.js';

const SETTINGS_KEY = 'innkeeper_settings_v1';

export const DEFAULT_KEYBINDS = {
  moveUp: 'KeyW',
  moveDown: 'KeyS',
  moveLeft: 'KeyA',
  moveRight: 'KeyD',
  interact: 'KeyE',
  pause: 'Space',
  overview: 'KeyF',
  camFollow: 'KeyC',
  ability1: 'Digit1',
  ability2: 'Digit2',
  ability3: 'Digit3',
  speedCycle: 'KeyQ',
  openBank: 'KeyB',
  openGuests: 'KeyG',
};

export const KEYBIND_ORDER = [
  'moveUp',
  'moveDown',
  'moveLeft',
  'moveRight',
  'interact',
  'pause',
  'overview',
  'camFollow',
  'speedCycle',
  'openBank',
  'openGuests',
  'ability1',
  'ability2',
  'ability3',
];

export const DEFAULT_SETTINGS = {
  language: 'hu', // 'hu' | 'en'
  // Játékmenet
  autoPauseOnBlur: true,
  lowRepAutoPause: 0, // 0 | 5 | 10
  confirmSellTier3: true,
  rememberSpeed: true,
  lastSpeed: 1,
  continuousBuild: false,
  // Grafika
  qualityPreset: 'medium', // 'low' | 'medium' | 'high' | 'custom'
  pixelRatio: 1.0, // 0.75 | 1.0 | 1.25 | 1.5
  shadows: 'low', // 'off' | 'low' | 'high'
  particles: 'normal', // 'low' | 'normal' | 'high'
  screenShake: 'mild', // 'off' | 'mild' | 'full'
  showFps: false,
  // Hang
  muted: false,
  masterVolume: 0.85,
  combatVolume: 0.9,
  uiVolume: 0.85,
  alertVolume: 0.95,
  muteInBackground: true,
  // UI
  hudScale: 1.0, // 0.85 | 1.0 | 1.15
  floatingTextMode: 'all', // 'all' | 'important' | 'off'
  showInsults: true,
  rangeRingsMode: 'selected', // 'selected' | 'build' | 'always'
  guestBarsMode: 'always', // 'always' | 'damaged'
  skillDetailsMode: 'collapsed', // 'collapsed' | 'expanded'
  highContrast: false,
  // Irányítás
  panSensitivity: 1.0, // 0.5..2.0
  zoomSpeed: 1.0, // 0.5..2.0
  invertZoom: false,
  defaultCameraFollow: false,
  keybinds: { ...DEFAULT_KEYBINDS },
};

export const QUALITY_PRESETS = {
  low: { pixelRatio: 0.75, shadows: 'off', particles: 'low', screenShake: 'off' },
  medium: { pixelRatio: 1.0, shadows: 'low', particles: 'normal', screenShake: 'mild' },
  high: { pixelRatio: 1.5, shadows: 'high', particles: 'high', screenShake: 'full' },
};

export function formatKeyCode(code, lang = 'hu') {
  if (!code) return '—';
  if (code === 'Space') return lang === 'en' ? 'Space' : 'Szóköz';
  if (code === 'Tab') return 'Tab';
  if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
  if (code === 'ControlLeft' || code === 'ControlRight') return 'Ctrl';
  if (code === 'ArrowUp') return '↑';
  if (code === 'ArrowDown') return '↓';
  if (code === 'ArrowLeft') return '←';
  if (code === 'ArrowRight') return '→';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  return code;
}

export class SettingsStore {
  constructor() {
    this.listeners = new Set();
    this.data = this.load();
    setLanguage(this.data.language);
  }

  load() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return this.cloneDefaults();
      const parsed = JSON.parse(raw);
      return {
        ...this.cloneDefaults(),
        ...parsed,
        keybinds: { ...DEFAULT_KEYBINDS, ...(parsed.keybinds || {}) },
      };
    } catch {
      return this.cloneDefaults();
    }
  }

  cloneDefaults() {
    return { ...DEFAULT_SETTINGS, keybinds: { ...DEFAULT_KEYBINDS } };
  }

  save() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage quota errors
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify(changedKey = '*') {
    for (const fn of this.listeners) {
      try {
        fn(this.data, changedKey);
      } catch {
        // ignore listener error
      }
    }
  }

  get(key) {
    return this.data[key];
  }

  getKeybind(action) {
    return this.data.keybinds?.[action] || DEFAULT_KEYBINDS[action];
  }

  set(key, value) {
    this.data[key] = value;
    if (key === 'language') {
      setLanguage(value);
    }
    if (key === 'pixelRatio' || key === 'shadows' || key === 'particles' || key === 'screenShake') {
      this.syncPresetTag();
    }
    this.save();
    this.notify(key);
  }

  syncPresetTag() {
    for (const [name, p] of Object.entries(QUALITY_PRESETS)) {
      if (
        Number(this.data.pixelRatio) === p.pixelRatio &&
        this.data.shadows === p.shadows &&
        this.data.particles === p.particles &&
        this.data.screenShake === p.screenShake
      ) {
        this.data.qualityPreset = name;
        return;
      }
    }
    this.data.qualityPreset = 'custom';
  }

  applyQualityPreset(preset) {
    const p = QUALITY_PRESETS[preset];
    if (!p) return;
    this.data.qualityPreset = preset;
    this.data.pixelRatio = p.pixelRatio;
    this.data.shadows = p.shadows;
    this.data.particles = p.particles;
    this.data.screenShake = p.screenShake;
    this.save();
    this.notify('qualityPreset');
  }

  setKeybind(action, code) {
    if (!DEFAULT_KEYBINDS[action] || !code) return;
    if (!this.data.keybinds) this.data.keybinds = { ...DEFAULT_KEYBINDS };
    // Ha másik akcióhoz már hozzá volt rendelve ugyanez a billentyű, cseréljük fel őket
    const prevCode = this.data.keybinds[action];
    for (const [otherAction, otherCode] of Object.entries(this.data.keybinds)) {
      if (otherAction !== action && otherCode === code) {
        this.data.keybinds[otherAction] = prevCode;
      }
    }
    this.data.keybinds[action] = code;
    this.save();
    this.notify('keybinds');
  }

  resetKeybinds() {
    this.data.keybinds = { ...DEFAULT_KEYBINDS };
    this.save();
    this.notify('keybinds');
  }

  resetAll() {
    const keepLang = this.data.language;
    this.data = this.cloneDefaults();
    this.data.language = keepLang;
    setLanguage(this.data.language);
    this.save();
    this.notify('*');
  }
}
