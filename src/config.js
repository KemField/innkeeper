// Inn keeper — Központi konfiguráció és magyar szövegek

export const SHIFT_CONFIG = {
  startHour: 18,      // 18:00 (este 6)
  durationHours: 10,  // 18:00 -> 04:00 (10 játékbeli óra)
  durationSeconds: 110, // ~110 másodperc 1x sebességen
};

export const STARTING_HIRNEV = 18; // Új kocsma alap nyitó Hírneve (0 Hírnév marad meg régi runból — 0-nál csőd!)
export const DAY10_BREAKPOINT_DAY = 11; // 11. naptól törés: Acélgyomrú vendégek (-85% sebzés a „Főnök Tekintélye” nélkül!)

// VILÁGTÉRKÉP — 4 VALÓS HELYSZÍN / NEHÉZSÉGI SZINT (WHO / OECD alkoholfogyasztási és szabályozási adatok alapján!)
export const WORLD_REGION_ORDER = ['magyarorszag', 'norvegia', 'torokorszag', 'szaud_arabia'];

export const WORLD_REGIONS = {
  magyarorszag: {
    id: 'magyarorszag',
    name: 'Magyarország',
    shortName: 'Magyarország',
    difficultyLabel: 'KÖNNYŰ',
    stars: 1,
    tierClass: 'easy',
    mapPos: { x: 54.5, y: 31.5 },
    consumptionStat: '~11,1 liter / fő / év (WHO)',
    fact: 'Európa egyik legerősebb kocsma- és pálinkakultúrája: a vendégek szívesen betérnek és örömmel rendelnek még egy kört!',
    flavor: 'Édesapád falusi kocsmája — a 4 legjobb, központi kanyar melletti padlódeszka már épen vár!',
    floorLayoutLabel: 'Kiváló (központi kanyarok)',
    padTiers: {
      0: ['main_2', 'main_3', 'main_6', 'main_7'], // TOP 4 legjobb (73,1 m lefedettség!)
      1: ['main_1', 'main_9'],
      2: ['main_8', 'main_4', 'main_5'],
      3: ['main_10', 'main_11'],
    },
    startingGold: 185,
    tolMult: 0.82,
    intoxMult: 0.85,
    speedMult: 0.94,
    towerCostMult: 1.0,
    goldMult: 1.0,
    hirnevLossMult: 1.0,
    xpMult: 1.0,
    extraTaxCollectors: false,
  },
  norvegia: {
    id: 'norvegia',
    name: 'Norvégia',
    shortName: 'Norvégia',
    difficultyLabel: 'KÖZEPES',
    stars: 2,
    tierClass: 'medium',
    mapPos: { x: 51.0, y: 18.0 },
    consumptionStat: '~7,1 liter / fő / év • Állami monopólium',
    fact: 'Európa egyik legszigorúbb és legdrágább alkoholpiaca: Vinmonopolet monopólium, kőkemény jövedéki adók és reklámtilalom!',
    flavor: 'Vegyes elrendezésű kezdő padlódeszkák és +10% toronyár — cserébe +30% Tapasztalat!',
    floorLayoutLabel: 'Vegyes (kiegyensúlyozott)',
    padTiers: {
      0: ['main_1', 'main_6', 'main_8', 'main_4'], // Vegyes (52,9 m lefedettség)
      1: ['main_2', 'main_9'],
      2: ['main_3', 'main_7', 'main_5'],
      3: ['main_10', 'main_11'],
    },
    startingGold: 180,
    tolMult: 0.94,
    intoxMult: 0.94,
    speedMult: 0.99,
    towerCostMult: 1.1,
    goldMult: 0.96,
    hirnevLossMult: 1.05,
    xpMult: 1.3,
    extraTaxCollectors: false,
  },
  torokorszag: {
    id: 'torokorszag',
    name: 'Törökország',
    shortName: 'Törökország',
    difficultyLabel: 'NEHÉZ',
    stars: 3,
    tierClass: 'hard',
    mapPos: { x: 59.5, y: 38.0 },
    consumptionStat: '~1,4 liter / fő / év (WHO / OECD)',
    fact: 'Európa és az OECD legalacsonyabb alkoholfogyasztású országa, extrém jövedéki adókkal és szigorú éjszakai korlátozásokkal!',
    flavor: 'Gyengébb, szélső kezdő padlódeszkák (a központi kanyarok beszakadtak!) és +15% toronyár — de +65% Tapasztalat!',
    floorLayoutLabel: 'Szélső (gyengébb helyek)',
    padTiers: {
      0: ['main_4', 'main_5', 'main_9', 'main_10'], // Gyenge szélső (45,1 m lefedettség)
      1: ['main_1', 'main_8'],
      2: ['main_6', 'main_7', 'main_11'],
      3: ['main_2', 'main_3'], // A 2 legjobb kanyar csak a 3. padlójavítással!
    },
    startingGold: 185,
    tolMult: 1.04,
    intoxMult: 1.03,
    speedMult: 1.02,
    towerCostMult: 1.15,
    goldMult: 0.92,
    hirnevLossMult: 1.15,
    xpMult: 1.65,
    extraTaxCollectors: false,
  },
  szaud_arabia: {
    id: 'szaud_arabia',
    name: 'Szaúd-Arábia',
    shortName: 'Szaúd-Arábia',
    difficultyLabel: 'EXTRÉM',
    stars: 4,
    tierClass: 'extreme',
    mapPos: { x: 63.5, y: 49.5 },
    consumptionStat: '~0,0 liter / fő / év (WHO — Teljes tilalom!)',
    fact: 'A WHO adatai szerint a világ legalacsonyabb alkoholfogyasztású régiója (~0,0 L/év), teljes alkoholtilalommal és szigorú hatóságokkal!',
    flavor: 'Csak a 4 legrosszabb szélső sarok van épen, drága tornyok (+20%) és korai Adóbehajtó — de +125% Tapasztalat!',
    floorLayoutLabel: 'Legrosszabb szélső sarkok!',
    padTiers: {
      0: ['main_4', 'main_5', 'main_10', 'main_11'], // A 4 LEGROSSZABB sarok (41,1 m!)
      1: ['main_8', 'main_9'],
      2: ['main_1', 'main_6', 'main_7'],
      3: ['main_2', 'main_3'], // A 2 legjobb kanyar csak a 3. padlójavítással!
    },
    startingGold: 240,
    tolMult: 1.12,
    intoxMult: 1.10,
    speedMult: 1.05,
    towerCostMult: 1.2,
    goldMult: 0.88,
    hirnevLossMult: 1.25,
    xpMult: 2.25,
    extraTaxCollectors: true,
  },
};

export function getRegionPadFloorTier(regionId, padId) {
  const reg = WORLD_REGIONS[regionId] || WORLD_REGIONS.magyarorszag;
  if (reg?.padTiers) {
    for (const [tierStr, ids] of Object.entries(reg.padTiers)) {
      if (ids.includes(padId)) return Number(tierStr);
    }
  }
  const fallback = BUILD_PADS.find((p) => p.id === padId);
  return fallback?.floorTier || 0;
}

// VIP Szerencseautomata (3 tárcsás nyerőgép — emelkedő pörgetési költség & halmozódó buffok!)
export const SLOT_MACHINE_CONFIG = {
  baseCosts: [60, 110, 180, 280, 420],
  growthFactor: 1.65,
  weights: {
    bronze: 64,
    silver: 27,
    jackpot: 9,
  },
};

export function getSlotSpinCost(spinCount = 0) {
  const base = SLOT_MACHINE_CONFIG.baseCosts;
  if (spinCount < base.length) return base[spinCount];
  let cost = base[base.length - 1];
  for (let i = base.length; i <= spinCount; i++) {
    cost = Math.round((cost * SLOT_MACHINE_CONFIG.growthFactor) / 5) * 5;
  }
  return cost;
}

export const SLOT_BUFFS = {
  // BRONZ (gyakori — a jelenlegi kocsmára érvényes, halmozódó)
  bronze_potency: {
    id: 'bronze_potency',
    tier: 'bronze',
    tierLabel: 'BRONZ NYEREMÉNY',
    symbol: 'bronzeMug',
    name: 'Erősebb csapolás',
    shortName: '+15% Ital',
    description: '+15% italhatás minden toronynak a jelenlegi kocsmában.',
    permanent: false,
  },
  bronze_gold: {
    id: 'bronze_gold',
    tier: 'bronze',
    tierLabel: 'BRONZ NYEREMÉNY',
    symbol: 'bronzeCoin',
    name: 'Bőkezű borravaló',
    shortName: '+12% Arany',
    description: '+12% Arany borravaló minden kiszolgált vendég után.',
    permanent: false,
  },
  bronze_reload: {
    id: 'bronze_reload',
    tier: 'bronze',
    tierLabel: 'BRONZ NYEREMÉNY',
    symbol: 'bronzeGear',
    name: 'Olajozott csapóajtó',
    shortName: '+12% Töltés',
    description: '+12% torony újratöltési sebesség a jelenlegi kocsmában.',
    permanent: false,
  },

  // EZÜST (ritka — a jelenlegi kocsmára érvényes, halmozódó)
  silver_crit: {
    id: 'silver_crit',
    tier: 'silver',
    tierLabel: 'EZÜST NYEREMÉNY',
    symbol: 'silverStar',
    name: 'Kritikus bódulat',
    shortName: '+20% Krit',
    description: '+20% kritikus bódulat esély (1,75× kiszolgáltság-löket találatonként).',
    permanent: false,
  },
  silver_hold: {
    id: 'silver_hold',
    tier: 'silver',
    tierLabel: 'EZÜST NYEREMÉNY',
    symbol: 'silverClover',
    name: 'Mágneses játékasztal',
    shortName: '+2,5s Tartás',
    description: '+2,5 mp extra feltartás a Darts táblánál és Biliárdasztalnál.',
    permanent: false,
  },
  silver_aura: {
    id: 'silver_aura',
    tier: 'silver',
    tierLabel: 'EZÜST NYEREMÉNY',
    symbol: 'silverBell',
    name: 'Ragyogó Házigazda',
    shortName: '+30% Aura',
    description: '+30% Házigazda Aura sugár a Kocsmáros körül.',
    permanent: false,
  },

  // ARANY JACKPOT (ritka — 3 arany korsó, ÖRÖKÖS az „Új kocsma nyitása” után is!)
  jackpot_gold: {
    id: 'jackpot_gold',
    tier: 'jackpot',
    tierLabel: 'ARANY JACKPOT — ÖRÖKÖS!',
    symbol: 'goldMug',
    name: 'Örökös Aranyeső',
    shortName: '+15% Örök Arany',
    description: '+15% kezdő és napi Arany minden új kocsmában örökre!',
    permanent: true,
  },
  jackpot_potency: {
    id: 'jackpot_potency',
    tier: 'jackpot',
    tierLabel: 'ARANY JACKPOT — ÖRÖKÖS!',
    symbol: 'goldMug',
    name: 'Örökös Mesterfogás',
    shortName: '+10% Örök Erő',
    description: '+10% alap italhatás minden italtoronynak örökre!',
    permanent: true,
  },
  jackpot_patience: {
    id: 'jackpot_patience',
    tier: 'jackpot',
    tierLabel: 'ARANY JACKPOT — ÖRÖKÖS!',
    symbol: 'goldMug',
    name: 'Örökös Jóhírnév',
    shortName: '+10 Örök Hírnév',
    description: '+10 kezdő Hírnév minden új kocsmában és -10% Hírnév-veszteség kiszökő vendégektől örökre!',
    permanent: true,
  },
};

export const SLOT_REEL_SYMBOLS = [
  'bronzeMug',
  'bronzeCoin',
  'bronzeGear',
  'silverStar',
  'silverClover',
  'silverBell',
  'goldMug',
];

export function rollSlotOutcome() {
  const w = SLOT_MACHINE_CONFIG.weights;
  const total = w.bronze + w.silver + w.jackpot;
  const roll = Math.random() * total;
  let tier = 'bronze';
  if (roll >= w.bronze + w.silver) tier = 'jackpot';
  else if (roll >= w.bronze) tier = 'silver';

  const pool = Object.values(SLOT_BUFFS).filter((b) => b.tier === tier);
  const buff = pool[Math.floor(Math.random() * pool.length)];

  let reels;
  if (tier === 'jackpot') {
    reels = ['goldMug', 'goldMug', 'goldMug'];
  } else if (tier === 'silver') {
    reels = [buff.symbol, buff.symbol, buff.symbol];
  } else {
    // Bronz: 2 egyező bronz szimbólum + 1 másik bronz szimbólum
    const others = ['bronzeMug', 'bronzeCoin', 'bronzeGear'].filter((s) => s !== buff.symbol);
    const alt = others[Math.floor(Math.random() * others.length)];
    reels = [buff.symbol, buff.symbol, alt];
  }
  return { tier, buff, reels };
}

export const ANGRY_GUEST_INSULTS = [
  'Itt még egy rendes sört se kapni!',
  'Micsoda lepukkant csehó!',
  'Soha többé nem teszem be ide a lábam!',
  'Ezt hívják vendéglátásnak?!',
  'Üres a pult, száraz a torkom — borzalom!',
  'Ilyen kiszolgálást még nem láttam!',
];

export const TAX_COLLECTOR_INSULTS = [
  'Rend nincs, az adó viszont az enyém!',
  'Ez a lepukkant kocsma is adózik!',
  'Kassza kiürítve — viszlát holnap!',
];

// Törzsvendég (szövetséges dumagép) szövegei, amikkel feltartja a többi vendéget
export const REGULAR_PATRON_QUIPS = [
  'Hallod, meséljek a 84-es szüretemről?!',
  'Várj má’, még egy rövid sztorit!',
  'Na ne siess, ülj le mellém egy szóra!',
  'Ismered azt a viccet, hogy bemegy a molnár…?',
  'Édesapáddal mennyit ittunk itt régen!',
  'Gyere vissza, még el se mondtam a végét!',
];

// Menekülő vendégek felkiáltásai, amikor a Büdös alkesz kergeti őket
export const SCARED_FLEE_QUIPS = [
  'Fúj, micsoda bűz!',
  'Meneküljünk, utolér!',
  'Valaki nyisson ablakot!!',
  'Húzzunk innen gyorsan!',
];

// Rejtett kocsma-ökoszisztéma beszólások (ebből jön rá a játékos a háttér-összefüggésekre!)
export const NO_RESTROOM_QUIPS = [
  'Heh, itt még mosdó sincs — pont nekem való!',
  'Koszos csehó, itt nem szólnak rám!',
  'Mosdó nélkül ez a legjobb búvóhely!',
];

export const NO_RULES_QUIPS = [
  'Itt nincs házirend, azt csinálok amit akarok!',
  'Se dorong, se rend? Ide az italt!',
  'Ki állít meg itt engem?!',
];

export const DANDY_MIRROR_QUIPS = [
  'Ó, micsoda tükör! Megigazítom a fürtjeimet!',
  'Fenséges aranykeret… igazán jóképű vagyok!',
  'Csak egy pillanat a tükör előtt!',
];

export const BARON_BEER_QUIPS = [
  'Pfuj, lőre! Kiköpöm!',
  'Közönséges sör?! Meg se iszom!',
  'Ezt a moslékot nem iszom meg!',
];

export const LADY_PALINKA_SPIT_QUIPS = [
  'Pfuj, pálinkát?! Kiköpöm!',
  'Jaj, ez borzasztóan erős!',
  'Pálinkát egy hölgynek?! Kizárt!',
];

// Sör-megszokás (minden 3. látogatott nap után a visszatérő vendégek szervezete hozzászokik a sörhöz!)
export const BEER_ADAPT_QUIPS = [
  'Már 3 napja ugyanezt a sört iszom, meg se kottyan!',
  'Hozzászokott a szervezetem ehhez a sörhöz!',
  'Ugyanaz a sör? Már csak víznek érzem!',
  'Csapos, valami új italt! A sört már megszoktam!',
  'Ennyi nap után ez a sör már meg se csíp!',
];

export const BEER_ADAPT_TIERS = [
  { tier: 0, resistPct: 0, mult: 1.0 },
  { tier: 1, resistPct: 25, mult: 0.75 }, // 3+ napja jár ide
  { tier: 2, resistPct: 45, mult: 0.55 }, // 6+ napja jár ide
  { tier: 3, resistPct: 65, mult: 0.35 }, // 9+ napja jár ide
  { tier: 4, resistPct: 80, mult: 0.20 }, // 12+ napja jár ide
];

