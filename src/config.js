// Kocsmavédelem: Az Utolsó Hordó — Központi konfiguráció és magyar szövegek

export const DRINK_TYPES = {
  sor: {
    id: 'sor',
    name: 'Sör',
    color: '#e5a324',
    hex: 0xe5a324,
    accent: '#fff5d6',
  },
  palinka: {
    id: 'palinka',
    name: 'Pálinka',
    color: '#d97a2b',
    hex: 0xffb347,
    accent: '#ffe3b3',
  },
  koktel: {
    id: 'koktel',
    name: 'Koktél',
    color: '#e8488a',
    hex: 0xff5fa2,
    accent: '#5ce1e6',
  },
  rum: {
    id: 'rum',
    name: 'Rum',
    color: '#9e3b24',
    hex: 0xb84426,
    accent: '#e6b87d',
  },
};

export const TOWERS = {
  sorcsap: {
    id: 'sorcsap',
    kind: 'turret',
    name: 'Sörágyú',
    shortName: 'Sörágyú',
    drinkType: 'sor',
    cost: 50,
    range: 5.8,
    fireRate: 1.5, // shots per second
    toleranceDamage: 1.0, // 15 shots strips 15-tolerance Melós
    intoxicationDamage: 18,
    projectileSpeed: 15.5,
    splashRadius: 0,
    upgradeBaseCost: 55,
    description: 'Alap hordó-ágyú repülő söröshordókkal és csapóajtós újratöltéssel. 2. és 3. szintje a Képességfán oldható fel!',
    color: '#d99526',
  },
  palinka: {
    id: 'palinka',
    kind: 'turret',
    name: 'Pálinkás-katapult',
    shortName: 'Pálinka',
    drinkType: 'palinka',
    cost: 110,
    range: 7.2,
    fireRate: 0.58,
    toleranceDamage: 2.2,
    intoxicationDamage: 52,
    projectileSpeed: 11.5,
    arcHeight: 2.6,
    splashRadius: 0,
    upgradeBaseCost: 90,
    description: 'Lassú, nehéz kupicás katapult hatalmas hatással. A Melósok fő gyengesége!',
    color: '#e87826',
  },
  koktel: {
    id: 'koktel',
    kind: 'turret',
    name: 'Koktélágyú',
    shortName: 'Koktélágyú',
    drinkType: 'koktel',
    cost: 90,
    range: 6.2,
    fireRate: 0.92,
    toleranceDamage: 1.4,
    intoxicationDamage: 32,
    projectileSpeed: 13.5,
    arcHeight: 1.4,
    splashRadius: 2.15,
    upgradeBaseCost: 75,
    description: 'Színes koktélokat lő rugós katapult-kanállal és területi fröccsenéssel. A Hölgyek fő gyengesége! 2. és 3. szintje a Képességfán oldható fel.',
    color: '#e8488a',
  },
  rum: {
    id: 'rum',
    kind: 'turret',
    name: 'Rumos-ágyú',
    shortName: 'Rumos ágyú',
    drinkType: 'rum',
    cost: 130,
    range: 6.8,
    fireRate: 0.78,
    toleranceDamage: 3.0, // 5 rums strips 15-tolerance Melós
    intoxicationDamage: 40,
    projectileSpeed: 14,
    arcHeight: 1.1,
    splashRadius: 0,
    upgradeBaseCost: 105,
    description: 'Nehéz rumosüvegeket lő csapóajtós töltéssel. Hatékonyan töri minden vendég tűréshatárát; az Úriemberek gyengesége!',
    color: '#b04224',
  },
  rendeles: {
    id: 'rendeles',
    kind: 'station',
    name: 'Rendelésfelvevő pult',
    shortName: 'Rendelés',
    cost: 70,
    range: 5.5,
    scanInterval: 0.35,
    upgradeBaseCost: 55,
    description: 'Beolvassa az elhaladó vendégeket, és felfedi a fejük felett a rejtett italgyengeség ikont.',
    color: '#4ea8de',
  },
  darts: {
    id: 'darts',
    kind: 'station',
    name: 'Darts tábla',
    shortName: 'Darts',
    cost: 80,
    range: 4.5,
    maxTargets: 1,
    holdDuration: 3.5,
    reengageCooldown: 7.0,
    upgradeBaseCost: 65,
    description: 'Elvonja a figyelmét és megállít 1 elhaladó vendéget 3,5 másodpercre, hogy a tornyok kiszolgálhassák.',
    color: '#d64545',
  },
  biliard: {
    id: 'biliard',
    kind: 'station',
    name: 'Biliárdasztal',
    shortName: 'Biliárd',
    cost: 140,
    range: 5.2,
    maxTargets: 2,
    holdDuration: 5.0,
    reengageCooldown: 8.5,
    upgradeBaseCost: 110,
    description: 'Egyszerre akár 2 elhaladó vendéget is magához vonz és feltart 5 másodpercig.',
    color: '#2e9e5b',
  },
};

