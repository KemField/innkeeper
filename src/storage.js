// Perzisztens meta-haladás (Hírnév, 3 füles Képességfa, fizikai kocsma-felújítások és tutorial állapot)
import { SKILL_TREE_NODES } from './config.js';

const STORAGE_KEY = 'innkeeper_roguelite_v4';

const DEFAULT_SAVE = {
  hirnev: 0,
  tutorialDone: false,
  discoveredGuests: ['melos', 'holgy'],
  skills: {
    // 1. FÜL: Söntés és Arzenál (5 oszlop + 6 szinergia-híd)
    sor_t1: 0,
    sor_t2: 0,
    sor_t3: 0,
    sor_t4: 0,
    sta_t1: 0,
    sta_t2: 0,
    sta_t3: 0,
    sta_t4: 0,
    pal_t1: 0,
    pal_t2: 0,
    pal_t3: 0,
    pal_t4: 0,
    kok_t1: 0,
    kok_t2: 0,
    kok_t3: 0,
    kok_t4: 0,
    rum_t1: 0,
    rum_t2: 0,
    rum_t3: 0,
    rum_t4: 0,
    syn_okos_tuzeles: 0,
    syn_ugyetlen_dako: 0,
    syn_kovalygo_celozgatas: 0,
    syn_harsany_nota: 0,
    syn_fenyuzo_dicsekves: 0,
    syn_tengeralattjaro: 0,

    // 2. FÜL: Kocsma Felújítása (0 = lepukkant kezdőállapot!)
    padloDeszkak: 0,
    csillarok: 0,
    asztalok: 0,
    sontespult: 0,
    kandallo: 0,
    unlockVip: 0,
    unlockCellar: 0,

    // 3. FÜL: Kocsmáros és Házirend
    furgeLeptek: 0,
    hazigazdaAura: 0,
    batoritoKialtas: 0,
    hazAjandekaPlus: 0,
    zaroraKolompPlus: 0,
    oriashordoPlus: 0,
  },
  bestWave: 0,
  bestDay: 0,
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

  markGuestDiscovered(guestId) {
    if (!this.data.discoveredGuests) this.data.discoveredGuests = [];
    if (!this.data.discoveredGuests.includes(guestId)) {
      this.data.discoveredGuests.push(guestId);
      this.save();
    }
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
    if (towerId === 'sorcsap') return true; // Alap kezdő torony: Sörágyú
    const map = {
      rendeles: 'sta_t1',
      darts: 'sta_t2',
      biliard: 'sta_t3',
      palinka: 'pal_t1',
      koktel: 'kok_t1',
      rum: 'rum_t1',
    };
    const reqSkill = map[towerId];
    return reqSkill ? this.getSkillRank(reqSkill) > 0 : false;
  }

  isAbilityUnlocked(abilityId) {
    const map = {
      hazAjandeka: 'hazAjandekaPlus',
      zaroraKolomp: 'zaroraKolompPlus',
      oriashordo: 'oriashordoPlus',
    };
    const reqSkill = map[abilityId];
    return reqSkill ? this.getSkillRank(reqSkill) > 0 : false;
  }

  getMaxTowerLevel(towerId) {
    if (towerId === 'sorcsap') {
      if (this.getSkillRank('sor_t4') > 0) return 3;
      if (this.getSkillRank('sor_t2') > 0) return 2;
      return 1;
    }
    if (towerId === 'palinka') {
      if (this.getSkillRank('pal_t4') > 0) return 3;
      if (this.getSkillRank('pal_t2') > 0) return 2;
      return 1;
    }
    if (towerId === 'koktel') {
      if (this.getSkillRank('kok_t4') > 0) return 3;
      if (this.getSkillRank('kok_t2') > 0) return 2;
      return 1;
    }
    if (towerId === 'rum') {
      if (this.getSkillRank('rum_t4') > 0) return 3;
      if (this.getSkillRank('rum_t2') > 0) return 2;
      return 1;
    }
    return 3;
  }

  hasAnyAffordableSkill() {
    return SKILL_TREE_NODES.some((n) => this.canBuySkill(n.id));
  }

  hasAnyAffordableCorkboardSkill() {
    return SKILL_TREE_NODES.some(
      (n) => (n.branch === 'arsenal' || n.branch === 'synergy' || n.branch === 'tavern') && this.canBuySkill(n.id)
    );
  }

  hasAnyAffordableHandbookSkill() {
    return SKILL_TREE_NODES.some((n) => n.branch === 'bartender' && this.canBuySkill(n.id));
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

  getCompletedDays() {
    return this.data.runsPlayed || 0;
  }

  getCurrentDay() {
    return (this.data.runsPlayed || 0) + 1;
  }

  recordRunStats(dayNum, served, survived = false) {
    this.data.runsPlayed += 1;
    this.data.totalServed += served;
    if (survived && dayNum > (this.data.bestDay || 0)) {
      this.data.bestDay = dayNum;
    }
    if (dayNum > (this.data.bestWave || 0)) {
      this.data.bestWave = dayNum;
    }
    this.save();
  }

  getBonuses() {
    const s = this.data.skills;
    const floorRank = s.padloDeszkak || 0;
    const chandRank = s.csillarok || 0;
    const tableRank = s.asztalok || 0;
    const barRank = s.sontespult || 0;
    const hasFireplace = (s.kandallo || 0) > 0;

    const speedRank = s.furgeLeptek || 0;
    const auraRank = s.hazigazdaAura || 0;
    const rallyRank = s.batoritoKialtas || 0;

    // 1. rang feloldja az aktív képességet, a 2–3. rang adja a '+' erősítéseket!
    const hazPlus = Math.max(0, (s.hazAjandekaPlus || 0) - 1);
    const bellPlus = Math.max(0, (s.zaroraKolompPlus || 0) - 1);
    const barrelPlus = Math.max(0, (s.oriashordoPlus || 0) - 1);

    const globalRangeMult = 1 + chandRank * 0.15; // Csillárok I–II: +15% / +30% hatótáv minden toronynak!
    const renovationCount =
      floorRank + chandRank + tableRank + barRank + (hasFireplace ? 1 : 0) + (s.unlockVip ? 1 : 0) + (s.unlockCellar ? 1 : 0);

    return {
      // Kocsma felújítások (2. fül)
      floorRank,
      chandRank,
      tableRank,
      barRank,
      hasFireplace,
      fireplaceSlowMult: hasFireplace ? 0.85 : 1.0, // Kandalló: 15% lassítás minden benti vendégre!
      maxTavernHp: 10 + barRank * 5, // Söntéspult: 10 → 15 → 20 Türelem!
      maxPatience: 10 + barRank * 5,
      renovationCount,

      startingGold: 220 + tableRank * 25,
      goldRewardMult: 1 + tableRank * 0.15,
      globalRangeMult,

      // 1. fül: Italtorony és állomás bónuszok
      drinkPotency: {
        sor: 1 + (s.sor_t1 ? 0.2 : 0) + (s.sor_t4 ? 0.25 : 0),
        palinka: 1 + (s.pal_t1 ? 0.2 : 0) + (s.pal_t3 ? 0.18 : 0),
        koktel: 1 + (s.kok_t1 ? 0.2 : 0) + (s.kok_t3 ? 0.2 : 0) + (s.kok_t4 ? 0.3 : 0),
        rum: 1 + (s.rum_t1 ? 0.25 : 0) + (s.rum_t3 ? 0.2 : 0),
      },
      fireRateMult: {
        sor: 1 + (s.sor_t2 ? 0.15 : 0) + (s.sor_t3 ? 0.2 : 0),
        palinka: 1 + (s.pal_t2 ? 0.18 : 0),
        koktel: 1 + (s.kok_t3 ? 0.2 : 0),
        rum: 1 + (s.rum_t2 ? 0.15 : 0),
      },
      rangeMult: {
        sor: (1 + (s.sor_t3 ? 0.15 : 0)) * globalRangeMult,
        palinka: globalRangeMult,
        koktel: globalRangeMult,
        rum: (1 + (s.rum_t2 ? 0.15 : 0)) * globalRangeMult,
        rendeles: (1 + (s.sta_t1 ? 0.22 : 0) + (s.sta_t4 ? 0.2 : 0)) * globalRangeMult,
        station: (1 + (s.sta_t4 ? 0.2 : 0)) * globalRangeMult,
      },
      koktelSplashMult: 1 + (s.kok_t2 ? 0.25 : 0),
      palinkaSplash: (s.pal_t4 || 0) > 0,
      rumSlows: (s.rum_t4 || 0) > 0,
      stationScanBonusAdd: s.sta_t1 ? 0.15 : 0,
      dartsHoldBonus: s.sta_t2 ? 1.2 : 0,
      biliardHoldBonus: s.sta_t3 ? 1.5 : 0,
      biliardExtraSlot: s.sta_t3 ? 1 : 0,
      heldDamageMult: s.sta_t4 ? 1.1 : 1.0,

      // 6 Szinergia-híd flag
      synOkosTuzeles: (s.syn_okos_tuzeles || 0) > 0,
      synUgyetlenDako: (s.syn_ugyetlen_dako || 0) > 0,
      synKovalygoCelozgatas: (s.syn_kovalygo_celozgatas || 0) > 0,
      synHarsanyNota: (s.syn_harsany_nota || 0) > 0,
      synFenyuzoDicsekves: (s.syn_fenyuzo_dicsekves || 0) > 0,
      synTengeralattjaro: (s.syn_tengeralattjaro || 0) > 0,

      // 3. fül: Kocsmáros és Házirend
      playerSpeedMult: 1 + speedRank * 0.15,
      auraRadius: 4.2 + auraRank * 0.85,
      auraReloadBoost: 1.2 + auraRank * 0.15, // +20% alap, +35% / +50% / +65%
      rallyStationMult: 1 + rallyRank * 0.5, // Bátorító kiáltás: +50% / +100% állomás gyorsítás!
      cooldownMultiplier: 1.0, // általános alap (egyedi képesség-szorzók alább)
      abilityCooldownMult: {
        hazAjandeka: Math.max(0.55, 1 - hazPlus * 0.18),
        zaroraKolomp: Math.max(0.65, 1 - bellPlus * 0.12),
        oriashordo: Math.max(0.65, 1 - barrelPlus * 0.12),
      },
      hazVolleyMult: 1 + hazPlus * 0.45,
      hazVolleyCrit: hazPlus > 0,
      bellKnockbackMult: 1 + bellPlus * 0.35,
      bellExtraStun: bellPlus * 1.5, // +1.5s / +3.0s extra bénítás (2s+ stun!)
      barrelWidthMult: 1 + barrelPlus * 0.35,
      barrelFoamTrail: barrelPlus > 0,
      barrelFoamDuration: 4.5 + barrelPlus * 2.5,

      // Szobák
      unlockCellar: (s.unlockCellar || 0) > 0,
      unlockVip: (s.unlockVip || 0) > 0,
    };
  }
}