export function getBeerAdaptation(daysSeen = 0) {
  const tierIdx = Math.min(BEER_ADAPT_TIERS.length - 1, Math.floor(Math.max(0, daysSeen) / 3));
  const cfg = BEER_ADAPT_TIERS[tierIdx];
  return {
    daysSeen: Math.max(0, daysSeen),
    tier: cfg.tier,
    resistPct: cfg.resistPct,
    mult: cfg.mult,
  };
}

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
    range: 5.5,
    fireRate: 1.32, // shots per second
    toleranceDamage: 0.92,
    intoxicationDamage: 15.5,
    projectileSpeed: 15.2,
    splashRadius: 0,
    upgradeBaseCost: 60,
    description: 'Padló csapóajtóból felemelkedő korsó-kilövő torony repülő söröskorsókkal és sörhabos lövésekkel. 2. és 3. szintje a Képességfán oldható fel!',
    color: '#d99526',
  },
  palinka: {
    id: 'palinka',
    kind: 'turret',
    name: 'Pálinkatapult',
    shortName: 'Pálinkatapult',
    drinkType: 'palinka',
    cost: 115,
    range: 6.8,
    fireRate: 0.50,
    toleranceDamage: 1.9,
    intoxicationDamage: 43,
    projectileSpeed: 11.4,
    arcHeight: 2.6,
    splashRadius: 0,
    upgradeBaseCost: 95,
    description: 'Lassú, nehéz kupicás katapult hatalmas hatással. A Melósok fő gyengesége!',
    color: '#e87826',
  },
  koktel: {
    id: 'koktel',
    kind: 'turret',
    name: 'Koktélágyú',
    shortName: 'Koktél',
    drinkType: 'koktel',
    cost: 95,
    range: 5.9,
    fireRate: 0.80,
    toleranceDamage: 1.22,
    intoxicationDamage: 26,
    projectileSpeed: 13.2,
    arcHeight: 1.4,
    splashRadius: 1.95,
    upgradeBaseCost: 80,
    description: 'Színes koktélokat lő rugós katapult-kanállal és területi fröccsenéssel. A Hölgyek fő gyengesége! 2. és 3. szintje a Képességfán oldható fel.',
    color: '#e8488a',
  },
  rum: {
    id: 'rum',
    kind: 'turret',
    name: 'Rumos-ágyú',
    shortName: 'Rum',
    drinkType: 'rum',
    cost: 135,
    range: 6.5,
    fireRate: 0.68,
    toleranceDamage: 2.55,
    intoxicationDamage: 33,
    projectileSpeed: 13.8,
    arcHeight: 1.1,
    splashRadius: 0,
    upgradeBaseCost: 110,
    description: 'Nehéz rumosüvegeket lő csapóajtós töltéssel. Hatékonyan töri minden vendég tűréshatárát; az Úriemberek gyengesége!',
    color: '#b04224',
  },
  rendeles: {
    id: 'rendeles',
    kind: 'station',
    name: 'Rendelésfelvevő pult',
    shortName: 'Pult',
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
    category: 'melosok',
    name: 'Melós',
    subtitle: 'Nehéz fizikai munkás',
    weakness: 'palinka',
    tolerance: 18,
    toleranceLabel: 'Magas',
    speedLabel: 'Lassú',
    intoxicationMax: 135,
    speed: 1.55,
    goldReward: 15,
    hirnevDamage: 4,
    scale: 1.05,
    callouts: ['Hukk!', 'Még egy kört!', 'Csapos, egy felest!', 'Szomjas vagyok!'],
    mysteryDescription: 'Egész nap a bányákban és a földeken izzad. Hatalmas a tűréshatára a sima sörrel szemben — egy Rendelésfelvevő pulttal kiderítheted, mi az igazi gyengéje!',
    description: 'Egész nap a bányákban és a földeken izzad. A sörrel szinte leitatatlan, de a tömény házi pálinka az azonnali gyengéje — pár feles után megroggyan és boldogan távozik.',
  },
  holgy: {
    id: 'holgy',
    category: 'nemesek',
    name: 'Hölgy',
    subtitle: 'Kényes nemesi vendég',
    weakness: 'koktel',
    immuneDrink: 'palinka',
    immuneQuips: LADY_PALINKA_SPIT_QUIPS,
    triggerSkill: 'tukor',
    triggerHintKnown: 'Az Aranykeretes Tükör csábította be a kocsmába!',
    tolerance: 11,
    toleranceLabel: 'Alacsony',
    speedLabel: 'Gyors',
    intoxicationMax: 110,
    speed: 2.35,
    goldReward: 16,
    hirnevDamage: 4,
    scale: 0.96,
    callouts: ['Mily fenséges!', 'Valami különlegeset!', 'Hukk... jaj!', 'Pompás íz!'],
    mysteryDescription: 'Finom ízlésű, gyors léptű nemesi vendég, aki csak az Aranykeretes Tükör után tér be. A tömény PÁLINKÁRA teljesen immunis — meg se issza, kiköpi! Egy Rendelésfelvevő pult felfedi az igazi gyengéjét.',
    description: 'Finom ízlésű, gyors léptű nemes, akit az Aranykeretes Tükör csalt be. A PÁLINKÁRA teljesen immunis (kiköpi, 0 hatás!), viszont a színes, gyümölcsös Koktéloktól pillanatok alatt elégedetté válik.',
  },
  uriember: {
    id: 'uriember',
    category: 'uriemberek',
    name: 'Úriember',
    subtitle: 'Kimért városi úr',
    weakness: 'rum',
    triggerSkill: 'asztalok',
    triggerHintKnown: 'Az Asztalok és padok megjelenése vonzotta be őket!',
    tolerance: 16,
    toleranceLabel: 'Közepes',
    speedLabel: 'Közepes',
    intoxicationMax: 145,
    speed: 1.85,
    goldReward: 19,
    hirnevDamage: 5,
    scale: 1.0,
    callouts: ['Kitűnő évjárat!', 'Valami nemeset, kérem!', 'Hukk!', 'Egészségünkre!'],
    mysteryDescription: 'Cilinderben és monoklival érkezik, de csak akkor ül be, ha már vannak Asztalok és padok. Közepes a tűréshatára — fedd fel a kedvenc italát a Rendelésfelvevő pulttal!',
    description: 'Cilinderben és monoklival érkezik, miután kihelyezted az Asztalokat és padokat. Közepes a tűréshatára, de az érlelt fűszeres Rum azonnal leveszi a lábáról.',
  },
  adobehajto: {
    id: 'adobehajto',
    category: 'specialis',
    name: 'Adóbehajtó',
    subtitle: 'Kasszafosztogató hivatalnok',
    weakness: 'rum',
    tolerance: 15,
    toleranceLabel: 'Közepes',
    speedLabel: 'Fürge',
    intoxicationMax: 140,
    speed: 2.05,
    goldReward: 28,
    hirnevDamage: 3,
    goldSteal: 45,
    isTaxCollector: true,
    scale: 1.02,
    callouts: ['Hol az adó?!', 'Hukk... milyen adó?', 'Kasszát ide!', 'Még egy pohárral!'],
    mysteryDescription: 'Nem inni jött, hanem beszedni a dézsmát! Ha józanul a Söntéspulthoz ér, 45 Aranyat rabol a kasszából. Ha időben leitatod, elfelejti az adót és boldogan kisétál!',
    description: 'Nem inni jött, hanem beszedni a dézsmát! Ha józanul a Söntéspulthoz ér, 45 Aranyat rabol a kasszából. Ha viszont időben leitatod — főleg Rummal — elfelejti az adót és boldogan kisétál!',
  },
  agressziv: {
    id: 'agressziv',
    category: 'specialis',
    name: 'Agresszív iszákos',
    subtitle: 'Kötekedő bajkeverő (Taunt)',
    weakness: 'rum',
    tolerance: 30,
    toleranceLabel: 'Nagyon magas',
    speedLabel: 'Lassú',
    intoxicationMax: 220,
    speed: 1.4,
    goldReward: 26,
    hirnevDamage: 7,
    tauntsTurrets: true,
    counterSkill: 'hazirend',
    triggerHintKnown: 'A hiányzó Házirend miatt merészkednek be többen — a Házirend & dorong visszaszorítja őket!',
    scale: 1.16,
    callouts: ['ENGEM SZOLGÁLJ KI ELŐSZÖR!', 'IDE A KORSÓT!', 'HOZZÁM BESZÉLSZ?!', 'NEHOGY MÁST NÉZZ!'],
    mysteryDescription: 'Hangoskodó, izmos kötekedő, aki minden italtorony figyelmét KÖTELEZŐEN magára vonja! Amíg hatótávban van, minden ágyú csak őt lövi. A Rendelésfelvevő pult felfedi a gyengéjét!',
    description: 'Hangoskodó, izmos kötekedő, aki minden italtorony figyelmét KÖTELEZŐEN magára vonja! Amíg a hatótávban van, minden ágyú csak őt lövi, így fedezve a mögötte jövő vendégeket. Erős Rummal gyorsan leszerelhető.',
  },
  budos: {
    id: 'budos',
    category: 'specialis',
    name: 'Büdös alkesz',
    subtitle: 'Csöves kocsmatöltelék (Gyorsító)',
    weakness: 'koktel',
    tolerance: 14,
    toleranceLabel: 'Közepes',
    speedLabel: 'Fürge',
    intoxicationMax: 135,
    speed: 1.95,
    goldReward: 22,
    hirnevDamage: 5,
    scaresAheadRadius: 5.2,
    hasteBoost: 1.55,
    counterSkill: 'mosdo',
    triggerHintKnown: 'A hiányzó Mosdó miatt lepik el a kocsmát — a Mosdó megépítése visszaszorítja őket!',
    scale: 0.98,
    callouts: ['Adj má’ egy kortyot!', 'Hehe, ne fussatok!', 'Hová szaladsz, koma?!', 'Büff…!'],
    mysteryDescription: 'Elviselhetetlen bűzfelhőt áraszt maga körül! Minden előtte haladó vendég pánikba esve menekül előle és +55%-kal felgyorsul. Derítsd ki pulttal, melyik ital csendesíti le!',
    description: 'Elviselhetetlen bűzfelhőt áraszt maga körül! Minden előtte haladó vendég pánikba esve menekül előle és +55%-kal felgyorsul. Egy illatos, gyümölcsös Koktél azonnal elnyomja a szagát és lecsendesíti!',
  },
  dandy: {
    id: 'dandy',
    category: 'nemesek',
    name: 'Hiú Dandy',
    subtitle: 'Kényes piperkőc (Pletykás)',
    weakness: 'koktel',
    tolerance: 18,
    toleranceLabel: 'Magas',
    speedLabel: 'Fürge',
    intoxicationMax: 160,
    speed: 2.15,
    goldReward: 34,
    hirnevBonus: 1,
    hirnevDamage: 9,
    admiresMirror: true,
    triggerSkill: 'csillarok',
    triggerHintKnown: 'A Csillárok előkelő fénye és az Aranykeretes Tükör vonzotta be!',
    scale: 0.99,
    callouts: ['Mily előkelő hely!', 'Hová tűnt a stílus?', 'Jaj, a hajam!', 'Kifinomult ízt kérek!'],
    mysteryDescription: 'Pávaként lépdelő, kényes piperkőc, aki az előkelő Csillárok fényére érkezik. Megáll megcsodálni magát a tükörben, de józanul -9 Hírnevet ront pletykával! Kiszolgálva bőkezűen fizet (+1 Hírnév).',
    description: 'Pávaként lépdelő piperkőc, akit a Csillárok előkelő fénye és az Aranykeretes Tükör csalt be! A tükörnél megáll igazgatni a frizuráját, de józanul -9 Hírnevet ront. Koktéllal azonnal elkápráztatható (+1 Hírnév)!',
  },
  baro: {
    id: 'baro',
    category: 'uriemberek',
    name: 'Főúri Báró',
    subtitle: 'Bársonyszék-kedvelő főnemes',
    weakness: 'rum',
    immuneDrink: 'sor',
    immuneQuips: BARON_BEER_QUIPS,
    tolerance: 36,
    toleranceLabel: 'Óriási',
    speedLabel: 'Lomha',
    intoxicationMax: 275,
    speed: 1.32,
    goldReward: 46,
    hirnevBonus: 2,
    hirnevDamage: 12,
    triggerSkill: 'barsonySzek',
    triggerHintKnown: 'A Bársonyos Székek híre csalta be a kocsmába!',
    scale: 1.14,
    callouts: ['Micsoda kényelem!', 'Királyi kiszolgálást!', 'Ez a bársony… fenséges!', 'Csapos, a legjobbat!'],
    mysteryDescription: 'Tekintélyes főnemes szőrmegalléros köpenyben. A közönséges SÖRRE TELJESEN IMMUNIS — meg se issza, kiköpi (0 hatás)! Ha józanul a pulthoz ér, -12 Hírnevet visz el, de kiszolgálva szép jutalmat ad (+2 Hírnév)!',
    description: 'A Bársonyos Székek hírére érkezett főnemes! A SÖRRE TELJESEN IMMUNIS (kiköpi, 0 hatás!) és józanul -12 Hírnevet visz el, viszont érlelt Rummal hamar megpuhul, és 46 Aranyat + 2 Hírnevet hagy hátra!',
  },
  boss: {
    id: 'boss',
    category: 'bossok',
    name: 'Kocsmatöltelék Bajnok',
    subtitle: 'Legendás ivóbajnok',
    weakness: 'palinka',
    tolerance: 65,
    toleranceLabel: 'Gigantikus',
    speedLabel: 'Lomha',
    intoxicationMax: 620,
    speed: 1.15,
    goldReward: 90,
    hirnevBonus: 14,
    hirnevDamage: 20,
    isBoss: true,
    scale: 1.65,
    callouts: ['MÉG EGY HORDÓT!', 'HUKK! KI A BAJNOK?!', 'EZ AZ IGAZI!', 'IDE A LEGJOBBAT!'],
    mysteryDescription: 'Hatalmas termetű ivóbajnok, aki minden 5. napon (5., 10., 15. nap) éjfél körül teszi próbára a kocsmát. Gigantikus tűréshatára van, legyőzése +14 extra Hírnevet ad!',
    description: 'Hatalmas termetű ivóbajnok, aki minden 5. napon (5., 10., 15. nap) éjfél körül teszi próbára a kocsmát. Gigantikus tűréshatárát nehéz áttörni, de erős Pálinka-tűzzel megfékezhető, és legyőzése +14 extra Hírnevet ad!',
  },
  szurkolo: {
    id: 'szurkolo',
    category: 'specialis',
    name: 'Fociszurkoló',
    subtitle: 'Dobos meccs-rajongó (Event)',
    weakness: 'sor',
    tolerance: 16,
    toleranceLabel: 'Közepes',
    speedLabel: 'Fürge',
    intoxicationMax: 155,
    speed: 2.02,
    goldReward: 24,
    hirnevDamage: 6,
    drumAuraRadius: 4.6,
    scale: 1.04,
    callouts: ['RIA-RIA!', 'GÓÓÓL! SÖRT IDE!', 'BUMM-BUMM-BUMM!', 'HAJRÁ FIÚK!'],
    mysteryDescription: 'A Focimeccs esemény alatt özönlenek be sálban és nagy fa dobbal! Dobszavuk felpörgeti a körülöttük lévő vendégeket (gyorsabbak lesznek és lerázzák az állomásokat). Fedd fel pulttal a gyengéjét!',
    description: 'A Focimeccs esemény dobos szurkolója! Dobszava felpörgeti a 4,6 m-en belüli vendégeket. Meccs után egy hideg SÖR azonnal leveszi a lábáról (és nem hat rá a Sör-megszokás)!',
  },
};

// VÉLETLENSZERŰ NAPI ESEMÉNYEK (3. NAPTÓL — A VILÁGTÉRKÉP NEHÉZSÉGE ALAPJÁN DURVULNAK!)
export const DAILY_EVENT_ORDER = [
  'vihar',
  'megrongalt_budi',
  'kocsmai_bunyo',
  'focimeccs',
  'torony_szabotazs',
  'fizetesnap',
];

