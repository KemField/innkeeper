// Perzisztens meta-haladás (Hírnév, 3 füles Képességfa, fizikai kocsma-felújítások és tutorial állapot)
import {
  GUEST_TYPES,
  REGION_MILESTONES,
  SKILL_TREE_NODES,
  SLOT_BUFFS,
  STARTING_HIRNEV,
  WORLD_REGIONS,
  getBankPayoutRate,
  getBeerAdaptation,
  getSlotSpinCost,
} from './config.js';

const STORAGE_KEY = 'innkeeper_roguelite_v4';

const DEFAULT_SAVE = {
  hirnev: STARTING_HIRNEV,
  xp: 0, // Tapasztalat — runok között megmaradó meta-valuta, CSAK új kocsma nyitásakor költhető el!
  canSpendXp: false, // Csak új kocsma nyitásakor true!
  selectedRegion: 'magyarorszag', // Világtérképen választott ország / nehézség
  needsRegionPick: true, // Első induláskor és minden új kocsmanyitáskor megnyílik a Világtérkép!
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

    // 3. FÜL / KÉZIKÖNYV: Kocsmáros Tapasztalat (12 független stat & képesség — megmarad runok között!)
    furgeLeptek: 0,
    hazigazdaAura: 0,
    batoritoKialtas: 0,
    torzsvendeg: 0,
    aranyerzek: 0,
    hirnevMagnet: 0,
    vasIdegzet: 0,
    italIsmeret: 0,
    hazAjandekaPlus: 0,
    zaroraKolompPlus: 0,
    oriashordoPlus: 0,
    kocsmaUrMesterseg: 0,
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
  bankBalance: 0, // Kocsmai Takarékpénztár (bármennyi Arany berakható — akár 100% is!)
  bankHoldStreak: 0, // Hány egymást követő napja van bent kivétel nélkül (2×/3× kamat-eseményekhez!)
  lastBankPayout: null,
  slotSpins: 0,
  slotBuffs: {},
  guestDaysSeen: {}, // Jelenlegi kocsmában hány napon át járt ide az adott vendégtípus (3 naponta +Sör-megszokás!)
  lastEventId: null, // Utolsó napi esemény ID (hogy ne ismétlődjön pontosan ugyanaz kétszer egymás után)
  // Örökös Arany Jackpot áldások & Országonkénti Mérföldkő-jutalmak (megmaradnak „Új kocsma nyitása” után is!)
  permanentJackpots: {},
  claimedMilestones: {}, // { 'magyarorszag:3': true, ... }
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
        guestDaysSeen: { ...(parsed.guestDaysSeen || {}) },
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
      if (!WORLD_REGIONS[merged.selectedRegion]) {
        merged.selectedRegion = 'magyarorszag';
      }
      if (parsed.needsRegionPick === undefined) {
        // Régi mentésnél csak akkor kérjen térképet, ha még az 1. napon van (0 lejátszott nap)
        merged.needsRegionPick = (merged.runsPlayed || 0) === 0 && (merged.currentDay || 1) === 1;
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

  hasSavedProgress() {
    const d = this.data;
    if (!d) return false;
    if (!d.needsRegionPick) return true;
    if ((d.currentDay || 1) > 1 || (d.runsPlayed || 0) > 0 || (d.tavernsOpened || 1) > 1) return true;
    if ((d.xp || 0) > 0 || (d.totalServed || 0) > 0) return true;
    if (d.tavernGold !== null || (Array.isArray(d.tavernTowers) && d.tavernTowers.length > 0)) return true;
    if (Object.values(d.skills || {}).some((v) => v > 0)) return true;
    if (Object.values(d.permanentJackpots || {}).some((v) => v > 0)) return true;
    if (Array.isArray(d.discoveredGuests) && d.discoveredGuests.length > 0) return true;
    return false;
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

  getXp() {
    return this.data.xp || 0;
  }

  addXp(amount) {
    this.data.xp = Math.max(0, Math.round((this.data.xp || 0) + amount));
    this.save();
  }

  canSpendXpNow() {
    return !!this.data.canSpendXp;
  }

  setCanSpendXp(val) {
    this.data.canSpendXp = !!val;
    this.save();
  }

  getRegionId() {
    return WORLD_REGIONS[this.data.selectedRegion] ? this.data.selectedRegion : 'magyarorszag';
  }

  getRegion() {
    return WORLD_REGIONS[this.getRegionId()] || WORLD_REGIONS.magyarorszag;
  }

  needsRegionPick() {
    return !!this.data.needsRegionPick;
  }

  selectRegion(regionId) {
    if (!WORLD_REGIONS[regionId]) return false;
    this.data.selectedRegion = regionId;
    this.data.needsRegionPick = false;
    // Frissítsük a nyitó Hírnevet is, ha még 1. napon nyitás előtt állunk
    if (this.data.currentDay === 1 && this.data.tavernGold === null) {
      this.data.hirnev = this.getBonuses().startingHirnev;
    }
    this.save();
    return true;
  }

  getSkillCurrency(id) {
    const node = SKILL_TREE_NODES.find((n) => n.id === id);
    if (!node) return 'hirnev';
    return node.currency === 'xp' || node.branch === 'bartender' ? 'xp' : 'hirnev';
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
    return SKILL_TREE_NODES.some((n) => n.branch !== 'bartender' && this.canBuySkill(n.id));
  }

  getTurretPathUnlockCount(turretId) {
    let cnt = 0;
    if (this.getSkillRank(`tp_${turretId}_T1`) > 0) cnt++;
    if (this.getSkillRank(`tp_${turretId}_T2`) > 0) cnt++;
    for (const key of ['A', 'B', 'C']) {
      for (const t of [3, 4, 5]) {
        if (this.getSkillRank(`tp_${turretId}_${key}${t}`) > 0) cnt++;
      }
    }
    return cnt;
  }

  getTurretTreeUnlockedAll(turretId) {
    let cnt = 0;
    for (const n of SKILL_TREE_NODES) {
      if (n.branch === 'turretPath' && n.turretId === turretId && this.getSkillRank(n.id) > 0) {
        cnt++;
      }
    }
    return cnt;
  }

  isTurretTrunkTierUnlocked(turretId, tier) {
    return this.getSkillRank(`tp_${turretId}_T${tier}`) > 0;
  }

  isTurretPathTierUnlocked(turretId, pathKey, tier) {
    return this.getSkillRank(`tp_${turretId}_${pathKey}${tier}`) > 0;
  }

  meetsNodeRequirements(node) {
    if (!node) return false;
    for (const reqId of node.requires || []) {
      if (this.getSkillRank(reqId) <= 0) return false;
    }
    if (node.minTurretUnlocks) {
      for (const [tId, minCnt] of Object.entries(node.minTurretUnlocks)) {
        if (this.getTurretPathUnlockCount(tId) < minCnt) return false;
      }
    }
    return true;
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
    if (!this.meetsNodeRequirements(node)) return false;
    const cost = this.getSkillCost(id);
    if (this.getSkillCurrency(id) === 'xp') {
      // Tapasztalatot KIZÁRÓLAG új kocsma nyitásakor lehet elkölteni!
      if (!this.data.canSpendXp) return false;
      return (this.data.xp || 0) >= cost;
    }
    return this.data.hirnev >= cost;
  }

  buySkill(id) {
    if (!this.canBuySkill(id)) return false;
    const cost = this.getSkillCost(id);
    if (this.getSkillCurrency(id) === 'xp') {
      this.data.xp = Math.max(0, (this.data.xp || 0) - cost);
      this.data.skills[id] = (this.data.skills[id] || 0) + 1;
      // Ha új kocsma nyitása előtt fejleszti a Híres Vendéglátó statot, frissüljön az új kocsma kezdő Hírneve!
      if (id === 'hirnevMagnet' && this.data.canSpendXp) {
        this.data.hirnev = this.getBonuses().startingHirnev;
      }
    } else {
      this.data.hirnev -= cost;
      this.data.skills[id] = (this.data.skills[id] || 0) + 1;
    }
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
      trunkRank: t.trunkRank || 0,
      chosenBranch: t.chosenBranch || null,
      branchRank: t.branchRank || 0,
      totalSpent: t.totalSpent || 0,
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

  getGuestDaysSeen(guestType) {
    return this.data.guestDaysSeen?.[guestType] || 0;
  }

  getGuestBeerAdaptation(guestType) {
    // Ha eleve erősen ellenáll a sörnek (pl. Főúri Báró) vagy a Sör a gyengéje (Fociszurkoló), nem kap Sör-megszokást
    if (
      GUEST_TYPES[guestType]?.resistDrink === 'sor' ||
      GUEST_TYPES[guestType]?.immuneDrink === 'sor' ||
      GUEST_TYPES[guestType]?.weakness === 'sor'
    ) {
      return { daysSeen: this.getGuestDaysSeen(guestType), tier: 0, resistPct: 0, mult: 1.0 };
    }
    return getBeerAdaptation(this.getGuestDaysSeen(guestType));
  }

  // --- KOCSMAI TAKARÉKPÉNZTÁR / KAMAT-SZÉF ---
  getBankBalance() {
    return Math.max(0, Math.floor(this.data.bankBalance || 0));
  }

  getBankHoldStreak() {
    return Math.max(0, Math.floor(this.data.bankHoldStreak || 0));
  }

  getLastBankPayout() {
    return this.data.lastBankPayout || null;
  }

  depositToBank(amount) {
    const amt = Math.max(0, Math.floor(amount));
    if (amt <= 0) return 0;
    this.data.bankBalance = this.getBankBalance() + amt;
    this.save();
    return amt;
  }

  // Kizárólag egyben (all-or-nothing) vehető ki a széf/ládikó teljes összege!
  withdrawFromBank() {
    const cur = this.getBankBalance();
    if (cur <= 0) return 0;
    this.data.bankBalance = 0;
    // A kivétel lenullázza a hűség-sorozatot (stratégiai kockázat a 2×/3× kamat-eseményekhez!)
    this.data.bankHoldStreak = 0;
    this.save();
    return cur;
  }

  applyMorningBankInterest(targetDay) {
    const bal = this.getBankBalance();
    if (bal <= 0) {
      this.data.bankHoldStreak = 0;
      this.data.lastBankPayout = null;
      this.save();
      return null;
    }
    const nextStreak = this.getBankHoldStreak() + 1;
    const { rate, event, bonusTriggered } = getBankPayoutRate(targetDay, nextStreak, bal);
    const interest = Math.max(1, Math.round(bal * rate));
    this.data.bankBalance = bal + interest;
    this.data.bankHoldStreak = nextStreak;
    const payout = {
      day: targetDay,
      principal: bal,
      interest,
      newBalance: this.data.bankBalance,
      rate,
      ratePct: Math.round(rate * 100),
      eventTitle: bonusTriggered && event ? event.title : null,
      eventBadge: bonusTriggered && event ? event.badge : null,
      streak: nextStreak,
    };
    this.data.lastBankPayout = payout;
    this.save();
    return payout;
  }

  // --- ORSZÁGONKÉNTI MÉRFÖLDKŐ-JUTALMAK (3., 5., 8., 10. NAP = EGYSZERI NAGY XP!) ---
  isMilestoneClaimed(regionId, day) {
    return Boolean(this.data.claimedMilestones?.[`${regionId}:${day}`]);
  }

  getRegionMilestoneStatus(regionId) {
    const list = REGION_MILESTONES[regionId] || REGION_MILESTONES.magyarorszag || [];
    return list.map((m) => ({
      ...m,
      claimed: this.isMilestoneClaimed(regionId, m.day),
    }));
  }

  claimMilestonesForDay(regionId, survivedDay) {
    const list = REGION_MILESTONES[regionId] || [];
    if (!this.data.claimedMilestones) this.data.claimedMilestones = {};
    const claimedList = [];
    let totalXp = 0;
    for (const m of list) {
      const key = `${regionId}:${m.day}`;
      if (survivedDay >= m.day && !this.data.claimedMilestones[key]) {
        this.data.claimedMilestones[key] = true;
        claimedList.push(m);
        totalXp += m.xp;
      }
    }
    if (totalXp > 0) {
      this.data.xp = (this.data.xp || 0) + totalXp;
      this.save();
    }
    return { totalXp, claimedList };
  }

  getLastEventId() {
    return this.data.lastEventId || null;
  }

  setLastEventId(id) {
    this.data.lastEventId = id || null;
    this.save();
  }

  recordGuestTypesSeenToday(guestTypes = []) {
    if (!this.data.guestDaysSeen) this.data.guestDaysSeen = {};
    const newlyAdapted = [];
    for (const type of new Set(guestTypes)) {
      if (!GUEST_TYPES[type]) continue;
      const prevDays = this.data.guestDaysSeen[type] || 0;
      const prevAdapt = this.getGuestBeerAdaptation(type);
      const nextDays = prevDays + 1;
      this.data.guestDaysSeen[type] = nextDays;
      const nextAdapt = this.getGuestBeerAdaptation(type);
      if (nextAdapt.tier > prevAdapt.tier) {
        newlyAdapted.push({
          type,
          name: GUEST_TYPES[type].name,
          daysSeen: nextDays,
          resistPct: nextAdapt.resistPct,
        });
      }
    }
    this.save();
    return newlyAdapted;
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

  // Új kocsma nyitása (önkéntes VAGY csőd után):
  // - TELJESEN LENULLÁZÓDIK: naptár (1. NAP), MINDEN Parafatabla skill (1. fül Arzenál/Szinergiák + 2. fül Felújítások!),
  //   összes előző Hírnév (0-ra törölve -> új kocsma alap nyitó Hírneve), Arany, tornyok és Bronz/Ezüst buffok!
  // - MEGMARAD: Tapasztalat (XP), Kocsmáros Kézikönyv statok & képességek, Vendéglista, örökös Arany Jackpotok!
  // - Bekapcsolja a canSpendXp = true állapotot, hogy a játékos most elkölthesse a Tapasztalatát az 1. Nap előtt!
  openNewTavern() {
    this.data.currentDay = 1;
    this.data.tavernGold = null;
    this.data.tavernTowers = [];
    this.data.bankBalance = 0;
    this.data.bankHoldStreak = 0;
    this.data.lastBankPayout = null;
    this.data.slotSpins = 0;
    this.data.slotBuffs = {};
    this.data.guestDaysSeen = {};
    this.data.lastEventId = null;
    this.data.tavernsOpened = (this.data.tavernsOpened || 1) + 1;

    // MINDEN Parafatabla skill (1. fül Arzenál + Szinergiák ÉS 2. fül Kocsma Felújítása) nullázása!
    for (const node of SKILL_TREE_NODES) {
      if (node.branch !== 'bartender') {
        this.data.skills[node.id] = 0;
      }
    }

    // Minden előző Hírnév nullázása -> csak az új kocsma alap nyitó Hírneve (+ Tapasztalat/Jackpot bónusz)!
    this.data.hirnev = this.getBonuses().startingHirnev;
    this.data.canSpendXp = true;
    this.data.needsRegionPick = true; // Új kocsma nyitásakor választhatsz új országot a Világtérképen!
    this.save();
  }

  // Csőd (0 vagy negatív Hírnév): KÖTELEZŐ teljes reset az 1. Naptól + Tapasztalat elköltésének megnyitása!
  resetBankruptTavern() {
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
    const goldSenseRank = s.aranyerzek || 0;
    const hirnevMagnetRank = s.hirnevMagnet || 0;
    const ironNerveRank = s.vasIdegzet || 0;
    const drinkMasteryRank = s.italIsmeret || 0;
    const bossAuthorityRank = s.kocsmaUrMesterseg || 0;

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

    // Összes passzív mikro-buff node (107 apró +1%..+4% buff!) egységes összegzése
    const mGlob = {
      dmgPct: 0,
      ratePct: 0,
      rangePct: 0,
      tolPct: 0,
      critPct: 0,
      goldPct: 0,
      startGold: 0,
      hirnevPct: 0,
      hirnevLossRed: 0,
      costRed: 0,
      stationRangePct: 0,
      holdBonus: 0,
      scanBonusPct: 0,
      moveSpeedPct: 0,
      cooldownRed: 0,
    };
    const mTurret = {
      sorcsap: { dmg: 0, rate: 0, range: 0, tol: 0, crit: 0, splash: 0, gold: 0 },
      palinka: { dmg: 0, rate: 0, range: 0, tol: 0, crit: 0, splash: 0, gold: 0 },
      koktel: { dmg: 0, rate: 0, range: 0, tol: 0, crit: 0, splash: 0, gold: 0 },
      rum: { dmg: 0, rate: 0, range: 0, tol: 0, crit: 0, splash: 0, gold: 0 },
    };
    for (const node of SKILL_TREE_NODES) {
      if (!node.passiveBonus) continue;
      const r = s[node.id] || 0;
      if (r <= 0) continue;
      const pb = node.passiveBonus;
      if (pb.dmgPct) mGlob.dmgPct += pb.dmgPct * r;
      if (pb.ratePct) mGlob.ratePct += pb.ratePct * r;
      if (pb.rangePct) mGlob.rangePct += pb.rangePct * r;
      if (pb.tolPct) mGlob.tolPct += pb.tolPct * r;
      if (pb.critPct) mGlob.critPct += pb.critPct * r;
      if (pb.goldPct) mGlob.goldPct += pb.goldPct * r;
      if (pb.startGold) mGlob.startGold += pb.startGold * r;
      if (pb.hirnevPct) mGlob.hirnevPct += pb.hirnevPct * r;
      if (pb.hirnevLossRed) mGlob.hirnevLossRed += pb.hirnevLossRed * r;
      if (pb.costRed) mGlob.costRed += pb.costRed * r;
      if (pb.stationRangePct) mGlob.stationRangePct += pb.stationRangePct * r;
      if (pb.holdBonus) mGlob.holdBonus += pb.holdBonus * r;
      if (pb.scanBonusPct) mGlob.scanBonusPct += pb.scanBonusPct * r;
      if (pb.moveSpeedPct) mGlob.moveSpeedPct += pb.moveSpeedPct * r;
      if (pb.cooldownRed) mGlob.cooldownRed += pb.cooldownRed * r;
      const tid = pb.turretId;
      if (tid && mTurret[tid]) {
        if (pb.tDmgPct) mTurret[tid].dmg += pb.tDmgPct * r;
        if (pb.tRatePct) mTurret[tid].rate += pb.tRatePct * r;
        if (pb.tRangePct) mTurret[tid].range += pb.tRangePct * r;
        if (pb.tTolPct) mTurret[tid].tol += pb.tTolPct * r;
        if (pb.tCritPct) mTurret[tid].crit += pb.tCritPct * r;
        if (pb.tSplashPct) mTurret[tid].splash += pb.tSplashPct * r;
        if (pb.tGoldPct) mTurret[tid].gold += pb.tGoldPct * r;
      }
    }

    const slotPotencyMult = (1 + bronzePotency * 0.15 + jpPotency * 0.10) * (1 + drinkMasteryRank * 0.08) * (1 + mGlob.dmgPct);
    const slotReloadMult = (1 + bronzeReload * 0.12) * (1 + mGlob.ratePct);
    const jackpotGoldMult = 1 + jpGold * 0.15;
    const slotCritChance = Math.min(1, silverCrit * 0.20 + mGlob.critPct);
    const slotCritMult = 1.75 + Math.max(0, silverCrit * 0.20 - 1) * 0.5;
    const slotHoldBonus = silverHold * 2.5 + mGlob.holdBonus;
    const slotAuraMult = 1 + silverAura * 0.30;
    const region = this.getRegion();
    const startingHirnev = STARTING_HIRNEV + hirnevMagnetRank * 4 + jpPatience * 10;
    const hirnevGainMult = (1 + hirnevMagnetRank * 0.08) * (1 + mGlob.hirnevPct);
    const hirnevLossMult =
      Math.max(0.30, (1 - barRank * 0.2 - ironNerveRank * 0.08 - mGlob.hirnevLossRed) * Math.pow(0.9, jpPatience)) *
      (region.hirnevLossMult || 1);
    const effGlobalRange = globalRangeMult * (1 + mGlob.rangePct);

    return {
      // Világtérkép ország / nehézség
      regionId: region.id,
      region,
      towerCostMult: Math.max(0.75, (region.towerCostMult || 1.0) * (1 - mGlob.costRed)),
      guestSpeedMult: region.speedMult || 1.0,
      xpMult: region.xpMult || 1.0,

      // Kocsma felújítások (3. fül) + 4 rejtett berendezés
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
      startingHirnev, // Új kocsma kezdő Hírneve (18 + Híres Vendéglátó +4/szint + Örökös Jóhírnév +10/stack)
      hirnevGainMult, // Híres Vendéglátó (+8%/szint + passzív mikro-buffok!)
      hirnevLossMult, // Söntéspult + Vas-idegzet + Örökös Jóhírnév × régió szorzó!
      renovationCount,

      startingGold: Math.round(((region.startingGold || 155) + tableRank * 20 + mGlob.startGold) * (1 + goldSenseRank * 0.10) * jackpotGoldMult),
      dailyGoldStipend: Math.round(jpGold * 22), // Örökös Aranyeső extra napi Arany minden új napon!
      goldRewardMult:
        (1 + tableRank * 0.12 + goldSenseRank * 0.07 + bronzeGold * 0.10 + mGlob.goldPct) *
        jackpotGoldMult *
        (region.goldMult || 1.0),
      globalRangeMult: effGlobalRange,

      // 1. & 2. fül: Italtorony és állomás bónuszok (+ Passzív mikro-buffok + Szerencseautomata & Jackpot szorzók)
      drinkPotency: {
        sor: (1 + (s.sor_t1 ? 0.2 : 0) + (s.sor_t4 ? 0.25 : 0) + mTurret.sorcsap.dmg) * slotPotencyMult,
        palinka: (1 + (s.pal_t1 ? 0.2 : 0) + (s.pal_t3 ? 0.18 : 0) + mTurret.palinka.dmg) * slotPotencyMult,
        koktel: (1 + (s.kok_t1 ? 0.2 : 0) + (s.kok_t3 ? 0.2 : 0) + (s.kok_t4 ? 0.3 : 0) + mTurret.koktel.dmg) * slotPotencyMult,
        rum: (1 + (s.rum_t1 ? 0.25 : 0) + (s.rum_t3 ? 0.2 : 0) + mTurret.rum.dmg) * slotPotencyMult,
      },
      drinkTolMult: {
        sor: (1 + mGlob.tolPct + mTurret.sorcsap.tol),
        palinka: (1 + mGlob.tolPct + mTurret.palinka.tol),
        koktel: (1 + mGlob.tolPct + mTurret.koktel.tol),
        rum: (1 + mGlob.tolPct + mTurret.rum.tol),
      },
      fireRateMult: {
        sor: (1 + (s.sor_t2 ? 0.15 : 0) + (s.sor_t3 ? 0.2 : 0) + mTurret.sorcsap.rate) * slotReloadMult,
        palinka: (1 + (s.pal_t2 ? 0.18 : 0) + mTurret.palinka.rate) * slotReloadMult,
        koktel: (1 + (s.kok_t3 ? 0.2 : 0) + mTurret.koktel.rate) * slotReloadMult,
        rum: (1 + (s.rum_t2 ? 0.15 : 0) + mTurret.rum.rate) * slotReloadMult,
      },
      rangeMult: {
        sor: (1 + (s.sor_t3 ? 0.15 : 0) + mTurret.sorcsap.range) * effGlobalRange,
        palinka: (1 + mTurret.palinka.range) * effGlobalRange,
        koktel: (1 + mTurret.koktel.range) * effGlobalRange,
        rum: (1 + (s.rum_t2 ? 0.15 : 0) + mTurret.rum.range) * effGlobalRange,
        rendeles: (1 + (s.sta_t1 ? 0.22 : 0) + (s.sta_t4 ? 0.2 : 0) + mGlob.stationRangePct) * effGlobalRange,
        station: (1 + (s.sta_t4 ? 0.2 : 0) + mGlob.stationRangePct) * effGlobalRange,
      },
      turretSplashMult: {
        sor: 1 + mTurret.sorcsap.splash,
        palinka: 1 + mTurret.palinka.splash,
        koktel: (1 + (s.kok_t2 ? 0.25 : 0)) * (1 + mTurret.koktel.splash),
        rum: 1 + mTurret.rum.splash,
      },
      turretCritAdd: {
        sor: mTurret.sorcsap.crit,
        palinka: mTurret.palinka.crit,
        koktel: mTurret.koktel.crit,
        rum: mTurret.rum.crit,
      },
      turretGoldMult: {
        sor: 1 + mTurret.sorcsap.gold,
        palinka: 1 + mTurret.palinka.gold,
        koktel: 1 + mTurret.koktel.gold,
        rum: 1 + mTurret.rum.gold,
      },
      minorTurretStats: mTurret,
      minorGlobalStats: mGlob,
      koktelSplashMult: (1 + (s.kok_t2 ? 0.25 : 0)) * (1 + mTurret.koktel.splash),
      palinkaSplash: (s.pal_t4 || 0) > 0,
      rumSlows: (s.rum_t4 || 0) > 0,
      stationScanBonusAdd: (s.sta_t1 ? 0.15 : 0) + mGlob.scanBonusPct,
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

      // Kézikönyv: Kocsmáros Tapasztalat statok & aktív képességek
      playerSpeedMult: (1 + speedRank * 0.12) * (1 + mGlob.moveSpeedPct),
      auraRadius: (4.2 + auraRank * 0.65) * slotAuraMult,
      auraReloadBoost: 1.15 + auraRank * 0.08, // +15% alap, +23% / +31% / +39% / +47% / +55%
      rallyStationMult: 1 + rallyRank * 0.35, // Bátorító kiáltás: +35% / +70% / +105% / +140% állomás gyorsítás!
      regularRank,
      regularCfg: regCfg,
      bossAuthorityRank, // Főnök Tekintélye (11. nap+ Acélgyomor megtörése!)
      authorityBonusMult: bossAuthorityRank >= 2 ? 1 + (bossAuthorityRank - 1) * 0.15 : 1.0,
      cooldownMultiplier: Math.max(0.75, 1 - mGlob.cooldownRed),
      abilityCooldownMult: {
        hazAjandeka: Math.max(0.45, (1 - hazPlus * 0.14) * (1 - mGlob.cooldownRed)),
        zaroraKolomp: Math.max(0.50, (1 - bellPlus * 0.10) * (1 - mGlob.cooldownRed)),
        oriashordo: Math.max(0.50, (1 - barrelPlus * 0.10) * (1 - mGlob.cooldownRed)),
      },
      hazVolleyMult: 1 + hazPlus * 0.35,
      hazVolleyCrit: hazPlus > 0,
      bellKnockbackMult: 1 + bellPlus * 0.28,
      bellExtraStun: bellPlus * 1.1,
      barrelWidthMult: 1 + barrelPlus * 0.28,
      barrelFoamTrail: barrelPlus > 0,
      barrelFoamDuration: 4.5 + barrelPlus * 2.5,

      // Szobák
      unlockCellar: (s.unlockCellar || 0) > 0,
      unlockVip: (s.unlockVip || 0) > 0,
    };
  }

  exportSaveString() {
    return JSON.stringify({
      version: 4,
      exportedAt: new Date().toISOString(),
      data: this.data,
    });
  }

  importSaveString(raw) {
    try {
      const parsed = JSON.parse(String(raw || '').trim());
      const payload = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
      if (!payload || typeof payload !== 'object' || typeof payload.skills !== 'object') {
        return false;
      }
      this.data = {
        ...DEFAULT_SAVE,
        ...payload,
        skills: { ...DEFAULT_SAVE.skills, ...(payload.skills || {}) },
      };
      this.save();
      return true;
    } catch {
      return false;
    }
  }
}
