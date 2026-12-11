// Perzisztens meta-haladás (Hírnév, Képességfa, torony feloldások és tutorial állapot)
import { SKILL_TREE_NODES } from './config.js';

const STORAGE_KEY = 'kocsmavedelem_utolso_hordo_v2';

const DEFAULT_SAVE = {
  hirnev: 0,
  tutorialDone: false,
  skills: {
    // Sörágyú fejlesztési szintek feloldása (induláskor csak 1. szintű!)
    unlockSorLv2: 0,
    unlockSorLv3: 0,
    // Új tornyok és állomások feloldása (induláskor csak a Sörágyú aktív!)
    unlockPalinka: 0,
    unlockKoktel: 0,
    unlockKoktelLv2: 0,
    unlockKoktelLv3: 0,
    unlockRum: 0,
    unlockRendeles: 0,
    unlockDarts: 0,
    unlockBiliard: 0,
    // Statisztika erősítések
    startingGold: 0,
    sorPotency: 0,
    palinkaPotency: 0,
    koktelPotency: 0,
    rumPotency: 0,
    abilityCooldown: 0,
    // Szobák feloldása
    unlockCellar: 0,
    unlockVip: 0,
  },
  bestWave: 0,
  totalServed: 0,
  runsPlayed: 0,
};

export class MetaStorage {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_SAVE),
        ...parsed,
        skills: {
          ...structuredClone(DEFAULT_SAVE.skills),
          ...(parsed.skills || {}),
        },
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // ignore
    }
  }

  resetAll() {
    this.data = structuredClone(DEFAULT_SAVE);
    this.save();
  }

  isTutorialDone() {
    return !!this.data.tutorialDone;
  }

  setTutorialDone(val = true) {
    this.data.tutorialDone = !!val;
    this.save();
  }

  getHirnev() {
    return this.data.hirnev;
  }

  addHirnev(amount) {
    this.data.hirnev = Math.max(0, Math.round(this.data.hirnev + amount));
    this.save();
  }

  getSkillRank(id) {
    return this.data.skills[id] || 0;
  }

  isTowerUnlocked(towerId) {
    if (towerId === 'sorcsap') return true; // Alap torony: mindig elérhető!
    const map = {
      palinka: 'unlockPalinka',
      koktel: 'unlockKoktel',
      rum: 'unlockRum',
      rendeles: 'unlockRendeles',
      darts: 'unlockDarts',
      biliard: 'unlockBiliard',
    };
    const skillId = map[towerId];
    return skillId ? this.getSkillRank(skillId) > 0 : false;
  }

  getMaxTowerLevel(towerId) {
    if (towerId === 'sorcsap') {
      if (this.getSkillRank('unlockSorLv3') > 0) return 3;
      if (this.getSkillRank('unlockSorLv2') > 0) return 2;
      return 1;
    }
    if (towerId === 'koktel') {
      if (this.getSkillRank('unlockKoktelLv3') > 0) return 3;
      if (this.getSkillRank('unlockKoktelLv2') > 0) return 2;
      return 1;
    }
    return 3;
  }

  hasAnyAffordableSkill() {
    return SKILL_TREE_NODES.some((n) => this.canBuySkill(n.id));
  }

  getSkillCost(id) {
    const node = SKILL_TREE_NODES.find((n) => n.id === id);
    if (!node) return Infinity;
    const rank = this.getSkillRank(id);
    if (rank >= node.maxRank) return Infinity;
    return node.baseCost + rank * node.costStep;
  }

  canBuySkill(id) {
    const node = SKILL_TREE_NODES.find((n) => n.id === id);
    if (!node) return false;
    const rank = this.getSkillRank(id);
    if (rank >= node.maxRank) return false;
    for (const reqId of node.requires) {
      if (this.getSkillRank(reqId) <= 0) return false;
    }
    return this.data.hirnev >= this.getSkillCost(id);
  }

  buySkill(id) {
    if (!this.canBuySkill(id)) return false;
    const cost = this.getSkillCost(id);
    this.data.hirnev -= cost;
    this.data.skills[id] = (this.data.skills[id] || 0) + 1;
    this.save();
    return true;
  }

  recordRunStats(wave, served) {
    this.data.runsPlayed += 1;
    this.data.totalServed += served;
    if (wave > this.data.bestWave) {
      this.data.bestWave = wave;
    }
    this.save();
  }

  getBonuses() {
    const s = this.data.skills;
    return {
      startingGold: 160 + (s.startingGold || 0) * 35, // 160g = 3 Sörcsap-vető vagy fejlesztés induláskor!
      drinkPotency: {
        sor: 1 + (s.sorPotency || 0) * 0.15,
        palinka: 1 + (s.palinkaPotency || 0) * 0.15,
        koktel: 1 + (s.koktelPotency || 0) * 0.15,
        rum: 1 + (s.rumPotency || 0) * 0.15,
      },
      cooldownMultiplier: Math.max(0.55, 1 - (s.abilityCooldown || 0) * 0.08),
      unlockCellar: (s.unlockCellar || 0) > 0,
      unlockVip: (s.unlockVip || 0) > 0,
    };
  }
}