export function rollDailyEvent(dayNum, regionId = 'magyarorszag', lastEventId = null) {
  if (dayNum < 3) return null;
  // 82% esély véletlen eseményre a 3. naptól minden este (soha nem ismétli pontosan az előzőt)
  if (Math.random() > 0.82) return null;

  const reg = WORLD_REGIONS[regionId] || WORLD_REGIONS.magyarorszag;
  const lvl = Math.max(0, Math.min(3, (reg.stars || 1) - 1)); // 0: Könnyű, 1: Közepes, 2: Nehéz, 3: Extrém
  const diffTags = ['ENYHE', 'KÖZEPES', 'KEMÉNY', 'BRUTÁLIS'];
  const diffLabel = diffTags[lvl];

  const pool = DAILY_EVENT_ORDER.filter((id) => id !== lastEventId);
  const pickedId = pool[(Math.random() * pool.length) | 0];

  if (pickedId === 'vihar') {
    const crowdMult = [1.35, 1.48, 1.65, 1.85][lvl];
    const crowdPct = Math.round((crowdMult - 1) * 100);
    const isSnow = regionId === 'norvegia';
    const isSand = regionId === 'szaud_arabia';
    const weatherKind = isSnow ? 'snow' : isSand ? 'sand' : 'rain';
    const title = isSnow
      ? 'Északi Hóvihar!'
      : isSand
      ? 'Sivatagi Homokvihar!'
      : 'Szakad az eső!';
    const rangePenalty = isSand ? 0.88 : 1.0;
    return {
      id: 'vihar',
      weatherKind,
      icon: isSnow ? '❄' : isSand ? '🌪' : '🌧',
      title,
      shortTitle: `${title} (+${crowdPct}% vendég)`,
      diffLabel,
      lvl,
      crowdMult,
      tolMult: 0.9,
      goldMult: 1.25,
      rangeMult: rangePenalty,
      hirnevClearBonus: [4, 6, 8, 11][lvl],
      description: isSand
        ? `Homokvihar tombol odakint! Mindenki betér (+${crowdPct}% vendég), a por miatt -12% torony-hatótáv, de +25% Arany és +${[4, 6, 8, 11][lvl]} Hírnév zárórakor!`
        : `${isSnow ? 'Hóvihar' : 'Felhőszakadás'} odakint! Mindenki fedél alá menekül (+${crowdPct}% vendég, -10% tűréshatár), de +25% Arany és +${[4, 6, 8, 11][lvl]} Hírnév zárórakor!`,
    };
  }

  if (pickedId === 'megrongalt_budi') {
    const extraBudos = [3, 5, 7, 9][lvl];
    return {
      id: 'megrongalt_budi',
      icon: '🚽',
      title: 'Megrongálták a budit!',
      shortTitle: `Megrongált budi (+${extraBudos} Büdös)`,
      diffLabel,
      lvl,
      disableRestroom: true,
      extraGuests: { budos: extraBudos },
      budosGoldMult: 1.4,
      hirnevClearBonus: [4, 6, 8, 10][lvl],
      description: `Valaki szétverte a mosdót! Ma este nem véd a Mosdó, +${extraBudos} extra Büdös alkesz özönlik be (felgyorsítják a többieket) — de +40% Arany jár értük és +${[4, 6, 8, 10][lvl]} Hírnév zárórakor!`,
    };
  }

  if (pickedId === 'kocsmai_bunyo') {
    const extraAgr = [3, 5, 7, 9][lvl];
    return {
      id: 'kocsmai_bunyo',
      icon: '🥊',
      title: 'Kocsmai bunyó este!',
      shortTitle: `Kocsmai bunyó (+${extraAgr} Agresszív)`,
      diffLabel,
      lvl,
      disableHouseRules: true,
      extraGuests: { agressziv: extraAgr },
      agresszivHirnevBonus: 1,
      hirnevClearBonus: [4, 6, 8, 12][lvl],
      description: `Elszabadultak az indulatok! +${extraAgr} extra Agresszív iszákos provokálja a tornyaidat — de minden kiszolgált kötekedő +1 Hírnevet ad (+${[4, 6, 8, 12][lvl]} Hírnév zárórakor)!`,
    };
  }

  if (pickedId === 'focimeccs') {
    const fanCount = [4, 6, 8, 11][lvl];
    const drumBoost = [1.28, 1.36, 1.44, 1.52][lvl];
    const boostPct = Math.round((drumBoost - 1) * 100);
    return {
      id: 'focimeccs',
      icon: '⚽',
      title: 'Focimeccs utáni roham!',
      shortTitle: `Focimeccs! (+${fanCount} Szurkoló)`,
      diffLabel,
      lvl,
      crowdMult: 1.18,
      extraGuests: { szurkolo: fanCount },
      drumHasteBoost: drumBoost,
      hirnevClearBonus: [6, 8, 11, 15][lvl],
      description: `Vége a meccsnek! ${fanCount} dobos Fociszurkoló rohanja meg a kocsmát — dobszavuk +${boostPct}%-kal felpörgeti a körülöttük lévő vendégeket! Túlélésért +${[6, 8, 11, 15][lvl]} Hírnév!`,
    };
  }

  if (pickedId === 'torony_szabotazs') {
    const interval = [26, 22, 18, 15][lvl];
    const maxBroken = [1, 1, 2, 2][lvl];
    const autoFix = [14, 18, 22, 26][lvl];
    return {
      id: 'torony_szabotazs',
      icon: '🔧',
      title: 'Torony-szabotázs!',
      shortTitle: `Torony-szabotázs ([E] javítás!)`,
      diffLabel,
      lvl,
      sabotageInterval: interval,
      sabotageMaxBroken: maxBroken,
      sabotageAutoFix: autoFix,
      goldMult: 1.3,
      hirnevClearBonus: [5, 7, 10, 14][lvl],
      description: `Randalírozók rongálják a tornyaidat (${interval} mp-enként akár ${maxBroken} torony leáll)! Sétálj oda a Kocsmárossal és nyomj [E]-t az azonnali javításhoz! Bónusz: +30% Arany és +${[5, 7, 10, 14][lvl]} Hírnév!`,
    };
  }

  // fizetesnap — Adórazzia & Fizetésnap
  const extraTax = [2, 3, 5, 7][lvl];
  const tolMult = [1.12, 1.18, 1.24, 1.32][lvl];
  const tolPct = Math.round((tolMult - 1) * 100);
  return {
    id: 'fizetesnap',
    icon: '💰',
    title: 'Adórazzia & Fizetésnap!',
    shortTitle: `Fizetésnap (+45% Arany, +${extraTax} Adó)`,
    diffLabel,
    lvl,
    tolMult,
    goldMult: 1.45,
    extraGuests: { adobehajto: extraTax },
    hirnevClearBonus: [4, 6, 8, 10][lvl],
    description: `Fizetésnap van (+45% Arany minden vendégtől!), de a vendégek +${tolPct}%-kal szívósabbak, és +${extraTax} extra Adóbehajtó vadászik a kasszádra!`,
  };
}

export const ABILITIES = {
  hazAjandeka: {
    id: 'hazAjandeka',
    skillId: 'hazAjandekaPlus',
    name: 'A ház ajándéka',
    hotkey: '1',
    cooldown: 24,
    description: 'Minden lerakott italtorony azonnal lead egy ingyenes, összehangolt sortüzet!',
  },
  zaroraKolomp: {
    id: 'zaroraKolomp',
    skillId: 'zaroraKolompPlus',
    name: 'Záróra-kolomp',
    hotkey: '2',
    cooldown: 28,
    knockbackDistance: 5.2,
    staggerDuration: 2.2,
    maxAffected: 8,
    description: 'Megkondítja a csengőt: hátralöki és megtántorítja a Söntéspulthoz legközelebbi vendégeket.',
  },
  oriashordo: {
    id: 'oriashordo',
    skillId: 'oriashordoPlus',
    name: 'Óriáshordó',
    shortName: 'Óriáshordó',
    hotkey: '3',
    cooldown: 34,
    speed: 9.5,
    toleranceDamage: 7,
    intoxicationDamage: 26,
    slowFactor: 0.45,
    slowDuration: 4.5,
    description: 'Egy hatalmas tölgyfahordót gurít végig a pulttól az ösvényen, csökkentve a tűréshatárt és lassítva mindenkit.',
  },
};

// 3 ÁGÚ PERGAMEN KÉPESSÉGFA SZINERGIA-HIDAKKAL (a tervrajz pontos elrendezése!)
// Fejlesztés ugrás formázó: régi > új (pl. "+10% > +20%")
export function fmtUpgradeJump(cur, next) {
  return `<span class="stat-jump"><span class="sj-old">${cur}</span> <span class="sj-arrow">&gt;</span> <span class="sj-new">${next}</span></span>`;
}

// =========================================================================
// BLOONS TD-STÍLUSÚ EGYEDI TORONY SKILLFÁK (4 ITALTORONY × 3 ÁG × 3 SZINT = 36 FEJLESZTÉS!)
// Parafatablán Hírnévért sorban feloldhatók (I -> II -> III), majd meccs közben
// a jobb oldali torony-fejlesztő panelen Aranyért sorban megvehetők (max 3-2-0 crosspath)!
// =========================================================================
export const TURRET_SKILL_IDS = ['sorcsap', 'palinka', 'koktel', 'rum'];
export const PATH_KEYS = ['A', 'B', 'C'];

export const TOWER_UPGRADE_PATHS = {
  sorcsap: {
    A: {
      name: 'Nehéz Habágyú',
      subtitle: 'Nyers erő & kritikus hab',
      color: '#e5a324',
      tiers: [
        {
          id: 'tp_sorcsap_A1',
          tier: 1,
          name: 'Sűrű Barna Sör',
          icon: 'sor',
          hirnevCost: 8,
          goldCost: 55,
          shortEffect: '+30% erő & pajzsbontás',
          description: 'Sűrű, kézműves barna sör: +30% kiszolgálás és +30% Tűréshatár-pajzs bontás!',
          mods: { dmgMult: 1.30, tolMult: 1.30 },
        },
        {
          id: 'tp_sorcsap_A2',
          tier: 2,
          name: 'Dupla Hordó-cső',
          icon: 'sorcsap',
          hirnevCost: 16,
          goldCost: 105,
          shortEffect: '+45% erő • 2. szintű cső',
          description: 'Megerősített rézpántos cső: további +45% erő és pajzsbontás, vizuálisan 2. szintű Sörágyú!',
          mods: { dmgMult: 1.45, tolMult: 1.45, visualLevel: 2 },
        },
        {
          id: 'tp_sorcsap_A3',
          tier: 3,
          name: 'Háromcsövű Sörszörny',
          icon: 'sorcsap',
          hirnevCost: 26,
          goldCost: 195,
          shortEffect: '+65% erő • 25% 2× Krit!',
          description: 'Brutális csúcságyú: +65% erő, 25% eséllyel 2× kritikus habrobbanás, 3. vizuális szint!',
          mods: { dmgMult: 1.65, tolMult: 1.65, critChance: 0.25, critMult: 2.0, visualLevel: 3 },
        },
      ],
    },
    B: {
      name: 'Gyorstüzelő Csap',
      subtitle: 'Tűzgyorsaság & dupla lövés',
      color: '#52b8ff',
      tiers: [
        {
          id: 'tp_sorcsap_B1',
          tier: 1,
          name: 'Olajozott Csapóajtó',
          icon: 'sorcsap',
          hirnevCost: 8,
          goldCost: 50,
          shortEffect: '+25% tűzgyorsaság',
          description: 'Villámgyorsan csapódó padlóajtó: +25% lövési sebesség!',
          mods: { rateMult: 1.25 },
        },
        {
          id: 'tp_sorcsap_B2',
          tier: 2,
          name: 'Nyomásfokozó Szelep',
          icon: 'sor',
          hirnevCost: 16,
          goldCost: 100,
          shortEffect: '+35% gyorsaság • +15% táv',
          description: 'Nagynyomású sörhordó: +35% tűzgyorsaság és +15% hatótáv!',
          mods: { rateMult: 1.35, rangeMult: 1.15, visualLevel: 2 },
        },
        {
          id: 'tp_sorcsap_B3',
          tier: 3,
          name: 'Sör-Géppuska',
          icon: 'sorcsap',
          hirnevCost: 26,
          goldCost: 190,
          shortEffect: '+45% gyors • DUPLA lövés!',
          description: 'Minden lövés 2 habzó korsót lő ki két közeli vendégre, +45% tűzgyorsasággal!',
          mods: { rateMult: 1.45, multiShot: 2, visualLevel: 3 },
        },
      ],
    },
    C: {
      name: 'Hab-taktika',
      subtitle: 'Lassítás, fröccsenés & Arany',
      color: '#7ef29a',
      tiers: [
        {
          id: 'tp_sorcsap_C1',
          tier: 1,
          name: 'Ragadós Sörhab',
          icon: 'sor',
          hirnevCost: 8,
          goldCost: 55,
          shortEffect: '25% lassítás (2,2 mp)',
          description: 'Ragadós hab-találat: 25%-kal lelassítja az eltalált vendéget 2,2 másodpercre!',
          mods: { slowFactor: 0.75, slowDuration: 2.2 },
        },
        {
          id: 'tp_sorcsap_C2',
          tier: 2,
          name: 'Habos Fröccsenés',
          icon: 'sor',
          hirnevCost: 16,
          goldCost: 110,
          shortEffect: '1,6 m területi hab-AoE',
          description: 'A korsók 1,6 m-es területen szétfröccsennek, a szomszédokat is sebezve és lassítva!',
          mods: { splashRadius: 1.6, visualLevel: 2 },
        },
        {
          id: 'tp_sorcsap_C3',
          tier: 3,
          name: 'Arany-csapolás',
          icon: 'gold',
          hirnevCost: 26,
          goldCost: 185,
          shortEffect: '+35% Arany • 35% lassítás',
          description: 'A sörtalálattól elázott vendégek +35% extra Aranyat fizetnek, és 35%-kal lassulnak!',
          mods: { slowFactor: 0.65, slowDuration: 3.0, bonusGoldMult: 1.35, visualLevel: 3 },
        },
      ],
    },
  },

  palinka: {
    A: {
      name: 'Kerítésszaggató',
      subtitle: 'Brutális egycélpont-burst',
      color: '#ff8a2b',
      tiers: [
        {
          id: 'tp_palinka_A1',
          tier: 1,
          name: 'Dupla Feles',
          icon: 'palinka',
          hirnevCost: 12,
          goldCost: 85,
          shortEffect: '+35% erő & pajzsbontás',
          description: 'Kétszeres adag házi párlat: +35% kiszolgálás és pajzsbontás!',
          mods: { dmgMult: 1.35, tolMult: 1.35 },
        },
        {
          id: 'tp_palinka_A2',
          tier: 2,
          name: 'Kisüsti Párlat',
          icon: 'palinka',
          hirnevCost: 20,
          goldCost: 150,
          shortEffect: '+50% erő • 2. szint',
          description: 'Rézüstben főzött tömény: további +50% erő és pajzsbontás!',
          mods: { dmgMult: 1.50, tolMult: 1.50, visualLevel: 2 },
        },
        {
          id: 'tp_palinka_A3',
          tier: 3,
          name: '70°-os Betyár Pálinka',
          icon: 'palinka',
          hirnevCost: 32,
          goldCost: 245,
          shortEffect: '+80% erő • +40% Boss/Melós',
          description: 'Legendás erősség: +80% alap erő és extra +40% sebzés Melósok & a Bajnok ellen!',
          mods: { dmgMult: 1.80, tolMult: 1.80, bossMelosMult: 1.4, visualLevel: 3 },
        },
      ],
    },
    B: {
      name: 'Pálinka-Gőzfelhő',
      subtitle: 'Területi robbanás & pajzstörés',
      color: '#ffd147',
      tiers: [
        {
          id: 'tp_palinka_B1',
          tier: 1,
          name: 'Forró Pára',
          icon: 'palinka',
          hirnevCost: 12,
          goldCost: 80,
          shortEffect: '1,6 m területi gőz-AoE',
          description: 'A kupicák becsapódáskor 1,6 m-es forró pálinka-párát robbantanak!',
          mods: { splashRadius: 1.6 },
        },
        {
          id: 'tp_palinka_B2',
          tier: 2,
          name: 'Tömény Gőzfelhő',
          icon: 'palinka',
          hirnevCost: 20,
          goldCost: 145,
          shortEffect: '2,4 m gőz • +25% erő',
          description: '2,4 m-es sűrű pálinka-felhő +25% extra sebzéssel minden közeli vendégre!',
          mods: { splashRadius: 2.4, dmgMult: 1.25, visualLevel: 2 },
        },
        {
          id: 'tp_palinka_B3',
          tier: 3,
          name: 'Hordó-Bomba',
          icon: 'palinka',
          hirnevCost: 32,
          goldCost: 235,
          shortEffect: '3,1 m AoE • +60% pajzstörés',
          description: 'Óriási 3,1 m-es robbanás, ami +60% extra pajzsbontással zúzza szét a tömeget!',
          mods: { splashRadius: 3.1, tolMult: 1.60, visualLevel: 3 },
        },
      ],
    },
    C: {
      name: 'Mesterlövész Katapult',
      subtitle: 'Hatótáv, gyorsaság & bénítás',
      color: '#a382ff',
      tiers: [
        {
          id: 'tp_palinka_C1',
          tier: 1,
          name: 'Feszes Rugó',
          icon: 'palinka',
          hirnevCost: 12,
          goldCost: 80,
          shortEffect: '+22% gyors • +18% táv',
          description: 'Acélrugós katapultkar: +22% tűzgyorsaság és +18% hatótáv!',
          mods: { rateMult: 1.22, rangeMult: 1.18 },
        },
        {
          id: 'tp_palinka_C2',
          tier: 2,
          name: 'Nagyívű Hajítás',
          icon: 'palinka',
          hirnevCost: 20,
          goldCost: 140,
          shortEffect: '+28% gyors • +28% táv',
          description: 'Szinte az egész főtermet átlátja (+28% hatótáv, +28% gyorsaság)!',
          mods: { rateMult: 1.28, rangeMult: 1.28, visualLevel: 2 },
        },
        {
          id: 'tp_palinka_C3',
          tier: 3,
          name: 'Bódító Ütés',
          icon: 'palinka',
          hirnevCost: 32,
          goldCost: 230,
          shortEffect: '1,1 mp bénítás +25% gyors',
          description: 'Minden kupica 1,1 másodpercre megtántorítja (stun) a célpontot, +25% tűzgyorsasággal!',
          mods: { rateMult: 1.25, stunDuration: 1.1, visualLevel: 3 },
        },
      ],
    },
  },

  koktel: {
    A: {
      name: 'Mester Koktélgyár',
      subtitle: 'Óriási területi splash & erő',
      color: '#ff5c93',
      tiers: [
        {
          id: 'tp_koktel_A1',
          tier: 1,
          name: 'Trópusi Mix',
          icon: 'koktel',
          hirnevCost: 12,
          goldCost: 75,
          shortEffect: '+30% erő • +20% splash',
          description: 'Színes, ütős keverék: +30% kiszolgálás és +20% fröccsenési sugár!',
          mods: { dmgMult: 1.30, tolMult: 1.25, splashMult: 1.20 },
        },
        {
          id: 'tp_koktel_A2',
          tier: 2,
          name: 'Dupla Keverőtartály',
          icon: 'koktel',
          hirnevCost: 20,
          goldCost: 135,
          shortEffect: '+45% erő • +28% splash',
          description: 'Ikertartályos gép: +45% erő, +28% splash sugár, 2. vizuális szint!',
          mods: { dmgMult: 1.45, tolMult: 1.35, splashMult: 1.28, visualLevel: 2 },
        },
        {
          id: 'tp_koktel_A3',
          tier: 3,
          name: 'Flambírozott Koktél',
          icon: 'koktel',
          hirnevCost: 32,
          goldCost: 225,
          shortEffect: '+75% erő • 3. szint gyár',
          description: 'Lángoló mesterkoktél: +75% erő óriási területi fröccsenéssel, 3. vizuális szint!',
          mods: { dmgMult: 1.75, tolMult: 1.50, splashMult: 1.25, visualLevel: 3 },
        },
      ],
    },
    B: {
      name: 'Robotkar-Tornádó',
      subtitle: 'Gyorstüzelés & dupla pohár',
      color: '#5ce1e6',
      tiers: [
        {
          id: 'tp_koktel_B1',
          tier: 1,
          name: 'Gyorsított Robotkar',
          icon: 'koktel',
          hirnevCost: 12,
          goldCost: 70,
          shortEffect: '+25% tűzgyorsaság',
          description: 'Turbó citrom- és esernyő-adagoló: +25% tűzgyorsaság!',
          mods: { rateMult: 1.25 },
        },
        {
          id: 'tp_koktel_B2',
          tier: 2,
          name: 'Rázógép Turbó',
          icon: 'koktel',
          hirnevCost: 20,
          goldCost: 130,
          shortEffect: '+35% gyors • +18% táv',
          description: 'Nagynyomású koktél-rázó: +35% gyorsaság és +18% hatótáv!',
          mods: { rateMult: 1.35, rangeMult: 1.18, visualLevel: 2 },
        },
        {
          id: 'tp_koktel_B3',
          tier: 3,
          name: 'Koktél-Zivatar',
          icon: 'koktel',
          hirnevCost: 32,
          goldCost: 220,
          shortEffect: '+40% gyors • DUPLA pohár!',
          description: 'Egyszerre 2 koktélpoharat vet ki két célpontra, +40% sebességgel!',
          mods: { rateMult: 1.40, multiShot: 2, visualLevel: 3 },
        },
      ],
    },
    C: {
      name: 'Illatos Varázs',
      subtitle: 'Gyengeség-felfedés & Arany',
      color: '#ffe066',
      tiers: [
        {
          id: 'tp_koktel_C1',
          tier: 1,
          name: 'Citrom-Illat',
          icon: 'rendeles',
          hirnevCost: 12,
          goldCost: 75,
          shortEffect: 'Felfedi a gyengeségeket!',
          description: 'A koktél-fröccsenés 3,2 m-en belül felfedi a vendégek rejtett italgyengeségét!',
          mods: { revealRadius: 3.2 },
        },
        {
          id: 'tp_koktel_C2',
          tier: 2,
          name: 'Esernyős Zavarás',
          icon: 'koktel',
          hirnevCost: 20,
          goldCost: 135,
          shortEffect: '30% lassítás (2,6 mp)',
          description: 'A koktéltól elkápráztatott vendégek 30%-kal lassabban tántorognak 2,6 mp-ig!',
          mods: { slowFactor: 0.70, slowDuration: 2.6, visualLevel: 2 },
        },
        {
          id: 'tp_koktel_C3',
          tier: 3,
          name: 'Luxus Borravaló',
          icon: 'gold',
          hirnevCost: 32,
          goldCost: 215,
          shortEffect: '+40% Arany • +20% jelölés',
          description: 'Az eltalált vendégek +40% extra Aranyat hagynak és +20% extra sebzést kapnak mindentől!',
          mods: { bonusGoldMult: 1.40, markVulnMult: 1.20, visualLevel: 3 },
        },
      ],
    },
  },

  rum: {
    A: {
      name: 'Pajzsromboló Kalóz',
      subtitle: 'Brutális pajzstörés & kivégzés',
      color: '#d94826',
      tiers: [
        {
          id: 'tp_rum_A1',
          tier: 1,
          name: 'Sötét Karibi Rum',
          icon: 'rum',
          hirnevCost: 14,
          goldCost: 95,
          shortEffect: '+45% pajzsbontás',
          description: 'Nehéz karibi párlat: +45% Tűréshatár-pajzs bontás minden lövéssel!',
          mods: { tolMult: 1.45, dmgMult: 1.15 },
        },
        {
          id: 'tp_rum_A2',
          tier: 2,
          name: 'Fűszeres Csempészrum',
          icon: 'rum',
          hirnevCost: 22,
          goldCost: 165,
          shortEffect: '+65% pajzs • +35% erő',
          description: 'Többször érlelt csempészrum: +65% pajzsbontás és +35% kiszolgálás!',
          mods: { tolMult: 1.65, dmgMult: 1.35, visualLevel: 2 },
        },
        {
          id: 'tp_rum_A3',
          tier: 3,
          name: 'Pajzs-Zúzó Ágyúgolyó',
          icon: 'rum',
          hirnevCost: 34,
          goldCost: 265,
          shortEffect: '+110% pajzs • 35% alatt TÖR!',
          description: 'Brutális palack-találat: +110% pajzsbontás és azonnal szilánkokra töri a 35% alatti pajzsokat!',
          mods: { tolMult: 2.10, dmgMult: 1.35, shatterThreshold: 0.35, visualLevel: 3 },
        },
      ],
    },
    B: {
      name: 'Kapitány Tartaléka',
      subtitle: 'Lassítás, splash & hátralökés',
      color: '#4ea8de',
      tiers: [
        {
          id: 'tp_rum_B1',
          tier: 1,
          name: 'Tántorgó Korty',
          icon: 'rum',
          hirnevCost: 14,
          goldCost: 90,
          shortEffect: '28% lassítás (2,8 mp)',
          description: 'Az erős rumtól 28%-kal lelassul minden eltalált vendég 2,8 másodpercre!',
          mods: { slowFactor: 0.72, slowDuration: 2.8 },
        },
        {
          id: 'tp_rum_B2',
          tier: 2,
          name: 'Matróz-Hullám',
          icon: 'rum',
          hirnevCost: 22,
          goldCost: 160,
          shortEffect: '1,8 m rum-fröccsenés',
          description: 'A rumosüveg 1,8 m-es körben fröccsen szét, minden szomszédot lassítva!',
          mods: { splashRadius: 1.8, visualLevel: 2 },
        },
        {
          id: 'tp_rum_B3',
          tier: 3,
          name: 'Visszalökő Sortűz',
          icon: 'rum',
          hirnevCost: 34,
          goldCost: 255,
          shortEffect: '1,6 m hátralökés • 40% lassítás',
          description: 'A nehéz rumosüveg 1,6 m-t hátralöki a vendéget a pulttól, 40%-os lassítással!',
          mods: { knockback: 1.6, slowFactor: 0.60, slowDuration: 3.2, visualLevel: 3 },
        },
      ],
    },
    C: {
      name: 'Hosszúcsövű Hordóágyú',
      subtitle: 'Táv, gyorsaság & Nemes-vadász',
      color: '#f2b82c',
      tiers: [
        {
          id: 'tp_rum_C1',
          tier: 1,
          name: 'Kalibrált Ágyúcső',
          icon: 'rum',
          hirnevCost: 14,
          goldCost: 90,
          shortEffect: '+22% táv • +20% gyors',
          description: 'Hosszított rézcső: +22% hatótáv és +20% tűzgyorsaság!',
          mods: { rangeMult: 1.22, rateMult: 1.20 },
        },
        {
          id: 'tp_rum_C2',
          tier: 2,
          name: 'Forgó Rézcsap',
          icon: 'rum',
          hirnevCost: 22,
          goldCost: 155,
          shortEffect: '+30% táv • +30% gyors',
          description: 'Villámgyorsan forgó állvány: +30% hatótáv és +30% tűzgyorsaság!',
          mods: { rangeMult: 1.30, rateMult: 1.30, visualLevel: 2 },
        },
        {
          id: 'tp_rum_C3',
          tier: 3,
          name: 'Adóbehajtó Réme',
          icon: 'rum',
          hirnevCost: 34,
          goldCost: 250,
          shortEffect: '+35% gyors • +65% Úr/Adó/Báró!',
          description: 'Kifejezetten a kényes urak ellen: +35% tűzgyorsaság és +65% extra erő Úriemberek, Adóbehajtók és Bárók ellen!',
          mods: { rateMult: 1.35, nobleBonusMult: 1.65, visualLevel: 3 },
        },
      ],
    },
  },
};