export const TOWER_ORDER = [
  'sorcsap',
  'palinka',
  'koktel',
  'rum',
  'rendeles',
  'darts',
  'biliard',
];

export const GUEST_TYPES = {
  melos: {
    id: 'melos',
    name: 'Melós',
    weakness: 'palinka',
    tolerance: 15, // 15 beers or 5 rums
    intoxicationMax: 100,
    speed: 1.55,
    goldReward: 20,
    tavernDamage: 1,
    scale: 1.05,
    description: 'Szívós munkás: magas sörtűrés (15 korsó), de a Pálinkától azonnal elázik.',
  },
  holgy: {
    id: 'holgy',
    name: 'Hölgy / Nemes',
    weakness: 'koktel',
    tolerance: 8,
    intoxicationMax: 85,
    speed: 2.35,
    goldReward: 22,
    tavernDamage: 1,
    scale: 0.96,
    description: 'Gyors léptű nemes vendég. A Koktél a gyengesége.',
  },
  uriember: {
    id: 'uriember',
    name: 'Úriember',
    weakness: 'rum',
    tolerance: 12,
    intoxicationMax: 110,
    speed: 1.85,
    goldReward: 26,
    tavernDamage: 1,
    scale: 1.0,
    description: 'Kimért úriember közepes tűréshatárral. A Rum a gyengesége.',
  },
  adobehajto: {
    id: 'adobehajto',
    name: 'Adóbehajtó',
    weakness: 'rum',
    tolerance: 11,
    intoxicationMax: 105,
    speed: 2.05,
    goldReward: 42,
    tavernDamage: 0,
    goldSteal: 45,
    isTaxCollector: true,
    scale: 1.02,
    description: 'Nem inni jött! Ha józanul a Söntéspulthoz ér, Aranyat rabol a kasszából. Ha leitatod, elfelejti az adót!',
  },
  boss: {
    id: 'boss',
    name: 'Kocsmatöltelék Bajnok',
    weakness: 'palinka',
    tolerance: 45,
    intoxicationMax: 420,
    speed: 1.15,
    goldReward: 135,
    hirnevBonus: 25,
    tavernDamage: 5,
    isBoss: true,
    scale: 1.65,
    description: 'Legendás ivóbajnok hatalmas tűréshatárral! Legyőzése extra Hírnevet ad.',
  },
};

export const ABILITIES = {
  hazAjandeka: {
    id: 'hazAjandeka',
    name: 'A ház ajándéka',
    hotkey: '1',
    cooldown: 24,
    description: 'Minden lerakott italtorony azonnal lead egy ingyenes, összehangolt sortüzet!',
  },
  zaroraKolomp: {
    id: 'zaroraKolomp',
    name: 'Záróra-kolomp',
    hotkey: '2',
    cooldown: 28,
    knockbackDistance: 5.2,
    staggerDuration: 2.2,
    maxAffected: 7,
    description: 'Megkondítja a csengőt: hátralöki és megtántorítja a Söntéspulthoz legközelebbi vendégeket.',
  },
  oriashordo: {
    id: 'oriashordo',
    name: 'Óriáshordó gurítás',
    hotkey: '3',
    cooldown: 34,
    speed: 9.5,
    toleranceDamage: 7,
    intoxicationDamage: 24,
    slowFactor: 0.45,
    slowDuration: 4.5,
    description: 'Egy hatalmas tölgyfahordót gurít végig a pulttól az ösvényen, csökkentve a tűréshatárt és lassítva mindenkit.',
  },
};

