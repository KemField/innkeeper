// Perzisztens meta-haladás (Hírnév, 3 füles Képességfa, fizikai kocsma-felújítások és tutorial állapot)
import { SKILL_TREE_NODES, SLOT_BUFFS, STARTING_HIRNEV, getSlotSpinCost } from './config.js';

const STORAGE_KEY = 'innkeeper_roguelite_v4';

const DEFAULT_SAVE = {
  hirnev: STARTING_HIRNEV,
  reputationLifeMigrated: true,
  tutorialDone: false,
  // Csak azok a vendégek kerülnek be a Vendéglistába, akikkel már találkoztál a kocsmában!
  discoveredGuests: [],
  // Csak azok a gyengeségek jelennek meg a Vendéglistában, akiket pultos felfedett ÉS úgy szolgáltál ki!
  discoveredWeaknesses: [],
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
    mosdo: 0,
    csillarok: 0,
    tukor: 0,
    asztalok: 0,
    sontespult: 0,
    hazirend: 0,
    kandallo: 0,
    unlockVip: 0,
    barsonySzek: 0,
    unlockCellar: 0,

    // 3. FÜL: Kocsmáros és Házirend
    furgeLeptek: 0,
    hazigazdaAura: 0,
    batoritoKialtas: 0,
    torzsvendeg: 0,
    hazAjandekaPlus: 0,
    zaroraKolompPlus: 0,
    oriashordoPlus: 0,
  },
  bestWave: 0,
  bestDay: 0,
  totalServed: 0,
  runsPlayed: 0,
  currentDay: 1,
  tavernsOpened: 1,
  // Jelenlegi kocsma állapota (napról napra megmarad, csak „Új kocsma nyitása”-kor nullázódik!)
  tavernGold: null,
  tavernTowers: [],
  slotSpins: 0,
  slotBuffs: {},
  // Örökös Arany Jackpot áldások (megmaradnak „Új kocsma nyitása” után is!)
  permanentJackpots: {},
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
      const merged = {
        ...structuredClone(DEFAULT_SAVE),
        ...parsed,
        skills: {
          ...structuredClone(DEFAULT_SAVE.skills),
          ...(parsed.skills || {}),
        },
        slotBuffs: { ...(parsed.slotBuffs || {}) },
        permanentJackpots: { ...(parsed.permanentJackpots || {}) },
        tavernTowers: Array.isArray(parsed.tavernTowers) ? parsed.tavernTowers : [],
        discoveredGuests: Array.isArray(parsed.discoveredGuests) ? parsed.discoveredGuests : [],
        discoveredWeaknesses: Array.isArray(parsed.discoveredWeaknesses) ? parsed.discoveredWeaknesses : [],
      };
      if (!parsed.currentDay) {
        merged.currentDay = Math.max(1, (parsed.runsPlayed || 0) + 1);
      }
      if (!parsed.reputationLifeMigrated) {
        merged.reputationLifeMigrated = true;
        if ((merged.hirnev || 0) < STARTING_HIRNEV) {
          merged.hirnev = STARTING_HIRNEV;
        }
      }
      return merged;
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

  isGuestDiscovered(guestId) {
    return Array.isArray(this.data.discoveredGuests) && this.data.discoveredGuests.includes(guestId);
  }

  markGuestDiscovered(guestId) {
    if (!Array.isArray(this.data.discoveredGuests)) this.data.discoveredGuests = [];
    if (!this.data.discoveredGuests.includes(guestId)) {
      this.data.discoveredGuests.push(guestId);
      this.save();
      return true;
    }
    return false;
  }

  isWeaknessDiscovered(guestId) {
    return Array.isArray(this.data.discoveredWeaknesses) && this.data.discoveredWeaknesses.includes(guestId);
  }

  markWeaknessDiscovered(guestId) {
    if (!Array.isArray(this.data.discoveredWeaknesses)) this.data.discoveredWeaknesses = [];
    if (!this.data.discoveredWeaknesses.includes(guestId)) {
      this.data.discoveredWeaknesses.push(guestId);
      this.save();
      return true;
    }
    return false;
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
    return Math.max(1, this.data.currentDay || 1);
  }

  getTavernsOpened() {
    return Math.max(1, this.data.tavernsOpened || 1);
  }

  getTavernGold() {
    return this.data.tavernGold;
  }

  getTavernTowers() {
    return Array.isArray(this.data.tavernTowers) ? this.data.tavernTowers : [];
  }

  saveTavernSnapshot(gold, towers = []) {
    this.data.tavernGold = Math.max(0, Math.round(gold));
    this.data.tavernTowers = towers.map((t) => ({
      padId: t.pad?.id || t.padId,
      typeId: t.typeId,
      level: t.level || 1,
      targetPriority: t.targetPriority || 'first',
    }));
    this.save();
  }

  getSlotSpins() {
    return this.data.slotSpins || 0;
  }

  getSlotSpinCost() {
    return getSlotSpinCost(this.getSlotSpins());
  }

  recordSlotOutcome(buff) {
    this.data.slotSpins = (this.data.slotSpins || 0) + 1;
    if (buff.permanent) {
      if (!this.data.permanentJackpots) this.data.permanentJackpots = {};
      this.data.permanentJackpots[buff.id] = (this.data.permanentJackpots[buff.id] || 0) + 1;
    } else {
      if (!this.data.slotBuffs) this.data.slotBuffs = {};
      this.data.slotBuffs[buff.id] = (this.data.slotBuffs[buff.id] || 0) + 1;
    }
    this.save();
  }

  getActiveBuffEntries() {
    const list = [];
    const jp = this.data.permanentJackpots || {};
    const sb = this.data.slotBuffs || {};
    for (const [id, count] of Object.entries(jp)) {
      if (count > 0 && SLOT_BUFFS[id]) list.push({ buff: SLOT_BUFFS[id], count });
    }
    for (const [id, count] of Object.entries(sb)) {
      if (count > 0 && SLOT_BUFFS[id]) list.push({ buff: SLOT_BUFFS[id], count });
    }
    const order = { jackpot: 0, silver: 1, bronze: 2 };
    list.sort((a, b) => (order[a.buff.tier] ?? 9) - (order[b.buff.tier] ?? 9));
    return list;
  }

  recordRunStats(dayNum, served, survived = false) {
    this.data.runsPlayed += 1;
    this.data.currentDay = Math.max(1, dayNum) + 1;
    this.data.totalServed += served;
    if (survived && dayNum > (this.data.bestDay || 0)) {
      this.data.bestDay = dayNum;
    }
    if (dayNum > (this.data.bestWave || 0)) {
      this.data.bestWave = dayNum;
    }
    this.save();
  }

  // Önkéntes „Új kocsma nyitása” (prestige / kocsma lecserélés az 1. Naptól)
  openNewTavern() {
    this.data.currentDay = 1;
    this.data.tavernGold = null;
    this.data.tavernTowers = [];
    this.data.slotSpins = 0;
    this.data.slotBuffs = {};
    this.data.tavernsOpened = (this.data.tavernsOpened || 1) + 1;

    // Fizikai kocsma-felújítások lenullázása (vissza a lepukkant kezdőállapotba!)
    const tavernResetIds = [
      'padloDeszkak',
      'mosdo',
      'csillarok',
      'tukor',
      'asztalok',
      'sontespult',
      'hazirend',
      'kandallo',
      'unlockVip',
      'barsonySzek',
      'unlockCellar',
    ];
    for (const id of tavernResetIds) {
      this.data.skills[id] = 0;
    }
    // Kezdő Hírnév biztonsági tartalék biztosítása új kocsmánál (25 + Örökös Jóhírnév bónusz!)
    const startH = this.getBonuses().startingHirnev;
    if (this.data.hirnev < startH) {
      this.data.hirnev = startH;
    }
    // MEGMARAD: Hírnév (min. kezdő), Kocsmáros & Képességek (Kézikönyv), Arzenál/Szinergiák (1. fül), Arany Jackpot áldások!
    this.save();
  }

  // Csőd (0 vagy negatív Hírnév): KÖTELEZŐ újrakezdés az 1. Naptól, friss kezdő Hírnévvel!
  resetBankruptTavern() {
    this.data.hirnev = 0;
    this.openNewTavern();
  }

  getBonuses() {
    const s = this.data.skills;
    const floorRank = s.padloDeszkak || 0;
    const chandRank = s.csillarok || 0;
    const tableRank = s.asztalok || 0;
    const barRank = s.sontespult || 0;
    const hasFireplace = (s.kandallo || 0) > 0;
    const hasRestroom = (s.mosdo || 0) > 0;
    const hasHouseRules = (s.hazirend || 0) > 0;
    const hasMirror = (s.tukor || 0) > 0;
    const hasVelvetChairs = (s.barsonySzek || 0) > 0;

    const speedRank = s.furgeLeptek || 0;
    const auraRank = s.hazigazdaAura || 0;
    const rallyRank = s.batoritoKialtas || 0;
    const regularRank = s.torzsvendeg || 0;

    // Törzsvendég idősávok (18:00 = 0.0, 20:00 = 0.2, 22:00 = 0.4, 00:00 = 0.6, 02:00 = 0.8, 03:00 = 0.9, 04:00 = 1.0)
    const regWindows = [
      null,
      { start: 0.6, end: 0.8, label: '00:00–02:00', slow: 0.55, radius: 2.75, stopDur: 1.3 },
      { start: 0.4, end: 0.9, label: '22:00–03:00', slow: 0.5, radius: 3.05, stopDur: 1.55 },
      { start: 0.2, end: 1.0, label: '20:00–04:00', slow: 0.45, radius: 3.4, stopDur: 1.85 },
    ];
    const regCfg = regWindows[Math.min(3, regularRank)] || null;

    // 1. rang feloldja az aktív képességet, a 2–3. rang adja a '+' erősítéseket!
    const hazPlus = Math.max(0, (s.hazAjandekaPlus || 0) - 1);
    const bellPlus = Math.max(0, (s.zaroraKolompPlus || 0) - 1);
    const barrelPlus = Math.max(0, (s.oriashordoPlus || 0) - 1);

    const globalRangeMult = 1 + chandRank * 0.15; // Csillárok I–II: +15% / +30% hatótáv minden toronynak!
    const renovationCount =
      floorRank +
      chandRank +
      tableRank +
      barRank +
      (hasFireplace ? 1 : 0) +
      (hasRestroom ? 1 : 0) +
      (hasHouseRules ? 1 : 0) +
      (hasMirror ? 1 : 0) +
      (hasVelvetChairs ? 1 : 0) +
      (s.unlockVip ? 1 : 0) +
      (s.unlockCellar ? 1 : 0);

    // VIP Szerencseautomata halmozódó buffok (Bronz / Ezüst — jelenlegi kocsma) + Örökös Arany Jackpotok!
    const sb = this.data.slotBuffs || {};
    const jp = this.data.permanentJackpots || {};
    const bronzePotency = sb.bronze_potency || 0;
    const bronzeGold = sb.bronze_gold || 0;
    const bronzeReload = sb.bronze_reload || 0;
    const silverCrit = sb.silver_crit || 0;
    const silverHold = sb.silver_hold || 0;
    const silverAura = sb.silver_aura || 0;
    const jpGold = jp.jackpot_gold || 0;
    const jpPotency = jp.jackpot_potency || 0;
    const jpPatience = jp.jackpot_patience || 0;

    const slotPotencyMult = 1 + bronzePotency * 0.15 + jpPotency * 0.10;
    const slotReloadMult = 1 + bronzeReload * 0.12;
    const jackpotGoldMult = 1 + jpGold * 0.15;
    const slotCritChance = Math.min(1, silverCrit * 0.20);
    const slotCritMult = 1.75 + Math.max(0, silverCrit * 0.20 - 1) * 0.5;
    const slotHoldBonus = silverHold * 2.5;
    const slotAuraMult = 1 + silverAura * 0.30;
    const startingHirnev = STARTING_HIRNEV + jpPatience * 10;
    const hirnevLossMult = Math.max(0.4, (1 - barRank * 0.2) * Math.pow(0.9, jpPatience));

    return {
      // Kocsma felújítások (2. fül) + 4 rejtett berendezés
      floorRank,
      chandRank,
      tableRank,
      barRank,
      hasFireplace,
      hasRestroom,
      hasHouseRules,
      hasMirror,
      hasVelvetChairs,
      fireplaceSlowMult: hasFireplace ? 0.85 : 1.0, // Kandalló: 15% lassítás minden benti vendégre!
      startingHirnev, // Kezdő Hírnév új kocsmánál (25 + Örökös Jóhírnév +10/stack)
      hirnevLossMult, // Söntéspult I–II (-20% / -40%) és Örökös Jóhírnév (-10%/stack) csökkenti a kiszökő vendégek Hírnév-veszteségét!
      renovationCount,

      startingGold: Math.round((125 + tableRank * 18) * jackpotGoldMult),
      dailyGoldStipend: Math.round(jpGold * 22), // Örökös Aranyeső extra napi Arany minden új napon!
      goldRewardMult: (1 + tableRank * 0.12 + bronzeGold * 0.10) * jackpotGoldMult,
      globalRangeMult,

      // 1. fül: Italtorony és állomás bónuszok (+ Szerencseautomata & Jackpot szorzók)
      drinkPotency: {
        sor: (1 + (s.sor_t1 ? 0.2 : 0) + (s.sor_t4 ? 0.25 : 0)) * slotPotencyMult,
        palinka: (1 + (s.pal_t1 ? 0.2 : 0) + (s.pal_t3 ? 0.18 : 0)) * slotPotencyMult,
        koktel: (1 + (s.kok_t1 ? 0.2 : 0) + (s.kok_t3 ? 0.2 : 0) + (s.kok_t4 ? 0.3 : 0)) * slotPotencyMult,
        rum: (1 + (s.rum_t1 ? 0.25 : 0) + (s.rum_t3 ? 0.2 : 0)) * slotPotencyMult,
      },
      fireRateMult: {
        sor: (1 + (s.sor_t2 ? 0.15 : 0) + (s.sor_t3 ? 0.2 : 0)) * slotReloadMult,
        palinka: (1 + (s.pal_t2 ? 0.18 : 0)) * slotReloadMult,
        koktel: (1 + (s.kok_t3 ? 0.2 : 0)) * slotReloadMult,
        rum: (1 + (s.rum_t2 ? 0.15 : 0)) * slotReloadMult,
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
      dartsHoldBonus: (s.sta_t2 ? 1.2 : 0) + slotHoldBonus,
      biliardHoldBonus: (s.sta_t3 ? 1.5 : 0) + slotHoldBonus,
      biliardExtraSlot: s.sta_t3 ? 1 : 0,
      heldDamageMult: s.sta_t4 ? 1.1 : 1.0,
      slotCritChance,
      slotCritMult,

      // 6 Szinergia-híd flag
      synOkosTuzeles: (s.syn_okos_tuzeles || 0) > 0,
      synUgyetlenDako: (s.syn_ugyetlen_dako || 0) > 0,
      synKovalygoCelozgatas: (s.syn_kovalygo_celozgatas || 0) > 0,
      synHarsanyNota: (s.syn_harsany_nota || 0) > 0,
      synFenyuzoDicsekves: (s.syn_fenyuzo_dicsekves || 0) > 0,
      synTengeralattjaro: (s.syn_tengeralattjaro || 0) > 0,

      // 3. fül: Kocsmáros és Házirend
      playerSpeedMult: 1 + speedRank * 0.15,
      auraRadius: (4.2 + auraRank * 0.85) * slotAuraMult,
      auraReloadBoost: 1.15 + auraRank * 0.10, // +15% alap, +25% / +35% / +45%
      rallyStationMult: 1 + rallyRank * 0.5, // Bátorító kiáltás: +50% / +100% állomás gyorsítás!
      regularRank,
      regularCfg: regCfg,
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