// Tornyonkénti 3 ágú mikro-buff definíciók (4 apró passzív buff áganként = 48 mikro-node, CSAK a Parafatablán — in-game NEM szerepelnek!)
const TURRET_PATH_MINORS = {
  sorcsap: {
    A: [
      { key: 'm1', name: 'Tömör Komló', cost: 3, short: '+2% Sör erő', desc: 'Apró passzív buff: +2% Sörágyú kiszolgálási erő minden lerakott Sörágyúnak.', bonus: { tDmgPct: 0.02 } },
      { key: 'm2', name: 'Vastag Dongák', cost: 5, short: '+2% Sör pajzsbontás', desc: 'Apró passzív buff: +2% Sörágyú pajzsbontás.', bonus: { tTolPct: 0.02 } },
      { key: 'm3', name: 'Pörkölt Árpa', cost: 6, short: '+3% Sör erő', desc: 'Apró passzív buff: +3% Sörágyú kiszolgálási erő.', bonus: { tDmgPct: 0.03 } },
      { key: 'm4', name: 'Mester Maláta', cost: 8, short: '+3% erő & +2% pajzs', desc: 'Apró passzív buff: +3% Sörágyú erő és +2% pajzsbontás.', bonus: { tDmgPct: 0.03, tTolPct: 0.02 } },
    ],
    B: [
      { key: 'm1', name: 'Olajozott Szelep', cost: 3, short: '+2% Sör gyorsaság', desc: 'Apró passzív buff: +2% Sörágyú tűzgyorsaság.', bonus: { tRatePct: 0.02 } },
      { key: 'm2', name: 'Könnyű Korsók', cost: 5, short: '+2% Sör hatótáv', desc: 'Apró passzív buff: +2% Sörágyú hatótáv.', bonus: { tRangePct: 0.02 } },
      { key: 'm3', name: 'Habos Lendület', cost: 6, short: '+3% Sör gyorsaság', desc: 'Apró passzív buff: +3% Sörágyú tűzgyorsaság.', bonus: { tRatePct: 0.03 } },
      { key: 'm4', name: 'Pontos Csapolás', cost: 8, short: '+2% Sör krit esély', desc: 'Apró passzív buff: +2% kritikus találati esély Sörágyúnak.', bonus: { tCritPct: 0.02 } },
    ],
    C: [
      { key: 'm1', name: 'Friss Hab', cost: 3, short: '+2% Sör hatótáv', desc: 'Apró passzív buff: +2% Sörágyú hatótáv.', bonus: { tRangePct: 0.02 } },
      { key: 'm2', name: 'Csúszós Cseppek', cost: 5, short: '+2% Sör Arany', desc: 'Apró passzív buff: +2% extra Arany a Sörágyúval kiszolgált vendégektől.', bonus: { tGoldPct: 0.02 } },
      { key: 'm3', name: 'Széles Sugár', cost: 6, short: '+3% Sör hatótáv', desc: 'Apró passzív buff: +3% Sörágyú hatótáv.', bonus: { tRangePct: 0.03 } },
      { key: 'm4', name: 'Arany Habkorona', cost: 8, short: '+3% Sör Arany & +2% erő', desc: 'Apró passzív buff: +3% Sör Arany és +2% Sörágyú erő.', bonus: { tGoldPct: 0.03, tDmgPct: 0.02 } },
    ],
  },
  palinka: {
    A: [
      { key: 'm1', name: 'Tiszta Cefre', cost: 4, short: '+2% Pálinka erő', desc: 'Apró passzív buff: +2% Pálinkatapult kiszolgálási erő.', bonus: { tDmgPct: 0.02 } },
      { key: 'm2', name: 'Éles Szilva', cost: 6, short: '+3% Pálinka pajzs', desc: 'Apró passzív buff: +3% Pálinkatapult pajzsbontás.', bonus: { tTolPct: 0.03 } },
      { key: 'm3', name: 'Réz Lepárló', cost: 7, short: '+3% Pálinka erő', desc: 'Apró passzív buff: +3% Pálinkatapult kiszolgálási erő.', bonus: { tDmgPct: 0.03 } },
      { key: 'm4', name: 'Kétszer Főzött', cost: 9, short: '+4% erő & +2% krit', desc: 'Apró passzív buff: +4% Pálinkatapult erő és +2% krit esély.', bonus: { tDmgPct: 0.04, tCritPct: 0.02 } },
    ],
    B: [
      { key: 'm1', name: 'Meleg Üst', cost: 4, short: '+3% Pálinka splash', desc: 'Apró passzív buff: +3% Pálinkatapult területi hatósugár.', bonus: { tSplashPct: 0.03 } },
      { key: 'm2', name: 'Gőzölgő Kupica', cost: 6, short: '+2% Pálinka pajzs', desc: 'Apró passzív buff: +2% Pálinkatapult pajzsbontás.', bonus: { tTolPct: 0.02 } },
      { key: 'm3', name: 'Tömény Pára', cost: 7, short: '+4% Pálinka splash', desc: 'Apró passzív buff: +4% Pálinkatapult területi sugár.', bonus: { tSplashPct: 0.04 } },
      { key: 'm4', name: 'Robbanó Aroma', cost: 9, short: '+3% erő & +3% pajzs', desc: 'Apró passzív buff: +3% Pálinka erő és +3% pajzsbontás.', bonus: { tDmgPct: 0.03, tTolPct: 0.03 } },
    ],
    C: [
      { key: 'm1', name: 'Feszített Kötél', cost: 4, short: '+2% Pálinka táv', desc: 'Apró passzív buff: +2% Pálinkatapult hatótáv.', bonus: { tRangePct: 0.02 } },
      { key: 'm2', name: 'Gyors Kar', cost: 6, short: '+2% Pálinka gyors', desc: 'Apró passzív buff: +2% Pálinkatapult tűzgyorsaság.', bonus: { tRatePct: 0.02 } },
      { key: 'm3', name: 'Mester Irányzék', cost: 7, short: '+3% Pálinka táv', desc: 'Apró passzív buff: +3% Pálinkatapult hatótáv.', bonus: { tRangePct: 0.03 } },
      { key: 'm4', name: 'Villám Újratöltés', cost: 9, short: '+3% gyors & +2% krit', desc: 'Apró passzív buff: +3% Pálinka gyorsaság és +2% krit esély.', bonus: { tRatePct: 0.03, tCritPct: 0.02 } },
    ],
  },
  koktel: {
    A: [
      { key: 'm1', name: 'Friss Lime', cost: 4, short: '+2% Koktél erő', desc: 'Apró passzív buff: +2% Koktélágyú kiszolgálási erő.', bonus: { tDmgPct: 0.02 } },
      { key: 'm2', name: 'Színes Szirup', cost: 6, short: '+3% Koktél splash', desc: 'Apró passzív buff: +3% Koktélágyú fröccsenési sugár.', bonus: { tSplashPct: 0.03 } },
      { key: 'm3', name: 'Egzotikus Mix', cost: 7, short: '+3% Koktél erő', desc: 'Apró passzív buff: +3% Koktélágyú kiszolgálási erő.', bonus: { tDmgPct: 0.03 } },
      { key: 'm4', name: 'Mester Shaker', cost: 9, short: '+3% erő & +4% splash', desc: 'Apró passzív buff: +3% Koktél erő és +4% fröccsenési sugár.', bonus: { tDmgPct: 0.03, tSplashPct: 0.04 } },
    ],
    B: [
      { key: 'm1', name: 'Finom Fogaskerék', cost: 4, short: '+2% Koktél gyors', desc: 'Apró passzív buff: +2% Koktélágyú tűzgyorsaság.', bonus: { tRatePct: 0.02 } },
      { key: 'm2', name: 'Gyors Rázás', cost: 6, short: '+2% Koktél táv', desc: 'Apró passzív buff: +2% Koktélágyú hatótáv.', bonus: { tRangePct: 0.02 } },
      { key: 'm3', name: 'Turbó Robotkar', cost: 7, short: '+3% Koktél gyors', desc: 'Apró passzív buff: +3% Koktélágyú tűzgyorsaság.', bonus: { tRatePct: 0.03 } },
      { key: 'm4', name: 'Precíz Koktél', cost: 9, short: '+2% krit & +2% gyors', desc: 'Apró passzív buff: +2% Koktél krit esély és +2% gyorsaság.', bonus: { tCritPct: 0.02, tRatePct: 0.02 } },
    ],
    C: [
      { key: 'm1', name: 'Cukorperem', cost: 4, short: '+2% Koktél Arany', desc: 'Apró passzív buff: +2% extra Arany Koktélágyútól.', bonus: { tGoldPct: 0.02 } },
      { key: 'm2', name: 'Csillogó Pohár', cost: 6, short: '+2% Koktél táv', desc: 'Apró passzív buff: +2% Koktélágyú hatótáv.', bonus: { tRangePct: 0.02 } },
      { key: 'm3', name: 'Díszes Szívószál', cost: 7, short: '+3% Koktél pajzs', desc: 'Apró passzív buff: +3% Koktélágyú pajzsbontás.', bonus: { tTolPct: 0.03 } },
      { key: 'm4', name: 'VIP Szervíz', cost: 9, short: '+3% Arany & +2% erő', desc: 'Apró passzív buff: +3% Koktél Arany és +2% Koktél erő.', bonus: { tGoldPct: 0.03, tDmgPct: 0.02 } },
    ],
  },
  rum: {
    A: [
      { key: 'm1', name: 'Égetett Tölgy', cost: 5, short: '+3% Rum pajzs', desc: 'Apró passzív buff: +3% Rumos-ágyú pajzsbontás.', bonus: { tTolPct: 0.03 } },
      { key: 'm2', name: 'Kalóz Fűszer', cost: 6, short: '+2% Rum erő', desc: 'Apró passzív buff: +2% Rumos-ágyú kiszolgálási erő.', bonus: { tDmgPct: 0.02 } },
      { key: 'm3', name: 'Nehéz Palack', cost: 8, short: '+4% Rum pajzs', desc: 'Apró passzív buff: +4% Rumos-ágyú pajzsbontás.', bonus: { tTolPct: 0.04 } },
      { key: 'm4', name: 'Kapitány Csapása', cost: 10, short: '+3% erő & +4% pajzs', desc: 'Apró passzív buff: +3% Rum erő és +4% pajzsbontás.', bonus: { tDmgPct: 0.03, tTolPct: 0.04 } },
    ],
    B: [
      { key: 'm1', name: 'Tengeri Só', cost: 5, short: '+3% Rum splash', desc: 'Apró passzív buff: +3% Rumos-ágyú fröccsenési sugár.', bonus: { tSplashPct: 0.03 } },
      { key: 'm2', name: 'Hordó Nyomás', cost: 6, short: '+2% Rum pajzs', desc: 'Apró passzív buff: +2% Rumos-ágyú pajzsbontás.', bonus: { tTolPct: 0.02 } },
      { key: 'm3', name: 'Sűrű Melasz', cost: 8, short: '+4% Rum splash', desc: 'Apró passzív buff: +4% Rumos-ágyú fröccsenési sugár.', bonus: { tSplashPct: 0.04 } },
      { key: 'm4', name: 'Hullámtörő', cost: 10, short: '+3% erő & +2% gyors', desc: 'Apró passzív buff: +3% Rum erő és +2% gyorsaság.', bonus: { tDmgPct: 0.03, tRatePct: 0.02 } },
    ],
    C: [
      { key: 'm1', name: 'Réz Irányzék', cost: 5, short: '+2% Rum hatótáv', desc: 'Apró passzív buff: +2% Rumos-ágyú hatótáv.', bonus: { tRangePct: 0.02 } },
      { key: 'm2', name: 'Matróz Kéz', cost: 6, short: '+2% Rum gyors', desc: 'Apró passzív buff: +2% Rumos-ágyú tűzgyorsaság.', bonus: { tRatePct: 0.02 } },
      { key: 'm3', name: 'Kincses Zsákmány', cost: 8, short: '+3% Rum Arany', desc: 'Apró passzív buff: +3% extra Arany Rumos-ágyútól.', bonus: { tGoldPct: 0.03 } },
      { key: 'm4', name: 'Admirális Lövés', cost: 10, short: '+3% táv & +2% krit', desc: 'Apró passzív buff: +3% Rum hatótáv és +2% krit esély.', bonus: { tRangePct: 0.03, tCritPct: 0.02 } },
    ],
  },
};