export const SKILL_TREE_NODES = [
  // --- 1. OSZLOP: ÚJ ITALTORNYOK, SÖRÁGYÚ FEJLESZTÉSEK ÉS ÁLLOMÁSOK ---
  {
    id: 'unlockSorLv2',
    name: 'Sörágyú 2. szint',
    category: 'unlocks',
    icon: 'sor',
    maxRank: 1,
    baseCost: 14,
    costStep: 0,
    requires: [],
    effectText: (r) =>
      r > 0
        ? 'Feloldva! A Sörágyú fejleszthető 2. szintre (sárgaréz abroncsok, nyomásmérő, hordó lőszertár).'
        : 'Engedélyezi a Sörágyú 2. szintre fejlesztését (Fejlesztett Sörágyú).',
    nextEffectText: () => 'Feloldja a 2. szintű Fejlesztett Sörágyút a játékban!',
  },
  {
    id: 'unlockSorLv3',
    name: 'Sörágyú 3. szint (MAX)',
    category: 'unlocks',
    icon: 'sor',
    maxRank: 1,
    baseCost: 28,
    costStep: 0,
    requires: ['unlockSorLv2'],
    effectText: (r) =>
      r > 0
        ? 'Feloldva! A Sörágyú fejleszthető 3. szintre (ikercsövű Nehéz Sörágyú).'
        : 'Engedélyezi a Sörágyú 3. szintre fejlesztését (ikercsövű Nehéz Sörágyú).',
    nextEffectText: () => 'Feloldja a 3. szintű ikercsövű Nehéz Sörágyút!',
  },
  {
    id: 'unlockPalinka',
    name: 'Pálinkás-katapult',
    category: 'unlocks',
    icon: 'palinka',
    unlocksTower: 'palinka',
    maxRank: 1,
    baseCost: 15,
    costStep: 0,
    requires: [],
    effectText: (r) =>
      r > 0
        ? 'Feloldva! Megépíthető az alsó sávból. A Melósok fő gyengesége!'
        : 'Feloldja a Pálinkás-katapult italtornyot (nagy sebzés, Melósok gyengesége).',
    nextEffectText: () => 'Új italtorony feloldása: Pálinkás-katapult (110g)',
  },
  {
    id: 'unlockKoktel',
    name: 'Koktélágyú (1. szint)',
    category: 'unlocks',
    icon: 'koktel',
    unlocksTower: 'koktel',
    maxRank: 1,
    baseCost: 20,
    costStep: 0,
    requires: [],
    effectText: (r) =>
      r > 0
        ? 'Feloldva! Alap Koktélkeverő területi fröccsenéssel, Hölgyek gyengesége!'
        : 'Feloldja az Alap Koktélkeverő tornyot (területi hatás, Hölgyek gyengesége).',
    nextEffectText: () => 'Új italtorony feloldása: Koktélágyú (90g)',
  },
  {
    id: 'unlockKoktelLv2',
    name: 'Koktélágyú 2. szint',
    category: 'unlocks',
    icon: 'koktel',
    maxRank: 1,
    baseCost: 22,
    costStep: 0,
    requires: ['unlockKoktel'],
    effectText: (r) =>
      r > 0
        ? 'Feloldva! A Koktélágyú fejleszthető 2. szintre (keverőtartály, esernyő-kar, csapóajtós pohártár).'
        : 'Engedélyezi a Koktélágyú 2. szintre fejlesztését (Fejlesztett Koktélágyú).',
    nextEffectText: () => 'Feloldja a 2. szintű Fejlesztett Koktélágyút!',
  },
  {
    id: 'unlockKoktelLv3',
    name: 'Koktélágyú 3. szint (MAX)',
    category: 'unlocks',
    icon: 'koktel',
    maxRank: 1,
    baseCost: 36,
    costStep: 0,
    requires: ['unlockKoktelLv2'],
    effectText: (r) =>
      r > 0
        ? 'Feloldva! A Koktélágyú fejleszthető 3. szintre (dupla tartályos Mester Koktélgyár).'
        : 'Engedélyezi a Koktélágyú 3. szintre fejlesztését (Mester Koktélgyár MAX).',
    nextEffectText: () => 'Feloldja a 3. szintű Mester Koktélgyár tornyot!',
  },
  {
    id: 'unlockRum',
    name: 'Rumos-ágyú',
    category: 'unlocks',
    icon: 'rum',
    unlocksTower: 'rum',
    maxRank: 1,
    baseCost: 25,
    costStep: 0,
    requires: [],
    effectText: (r) =>
      r > 0
        ? 'Feloldva! Hatékony tűréshatár-bontó ágyú, Úriemberek gyengesége!'
        : 'Feloldja a Rumos-ágyút (erős pajzsbontás, Úriemberek gyengesége).',
    nextEffectText: () => 'Új italtorony feloldása: Rumos-ágyú (130g)',
  },
  {
    id: 'unlockRendeles',
    name: 'Rendelésfelvevő pult',
    category: 'unlocks',
    icon: 'rendeles',
    unlocksTower: 'rendeles',
    maxRank: 1,
    baseCost: 15,
    costStep: 0,
    requires: [],
    effectText: (r) =>
      r > 0
        ? 'Feloldva! Felfedi a vendégek rejtett italgyengeségét.'
        : 'Feloldja a Rendelésfelvevő pultot (beolvassa a vendégek gyengeségét).',
    nextEffectText: () => 'Új állomás feloldása: Rendelésfelvevő pult (70g)',
  },
  {
    id: 'unlockDarts',
    name: 'Darts tábla',
    category: 'unlocks',
    icon: 'darts',
    unlocksTower: 'darts',
    maxRank: 1,
    baseCost: 20,
    costStep: 0,
    requires: [],
    effectText: (r) =>
      r > 0
        ? 'Feloldva! Megállít 1 vendéget 3,5 másodpercre.'
        : 'Feloldja a Darts táblát (elterel és megállít 1 elhaladó vendéget).',
    nextEffectText: () => 'Új állomás feloldása: Darts tábla (80g)',
  },
  {
    id: 'unlockBiliard',
    name: 'Biliárdasztal',
    category: 'unlocks',
    icon: 'biliard',
    unlocksTower: 'biliard',
    maxRank: 1,
    baseCost: 30,
    costStep: 0,
    requires: ['unlockDarts'],
    effectText: (r) =>
      r > 0
        ? 'Feloldva! Egyszerre 2 vendéget tart fel 5 másodpercig.'
        : 'Feloldja a Biliárdasztalt (egyszerre 2 vendéget tart fel 5 mp-ig).',
    nextEffectText: () => 'Új állomás feloldása: Biliárdasztal (140g)',
  },

  // --- 2. OSZLOP: ITAL ERŐSSÉG ÉS GAZDASÁG ---
  {
    id: 'startingGold',
    name: 'Telt erszény',
    category: 'upgrades',
    icon: 'gold',
    maxRank: 5,
    baseCost: 15,
    costStep: 15,
    requires: [],
    effectText: (r) => `+${r * 35} kezdő Arany minden menetben`,
    nextEffectText: (r) => `Következő szint: +${(r + 1) * 35} kezdő Arany`,
  },
  {
    id: 'sorPotency',
    name: 'Kézműves maláta',
    category: 'upgrades',
    icon: 'sor',
    maxRank: 5,
    baseCost: 12,
    costStep: 14,
    requires: [],
    effectText: (r) => `+${r * 15}% Sörcsap-vető erősség`,
    nextEffectText: (r) => `Következő szint: +${(r + 1) * 15}% Sör hatékonyság`,
  },
  {
    id: 'palinkaPotency',
    name: 'Házi kisüsti',
    category: 'upgrades',
    icon: 'palinka',
    maxRank: 5,
    baseCost: 18,
    costStep: 16,
    requires: ['unlockPalinka'],
    effectText: (r) => `+${r * 15}% Pálinkás-katapult erősség`,
    nextEffectText: (r) => `Következő szint: +${(r + 1) * 15}% Pálinka hatékonyság`,
  },
  {
    id: 'koktelPotency',
    name: 'Egzotikus keverék',
    category: 'upgrades',
    icon: 'koktel',
    maxRank: 5,
    baseCost: 16,
    costStep: 15,
    requires: ['unlockKoktel'],
    effectText: (r) => `+${r * 15}% Koktél-keverő erősség`,
    nextEffectText: (r) => `Következő szint: +${(r + 1) * 15}% Koktél hatékonyság`,
  },
  {
    id: 'rumPotency',
    name: 'Kalóz hordóérlelés',
    category: 'upgrades',
    icon: 'rum',
    maxRank: 5,
    baseCost: 20,
    costStep: 18,
    requires: ['unlockRum'],
    effectText: (r) => `+${r * 15}% Rumos-ágyú erősség`,
    nextEffectText: (r) => `Következő szint: +${(r + 1) * 15}% Rum hatékonyság`,
  },
  {
    id: 'abilityCooldown',
    name: 'Pörgős csapos',
    category: 'upgrades',
    icon: 'hazAjandeka',
    maxRank: 5,
    baseCost: 18,
    costStep: 16,
    requires: [],
    effectText: (r) => `-${r * 8}% képesség újratöltési idő`,
    nextEffectText: (r) => `Következő szint: -${(r + 1) * 8}% újratöltési idő`,
  },

  // --- 3. OSZLOP: KOCSMA BŐVÍTÉSE (ÚJ TERMEK) ---
  {
    id: 'unlockCellar',
    name: 'Pincehelyiség',
    category: 'rooms',
    icon: 'oriashordo',
    maxRank: 1,
    baseCost: 40,
    costStep: 0,
    requires: [],
    effectText: (r) =>
      r > 0
        ? 'Megnyitva! A nyugati pinceajtók nyitva állnak, +6 toronyhely és hosszabb útvonal.'
        : 'Megnyitja a Pincehelyiséget: hosszabb ösvény és +6 új építési hely.',
    nextEffectText: () => 'Megnyitja a Pincehelyiséget és 6 extra építési pontot!',
  },
  {
    id: 'unlockVip',
    name: 'VIP Különterem',
    category: 'rooms',
    icon: 'hirnev',
    maxRank: 1,
    baseCost: 55,
    costStep: 0,
    requires: [],
    effectText: (r) =>
      r > 0
        ? 'Megnyitva! A keleti bársonykötél lekerült, +6 VIP toronyhely és hosszabb útvonal.'
        : 'Megnyitja a VIP Különtermet: hosszabb ösvény és +6 új építési hely.',
    nextEffectText: () => 'Megnyitja a VIP Különtermet és 6 extra építési pontot!',
  },
];

