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
    description: 'Padló csapóajtóból felemelkedő korsó-kilövő torony repülő söröskorsókkal és sörhabos lövésekkel. 2. és 3. szintje a Képességfán oldható fel!',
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
    shortName: 'Koktél',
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
    shortName: 'Rum',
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
    tolerance: 15, // 15 beers or 5 rums
    toleranceLabel: 'Magas',
    speedLabel: 'Lassú',
    intoxicationMax: 100,
    speed: 1.55,
    goldReward: 20,
    tavernDamage: 1,
    scale: 1.05,
    callouts: ['Hukk!', 'Még egy kört!', 'Csapos, egy felest!', 'Szomjas vagyok!'],
    description: 'Egész nap a bányákban és a földeken izzad. A sörrel szinte leitatatlan (15 korsó), de a tömény házi pálinka az azonnali gyengéje — pár feles után megroggyan és boldogan távozik.',
  },
  holgy: {
    id: 'holgy',
    category: 'nemesek',
    name: 'Hölgy',
    subtitle: 'Kényes nemesi vendég',
    weakness: 'koktel',
    tolerance: 8,
    toleranceLabel: 'Alacsony',
    speedLabel: 'Gyors',
    intoxicationMax: 85,
    speed: 2.35,
    goldReward: 22,
    tavernDamage: 1,
    scale: 0.96,
    callouts: ['Mily fenséges!', 'Koktélt kérek!', 'Hukk... jaj!', 'Pompás íz!'],
    description: 'Finom ízlésű, gyors léptű nemes, aki messziről elkerüli a keserű sört. A színes, gyümölcsös koktéloktól viszont pillanatok alatt elégedetté válik.',
  },
  uriember: {
    id: 'uriember',
    category: 'uriemberek',
    name: 'Úriember',
    subtitle: 'Kimért városi úr',
    weakness: 'rum',
    tolerance: 12,
    toleranceLabel: 'Közepes',
    speedLabel: 'Közepes',
    intoxicationMax: 110,
    speed: 1.85,
    goldReward: 26,
    tavernDamage: 1,
    scale: 1.0,
    callouts: ['Kitűnő évjárat!', 'Egy rumot, kérem!', 'Hukk!', 'Egészségünkre!'],
    description: 'Cilinderben és monoklival érkezik, méltóságteljesen tartva magát. Közepes a tűréshatára, de az érlelt fűszeres rum azonnal leveszi a lábáról.',
  },
  adobehajto: {
    id: 'adobehajto',
    category: 'specialis',
    name: 'Adóbehajtó',
    subtitle: 'Kasszafosztogató hivatalnok',
    weakness: 'rum',
    tolerance: 11,
    toleranceLabel: 'Közepes',
    speedLabel: 'Fürge',
    intoxicationMax: 105,
    speed: 2.05,
    goldReward: 42,
    tavernDamage: 0,
    goldSteal: 45,
    isTaxCollector: true,
    scale: 1.02,
    callouts: ['Hol az adó?!', 'Hukk... milyen adó?', 'Kasszát ide!', 'Még egy rumot!'],
    description: 'Nem inni jött, hanem beszedni a dézsmát! Ha józanul a Söntéspulthoz ér, 45 Aranyat rabol a kasszából. Ha viszont időben leitatod — főleg Rummal — elfelejti az adót és boldogan kisétál!',
  },
  boss: {
    id: 'boss',
    category: 'bossok',
    name: 'Kocsmatöltelék Bajnok',
    subtitle: 'Legendás ivóbajnok',
    weakness: 'palinka',
    tolerance: 45,
    toleranceLabel: 'Óriási',
    speedLabel: 'Lomha',
    intoxicationMax: 420,
    speed: 1.15,
    goldReward: 135,
    hirnevBonus: 25,
    tavernDamage: 5,
    isBoss: true,
    scale: 1.65,
    callouts: ['MÉG EGY HORDÓT!', 'HUKK! KI A BAJNOK?!', 'EZ AZ IGAZI!', 'PÁLINKÁT IDE!'],
    description: 'Hatalmas termetű ivóbajnok, aki minden 5. hullámban teszi próbára a kocsmát. Óriási tűréshatárát nehéz áttörni, de erős Pálinka-tűzzel megfékezhető, és legyőzése +25 extra Hírnevet ad!',
  },
};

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

  // --- 3. OSZLOP: PÁLINKÁS-KATAPULT (FELOLDÁS → 2. SZINT → ERŐSÍTÉS → 3. SZINT) ---
  {
    id: 'pal_t1',
    branch: 'arsenal',
    lane: 2,
    tier: 0,
    name: 'Pálinkás-katapult',
    icon: 'palinka',
    unlocksTower: 'palinka',
    maxRank: 1,
    baseCost: 14,
    costStep: 0,
    requires: ['sta_t1'],
    effectText: () => 'Feloldja a Pálinkás-katapult tornyot (+20% kiszolgálás, a Melósok fő gyengesége)!',
  },
  {
    id: 'pal_t2',
    branch: 'arsenal',
    lane: 2,
    tier: 1,
    name: 'Pálinka 2. szint',
    icon: 'palinka',
    maxRank: 1,
    baseCost: 18,
    costStep: 0,
    requires: ['pal_t1'],
    effectText: () => 'Feloldja a Pálinkás-katapult 2. szintjét (+18% tűzgyorsaság és +20% pajzsbontás).',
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
    name: 'Pálinka 3. szint (MAX)',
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
    subtitle: 'Sörágyú + Rendelésfelvevő pult',
    icon: 'rendeles',
    maxRank: 1,
    baseCost: 20,
    costStep: 0,
    requires: ['sor_t1', 'sta_t1'],
    effectText: () => 'Mind a 4 italtorony automatikusan a saját gyengeségű (beolvasott) vagy 0 tűréshatárú vendégeket célozza először!',
  },
  {
    id: 'syn_ugyetlen_dako',
    branch: 'synergy',
    bridgeBetween: [0, 1],
    bridgeTier: 2.3,
    name: 'Ügyetlen Dákó',
    subtitle: 'Sörágyú + Biliárdasztal',
    icon: 'biliard',
    maxRank: 1,
    baseCost: 25,
    costStep: 0,
    requires: ['sor_t3', 'sta_t3'],
    effectText: () => 'A sörrel eltalált vendégek ügyetlenkednek a Biliárdasztalnál: +50%-kal tovább maradnak, miközben extra kiszolgáltságot kapnak!',
  },
  {
    id: 'syn_kovalygo_celozgatas',
    branch: 'synergy',
    bridgeBetween: [1, 2],
    bridgeTier: 1.5,
    name: 'Kóválygó Célozgatás',
    subtitle: 'Sörágyú + Darts tábla',
    icon: 'darts',
    maxRank: 1,
    baseCost: 22,
    costStep: 0,
    requires: ['sor_t2', 'sta_t2'],
    effectText: () => 'A sörrel eltalált vendégek mellédobnak a Darts táblánál és +2,5 másodperccel tovább maradnak feltartva!',
  },
  {
    id: 'syn_harsany_nota',
    branch: 'synergy',
    bridgeBetween: [2, 3],
    bridgeTier: 2.1,
    name: 'Harsány Nóta',
    subtitle: 'Pálinka + Darts / Biliárd',
    icon: 'palinka',
    maxRank: 1,
    baseCost: 26,
    costStep: 0,
    requires: ['pal_t2', 'sta_t2'],
    effectText: () => 'A pálinkával eltalált vendégek dalra fakadnak az állomásoknál, és +1 közeli elhaladó vendéget is megállítanak nézelődni!',
  },
  {
    id: 'syn_fenyuzo_dicsekves',
    branch: 'synergy',
    bridgeBetween: [3, 4],
    bridgeTier: 1.2,
    name: 'Fényűző Dicsekvés',
    subtitle: 'Koktél + Pult',
    icon: 'koktel',
    maxRank: 1,
    baseCost: 24,
    costStep: 0,
    requires: ['kok_t2', 'sta_t1'],
    effectText: () => 'A koktéllal eltalált vendégek dicsekednek, automatikusan felfedve a közelükben (3,5 m) lévő vendégek rejtett italgyengeségét!',
  },
  {
    id: 'syn_tengeralattjaro',
    branch: 'synergy',
    bridgeBetween: [3, 4],
    bridgeTier: 2.4,
    name: 'Tengeralattjáró',
    subtitle: 'Sörágyú + Rumos-ágyú',
    icon: 'rum',
    maxRank: 1,
    baseCost: 30,
    costStep: 0,
    requires: ['sor_t3', 'rum_t2'],
    effectText: () => 'Ha egy rumtól elázott vendéget sörrel találsz el, azonnal szilánkokra töri a teljes maradék Tűréshatár pajzsát!',
  },

  // ================= 2. FÜL: KOCSMA FELÚJÍTÁSA (Fizikai 3D átalakulás a lepukkant kocsmából!) =================
  {
    id: 'padloDeszkak',
    branch: 'tavern',
    name: 'Padlódeszkák megjavítása I–III',
    shortName: 'Padlódeszkák I–III',
    icon: 'floorPlanks',
    pos: { x: 14, y: 50 },
    maxRank: 3,
    baseCost: 14,
    costStep: 14,
    requires: [],
    effectText: (r) => {
      const unlockedCounts = [4, 6, 9, 11];
      return r >= 3
        ? 'Minden törött padlódeszka megjavítva! Mind a 11 főtermi építőhely elérhető.'
        : `Megjavítja a törött, beszakadt padlódeszkákat: ${unlockedCounts[r]} → ${unlockedCounts[r + 1]} főtermi építőhely oldódik fel!`;
    },
  },
  {
    id: 'csillarok',
    branch: 'tavern',
    name: 'Csillárok felszerelése I–II',
    shortName: 'Csillárok I–II',
    icon: 'chandelier',
    pos: { x: 38, y: 20 },
    maxRank: 2,
    baseCost: 20,
    costStep: 22,
    requires: ['padloDeszkak'],
    effectText: (r) =>
      r >= 2
        ? '4 ragyogó kovácsoltvas csillár világítja be a termet: +30% hatótáv minden toronynak!'
        : `Kovácsoltvas gyertyás csillárokat akaszt a mennyezeti gerendákra: +${(r + 1) * 15}% hatótáv minden italtoronynak!`,
  },
  {
    id: 'asztalok',
    branch: 'tavern',
    name: 'Asztalok és padok I–III',
    shortName: 'Asztalok és padok I–III',
    icon: 'tavernTable',
    pos: { x: 38, y: 50 },
    maxRank: 3,
    baseCost: 16,
    costStep: 16,
    requires: ['padloDeszkak'],
    effectText: (r) =>
      r >= 3
        ? 'Teljes tölgyfa berendezés: több vendég hullámonként, +45% Arany és +45% Hírnév bevétel!'
        : `Tölgyfa asztalokat, padokat és korsókat helyez ki a terembe: több vendéget vonz (+${(r + 1) * 15}% Arany és Hírnév bevétel)!`,
  },
  {
    id: 'sontespult',
    branch: 'tavern',
    name: 'Söntéspult megerősítése I–II',
    shortName: 'Söntéspult I–II',
    icon: 'barCounter',
    pos: { x: 38, y: 80 },
    maxRank: 2,
    baseCost: 18,
    costStep: 22,
    requires: ['padloDeszkak'],
    effectText: (r) => {
      const hps = [10, 15, 20];
      return r >= 2
        ? 'Vasalt tölgyfa Söntéspult óriás hordópiramissal: 20 max Kocsma Élet!'
        : `Megerősíti a düledező pultot vasalt tölgyfára és söröshordókra: max Élet ${hps[r]} → ${hps[r + 1]}!`;
    },
  },
  {
    id: 'kandallo',
    branch: 'tavern',
    name: 'Kandalló megépítése',
    shortName: 'Kandalló',
    icon: 'fireplace',
    pos: { x: 61, y: 50 },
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
    pos: { x: 85, y: 28 },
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
    id: 'unlockCellar',
    branch: 'tavern',
    name: 'Pincehelyiség',
    shortName: 'Pincehelyiség',
    icon: 'cellarDoor',
    pos: { x: 85, y: 72 },
    maxRank: 1,
    baseCost: 45,
    costStep: 0,
    requires: ['kandallo'],
    effectText: (r) =>
      r > 0
        ? 'Megnyitva! A nyugati Pincehelyiség nyitva áll: +6 építőhely és hosszabb ösvény.'
        : 'Eltávolítja a deszkákat és a lakatot: megnyitja a nyugati Pincehelyiséget (+6 építőhely, hosszabb út).',
  },

  // ================= 3. FÜL: KOCSMÁROS ÉS HÁZIREND =================
  {
    id: 'furgeLeptek',
    branch: 'bartender',
    name: 'Fürge léptek',
    shortName: 'Fürge léptek',
    icon: 'wingedBoot',
    pos: { x: 20, y: 28 },
    maxRank: 3,
    baseCost: 12,
    costStep: 12,
    requires: [],
    effectText: (r) =>
      r >= 3
        ? '+45% Kocsmáros WASD mozgási sebesség!'
        : `+${(r + 1) * 15}% Kocsmáros WASD mozgási sebesség a teremben.`,
  },
  {
    id: 'hazigazdaAura',
    branch: 'bartender',
    name: 'Házigazda Aura',
    shortName: 'Házigazda Aura',
    icon: 'innkeeperAura',
    pos: { x: 50, y: 28 },
    maxRank: 3,
    baseCost: 16,
    costStep: 16,
    requires: ['furgeLeptek'],
    effectText: (r) => {
      const nextR = Math.min(3, r + 1);
      return `Az arany Házigazda Aura (${(4.2 + nextR * 0.85).toFixed(1)} m) +${20 + nextR * 15}% újratöltési gyorsítást ad a közeli tornyoknak!`;
    },
  },
  {
    id: 'batoritoKialtas',
    branch: 'bartender',
    name: 'Bátorító kiáltás',
    shortName: 'Bátorító kiáltás',
    icon: 'rallyShout',
    pos: { x: 80, y: 28 },
    maxRank: 2,
    baseCost: 22,
    costStep: 20,
    requires: ['hazigazdaAura'],
    effectText: (r) => {
      const nextR = Math.min(2, r + 1);
      return `Ha a Kocsmáros Darts, Biliárd vagy Pult mellett áll, +${nextR * 50}% gyorsabban pörögnek az állomások időzítői!`;
    },
  },
  {
    id: 'hazAjandekaPlus',
    branch: 'bartender',
    name: 'A ház ajándéka',
    shortName: 'A ház ajándéka',
    icon: 'hazAjandeka',
    unlocksAbility: 'hazAjandeka',
    pos: { x: 20, y: 74 },
    maxRank: 3,
    baseCost: 12,
    costStep: 14,
    requires: [],
    effectText: (r) => {
      if (r === 0) return '1. szint: Feloldja „A ház ajándéka” [1] aktív képességet (ingyenes összehangolt sortűz minden toronyból)!';
      const bonusLvl = Math.min(2, r);
      return `${r >= 3 ? 'MAX: ' : 'Következő szint: '}-${bonusLvl * 18}% újratöltési idő és kritikus sortűz (+${bonusLvl * 45}% sebzés minden lövésre)!`;
    },
  },
  {
    id: 'zaroraKolompPlus',
    branch: 'bartender',
    name: 'Záróra-kolomp',
    shortName: 'Záróra-kolomp',
    icon: 'zaroraKolomp',
    unlocksAbility: 'zaroraKolomp',
    pos: { x: 50, y: 74 },
    maxRank: 3,
    baseCost: 18,
    costStep: 16,
    requires: ['hazAjandekaPlus'],
    effectText: (r) => {
      if (r === 0) return '1. szint: Feloldja a „Záróra-kolomp” [2] aktív képességet (hátralöki és megtántorítja a Söntéspulthoz közeli vendégeket)!';
      const bonusLvl = Math.min(2, r);
      return `${r >= 3 ? 'MAX: ' : 'Következő szint: '}+${bonusLvl * 35}% erősebb hátralökés és +${bonusLvl * 1.5} mp extra bénítás!`;
    },
  },
  {
    id: 'oriashordoPlus',
    branch: 'bartender',
    name: 'Óriáshordó',
    shortName: 'Óriáshordó',
    icon: 'oriashordo',
    unlocksAbility: 'oriashordo',
    pos: { x: 80, y: 74 },
    maxRank: 3,
    baseCost: 24,
    costStep: 18,
    requires: ['zaroraKolompPlus'],
    effectText: (r) => {
      if (r === 0) return '1. szint: Feloldja az „Óriáshordó” [3] aktív képességet (óriás hordót gurít végig a pulttól az ösvényen)!';
      const bonusLvl = Math.min(2, r);
      return `${r >= 3 ? 'MAX: ' : 'Következő szint: '}Szélesebb Óriáshordó (+${bonusLvl * 35}% hatótáv) és lassító sörhab-ösvény!`;
    },
  },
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