export function getTurretPathSequence(turretId, pathKey) {
  const pDef = TOWER_UPGRADE_PATHS[turretId]?.[pathKey];
  const minors = TURRET_PATH_MINORS[turretId]?.[pathKey] || [];
  if (!pDef) return [];
  // 7 egymást követő node áganként: m1 -> I. -> m2 -> m3 -> II. -> m4 -> III.
  return [
    { kind: 'minor', data: minors[0], slotIndex: 0 },
    { kind: 'milestone', data: pDef.tiers[0], slotIndex: 1 },
    { kind: 'minor', data: minors[1], slotIndex: 2 },
    { kind: 'minor', data: minors[2], slotIndex: 3 },
    { kind: 'milestone', data: pDef.tiers[1], slotIndex: 4 },
    { kind: 'minor', data: minors[3], slotIndex: 5 },
    { kind: 'milestone', data: pDef.tiers[2], slotIndex: 6 },
  ].filter((x) => x.data);
}

export function getTurretPathSkillNodeList() {
  const list = [];
  for (const turretId of TURRET_SKILL_IDS) {
    const paths = TOWER_UPGRADE_PATHS[turretId];
    const baseUnlockReq =
      turretId === 'palinka'
        ? 'pal_t1'
        : turretId === 'koktel'
        ? 'kok_t1'
        : turretId === 'rum'
        ? 'rum_t1'
        : null;
    for (const pKey of PATH_KEYS) {
      const pDef = paths[pKey];
      const seq = getTurretPathSequence(turretId, pKey);
      let prevId = null;
      for (const entry of seq) {
        const reqs = [];
        if (!prevId && baseUnlockReq) reqs.push(baseUnlockReq);
        if (prevId) reqs.push(prevId);

        if (entry.kind === 'minor') {
          const m = entry.data;
          const id = `tp_${turretId}_${pKey}_${m.key}`;
          list.push({
            id,
            branch: 'turretPath',
            isMinor: true,
            turretId,
            pathKey: pKey,
            pathName: pDef.name,
            slotIndex: entry.slotIndex,
            name: m.name,
            shortName: m.short,
            subtitle: `${TOWERS[turretId]?.name || turretId} • Passzív mikro-buff (${pDef.name})`,
            icon: turretId,
            maxRank: 1,
            baseCost: m.cost,
            costStep: 0,
            passiveBonus: { turretId, ...m.bonus },
            requires: reqs,
            effectText: () =>
              `${m.desc}<br/><span style="color:#8cf7a6">★ PASSZÍV: Automatikusan érvényesül, NEM foglal helyet a meccs közbeni fejlesztőben!</span>`,
          });
          prevId = id;
        } else {
          const t = entry.data;
          list.push({
            id: t.id,
            branch: 'turretPath',
            isMinor: false,
            turretId,
            pathKey: pKey,
            pathName: pDef.name,
            tier: t.tier,
            slotIndex: entry.slotIndex,
            name: t.name,
            shortName: t.name,
            subtitle: `${TOWERS[turretId]?.name || turretId} • ${pKey}${t.tier} Mérföldkő (${pDef.name})`,
            icon: t.icon,
            maxRank: 1,
            baseCost: t.hirnevCost,
            costStep: 0,
            goldCost: t.goldCost,
            requires: reqs,
            effectText: () =>
              `${t.description}<br/><span style="color:#ffd875">Meccs közbeni ár a jobb oldali fejlesztőben: <strong>${t.goldCost} Arany</strong></span>`,
          });
          prevId = t.id;
        }
      }
    }
  }
  return list;
}

// 30 apró passzív Arzenál finomhangolás (5 oszlop × 5 soros mikro-buff + 5 globális mikro-kombó — CSAK Parafatablán!)
export function getArsenalMinorNodeList() {
  const cols = [
    {
      lane: 0,
      label: 'Sörágyú',
      icon: 'sor',
      req: 'sor_t1',
      items: [
        { id: 'am_sor_1', name: 'Hideg Korsó', short: '+2% Sör erő', cost: 3, bonus: { turretId: 'sorcsap', tDmgPct: 0.02 } },
        { id: 'am_sor_2', name: 'Könnyű Szelep', short: '+2% Sör gyors', cost: 4, bonus: { turretId: 'sorcsap', tRatePct: 0.02 } },
        { id: 'am_sor_3', name: 'Széles Hab', short: '+2% Sör táv', cost: 5, bonus: { turretId: 'sorcsap', tRangePct: 0.02 } },
        { id: 'am_sor_4', name: 'Keserű Komló', short: '+3% Sör pajzs', cost: 6, bonus: { turretId: 'sorcsap', tTolPct: 0.03 } },
        { id: 'am_sor_5', name: 'Sörfőző Fogás', short: '+3% Sör erő', cost: 8, bonus: { turretId: 'sorcsap', tDmgPct: 0.03 } },
      ],
    },
    {
      lane: 1,
      label: 'Állomások',
      icon: 'rendeles',
      req: 'sta_t1',
      items: [
        { id: 'am_sta_1', name: 'Éles Szem', short: '+3% Állomás táv', cost: 3, bonus: { stationRangePct: 0.03 } },
        { id: 'am_sta_2', name: 'Hegyes Nyilak', short: '+0,2 mp tartás', cost: 4, bonus: { holdBonus: 0.2 } },
        { id: 'am_sta_3', name: 'Krétázott Dákó', short: '+0,25 mp tartás', cost: 5, bonus: { holdBonus: 0.25 } },
        { id: 'am_sta_4', name: 'Gyors Jegyzet', short: '+3% Pult bónusz', cost: 6, bonus: { scanBonusPct: 0.03 } },
        { id: 'am_sta_5', name: 'Mágneses Pult', short: '+4% Állomás táv', cost: 8, bonus: { stationRangePct: 0.04 } },
      ],
    },
    {
      lane: 2,
      label: 'Pálinka',
      icon: 'palinka',
      req: 'pal_t1',
      items: [
        { id: 'am_pal_1', name: 'Érett Barack', short: '+2% Pálinka erő', cost: 4, bonus: { turretId: 'palinka', tDmgPct: 0.02 } },
        { id: 'am_pal_2', name: 'Rugalmas Kar', short: '+2% Pálinka gyors', cost: 5, bonus: { turretId: 'palinka', tRatePct: 0.02 } },
        { id: 'am_pal_3', name: 'Pontos Hajítás', short: '+2% Pálinka táv', cost: 6, bonus: { turretId: 'palinka', tRangePct: 0.02 } },
        { id: 'am_pal_4', name: 'Tömény Feles', short: '+3% Pálinka pajzs', cost: 7, bonus: { turretId: 'palinka', tTolPct: 0.03 } },
        { id: 'am_pal_5', name: 'Házi Titok', short: '+3% Pálinka erő', cost: 9, bonus: { turretId: 'palinka', tDmgPct: 0.03 } },
      ],
    },
    {
      lane: 3,
      label: 'Koktél',
      icon: 'koktel',
      req: 'kok_t1',
      items: [
        { id: 'am_kok_1', name: 'Friss Menta', short: '+2% Koktél erő', cost: 4, bonus: { turretId: 'koktel', tDmgPct: 0.02 } },
        { id: 'am_kok_2', name: 'Gyors Keverés', short: '+2% Koktél gyors', cost: 5, bonus: { turretId: 'koktel', tRatePct: 0.02 } },
        { id: 'am_kok_3', name: 'Széles Fröccs', short: '+3% Koktél splash', cost: 6, bonus: { turretId: 'koktel', tSplashPct: 0.03 } },
        { id: 'am_kok_4', name: 'Hosszú Dobás', short: '+2% Koktél táv', cost: 7, bonus: { turretId: 'koktel', tRangePct: 0.02 } },
        { id: 'am_kok_5', name: 'Bárpult Csillag', short: '+3% Koktél erő', cost: 9, bonus: { turretId: 'koktel', tDmgPct: 0.03 } },
      ],
    },
    {
      lane: 4,
      label: 'Rum',
      icon: 'rum',
      req: 'rum_t1',
      items: [
        { id: 'am_rum_1', name: 'Fekete Melasz', short: '+2% Rum erő', cost: 5, bonus: { turretId: 'rum', tDmgPct: 0.02 } },
        { id: 'am_rum_2', name: 'Gyors Kanóc', short: '+2% Rum gyors', cost: 6, bonus: { turretId: 'rum', tRatePct: 0.02 } },
        { id: 'am_rum_3', name: 'Nehéz Dugó', short: '+3% Rum pajzs', cost: 7, bonus: { turretId: 'rum', tTolPct: 0.03 } },
        { id: 'am_rum_4', name: 'Hosszú Cső', cost: 8, short: '+2% Rum táv', bonus: { turretId: 'rum', tRangePct: 0.02 } },
        { id: 'am_rum_5', name: 'Öreg Évjárat', short: '+3% Rum erő', cost: 10, bonus: { turretId: 'rum', tDmgPct: 0.03 } },
      ],
    },
  ];

  const list = [];
  for (const col of cols) {
    let prev = col.req;
    col.items.forEach((it, idx) => {
      list.push({
        id: it.id,
        branch: 'arsenalMinor',
        isMinor: true,
        lane: col.lane,
        minorRow: idx,
        name: it.name,
        shortName: it.short,
        subtitle: `Arzenál passzív mikro-buff (${col.label})`,
        icon: col.icon,
        maxRank: 1,
        baseCost: it.cost,
        costStep: 0,
        passiveBonus: it.bonus,
        requires: prev ? [prev] : [],
        effectText: () =>
          `Passzív finomhangolás: <strong>${it.short}</strong>.<br/><span style="color:#8cf7a6">★ Automatikusan aktív a kocsmában (in-game nem jelenik meg a torony panelen).</span>`,
      });
      prev = it.id;
    });
  }

  // 5 globális arzenál mikro-kombó buff (minden toronyra hat!)
  const globals = [
    { id: 'am_glob_1', name: 'Tiszta Poharak', short: '+1% minden sebzés', cost: 4, icon: 'sorcsap', req: ['sor_t1'], bonus: { dmgPct: 0.01 } },
    { id: 'am_glob_2', name: 'Olajozott Csapóajtók', short: '+1% minden gyorsaság', cost: 5, icon: 'bronzeGear', req: ['am_glob_1'], bonus: { ratePct: 0.01 } },
    { id: 'am_glob_3', name: 'Tiszta Rálátás', short: '+2% minden hatótáv', cost: 6, icon: 'chandelier', req: ['am_glob_2'], bonus: { rangePct: 0.02 } },
    { id: 'am_glob_4', name: 'Szerencsés Kéz', short: '+1% minden krit', cost: 7, icon: 'silverStar', req: ['am_glob_3'], bonus: { critPct: 0.01 } },
    { id: 'am_glob_5', name: 'Nagybani Beszerzés', short: '-2% torony építési ár', cost: 9, icon: 'gold', req: ['am_glob_4'], bonus: { costRed: 0.02 } },
  ];
  globals.forEach((g, idx) => {
    list.push({
      id: g.id,
      branch: 'arsenalMinor',
      isMinor: true,
      isGlobalMinor: true,
      minorRow: idx,
      name: g.name,
      shortName: g.short,
      subtitle: 'Globális passzív mikro-buff',
      icon: g.icon,
      maxRank: 1,
      baseCost: g.cost,
      costStep: 0,
      passiveBonus: g.bonus,
      requires: g.req,
      effectText: () =>
        `Globális passzív buff: <strong>${g.short}</strong> minden lerakott toronyra!<br/><span style="color:#8cf7a6">★ Automatikusan aktív a kocsmában.</span>`,
    });
  });

  return list;
}

// 15 apró passzív Kocsma-karbantartás buff (3. fülön a tervrajzok alatt — CSAK Parafatablán!)
export function getTavernMinorNodeList() {
  const defs = [
    { id: 'tm_gyanta', name: 'Fenyőgyanta Lakk', short: '+2% minden sebzés', cost: 4, icon: 'floorPlanks', req: 'padloDeszkak', bonus: { dmgPct: 0.02 } },
    { id: 'tm_szogeles', name: 'Szoros Szögelés', short: '+2% minden gyorsaság', cost: 5, icon: 'floorPlanks', req: 'padloDeszkak', bonus: { ratePct: 0.02 } },
    { id: 'tm_sepres', name: 'Tiszta Küszöb', short: '+2% Arany borravaló', cost: 5, icon: 'gold', req: 'padloDeszkak', bonus: { goldPct: 0.02 } },
    { id: 'tm_szappan', name: 'Illatos Szappan', short: '+3% Állomás táv', cost: 6, icon: 'restroom', req: 'mosdo', bonus: { stationRangePct: 0.03 } },
    { id: 'tm_torolgetes', name: 'Tükör-Fényesítés', short: '+2% Koktél erő', cost: 6, icon: 'goldMirror', req: 'tukor', bonus: { turretId: 'koktel', tDmgPct: 0.02 } },
    { id: 'tm_csillogas', name: 'Aranykeret Polír', short: '+2% Hírnév jutalom', cost: 7, icon: 'hirnev', req: 'tukor', bonus: { hirnevPct: 0.02 } },
    { id: 'tm_gyertyak', name: 'Méhviasz Gyertyák', short: '+2% minden hatótáv', cost: 7, icon: 'chandelier', req: 'csillarok', bonus: { rangePct: 0.02 } },
    { id: 'tm_viasz', name: 'Kristály Csillogás', short: '+2% minden krit', cost: 8, icon: 'chandelier', req: 'csillarok', bonus: { critPct: 0.02 } },
    { id: 'tm_abrosz', name: 'Kockás Abroszok', short: '+3% Arany borravaló', cost: 6, icon: 'tavernTable', req: 'asztalok', bonus: { goldPct: 0.03 } },
    { id: 'tm_szeklab', name: 'Tölgyfa Székláb', short: '+2% Rum erő', cost: 7, icon: 'tavernTable', req: 'asztalok', bonus: { turretId: 'rum', tDmgPct: 0.02 } },
    { id: 'tm_csapcsisz', name: 'Rézcsap Polír', short: '+2% Sör erő', cost: 6, icon: 'barCounter', req: 'sontespult', bonus: { turretId: 'sorcsap', tDmgPct: 0.02 } },
    { id: 'tm_torlo', name: 'Kocsmáros Kötény', short: '-3% Hírnév-veszteség', cost: 7, icon: 'barCounter', req: 'sontespult', bonus: { hirnevLossRed: 0.03 } },
    { id: 'tm_kredenc', name: 'Vasalt Szabályzat', short: '-2% torony építési ár', cost: 8, icon: 'houseRules', req: 'hazirend', bonus: { costRed: 0.02 } },
    { id: 'tm_parazs', name: 'Izzó Tölgyparázs', short: '+3% Pálinka erő', cost: 9, icon: 'fireplace', req: 'kandallo', bonus: { turretId: 'palinka', tDmgPct: 0.03 } },
    { id: 'tm_hasab', name: 'Kandalló Melege', short: '+3% minden pajzsbontás', cost: 9, icon: 'fireplace', req: 'kandallo', bonus: { tolPct: 0.03 } },
  ];

  return defs.map((d) => ({
    id: d.id,
    branch: 'tavernMinor',
    isMinor: true,
    name: d.name,
    shortName: d.short,
    subtitle: 'Apró kocsma-karbantartás (Passzív)',
    icon: d.icon,
    maxRank: 1,
    baseCost: d.cost,
    costStep: 0,
    passiveBonus: d.bonus,
    requires: [d.req],
    effectText: () =>
      `Apró karbantartási bónusz: <strong>${d.short}</strong>.<br/><span style="color:#8cf7a6">★ Passzívan érvényesül az egész kocsmában!</span>`,
  }));
}