// Építési pontok (kör alakú padlólapok) koordinátái szobák szerint
export const BUILD_PADS = [
  // Főterem (Main Hall) — 11 pad
  { id: 'main_1', room: 'main', x: -5.6, z: -5.2 },
  { id: 'main_2', room: 'main', x: -5.6, z: -1.0 },
  { id: 'main_3', room: 'main', x: -5.6, z: 2.0 },
  { id: 'main_4', room: 'main', x: -0.4, z: -6.0 },
  { id: 'main_5', room: 'main', x: 4.8, z: -6.0 },
  { id: 'main_6', room: 'main', x: -0.5, z: -1.2 },
  { id: 'main_7', room: 'main', x: 4.8, z: -1.2 },
  { id: 'main_8', room: 'main', x: -0.5, z: 2.0 },
  { id: 'main_9', room: 'main', x: 4.8, z: 2.0 },
  { id: 'main_10', room: 'main', x: -5.6, z: 6.4 },
  { id: 'main_11', room: 'main', x: 6.2, z: 6.6 },

  // Pincehelyiség (Cellar, West) — 6 pad
  { id: 'cellar_1', room: 'cellar', x: -13.2, z: -2.8 },
  { id: 'cellar_2', room: 'cellar', x: -16.4, z: -2.8 },
  { id: 'cellar_3', room: 'cellar', x: -12.4, z: 1.8 },
  { id: 'cellar_4', room: 'cellar', x: -16.8, z: 1.8 },
  { id: 'cellar_5', room: 'cellar', x: -16.5, z: 6.2 },
  { id: 'cellar_6', room: 'cellar', x: -20.6, z: -2.6 },

  // VIP Különterem (VIP, East) — 6 pad
  { id: 'vip_1', room: 'vip', x: 13.2, z: -1.8 },
  { id: 'vip_2', room: 'vip', x: 16.4, z: -1.8 },
  { id: 'vip_3', room: 'vip', x: 12.4, z: 2.4 },
  { id: 'vip_4', room: 'vip', x: 16.6, z: 2.4 },
  { id: 'vip_5', room: 'vip', x: 16.5, z: -6.0 },
  { id: 'vip_6', room: 'vip', x: 20.5, z: -1.6 },
];