// Hullámgenerátor — fokozatosan nehezedő roguelite hullámok, minden 5. hullámban Boss!
// Az Asztalok és padok fejlesztés extra vendégeket vonz, így több Aranyat és Hírnevet hoz!
export function generateWave(waveNum, tableRank = 0) {
  const groups = [];
  const isBossWave = waveNum % 5 === 0;
  const scaleTol = 1 + (waveNum - 1) * 0.12;
  const scaleIntox = 1 + (waveNum - 1) * 0.1;
  const crowdMult = 1 + tableRank * 0.16;

  if (waveNum === 1) {
    groups.push({ type: 'holgy', count: Math.round(3 * crowdMult), interval: 2.0, tolMultOverride: 0.65, intoxMultOverride: 0.8 });
    groups.push({ type: 'melos', count: Math.round(2 * crowdMult), interval: 2.3, tolMultOverride: 0.55, intoxMultOverride: 0.85 });
  } else if (waveNum === 2) {
    groups.push({ type: 'holgy', count: Math.round(4 * crowdMult), interval: 1.45, tolMultOverride: 0.85 });
    groups.push({ type: 'melos', count: Math.round(4 * crowdMult), interval: 1.65, tolMultOverride: 0.8 });
    groups.push({ type: 'uriember', count: Math.round(2 * crowdMult), interval: 1.75, tolMultOverride: 0.85 });
  } else if (waveNum === 3) {
    groups.push({ type: 'holgy', count: Math.round(6 * crowdMult), interval: 1.1 });
    groups.push({ type: 'uriember', count: Math.round(5 * crowdMult), interval: 1.3 });
    groups.push({ type: 'adobehajto', count: 2, interval: 2.1 });
    groups.push({ type: 'melos', count: Math.round(4 * crowdMult), interval: 1.35 });
  } else if (waveNum === 4) {
    groups.push({ type: 'melos', count: Math.round(7 * crowdMult), interval: 1.15 });
    groups.push({ type: 'adobehajto', count: 3, interval: 1.75 });
    groups.push({ type: 'holgy', count: Math.round(7 * crowdMult), interval: 0.95 });
    groups.push({ type: 'uriember', count: Math.round(6 * crowdMult), interval: 1.2 });
  } else {
    const baseCount = Math.round((6 + Math.floor(waveNum * 1.6)) * crowdMult);
    groups.push({
      type: 'melos',
      count: Math.ceil(baseCount * 0.34),
      interval: Math.max(0.55, 1.35 - waveNum * 0.04),
    });
    groups.push({
      type: 'holgy',
      count: Math.ceil(baseCount * 0.28),
      interval: Math.max(0.5, 1.1 - waveNum * 0.03),
    });
    groups.push({
      type: 'uriember',
      count: Math.ceil(baseCount * 0.24),
      interval: Math.max(0.55, 1.25 - waveNum * 0.03),
    });
    if (waveNum >= 3) {
      groups.push({
        type: 'adobehajto',
        count: Math.max(2, Math.floor(waveNum * 0.45)),
        interval: 1.55,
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

  const incomeMult = 1 + tableRank * 0.15;
  return {
    waveNum,
    isBossWave,
    spawns,
    counts,
    hirnevBase: Math.round((14 + waveNum * 4) * incomeMult),
    hirnevPerfectBonus: Math.round((8 + Math.floor(waveNum * 2)) * incomeMult),
  };
}