// 14 apró örökös Kocsmáros finomhangolás (1–3 XP a Kézikönyvben — runok között örökre megmarad!)
export function getBartenderMinorNodeList() {
  const defs = [
    // Bal oldal (7 db)
    { id: 'bm_dmg1', page: 'left', name: 'Biztos Kéz I', short: '+1% örök sebzés', cost: 1, icon: 'sorcsap', bonus: { dmgPct: 0.01 } },
    { id: 'bm_dmg2', page: 'left', name: 'Biztos Kéz II', short: '+2% örök sebzés', cost: 2, icon: 'palinka', bonus: { dmgPct: 0.02 } },
    { id: 'bm_rate1', page: 'left', name: 'Ütemes Töltés I', short: '+1% örök gyorsaság', cost: 1, icon: 'bronzeGear', bonus: { ratePct: 0.01 } },
    { id: 'bm_rate2', page: 'left', name: 'Ütemes Töltés II', short: '+2% örök gyorsaság', cost: 2, icon: 'bronzeGear', bonus: { ratePct: 0.02 } },
    { id: 'bm_range1', page: 'left', name: 'Sas-tekintet', short: '+2% örök hatótáv', cost: 2, icon: 'chandelier', bonus: { rangePct: 0.02 } },
    { id: 'bm_tol1', page: 'left', name: 'Kemény Mérés', short: '+2% örök pajzsbontás', cost: 2, icon: 'rum', bonus: { tolPct: 0.02 } },
    { id: 'bm_move1', page: 'left', name: 'Könnyű Csizma', short: '+3% örök mozgás', cost: 1, icon: 'heroBoots', bonus: { moveSpeedPct: 0.03 } },
    // Jobb oldal (7 db)
    { id: 'bm_gold1', page: 'right', name: 'Aprópénz Gyűjtő', short: '+2% örök Arany', cost: 1, icon: 'gold', bonus: { goldPct: 0.02 } },
    { id: 'bm_sgold1', page: 'right', name: 'Tartalék Kassza', short: '+8 örök kezdő Arany', cost: 2, icon: 'gold', bonus: { startGold: 8 } },
    { id: 'bm_crit1', page: 'right', name: 'Fortuna Kacsintás', short: '+1% örök krit', cost: 2, icon: 'silverStar', bonus: { critPct: 0.01 } },
    { id: 'bm_cd1', page: 'right', name: 'Gyors Reflex', short: '-3% aktív CD', cost: 2, icon: 'hazAjandeka', bonus: { cooldownRed: 0.03 } },
    { id: 'bm_hirnev1', page: 'right', name: 'Jó Szóbeszéd', short: '+2% örök Hírnév', cost: 2, icon: 'hirnev', bonus: { hirnevPct: 0.02 } },
    { id: 'bm_cost1', page: 'right', name: 'Alkukészség', short: '-2% torony ár', cost: 3, icon: 'gold', bonus: { costRed: 0.02 } },
    { id: 'bm_hold1', page: 'right', name: 'Barátságos Mosoly', short: '+0,2 mp állomás', cost: 2, icon: 'darts', bonus: { holdBonus: 0.2 } },
  ];

  return defs.map((d) => ({
    id: d.id,
    branch: 'bartender',
    handbookPage: d.page,
    currency: 'xp',
    isMinor: true,
    name: d.name,
    shortName: d.short,
    icon: d.icon,
    maxRank: 1,
    baseCost: d.cost,
    costStep: 0,
    passiveBonus: d.bonus,
    requires: [],
    effectText: () =>
      `Apró örökös mesterség-buff: <strong>${d.short}</strong> minden új kocsmában örökre!`,
  }));
}