// Dinamikus ösvény összeállítása a feloldott szobák alapján
export function buildPathWaypoints(unlockedCellar, unlockedVip) {
  const pts = [
    { x: -8.0, z: -8.6 }, // Főbejárat
    { x: -8.0, z: -5.2 },
  ];

  if (unlockedCellar) {
    pts.push(
      { x: -18.5, z: -5.2 },
      { x: -18.5, z: -0.5 },
      { x: -14.2, z: -0.5 },
      { x: -14.2, z: 4.0 },
      { x: -8.0, z: 4.0 }
    );
  } else {
    pts.push({ x: -8.0, z: 4.0 });
  }

  // Főterem közepe
  pts.push(
    { x: -3.2, z: 4.0 },
    { x: -3.2, z: -3.8 },
    { x: 7.8, z: -3.8 }
  );

  if (unlockedVip) {
    pts.push(
      { x: 18.5, z: -3.8 },
      { x: 18.5, z: 0.2 },
      { x: 14.2, z: 0.2 },
      { x: 14.2, z: 4.5 },
      { x: 7.8, z: 4.5 }
    );
  } else {
    pts.push({ x: 7.8, z: 4.5 });
  }

  // Végső szakasz a Söntéspulthoz
  pts.push(
    { x: 2.5, z: 4.5 },
    { x: 2.5, z: 6.2 }
  );

  return pts;
}