// 3 oszlopos Képességfa (Arzenál & Kombók, Torony Skillfák, Kocsma Felújítása, Kocsmáros Tapasztalat)
export const SKILL_TREE_NODES = [
  // ================= 1. ÁG: SÖNTÉS ÉS ARZENÁL (5 oszlop × 4-5 sor + 6 szinergia-híd) =================
  // --- 1. OSZLOP: SÖRÁGYÚ ---
  {
    id: 'sor_t1',
    branch: 'arsenal',
    lane: 0,
    tier: 0,
    name: 'Kézműves Maláta',
    icon: 'sor',
    maxRank: 1,
    baseCost: 10,
    costStep: 0,
    requires: [],
    effectText: () => '+20% Sörágyú kiszolgálás és pajzsbontás.',
  },
  {
    id: 'sor_t2',
    branch: 'arsenal',
    lane: 0,
    tier: 1,
    name: 'Sörágyú 2. szint',
    icon: 'sorcsap',
    maxRank: 1,
    baseCost: 15,
    costStep: 0,
    requires: ['sor_t1'],
    effectText: () => 'Megerősített Korsó-ágyú: +15% tűzgyorsaság és feloldja a 2. vizuális szintet.',
  },
  {
    id: 'sor_t3',
    branch: 'arsenal',
    lane: 0,
    tier: 2,
    name: 'Habos Nyomás',
    icon: 'sor',
    maxRank: 1,
    baseCost: 22,
    costStep: 0,
    requires: ['sor_t2'],
    effectText: () => '+20% Sörágyú tűzgyorsaság és +15% hatótáv.',
  },
  {
    id: 'sor_t4',
    branch: 'arsenal',
    lane: 0,
    tier: 3,
    name: 'Sörágyú 3. szint (MAX)',
    icon: 'sorcsap',
    maxRank: 1,
    baseCost: 30,
    costStep: 0,
    requires: ['sor_t3'],
    effectText: () => 'Háromcsövű Mester Korsó-ágyú: +25% Sörágyú erősség!',
  },

  // --- 2. OSZLOP: ÁLLOMÁSOK (SORBAN FELOLDHATÓK: PULT → DARTS → BILIÁRD) ---
  {
    id: 'sta_t1',
    branch: 'arsenal',
    lane: 1,
    tier: 0,
    name: 'Rendelésfelvevő pult',
    icon: 'rendeles',
    unlocksTower: 'rendeles',
    maxRank: 1,
    baseCost: 10,
    costStep: 0,
    requires: ['sor_t1'],
    effectText: () => 'Feloldja a Rendelésfelvevő pult állomást (beolvassa a vendégek rejtett gyengeségét, +22% hatótávval)!',
  },
  {
    id: 'sta_t2',
    branch: 'arsenal',
    lane: 1,
    tier: 1,
    name: 'Darts tábla',
    icon: 'darts',
    unlocksTower: 'darts',
    maxRank: 1,
    baseCost: 16,
    costStep: 0,
    requires: ['sta_t1'],
    effectText: () => 'Feloldja a Darts tábla állomást (megállít 1 vendéget +1,2 mp extra feltartási idővel)!',
  },
  {
    id: 'sta_t3',
    branch: 'arsenal',
    lane: 1,
    tier: 2,
    name: 'Biliárdasztal',
    icon: 'biliard',
    unlocksTower: 'biliard',
    maxRank: 1,
    baseCost: 22,
    costStep: 0,
    requires: ['sta_t2'],
    effectText: () => 'Feloldja a Biliárdasztal állomást (+1,5 mp feltartási idővel és +1 extra férőhellyel)!',
  },
  {
    id: 'sta_t4',
    branch: 'arsenal',
    lane: 1,
    tier: 3,
    name: 'Szórakoztató Hálózat',
    icon: 'darts',
    maxRank: 1,
    baseCost: 28,
    costStep: 0,
    requires: ['sta_t3'],
    effectText: () => '+20% hatótáv minden állomáson és +10% bónusz sebzés feltartott vendégekre.',
  },

  // --- 3. OSZLOP: PÁLINKATAPULT (FELOLDÁS → 2. SZINT → ERŐSÍTÉS → 3. SZINT) ---
  {
    id: 'pal_t1',
    branch: 'arsenal',
    lane: 2,
    tier: 0,
    name: 'Pálinkatapult',
    icon: 'palinka',
    unlocksTower: 'palinka',
    maxRank: 1,
    baseCost: 14,
    costStep: 0,
    requires: ['sta_t1'],
    effectText: () => 'Feloldja a Pálinkatapult tornyot (+20% kiszolgálás, a Melósok fő gyengesége)!',
  },
  {
    id: 'pal_t2',
    branch: 'arsenal',
    lane: 2,
    tier: 1,
    name: 'Pálinkatapult 2. szint',
    icon: 'palinka',
    maxRank: 1,
    baseCost: 18,
    costStep: 0,
    requires: ['pal_t1'],
    effectText: () => 'Feloldja a Pálinkatapult 2. szintjét (+18% tűzgyorsaság és +20% pajzsbontás).',
  },
  {
    id: 'pal_t3',
    branch: 'arsenal',
    lane: 2,
    tier: 2,
    name: 'Tüzes Lepárlás',
    icon: 'palinka',
    maxRank: 1,
    baseCost: 26,
    costStep: 0,
    requires: ['pal_t2'],
    effectText: () => '+30% Pálinka kiszolgálás Melósok és a Kocsmatöltelék Bajnok ellen!',
  },
  {
    id: 'pal_t4',
    branch: 'arsenal',
    lane: 2,
    tier: 3,
    name: 'Pálinkatapult 3. szint (MAX)',
    icon: 'palinka',
    maxRank: 1,
    baseCost: 34,
    costStep: 0,
    requires: ['pal_t3'],
    effectText: () => 'Feloldja a 3. szintű Betyár Pálinkát: találatkor 2,2 m-es gőzfelhő sebzi a szomszédokat is!',
  },

  // --- 4. OSZLOP: KOKTÉLÁGYÚ (FELOLDÁS → 2. SZINT → ERŐSÍTÉS → 3. SZINT) ---
  {
    id: 'kok_t1',
    branch: 'arsenal',
    lane: 3,
    tier: 0,
    name: 'Koktélágyú',
    icon: 'koktel',
    unlocksTower: 'koktel',
    maxRank: 1,
    baseCost: 18,
    costStep: 0,
    requires: ['pal_t1'],
    effectText: () => 'Feloldja a Koktélágyú tornyot (+20% kiszolgálás és területi hatás, Hölgyek gyengesége)!',
  },
  {
    id: 'kok_t2',
    branch: 'arsenal',
    lane: 3,
    tier: 1,
    name: 'Koktélágyú 2. szint',
    icon: 'koktel',
    maxRank: 1,
    baseCost: 20,
    costStep: 0,
    requires: ['kok_t1'],
    effectText: () => 'Feloldja a 2. szintű Fejlesztett Koktélágyút (+25% fröccsenési sugár és gyorsabb keverés).',
  },
  {
    id: 'kok_t3',
    branch: 'arsenal',
    lane: 3,
    tier: 2,
    name: 'Trópusi Szökőkút',
    icon: 'koktel',
    maxRank: 1,
    baseCost: 24,
    costStep: 0,
    requires: ['kok_t2'],
    effectText: () => '+20% Koktél tűzgyorsaság és +20% területi sebzés.',
  },
  {
    id: 'kok_t4',
    branch: 'arsenal',
    lane: 3,
    tier: 3,
    name: 'Koktélágyú 3. szint (MAX)',
    icon: 'koktel',
    maxRank: 1,
    baseCost: 34,
    costStep: 0,
    requires: ['kok_t3'],
    effectText: () => 'Feloldja a 3. szintű dupla tartályos Mester Koktélgyárat (+30% Koktél erősség)!',
  },

  // --- 5. OSZLOP: RUMOS-ÁGYÚ (FELOLDÁS → 2. SZINT → ERŐSÍTÉS → 3. SZINT) ---
  {
    id: 'rum_t1',
    branch: 'arsenal',
    lane: 4,
    tier: 0,
    name: 'Rumos-ágyú',
    icon: 'rum',
    unlocksTower: 'rum',
    maxRank: 1,
    baseCost: 22,
    costStep: 0,
    requires: ['kok_t1'],
    effectText: () => 'Feloldja a Rumos-ágyú tornyot (+25% tűréshatár-pajzs bontás, Úriemberek gyengesége)!',
  },
  {
    id: 'rum_t2',
    branch: 'arsenal',
    lane: 4,
    tier: 1,
    name: 'Rumos-ágyú 2. szint',
    icon: 'rum',
    maxRank: 1,
    baseCost: 22,
    costStep: 0,
    requires: ['rum_t1'],
    effectText: () => 'Feloldja a Rumos-ágyú 2. szintjét (+15% hatótáv és tűzgyorsaság).',
  },
  {
    id: 'rum_t3',
    branch: 'arsenal',
    lane: 4,
    tier: 2,
    name: 'Sötét Fűszer',
    icon: 'rum',
    maxRank: 1,
    baseCost: 28,
    costStep: 0,
    requires: ['rum_t2'],
    effectText: () => '+30% Rum sebzés Úriemberek és Adóbehajtók ellen.',
  },
  {
    id: 'rum_t4',
    branch: 'arsenal',
    lane: 4,
    tier: 3,
    name: 'Rumos-ágyú 3. szint (MAX)',
    icon: 'rum',
    maxRank: 1,
    baseCost: 36,
    costStep: 0,
    requires: ['rum_t3'],
    effectText: () => 'Feloldja a 3. szintű Kapitány Tartalékát: a Rumos találat 25%-kal lassítja a vendéget!',
  },

  // --- 6 RAGYOGÓ ARANY SZINERGIA-HÍD (Csak akkor oldható fel, ha MINDKÉT összekötött csomópont megvan!) ---
  {
    id: 'syn_okos_tuzeles',
    branch: 'synergy',
    bridgeBetween: [0, 1],
    bridgeTier: 0.7,
    name: 'Okos Tüzelés',
    subtitle: 'Sörágyú skillfa (1+) + Pult',
    icon: 'rendeles',
    maxRank: 1,
    baseCost: 20,
    costStep: 0,
    requires: ['sta_t1'],
    minTurretUnlocks: { sorcsap: 1 },
    effectText: () => 'Mind a 4 italtorony automatikusan a saját gyengeségű (beolvasott) vagy 0 tűréshatárú vendégeket célozza először!',
  },
  {
    id: 'syn_ugyetlen_dako',
    branch: 'synergy',
    bridgeBetween: [0, 1],
    bridgeTier: 2.3,
    name: 'Ügyetlen Dákó',
    subtitle: 'Sörágyú skillfa (3+) + Biliárd',
    icon: 'biliard',
    maxRank: 1,
    baseCost: 25,
    costStep: 0,
    requires: ['sta_t3'],
    minTurretUnlocks: { sorcsap: 3 },
    effectText: () => 'A sörrel eltalált vendégek ügyetlenkednek a Biliárdasztalnál: +50%-kal tovább maradnak, miközben extra kiszolgáltságot kapnak!',
  },
  {
    id: 'syn_kovalygo_celozgatas',
    branch: 'synergy',
    bridgeBetween: [1, 2],
    bridgeTier: 1.5,
    name: 'Kóválygó Célozgatás',
    subtitle: 'Sörágyú skillfa (2+) + Darts',
    icon: 'darts',
    maxRank: 1,
    baseCost: 22,
    costStep: 0,
    requires: ['sta_t2'],
    minTurretUnlocks: { sorcsap: 2 },
    effectText: () => 'A sörrel eltalált vendégek mellédobnak a Darts táblánál és +2,5 másodperccel tovább maradnak feltartva!',
  },
  {
    id: 'syn_harsany_nota',
    branch: 'synergy',
    bridgeBetween: [2, 3],
    bridgeTier: 2.1,
    name: 'Harsány Nóta',
    subtitle: 'Pálinka skillfa (2+) + Darts',
    icon: 'palinka',
    maxRank: 1,
    baseCost: 26,
    costStep: 0,
    requires: ['sta_t2'],
    minTurretUnlocks: { palinka: 2 },
    effectText: () => 'A pálinkával eltalált vendégek dalra fakadnak az állomásoknál, és +1 közeli elhaladó vendéget is megállítanak nézelődni!',
  },
  {
    id: 'syn_fenyuzo_dicsekves',
    branch: 'synergy',
    bridgeBetween: [3, 4],
    bridgeTier: 1.2,
    name: 'Fényűző Dicsekvés',
    subtitle: 'Koktél skillfa (2+) + Pult',
    icon: 'koktel',
    maxRank: 1,
    baseCost: 24,
    costStep: 0,
    requires: ['sta_t1'],
    minTurretUnlocks: { koktel: 2 },
    effectText: () => 'A koktéllal eltalált vendégek dicsekedve felfedik a közelükben (3,5 m) lévő vendégek rejtett italgyengeségét!',
  },
  {
    id: 'syn_tengeralattjaro',
    branch: 'synergy',
    bridgeBetween: [3, 4],
    bridgeTier: 2.4,
    name: 'Tengeralattjáró',
    subtitle: 'Sörágyú (3+) + Rum skillfa (2+)',
    icon: 'rum',
    maxRank: 1,
    baseCost: 30,
    costStep: 0,
    requires: [],
    minTurretUnlocks: { sorcsap: 3, rum: 2 },
    effectText: () => 'Ha egy rumtól elázott vendéget sörrel találsz el, azonnal szilánkokra töri a teljes maradék Tűréshatár pajzsát!',
  },

  // ================= 2. FÜL: KOCSMA FELÚJÍTÁSA (Fizikai 3D átalakulás a lepukkant kocsmából!) =================
  {
    id: 'padloDeszkak',
    branch: 'tavern',
    name: 'Padlódeszkák megjavítása I–III',
    shortName: 'Padlódeszkák I–III',
    icon: 'floorPlanks',
    pos: { x: 10, y: 50 },
    maxRank: 3,
    baseCost: 14,
    costStep: 14,
    requires: [],
    effectText: (r) => {
      const unlockedCounts = [4, 6, 9, 11];
      return r >= 3
        ? 'Minden törött padlódeszka megjavítva! Mind a 11 főtermi építőhely elérhető.'
        : `Megjavítja a törött, beszakadt padlódeszkákat: ${fmtUpgradeJump(unlockedCounts[r], unlockedCounts[r + 1])} főtermi építőhely!`;
    },
  },
  {
    id: 'mosdo',
    branch: 'tavern',
    name: 'Mosdó és Kézmosó dézsa',
    shortName: 'Mosdó & Dézsa',
    icon: 'restroom',
    pos: { x: 10, y: 84 },
    maxRank: 1,
    baseCost: 22,
    costStep: 0,
    requires: ['padloDeszkak'],
    effectText: (r) =>
      r > 0
        ? 'Tiszta fa mosdófülke és friss vizes dézsa a fal mellett — makulátlan levegő a főteremben.'
        : 'Csukható fa mosdófülkét és friss vizes kézmosó dézsát épít a sarokba. Állítólag a rendezett, tiszta kocsmákat bizonyos alakok messziről elkerülik…',
  },
  {
    id: 'tukor',
    branch: 'tavern',
    name: 'Aranykeretes Tükör',
    shortName: 'Arany Tükör',
    icon: 'goldMirror',
    pos: { x: 32, y: 18 },
    maxRank: 1,
    baseCost: 18,
    costStep: 0,
    requires: ['padloDeszkak'],
    effectText: (r) =>
      r > 0
        ? 'Fényesre polírozott, aranykeretes falitükör ragyog a főteremben. Az elegánsabb vendégek máris felfigyeltek rá…'
        : 'Csillogó, aranyozott falitükröt akaszt a főterem falára gyertyatartókkal. Kifinomultabbá teszi a csehót — vajon kik kezdenek betérni miatta?',
  },
  {
    id: 'csillarok',
    branch: 'tavern',
    name: 'Csillárok felszerelése I–II',
    shortName: 'Csillárok I–II',
    icon: 'chandelier',
    pos: { x: 58, y: 18 },
    maxRank: 2,
    baseCost: 22,
    costStep: 22,
    requires: ['tukor'],
    effectText: (r) =>
      r >= 2
        ? '4 ragyogó kovácsoltvas csillár világítja be a termet: +30% hatótáv minden toronynak — igazán előkelő hely lett!'
        : `Kovácsoltvas gyertyás csillárokat akaszt a gerendákra: ${fmtUpgradeJump(`+${r * 15}%`, `+${(r + 1) * 15}%`)} hatótáv minden italtoronynak! Az előkelő ragyogás messziről feltűnik…`,
  },
  {
    id: 'asztalok',
    branch: 'tavern',
    name: 'Asztalok és padok I–III',
    shortName: 'Asztalok és padok I–III',
    icon: 'tavernTable',
    pos: { x: 32, y: 50 },
    maxRank: 3,
    baseCost: 16,
    costStep: 16,
    requires: ['padloDeszkak'],
    effectText: (r) =>
      r >= 3
        ? 'Teljes tölgyfa berendezés: több esti vendég, +36% Arany és +36% Hírnév bevétel (+60g kezdő Arany)!'
        : `Tölgyfa asztalokat, padokat és korsókat helyez ki: ${fmtUpgradeJump(`+${r * 12}%`, `+${(r + 1) * 12}%`)} Arany/Hírnév bevétel és ${fmtUpgradeJump(`+${r * 20}g`, `+${(r + 1) * 20}g`)} kezdő Arany!`,
  },
  {
    id: 'sontespult',
    branch: 'tavern',
    name: 'Söntéspult megerősítése I–II',
    shortName: 'Söntéspult I–II',
    icon: 'barCounter',
    pos: { x: 32, y: 82 },
    maxRank: 2,
    baseCost: 18,
    costStep: 22,
    requires: ['padloDeszkak'],
    effectText: (r) => {
      const red = ['-0%', '-20%', '-40%'];
      return r >= 2
        ? 'Vasalt tölgyfa Söntéspult óriás hordópiramissal: -40% Hírnév-veszteség, ha józan vendég ér a pulthoz!'
        : `Megerősíti a düledező pultot vasalt tölgyfára: józan vendégek Hírnév-büntetése ${fmtUpgradeJump(red[r], red[r + 1])} csökkentés!`;
    },
  },
  {
    id: 'hazirend',
    branch: 'tavern',
    name: 'Házirend tábla és Dorong',
    shortName: 'Házirend & Dorong',
    icon: 'houseRules',
    pos: { x: 58, y: 84 },
    maxRank: 1,
    baseCost: 24,
    costStep: 0,
    requires: ['sontespult'],
    effectText: (r) =>
      r > 0
        ? 'Vasalt Házirend-tábla és vaspántos tölgyfa dorong őrködik a pult mellett — érezhetően nagyobb a fegyelem.'
        : 'Keretezett kocsmai házirendet és egy tekintélyt parancsoló tölgyfa dorongot tesz a Söntéspult mellé. Állítólag csodát tesz a forrófejűek modorával…',
  },
  {
    id: 'kandallo',
    branch: 'tavern',
    name: 'Kandalló megépítése',
    shortName: 'Kandalló',
    icon: 'fireplace',
    pos: { x: 58, y: 50 },
    maxRank: 1,
    baseCost: 40,
    costStep: 0,
    requires: ['padloDeszkak'],
    visualParents: ['csillarok', 'asztalok', 'sontespult'],
    effectText: (r) =>
      r > 0
        ? 'Lobogó 3D kőkandalló melegíti a termet: minden benti vendég 15%-kal lassabban sétál!'
        : 'Lobogó 3D kőkandalló jelenik meg a teremben meleg fénnyel: a vendégek 15%-kal lassabban sétálnak!',
  },
  {
    id: 'unlockVip',
    branch: 'tavern',
    name: 'VIP Különterem',
    shortName: 'VIP Különterem',
    icon: 'vipDoor',
    pos: { x: 85, y: 18 },
    maxRank: 1,
    baseCost: 50,
    costStep: 0,
    requires: ['kandallo'],
    effectText: (r) =>
      r > 0
        ? 'Megnyitva! A keleti VIP Különterem nyitva áll: +6 építőhely és hosszabb ösvény.'
        : 'Eltávolítja a deszkákat és a lakatot: megnyitja a keleti VIP Különtermet (+6 építőhely, hosszabb út).',
  },
  {
    id: 'barsonySzek',
    branch: 'tavern',
    name: 'Bársonyos Székek',
    shortName: 'Bársony Székek',
    icon: 'velvetChair',
    pos: { x: 85, y: 50 },
    maxRank: 1,
    baseCost: 34,
    costStep: 0,
    requires: ['kandallo'],
    effectText: (r) =>
      r > 0
        ? 'Karmazsinvörös, aranygombos bársonyszékek díszítik a termet — előkelő híre kelt a kocsmának a városban!'
        : 'Karmazsinvörös bársonnyal kárpitozott, aranygombos díszszékeket helyez az asztalok köré. Igazi főúri kényelem — a hír gyorsan elterjed a városban…',
  },
  {
    id: 'unlockCellar',
    branch: 'tavern',
    name: 'Pincehelyiség',
    shortName: 'Pincehelyiség',
    icon: 'cellarDoor',
    pos: { x: 85, y: 82 },
    maxRank: 1,
    baseCost: 45,
    costStep: 0,
    requires: ['kandallo'],
    effectText: (r) =>
      r > 0
        ? 'Megnyitva! A nyugati Pincehelyiség nyitva áll: +6 építőhely és hosszabb ösvény.'
        : 'Eltávolítja a deszkákat és a lakatot: megnyitja a nyugati Pincehelyiséget (+6 építőhely, hosszabb út).',
  },

  // ================= 3. FÜL / KÉZIKÖNYV: KOCSMÁROS TAPASZTALAT (XP) — 12 EGYMÁSTÓL FÜGGETLEN STAT & KÉPESSÉG! =================
  // Csak ÚJ KOCSMA NYITÁSAKOR költhető el Tapasztalatból! Megmarad minden run között!
  {
    id: 'furgeLeptek',
    branch: 'bartender',
    handbookPage: 'left',
    currency: 'xp',
    name: 'Fürge léptek',
    shortName: 'Fürge léptek',
    icon: 'wingedBoot',
    maxRank: 5,
    baseCost: 2,
    costStep: 2,
    requires: [],
    effectText: (r) =>
      r >= 5
        ? 'MAX: +60% Kocsmáros WASD mozgási sebesség örökre!'
        : `Kocsmáros WASD mozgási sebesség: ${fmtUpgradeJump(`+${r * 12}%`, `+${(r + 1) * 12}%`)} a teremben.`,
  },
  {
    id: 'hazigazdaAura',
    branch: 'bartender',
    handbookPage: 'left',
    currency: 'xp',
    name: 'Házigazda Aura',
    shortName: 'Házigazda Aura',
    icon: 'innkeeperAura',
    maxRank: 5,
    baseCost: 3,
    costStep: 2,
    requires: [],
    effectText: (r) => {
      if (r >= 5) {
        return `MAX: Házigazda Aura ${(4.2 + 5 * 0.65).toFixed(1)} m sugár és +${15 + 5 * 8}% torony újratöltés örökre!`;
      }
      const curR = (4.2 + r * 0.65).toFixed(1);
      const nextR = (4.2 + (r + 1) * 0.65).toFixed(1);
      return `Házigazda Aura sugár: ${fmtUpgradeJump(`${curR} m`, `${nextR} m`)} és újratöltés: ${fmtUpgradeJump(`+${15 + r * 8}%`, `+${15 + (r + 1) * 8}%`)}!`;
    },
  },
  {
    id: 'batoritoKialtas',
    branch: 'bartender',
    handbookPage: 'left',
    currency: 'xp',
    name: 'Bátorító kiáltás',
    shortName: 'Bátorító kiáltás',
    icon: 'rallyShout',
    maxRank: 4,
    baseCost: 3,
    costStep: 2,
    requires: [],
    effectText: (r) => {
      if (r >= 4) {
        return 'MAX: Darts, Biliárd vagy Pult mellett állva +140% gyorsabban pörögnek az állomások időzítői!';
      }
      return `Állomás-gyorsítás mellettük állva: ${fmtUpgradeJump(`+${r * 35}%`, `+${(r + 1) * 35}%`)}!`;
    },
  },
  {
    id: 'torzsvendeg',
    branch: 'bartender',
    handbookPage: 'left',
    currency: 'xp',
    name: 'Törzsvendég',
    shortName: 'Törzsvendég',
    icon: 'torzsvendeg',
    maxRank: 3,
    baseCost: 5,
    costStep: 4,
    requires: [],
    effectText: (r) => {
      const stages = ['Nincs', '00:00–02:00 (-45%)', '22:00–03:00 (-50%)', '20:00–04:00 (-55%)'];
      if (r >= 3) {
        return `MAX: A Törzsvendég 20:00–04:00 között járkál a kocsmában, dumál és feltartja a vendégeket (-55% lassítás)!`;
      }
      return `Törzsvendég jelenléte: ${fmtUpgradeJump(stages[r], stages[r + 1])} — dumál és feltartja a vendégeket!`;
    },
  },
  {
    id: 'aranyerzek',
    branch: 'bartender',
    handbookPage: 'left',
    currency: 'xp',
    name: 'Kufár Vénája',
    shortName: 'Kufár Vénája',
    icon: 'gold',
    maxRank: 5,
    baseCost: 3,
    costStep: 2,
    requires: [],
    effectText: (r) => {
      if (r >= 5) {
        return 'MAX: +50% kezdő Arany és +35% vendég Arany-borravaló minden új kocsmában!';
      }
      return `Kezdő Arany: ${fmtUpgradeJump(`+${r * 10}%`, `+${(r + 1) * 10}%`)} • Vendég borravaló: ${fmtUpgradeJump(`+${r * 7}%`, `+${(r + 1) * 7}%`)}!`;
    },
  },
  {
    id: 'hirnevMagnet',
    branch: 'bartender',
    handbookPage: 'left',
    currency: 'xp',
    name: 'Híres Vendéglátó',
    shortName: 'Híres Vendéglátó',
    icon: 'hirnev',
    maxRank: 5,
    baseCost: 3,
    costStep: 2,
    requires: [],
    effectText: (r) => {
      if (r >= 5) {
        return 'MAX: +20 kezdő Hírnév új kocsmanyitáskor és +40% napi Hírnév-bevétel!';
      }
      return `Kezdő Hírnév: ${fmtUpgradeJump(`+${r * 4}`, `+${(r + 1) * 4}`)} • Napi Hírnév-bevétel: ${fmtUpgradeJump(`+${r * 8}%`, `+${(r + 1) * 8}%`)}!`;
    },
  },
  {
    id: 'vasIdegzet',
    branch: 'bartender',
    handbookPage: 'left',
    currency: 'xp',
    name: 'Vas-idegzet',
    shortName: 'Vas-idegzet',
    icon: 'houseRules',
    maxRank: 4,
    baseCost: 4,
    costStep: 3,
    requires: [],
    effectText: (r) => {
      if (r >= 4) {
        return 'MAX: -32% Hírnév-veszteség, amikor egy józan vendég eléri a Söntéspultot!';
      }
      return `Hírnév-veszteség csökkentése kiszökéskor: ${fmtUpgradeJump(`-${r * 8}%`, `-${(r + 1) * 8}%`)}!`;
    },
  },
  {
    id: 'italIsmeret',
    branch: 'bartender',
    handbookPage: 'left',
    currency: 'xp',
    name: 'Mester Csapoló',
    shortName: 'Mester Csapoló',
    icon: 'sorcsap',
    maxRank: 5,
    baseCost: 4,
    costStep: 3,
    requires: [],
    effectText: (r) => {
      if (r >= 5) {
        return 'MAX: +40% alap italhatás és pajzsbontás MINDEN italtoronynak örökre!';
      }
      return `Minden italtorony alap ereje: ${fmtUpgradeJump(`+${r * 8}%`, `+${(r + 1) * 8}%`)} örökre!`;
    },
  },
  {
    id: 'hazAjandekaPlus',
    branch: 'bartender',
    handbookPage: 'right',
    currency: 'xp',
    name: 'A ház ajándéka',
    shortName: 'A ház ajándéka',
    icon: 'hazAjandeka',
    unlocksAbility: 'hazAjandeka',
    maxRank: 4,
    baseCost: 4,
    costStep: 3,
    requires: [],
    effectText: (r) => {
      if (r === 0) return `Feloldja „A ház ajándéka” [1] képességet (${fmtUpgradeJump('Zárolva', 'Aktív sortűz')})!`;
      if (r >= 4) return 'MAX: -42% újratöltési idő és kritikus sortűz (+105% sebzés)!';
      const curBonus = Math.max(0, r - 1);
      const nextBonus = r;
      return `Újratöltés: ${fmtUpgradeJump(`-${curBonus * 14}%`, `-${nextBonus * 14}%`)} • Sortűz erő: ${fmtUpgradeJump(`+${curBonus * 35}%`, `+${nextBonus * 35}%`)}!`;
    },
  },
  {
    id: 'zaroraKolompPlus',
    branch: 'bartender',
    handbookPage: 'right',
    currency: 'xp',
    name: 'Záróra-kolomp',
    shortName: 'Záróra-kolomp',
    icon: 'zaroraKolomp',
    unlocksAbility: 'zaroraKolomp',
    maxRank: 4,
    baseCost: 5,
    costStep: 3,
    requires: [],
    effectText: (r) => {
      if (r === 0) return `Feloldja a „Záróra-kolomp” [2] képességet (${fmtUpgradeJump('Zárolva', 'Hátralökés + bénítás')})!`;
      if (r >= 4) return 'MAX: +84% erősebb hátralökés és +3,3 mp extra bénítás!';
      const curBonus = Math.max(0, r - 1);
      const nextBonus = r;
      return `Hátralökés: ${fmtUpgradeJump(`+${curBonus * 28}%`, `+${nextBonus * 28}%`)} • Extra bénítás: ${fmtUpgradeJump(`+${(curBonus * 1.1).toFixed(1)} mp`, `+${(nextBonus * 1.1).toFixed(1)} mp`)}!`;
    },
  },
  {
    id: 'oriashordoPlus',
    branch: 'bartender',
    handbookPage: 'right',
    currency: 'xp',
    name: 'Óriáshordó',
    shortName: 'Óriáshordó',
    icon: 'oriashordo',
    unlocksAbility: 'oriashordo',
    maxRank: 4,
    baseCost: 6,
    costStep: 4,
    requires: [],
    effectText: (r) => {
      if (r === 0) return `Feloldja az „Óriáshordó” [3] képességet (${fmtUpgradeJump('Zárolva', 'Guruló óriáshordó')})!`;
      if (r >= 4) return 'MAX: +84% hordó-szélesség és 12,0 mp lassító sörhab-ösvény!';
      const curBonus = Math.max(0, r - 1);
      const nextBonus = r;
      return `Hordó-szélesség: ${fmtUpgradeJump(`+${curBonus * 28}%`, `+${nextBonus * 28}%`)} • Sörhab-ösvény: ${fmtUpgradeJump(curBonus === 0 ? 'Nincs' : `${(4.5 + curBonus * 2.5).toFixed(1)} mp`, `${(4.5 + nextBonus * 2.5).toFixed(1)} mp`)}!`;
    },
  },
  {
    id: 'kocsmaUrMesterseg',
    branch: 'bartender',
    handbookPage: 'right',
    currency: 'xp',
    isKeystone: true,
    name: 'Főnök Tekintélye',
    shortName: 'Főnök Tekintélye',
    icon: 'bossAuthority',
    maxRank: 3,
    baseCost: 10,
    costStep: 8,
    requires: [],
    effectText: (r) => {
      if (r === 0) {
        return `MESTER KÉPESSÉG (11. NAP+ ELLENSZERE!): ${fmtUpgradeJump('Acélgyomor (-85%)', 'Páncél megtörése')} — a Házigazda Aurád, Kolomp és Hordó megtöri a 11. napi páncélt!`;
      }
      if (r >= 3) {
        return 'MAX: Megtöri az Acélgyomrú vendégek páncélját, és +30% extra italhatást kapnak minden toronytól!';
      }
      const curPct = Math.max(0, r - 1) * 15;
      const nextPct = r * 15;
      return `Acélgyomrú vendégekre extra italhatás: ${fmtUpgradeJump(`+${curPct}%`, `+${nextPct}%`)} minden toronytól!`;
    },
  },
  ...getTurretPathSkillNodeList(),
  ...getArsenalMinorNodeList(),
  ...getTavernMinorNodeList(),
  ...getBartenderMinorNodeList(),
];

// Építési pontok (kör alakú padlólapok) koordinátái szobák és padlójavítási szint (floorTier) szerint
export const BUILD_PADS = [
  // Főterem (Main Hall) — 4 kezdő hely (tier 0) + 7 törött padlós hely (tier 1–3)
  { id: 'main_1', room: 'main', floorTier: 0, x: -5.6, z: -5.2 },
  { id: 'main_2', room: 'main', floorTier: 0, x: -5.6, z: -1.0 },
  { id: 'main_3', room: 'main', floorTier: 1, x: -5.6, z: 2.0 },
  { id: 'main_4', room: 'main', floorTier: 0, x: -0.4, z: -6.0 },
  { id: 'main_5', room: 'main', floorTier: 1, x: 4.8, z: -6.0 },
  { id: 'main_6', room: 'main', floorTier: 0, x: -0.5, z: -1.2 },
  { id: 'main_7', room: 'main', floorTier: 2, x: 4.8, z: -1.2 },
  { id: 'main_8', room: 'main', floorTier: 2, x: -0.5, z: 2.0 },
  { id: 'main_9', room: 'main', floorTier: 2, x: 4.8, z: 2.0 },
  { id: 'main_10', room: 'main', floorTier: 3, x: -5.6, z: 6.4 },
  { id: 'main_11', room: 'main', floorTier: 3, x: 6.2, z: 6.6 },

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

// Folyamatos esti műszak generátor (18:00 – 04:00, ~110 mp 1x sebességen)
// Rejtett kocsma-ökoszisztéma:
// - Mosdó hiánya (4–5+ nap): Büdös alkeszek elszaporodnak; Mosdó megépítése visszaszorítja őket!
// - Házirend hiánya (3–4+ nap): Agresszív iszákosok elszaporodnak; Házirend visszaszorítja őket!
// - Aranykeretes Tükör: Hiú Dandyk érkeznek!
// - Bársonyos Székek: Főúri Bárók érkeznek!
export function generateDayShift(dayNum, tableRank = 0, tavernOpts = {}, dailyEvent = null) {
  const {
    hasRestroom = false,
    hasHouseRules = false,
    hasMirror = false,
    chandRank = 0,
    hasVelvetChairs = false,
    regionId = 'magyarorszag',
  } = tavernOpts || {};
  const effHasRestroom = hasRestroom && !dailyEvent?.disableRestroom;
  const effHasHouseRules = hasHouseRules && !dailyEvent?.disableHouseRules;
  const hasTables = tableRank > 0;
  const hasChandeliers = chandRank > 0;
  const region = WORLD_REGIONS[regionId] || WORLD_REGIONS.magyarorszag;
  const durationSeconds = SHIFT_CONFIG.durationSeconds;
  const isBossDay = dayNum % 5 === 0;
  const isBreakpointDay = dayNum >= DAY10_BREAKPOINT_DAY;
  const breakMult = isBreakpointDay ? 1.45 : 1.0;
  const evTolMult = dailyEvent?.tolMult || 1.0;
  const evCrowdMult = dailyEvent?.crowdMult || 1.0;
  // Meredek, kamatos napi HP- és vendégszám-skálázás: minden egyes napra el kell költeni
  // az összes Aranyat és Hírnevet — 2 egymást követő nap fejlesztés nélkül matematikailag lehetetlen!
  const scaleTol =
    (dayNum === 1 ? 0.72 : 0.72 * Math.pow(1.22, dayNum - 1)) * breakMult * region.tolMult * evTolMult;
  const scaleIntox =
    (dayNum === 1 ? 0.78 : 0.78 * Math.pow(1.19, dayNum - 1)) * breakMult * region.intoxMult;
  const crowdMult = (1 + tableRank * 0.16) * evCrowdMult;

  // Teljes esti vendégszám skálázása (1. nap mind a 4 országban teljesíthető teljes költéssel, utána kamatosan nő!)
  const baseTotal =
    dayNum === 1
      ? 14
      : dayNum === 2
      ? 22
      : dayNum === 3
      ? 30
      : dayNum === 4
      ? 39
      : Math.min(130, Math.round(48 * Math.pow(1.13, dayNum - 5)));
  const totalGuests = Math.max(12, Math.min(165, Math.round(baseTotal * crowdMult)));

  // Determinisztikus álvéletlen a kiszámítható, mégis természetes ritmushoz
  let seed =
    dayNum * 7919 +
    tableRank * 101 +
    (hasMirror ? 19 : 0) +
    (hasChandeliers ? 29 : 0) +
    (hasVelvetChairs ? 41 : 0) +
    37;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Vendégtípus választása SZIGORÚAN a kocsma berendezései és az esti idősáv alapján:
  // - Alap lepukkant csehó: csak Melós!
  // - Aranykeretes Tükör -> Hölgyek (Pálinkára immunis!)
  // - Csillárok (előkelőbb hely) -> Hiú Dandyk
  // - Asztalok és padok -> Úriemberek
  // - Bársonyos Székek -> Főúri Bárók (Sörre immunis!)
  // - Házirend hiánya -> Agresszív iszákosok • Mosdó hiánya -> Büdös alkeszek
  const pickGuestType = (progress) => {
    const r = nextRand();

    // 1) Elhanyagolási bajkeverők és hatósági Adóbehajtó (2+ naptól)
    if (dayNum >= 2) {
      const midMult = progress > 0.16 && progress < 0.9 ? 1.0 : 0.45;
      const agrWeight =
        (dayNum === 2 ? (effHasHouseRules ? 0 : 0.12) : dayNum === 3 ? (effHasHouseRules ? 0.025 : 0.17) : effHasHouseRules ? 0.025 : dayNum >= 5 ? 0.19 : 0.15) *
        midMult;
      const budWeight =
        (dayNum === 2 ? (effHasRestroom ? 0 : 0.09) : dayNum === 3 ? (effHasRestroom ? 0.025 : 0.12) : effHasRestroom ? 0.025 : dayNum >= 5 ? 0.21 : 0.15) *
        midMult;
      const taxWeight =
        (dayNum >= 3 ? 0.09 + Math.min(0.06, dayNum * 0.006) : 0) * midMult;

      if (r < agrWeight) return 'agressziv';
      if (r < agrWeight + budWeight) return 'budos';
      if (r < agrWeight + budWeight + taxWeight) return 'adobehajto';
    }

    // 2) Kocsma-berendezésekkel feloldott vendégek dinamikus súlyozott kalapja
    const pool = [{ type: 'melos', w: 1.0 }];
    if (hasMirror) pool.push({ type: 'holgy', w: 0.72 });
    if (hasTables) pool.push({ type: 'uriember', w: 0.62 });
    if (hasChandeliers && progress > 0.14 && progress < 0.9) pool.push({ type: 'dandy', w: 0.34 });
    if (hasVelvetChairs && progress > 0.2 && progress < 0.88) pool.push({ type: 'baro', w: 0.28 });

    const totalW = pool.reduce((sum, p) => sum + p.w, 0);
    let pick = nextRand() * totalW;
    for (const p of pool) {
      pick -= p.w;
      if (pick <= 0) return p.type;
    }
    return 'melos';
  };

  // Haranggörbe-szerű érkezési ritmus:
  // 18:00–21:00 (0.0–0.3): mérsékelt (~22% vendég)
  // 21:00–02:00 (0.3–0.8): csúcsforgalom (~62% vendég)
  // 02:00–04:00 (0.8–0.96): záróra előtti utolsó vendégek (~16% vendég)
  const earlyCount = Math.max(3, Math.round(totalGuests * 0.22));
  const peakCount = Math.max(6, Math.round(totalGuests * 0.62));
  const lateCount = Math.max(2, totalGuests - earlyCount - peakCount);

  const spawns = [];
  const pushWindow = (count, tStart, tEnd) => {
    const span = tEnd - tStart;
    for (let i = 0; i < count; i++) {
      const frac = count > 1 ? i / (count - 1) : 0.5;
      const jitter = (nextRand() - 0.5) * (span / Math.max(2, count)) * 0.55;
      const time = Math.max(1.8, Math.min(durationSeconds - 3.5, tStart + frac * span + jitter));
      const progress = time / durationSeconds;
      const type = pickGuestType(progress);
      // 11. naptól törés: Acélgyomrú vendégek érkeznek (11. nap 75%, 12. nap 90%, 13+ nap 100%)!
      const ironChance = !isBreakpointDay ? 0 : dayNum === 11 ? 0.75 : dayNum === 12 ? 0.9 : 1.0;
      const ironWill = isBreakpointDay && nextRand() < ironChance;
      spawns.push({
        type,
        delay: time,
        tolMult: scaleTol * (progress > 0.35 && progress < 0.8 ? 1.05 : 0.95),
        intoxMult: scaleIntox,
        ironWill,
      });
    }
  };

  pushWindow(earlyCount, 2.0, durationSeconds * 0.29);
  pushWindow(peakCount, durationSeconds * 0.31, durationSeconds * 0.79);
  pushWindow(lateCount, durationSeconds * 0.81, durationSeconds * 0.955);

  const ensureAtLeast = (type, minCount, offsetFrac = 0.25) => {
    let cur = spawns.filter((s) => s.type === type).length;
    let step = 0;
    while (cur < minCount && step < peakCount) {
      const idx = Math.min(
        spawns.length - 2,
        earlyCount + Math.floor(((offsetFrac + step * 0.21) % 0.92) * peakCount)
      );
      if (spawns[idx] && spawns[idx].type !== type && !spawns[idx].isBossSpawn) {
        spawns[idx].type = type;
        cur++;
      }
      step++;
    }
  };

  // Rejtett hiány-büntetések:
  // - Házirend hiánya: 3. naptól több Agresszív iszákos (2. napon 1 ízelítő)
  if (!effHasHouseRules && dayNum >= 2) {
    ensureAtLeast('agressziv', dayNum >= 4 ? 3 : dayNum >= 3 ? 2 : 1, 0.22);
  }
  // - Mosdó hiánya: 4–5. naptól elárasztanak a Büdös alkeszek (2–3. napon 1 ízelítő)
  if (!effHasRestroom && dayNum >= 2) {
    ensureAtLeast('budos', dayNum >= 5 ? 4 : dayNum >= 4 ? 2 : 1, 0.52);
  }
  // Napi Esemény extra vendégei (pl. Fociszurkolók dobokkal, Megrongált budi -> Büdös alkeszek, Bunyó -> Agresszív iszákosok!)
  if (dailyEvent?.extraGuests) {
    for (const [evType, evCount] of Object.entries(dailyEvent.extraGuests)) {
      if (!GUEST_TYPES[evType] || evCount <= 0) continue;
      for (let e = 0; e < evCount; e++) {
        const delay = Math.max(
          4.0,
          Math.min(durationSeconds - 5.0, durationSeconds * (0.14 + ((e + 0.5) / evCount) * 0.74))
        );
        spawns.push({
          type: evType,
          delay,
          tolMult: scaleTol,
          intoxMult: scaleIntox,
          ironWill: isBreakpointDay && dayNum >= 12,
        });
      }
    }
  }
  // Felújításokkal bevonzott vendégtípusok garantált megjelenése:
  // - Aranykeretes Tükör -> Hölgyek (Pálinkára immunisak!)
  if (hasMirror) {
    ensureAtLeast('holgy', dayNum >= 3 ? 4 : 3, 0.15);
  }
  // - Asztalok és padok -> Úriemberek!
  if (hasTables) {
    ensureAtLeast('uriember', dayNum >= 3 ? 4 : 3, 0.32);
  }
  // - Csillárok (előkelő fény) -> Hiú Dandyk!
  if (hasChandeliers) {
    ensureAtLeast('dandy', chandRank >= 2 ? 3 : 2, 0.48);
  }
  // - Bársonyos Székek -> Főúri Bárók (Sörre immunisak!)
  if (hasVelvetChairs) {
    ensureAtLeast('baro', dayNum >= 5 ? 2 : 1, 0.68);
  }

  // Extrém régió (Szaúd-Arábia): korai Adóbehajtó hatósági razziák már az 1–2. naptól!
  if (region.extraTaxCollectors) {
    ensureAtLeast('adobehajto', dayNum >= 3 ? 3 : dayNum >= 2 ? 2 : 1, 0.44);
  }

  // Minden 5. napon (5., 10., 15. NAP) éjfél körül (00:00 = 60% = 66 mp) érkezik a Boss!
  if (isBossDay) {
    const bossCount = Math.max(1, Math.floor(dayNum / 10) + 1);
    const midnightTime = durationSeconds * 0.6; // 18:00 + 6 óra = 00:00
    for (let b = 0; b < bossCount; b++) {
      spawns.push({
        type: 'boss',
        delay: midnightTime + b * 9.5,
        tolMult: (1 + (dayNum - 5) * 0.14) * breakMult * region.tolMult,
        intoxMult: (1 + (dayNum - 5) * 0.14) * breakMult * region.intoxMult,
        isBossSpawn: true,
        ironWill: isBreakpointDay,
      });
    }
  }

  spawns.sort((a, b) => a.delay - b.delay);

  const counts = {};
  for (const s of spawns) {
    counts[s.type] = (counts[s.type] || 0) + 1;
  }

  const incomeMult = 1 + tableRank * 0.12;
  // Minimális napi Tapasztalat (XP) — a választott ország nehézségi szorzójával növelve!
  const xpReward = Math.max(2, Math.round((1.5 + dayNum * 0.65) * region.xpMult));
  return {
    dayNum,
    isBossDay,
    isBreakpointDay,
    dailyEvent,
    durationSeconds,
    spawns,
    counts,
    xpReward,
    hirnevBase: Math.round((11 + dayNum * 3) * incomeMult),
    hirnevPerfectBonus: Math.round((6 + Math.floor(dayNum * 1.5)) * incomeMult),
  };
}