// Hullámgenerátor — fokozatosan nehezedő roguelike hullámok, minden 5. hullámban Boss!
export function generateWave(waveNum) {
  const groups = [];
  const isBossWave = waveNum % 5 === 0;
  const scaleTol = 1 + (waveNum - 1) * 0.12;
  const scaleIntox = 1 + (waveNum - 1) * 0.1;

  if (waveNum === 1) {
    // Barátságos kezdő hullám: csak Sörcsap-vetővel is élvezetesen teljesíthető!
    groups.push({ type: 'holgy', count: 3, interval: 2.1, tolMultOverride: 0.65, intoxMultOverride: 0.8 });
    groups.push({ type: 'melos', count: 2, interval: 2.4, tolMultOverride: 0.55, intoxMultOverride: 0.85 });
  } else if (waveNum === 2) {
    groups.push({ type: 'holgy', count: 4, interval: 1.5, tolMultOverride: 0.85 });
    groups.push({ type: 'melos', count: 4, interval: 1.7, tolMultOverride: 0.8 });
    groups.push({ type: 'uriember', count: 2, interval: 1.8, tolMultOverride: 0.85 });
  } else if (waveNum === 3) {
    groups.push({ type: 'holgy', count: 6, interval: 1.15 });
    groups.push({ type: 'uriember', count: 5, interval: 1.35 });
    groups.push({ type: 'adobehajto', count: 2, interval: 2.2 });
    groups.push({ type: 'melos', count: 4, interval: 1.4 });
  } else if (waveNum === 4) {
    groups.push({ type: 'melos', count: 7, interval: 1.2 });
    groups.push({ type: 'adobehajto', count: 3, interval: 1.8 });
    groups.push({ type: 'holgy', count: 7, interval: 1.0 });
    groups.push({ type: 'uriember', count: 6, interval: 1.25 });
  } else {
    const baseCount = 6 + Math.floor(waveNum * 1.6);
    groups.push({
      type: 'melos',
      count: Math.ceil(baseCount * 0.34),
      interval: Math.max(0.65, 1.35 - waveNum * 0.04),
    });
    groups.push({
      type: 'holgy',
      count: Math.ceil(baseCount * 0.28),
      interval: Math.max(0.55, 1.1 - waveNum * 0.03),
    });
    groups.push({
      type: 'uriember',
      count: Math.ceil(baseCount * 0.24),
      interval: Math.max(0.65, 1.25 - waveNum * 0.03),
    });
    if (waveNum >= 3) {
      groups.push({
        type: 'adobehajto',
        count: Math.max(2, Math.floor(waveNum * 0.45)),
        interval: 1.6,
      });
    }
    if (isBossWave) {
      const bossCount = Math.max(1, Math.floor(waveNum / 10) + 1);
      groups.push({
        type: 'boss',
        count: bossCount,
        interval: 4.5,
      });
    }
  }

  // Sorbarendezés és pontos spawn lista
  const spawns = [];
  let t = 0.4;
  for (const g of groups) {
    for (let i = 0; i < g.count; i++) {
      spawns.push({
        type: g.type,
        delay: t,
        tolMult: g.tolMultOverride ?? scaleTol,
        intoxMult: g.intoxMultOverride ?? scaleIntox,
      });
      t += g.interval;
    }
    t += 0.9;
  }

  // Összefoglaló a következő hullám előnézetéhez
  const counts = {};
  for (const s of spawns) {
    counts[s.type] = (counts[s.type] || 0) + 1;
  }

  return {
    waveNum,
    isBossWave,
    spawns,
    counts,
    hirnevBase: 14 + waveNum * 4,
    hirnevPerfectBonus: 8 + Math.floor(waveNum * 2),
  };
}
