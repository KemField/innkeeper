// Kétnyelvű (Magyar / Angol) lokalizációs szótár és élő DOM fordító az Inn keeper játékhoz

export const LANG_STRINGS = {
  hu: {
    // Főmenü (Title Screen)
    'menu.eyebrow': 'ÉDESAPÁD HAGYATÉKA',
    'menu.subtitle':
      'Édesapád ránk hagyta ezt az öreg, lepukkant kocsmát — a te feladatod, hogy újra felvirágoztasd! Szolgáld ki a vendégeket 18:00-tól 04:00-ig, és őrizd meg a Hírneved.',
    'menu.stat.nextDay': 'Következő nap',
    'menu.stat.xp': 'Tapasztalat',
    'menu.stat.rep': 'Hírnév',
    'menu.stat.bestDay': 'Legjobb nap',
    'menu.btn.startNew': 'Új játék — Világtérkép ▶',
    'menu.btn.continue': 'Folytatás — {day}. nap ▶',
    'menu.btn.handbook': 'Kocsmáros Képességfa ({xp} XP)',
    'menu.btn.upstairs': 'Emeleti hálószoba',
    'menu.btn.settings': 'Beállítások',
    'menu.btn.newZero': 'Új játék',
    'menu.btn.tutorial': 'Útmutató újrajátszása',
    'menu.footer.hint': 'WASD: Mozgás • E: Interakció • F: Teljes kocsma • Szóköz: Szünet',
    'menu.region.pick': 'ÉDESAPÁD HAGYATÉKA • VÁLASSZ HELYSZÍNT!',
    'menu.region.active': 'HELYSZÍN: {name} ({diff})',
    'menu.crest.sub': '3D KOCSMAVÉDŐ ROGUELITE',

    // HUD & Műszak
    'hud.rep': 'HÍRNÉV:',
    'hud.gold': 'ARANY:',
    'hud.bank': 'SZÉF:',
    'hud.xp': 'TAPASZTALAT:',
    'hud.guests': 'VENDÉGLISTA',
    'hud.menu': 'MENÜ',
    'hud.abilities': 'KOCSMÁROS KÉPESSÉGEK',
    'hud.paused': '⏸ SZÜNET • TERVEZÉSI MÓD (építhetsz, fejleszthetsz, eladhatsz!) — Szóköz a folytatáshoz',
    'hud.overview.title': 'Teljes Kocsma nézet [F]',
    'hud.settings.title': 'Beállítások',
    'hud.afterHours': 'Fel az Emeleti hálószobába ➔',
    'hud.buildHint': 'Kattints egy kiemelt padlóhelyre az építéshez • Jobb klikk / ESC: mégse',

    // Szünet menü
    'pause.badge': 'KOCSMA MENÜ',
    'pause.title': 'Játék szüneteltetve',
    'pause.desc':
      'A Parafatabla és a Kézikönyv az Emeleti hálószobában, a napok között nyitható meg [E] gombbal. Nap közben Aranyból építs és fejlessz!',
    'pause.resume': 'Játék folytatása',
    'pause.settings': 'Beállítások',
    'pause.upstairs': 'Nap befejezése (Fel a szobába)',
    'pause.restart': 'Nap újraindítása',
    'pause.mainmenu': 'Kilépés a főmenübe',

    // Emeleti hálószoba
    'up.newTavern': 'Új kocsma nyitása',
    'up.newTavernSub': 'Tapasztalat elköltése • 1. Naptól',
    'up.mainmenu': 'FŐMENÜ',
    'up.ctrl.move': 'Séta a szobában',
    'up.ctrl.board': 'Felújítások & Arzenál',
    'up.ctrl.handbook': 'Kocsmáros',
    'up.ctrl.chest': 'Kamat-Széf',
    'up.ctrl.bed': 'Alvás & Következő nap',
    'up.chest.badge': 'LÁDIKÓ • SZÉF',
    'up.chest.prompt': '[E] Széf megnyitása',

    // Takarékpénztár
    'bank.badge': 'KOCSMAI TAKARÉKPÉNZTÁR • LÁDIKÓ SZÉF',
    'bank.title': 'Tegyél félre Aranyat kamatra!',
    'bank.cash': 'Kasszában (költhető)',
    'bank.vault': 'Ládikóban (kamatozik)',
    'bank.streak': 'Hűség-sorozat',
    'bank.depTitle': 'Befizetés a ládikóba',
    'bank.wdTitle': 'Kivétel a kasszába (Csak egyben!)',
    'bank.depAll': 'Összes',
    'bank.wdAll': 'Teljes összeg kivétele ({amount}g)',
    'bank.depPlaceholder': 'Írd be, mennyit raksz be...',
    'bank.depBtn': 'Berakás',
    'bank.wdWarnAllOnly':
      '⚠ Ha beteszed a ládikóba, később kizárólag egyben veheted ki a teljes összeget — részleges kivétel nem lehetséges, és kivételkor nullázódik a hűség-sorozatod!',
    'bank.schedTitle': 'Közelgő Kamat-naptár & Bónusz Események',

    // Beállítások modál
    'set.badge': 'BEÁLLÍTÁSOK',
    'set.title': 'Kocsma & Rendszerbeállítások',
    'set.close': 'Bezárás',
    'set.tab.gameplay': 'Játékmenet',
    'set.tab.graphics': 'Grafika',
    'set.tab.audio': 'Hang',
    'set.tab.ui': 'Kezelőfelület',
    'set.tab.controls': 'Irányítás',
    'set.tab.save': 'Mentés',

    // Beállítások — Játékmenet
    'set.sec.lang': 'Nyelv / Language',
    'set.lang.label': 'Játék nyelve',
    'set.lang.desc': 'Válassz magyar vagy angol felületet (azonnal életbe lép).',
    'set.sec.qol': 'Játékmenet és kényelem',
    'set.autoPauseBlur.label': 'Automatikus szünet ablakváltáskor',
    'set.autoPauseBlur.desc': 'Ha átkattintasz másik böngészőfülre, automatikusan megáll a műszak.',
    'set.lowRepPause.label': 'Vész-szünet alacsony Hírnévnél',
    'set.lowRepPause.desc': 'Egyszer megállítja az estét, ha a Hírneved a küszöb alá esik.',
    'set.confirmSell.label': 'Eladás megerősítése (3+ szint)',
    'set.confirmSell.desc': 'Kettős kattintást kér 3. szintű vagy magasabb torony eladásánál.',
    'set.rememberSpeed.label': 'Sebesség megjegyzése napok között',
    'set.rememberSpeed.desc': 'A kiválasztott 0.5x–4x sebesség megmarad a következő napon is.',
    'set.contBuild.label': 'Folyamatos építés mód',
    'set.contBuild.desc': 'Torony lerakása után a típus kiválasztva marad, amíg van rá Aranyad.',

    // Beállítások — Grafika
    'set.sec.gfx': 'Grafika és teljesítmény',
    'set.preset.label': 'Grafikai profil',
    'set.preset.desc': 'Gyors előbeállítás az optimális 3D teljesítményhez.',
    'set.pixelRatio.label': 'Felbontás-skála (Pixel Ratio)',
    'set.pixelRatio.desc': 'Alacsonyabb érték = jóval magasabb FPS gyengébb gépen.',
    'set.shadows.label': 'Árnyékok minősége',
    'set.shadows.desc': '3D napfény-árnyéktérkép részletessége.',
    'set.particles.label': 'Részecskék & időjárás',
    'set.particles.desc': 'Hab, parázs, csillagok és vihar-részecskék mennyisége.',
    'set.shake.label': 'Képernyő-rázkódás',
    'set.shake.desc': 'Kamera-ütés Óriáshordónál, Záróra-kolompnál és Bossnál.',
    'set.fps.label': 'FPS számláló kijelzése',
    'set.fps.desc': 'Képkocka/mp kijelző a képernyő bal felső sarkában.',
    'set.fullscreen.label': 'Teljes képernyős mód',
    'set.fullscreen.desc': 'Váltás teljes képernyő és ablakos nézet között.',
    'set.fullscreen.enter': 'Teljes képernyő be',
    'set.fullscreen.exit': 'Kilépés a teljes képernyőből',

    // Beállítások — Hang
    'set.sec.audio': 'Hangerő csatornák',
    'set.mute.label': 'Összes hang némítása',
    'set.mute.desc': 'Azonnali fő némítás minden Web Audio hangra.',
    'set.masterVol.label': 'Fő hangerő',
    'set.combatVol.label': 'Torony & harci effektek',
    'set.combatVol.desc': 'Korsólövések, csapóajtó, pajzstörés, hordó.',
    'set.uiVol.label': 'Kocsmai & UI hangok',
    'set.uiVol.desc': 'Érmék, kattintás, lapozás, építés, VIP automata.',
    'set.alertVol.label': 'Riasztások & vendég morgás',
    'set.alertVol.desc': 'Józan bejutók, harangok, reggeli ébredés.',
    'set.muteBg.label': 'Némítás háttérben',
    'set.muteBg.desc': 'Elhalkítja a hangokat, ha másik ablakba lépsz.',

    // Beállítások — UI
    'set.sec.ui': 'Kezelőfelület megjelenése',
    'set.hudScale.label': 'HUD méretezés',
    'set.hudScale.desc': 'A kezelőfelület elemeinek mérete.',
    'set.floatText.label': 'Lebegő szövegek',
    'set.floatText.desc': 'Sebzés-, Arany- és státusz-feliratok szűrése.',
    'set.insults.label': 'Dühös vendég-beszólások',
    'set.insults.desc': 'Megjelenjenek-e a beszólás-buborékok a pultnál.',
    'set.rangeRings.label': 'Torony hatótáv gyűrűk',
    'set.rangeRings.desc': 'Mikor látszódjanak a tornyok hatótáv-körei.',
    'set.guestBars.label': 'Vendég csíkok megjelenítése',
    'set.guestBars.desc': 'Mindig látszódjanak, vagy csak ha már eltalálták a vendéget.',
    'set.skillDetails.label': 'Képesség-leírások (Skillfa)',
    'set.skillDetails.desc': 'Alapból csak a számos statisztikák és a lenyitható Részletek látszódjanak, vagy rögtön a szöveges leírások is.',
    'set.contrast.label': 'Magas kontraszt / Színvak mód',
    'set.contrast.desc': 'Élesebb színek és kontúrok a kék/arany sávokon és gombokon.',

    // Beállítások — Irányítás
    'set.sec.cam': 'Kamera beállítások',
    'set.panSens.label': 'Kamera húzás (Pan) érzékenység',
    'set.zoomSpd.label': 'Görgő (Zoom) sebesség',
    'set.invertZoom.label': 'Zoom irány megfordítása',
    'set.invertZoom.desc': 'Megfordítja az egérgörgő nagyítás/kicsinyítés irányát.',
    'set.defFollow.label': 'Kamerakövetés alapból bekapcsolva',
    'set.defFollow.desc': 'Műszak indításakor kövesse-e a kamera a Kocsmárost.',
    'set.sec.keys': 'Billentyűkiosztás (kattints a módosításhoz)',
    'set.keys.press': 'Nyomj egy billentyűt... (ESC: mégse)',
    'set.keys.reset': 'Alap billentyűk visszaállítása',

    // Keybind nevek
    'key.moveUp': 'Mozgás fel',
    'key.moveDown': 'Mozgás le',
    'key.moveLeft': 'Mozgás balra',
    'key.moveRight': 'Mozgás jobbra',
    'key.interact': 'Interakció / Nyitás',
    'key.pause': 'Szünet ki/be',
    'key.overview': 'Teljes Kocsma nézet',
    'key.camFollow': 'Kamerakövetés',
    'key.ability1': '1. Képesség (A ház ajándéka)',
    'key.ability2': '2. Képesség (Záróra-kolomp)',
    'key.ability3': '3. Képesség (Óriáshordó)',
    'key.speedCycle': 'Sebességváltás',
    'key.openBank': 'Takarékpénztár (Széf)',
    'key.openGuests': 'Vendéglista megnyitása',

    // Beállítások — Mentés
    'set.sec.save': 'Mentés biztonsági másolat',
    'set.export.label': 'Mentés exportálása',
    'set.export.desc': 'Másold vágólapra vagy töltsd le .json fájlba a teljes haladásodat.',
    'set.export.copy': 'Másolás vágólapra',
    'set.export.dl': 'Letöltés (.json)',
    'set.import.label': 'Mentés importálása',
    'set.import.desc': 'Illeszd be a mentés kódját vagy tölts be egy .json fájlt.',
    'set.import.placeholder': 'Illeszd be ide a mentés JSON kódját...',
    'set.import.btn': 'Betöltés',
    'set.import.file': 'Fájl kiválasztása',
    'set.sec.danger': 'Visszaállítás',
    'set.resetSet.label': 'Beállítások visszaállítása',
    'set.resetSet.desc': 'Csak a beállításokat állítja alapértelmezettre (a mentés megmarad).',
    'set.resetSet.btn': 'Alapértelmezett',
    'set.wipe.label': 'Teljes mentés törlése (0-ról)',
    'set.wipe.desc': 'Törli az összes XP-t, kocsmát, Vendéglistát és Jackpotot.',
    'set.wipe.btn': 'Törlés...',

    // Teljes újrakezdés megerősítő popup (#reset-save-modal)
    'reset.badge': 'TELJES ÚJRAKEZDÉS • FIGYELMEZTETÉS',
    'reset.title': 'Új játék indítása teljesen elölről?',
    'reset.lead':
      'Ez a művelet <strong>minden mentett haladást töröl</strong>, és teljesen elölről indítja az <strong>Inn keeper</strong> kalandot — új Világtérkép választással és a 7 lépéses oktató móddal!',
    'reset.colReset': '✕ Törlődik (nullázódik)',
    'reset.r1': '<strong>Összes Tapasztalat (XP)</strong> és Kézikönyv Kocsmáros fejlesztés',
    'reset.r2': '<strong>Aktuális kocsma</strong> (nap, tornyok, Arany, Hírnév, Parafatabla)',
    'reset.r3': '<strong>Vendéglista</strong> felfedezések és <strong>Arany Jackpotok</strong>',
    'reset.r4': 'Oktató mód állapota (újraindul az <strong>1. Napon</strong>)',
    'reset.colFresh': '★ Tiszta lap',
    'reset.f1': 'Megnyílik a <strong>Világtérkép</strong> (4 valós nehézségi helyszín)',
    'reset.f2': 'Teljesen friss <strong>1. NAP</strong>, lepukkant kezdőkocsma',
    'reset.f3': 'Elindul a <strong>7 lépéses bekarikázós tutorial</strong>',
    'reset.cancel': 'Mégse',
    'reset.confirm': 'Igen, új játék indítása! ▶',

    // Önkéntes „Új kocsma nyitása” popup (#new-tavern-modal)
    'nt.badge': 'KOCSMA LECSERÉLÉSE • ÚJRAKEZDÉS AZ 1. NAPTÓL',
    'nt.title': 'Új kocsma nyitása',
    'nt.lead':
      'Ha elakadtál a növekvő nehézség spiráljában, becsukhatod a jelenlegi kocsmát és tiszta lappal nyithatsz egy újat az <strong>1. Naptól</strong> — a Kocsmáros örökös tudását és Arany Jackpot áldásait magaddal viszed!',
    'nt.colReset': 'Teljesen lenullázódik!',
    'nt.r1': 'Naptár visszaáll <strong>1. NAP</strong>-ra',
    'nt.r2': '<strong>MINDEN Parafatabla fejlesztés</strong> (Arzenál, Torony Skillfák &amp; Felújítások!)',
    'nt.r3': 'Minden összegyűjtött <strong>Hírnév</strong> (friss alap Hírnévvel indulsz)',
    'nt.r4': 'Lerakott tornyok, állomások, <strong>Arany</strong>, Széf és Bronz/Ezüst buffok',
    'nt.colKeep': 'Megmarad &amp; MOST ELKÖLTHETŐ!',
    'nt.k1': 'Összegyűjtött <strong>Tapasztalat (XP)</strong> — most szabadon elköltheted a Kézikönyvben!',
    'nt.k2': 'Minden <strong>Kocsmáros Stat &amp; Aktív Képesség</strong> (Kézikönyv)',
    'nt.k3': 'Felfedezett <strong>Vendéglista</strong>, ismert gyengeségek és Mérföldkövek',
    'nt.k4': 'Minden <strong>Arany Jackpot</strong> örökös áldás a VIP Szerencseautomatából!',
    'nt.confirm': 'Igen — Tapasztalat elköltése & Új kocsma!',
    'nt.cancel': 'Mégsem',

    // Világtérkép (#world-map-modal)
    'wm.title': 'VILÁGTÉRKÉP — HOL NYITSZ KOCSMÁT?',
    'wm.sub': '(NEHÉZSÉGVÁLASZTÓ • VALÓS ALKOHOLFOGYASZTÁSI ADATOK ALAPJÁN)',
    'wm.compass': 'É',
    'wm.floors': 'Kezdő deszkák:',
    'wm.startGold': 'Kezdő Arany:',
    'wm.guestHp': 'Vendég HP:',
    'wm.towerCost': 'Toronyár:',
    'wm.base': 'Alap',
    'wm.goldIncome': 'Arany bevétel:',
    'wm.repLoss': 'Hírnév-vesztés:',
    'wm.xp': 'Tapasztalat (XP):',
    'wm.earlyTax': 'Korai Adóbehajtók!',
    'wm.milestonesTitle': '★ Egyszeri Mérföldkő XP jutalmak:',
    'wm.claimed': '✓ Felvéve',
    'wm.openBtn': 'Kocsma megnyitása itt! (1. NAP)',
    'wm.handbookBtn': '📖 Kocsmáros Képességfa ({xp} XP)',

    // Közös opció szövegek
    'opt.off': 'Ki',
    'opt.on': 'Be',
    'opt.low': 'Alacsony',
    'opt.med': 'Közepes',
    'opt.high': 'Magas',
    'opt.custom': 'Egyedi',
    'opt.few': 'Kevés',
    'opt.normal': 'Normál',
    'opt.many': 'Sok',
    'opt.mild': 'Enyhe',
    'opt.full': 'Teljes',
    'opt.all': 'Mind',
    'opt.important': 'Csak fontosak',
    'opt.selected': 'Csak kijelölve',
    'opt.buildAll': 'Építéskor mind',
    'opt.alwaysFaint': 'Mindig halványan',
    'opt.always': 'Mindig',
    'opt.damaged': 'Csak sérültnél',
    'opt.skillCollapsed': 'Lenyitható (Részletek)',
    'opt.skillExpanded': 'Mindig szöveggel',
    'opt.small': 'Kicsi (85%)',
    'opt.large': 'Nagy (115%)',
  },

  en: {
    // Main Menu
    'menu.eyebrow': "YOUR FATHER'S LEGACY",
    'menu.subtitle':
      'Your late father left you this dusty old tavern — restore it to glory! Serve thirsty guests from 18:00 to 04:00 and guard your Reputation.',
    'menu.stat.nextDay': 'Next Day',
    'menu.stat.xp': 'Experience',
    'menu.stat.rep': 'Reputation',
    'menu.stat.bestDay': 'Best Day',
    'menu.btn.startNew': 'New Game — World Map ▶',
    'menu.btn.continue': 'Continue — Day {day} ▶',
    'menu.btn.handbook': 'Bartender Skill Tree ({xp} XP)',
    'menu.btn.upstairs': 'Upstairs Bedroom',
    'menu.btn.settings': 'Settings',
    'menu.btn.newZero': 'New Game',
    'menu.btn.tutorial': 'Replay Tutorial',
    'menu.footer.hint': 'WASD: Move • E: Interact • F: Full Tavern View • Space: Pause',
    'menu.region.pick': "FATHER'S LEGACY • CHOOSE A LOCATION!",
    'menu.region.active': 'LOCATION: {name} ({diff})',
    'menu.crest.sub': '3D TAVERN DEFENSE ROGUELITE',

    // HUD & Shift
    'hud.rep': 'REPUTATION:',
    'hud.gold': 'GOLD:',
    'hud.bank': 'VAULT:',
    'hud.xp': 'EXPERIENCE:',
    'hud.guests': 'GUEST BOOK',
    'hud.menu': 'MENU',
    'hud.abilities': 'BARTENDER SKILLS',
    'hud.paused': '⏸ PAUSED • PLANNING MODE (build, upgrade, sell freely!) — Space to resume',
    'hud.overview.title': 'Full Tavern Overview [F]',
    'hud.settings.title': 'Settings',
    'hud.afterHours': 'Head Upstairs to Bedroom ➔',
    'hud.buildHint': 'Click a highlighted floor pad to build • Right-click / ESC: cancel',

    // Pause menu
    'pause.badge': 'TAVERN MENU',
    'pause.title': 'Game Paused',
    'pause.desc':
      'The Corkboard and Handbook can be opened upstairs between shifts with [E]. During the shift, build and upgrade with Gold!',
    'pause.resume': 'Resume Game',
    'pause.settings': 'Settings',
    'pause.upstairs': 'End Shift (Go Upstairs)',
    'pause.restart': 'Restart Day',
    'pause.mainmenu': 'Exit to Main Menu',

    // Upstairs
    'up.newTavern': 'Open New Tavern',
    'up.newTavernSub': 'Spend XP • Restart from Day 1',
    'up.mainmenu': 'MAIN MENU',
    'up.ctrl.move': 'Walk around room',
    'up.ctrl.board': 'Renovations & Arsenal',
    'up.ctrl.handbook': 'Bartender',
    'up.ctrl.chest': 'Interest Vault',
    'up.ctrl.bed': 'Sleep & Next Day',
    'up.chest.badge': 'STRONGBOX • VAULT',
    'up.chest.prompt': '[E] Open Strongbox',

    // Bank
    'bank.badge': 'TAVERN SAVINGS VAULT • STRONGBOX',
    'bank.title': 'Deposit Gold to Earn Interest!',
    'bank.cash': 'Cash on Hand',
    'bank.vault': 'In Strongbox',
    'bank.streak': 'Hold Streak',
    'bank.depTitle': 'Deposit into Strongbox',
    'bank.wdTitle': 'Withdraw to Cash (All-or-Nothing!)',
    'bank.depAll': 'All',
    'bank.wdAll': 'Withdraw Full Balance ({amount}g)',
    'bank.depPlaceholder': 'Enter amount to deposit...',
    'bank.depBtn': 'Deposit',
    'bank.wdWarnAllOnly':
      '⚠ Once deposited, you can only withdraw the entire balance at once — partial withdrawals are not allowed, and withdrawing resets your hold streak!',
    'bank.schedTitle': 'Upcoming Interest Calendar & Bonus Events',

    // Settings Modal
    'set.badge': 'SETTINGS',
    'set.title': 'Tavern & System Settings',
    'set.close': 'Close',
    'set.tab.gameplay': 'Gameplay',
    'set.tab.graphics': 'Graphics',
    'set.tab.audio': 'Audio',
    'set.tab.ui': 'Interface',
    'set.tab.controls': 'Controls',
    'set.tab.save': 'Save & Data',

    // Settings — Gameplay
    'set.sec.lang': 'Language / Nyelv',
    'set.lang.label': 'Display Language',
    'set.lang.desc': 'Switch between Hungarian and English immediately.',
    'set.sec.qol': 'Gameplay & Quality of Life',
    'set.autoPauseBlur.label': 'Auto-pause when tab loses focus',
    'set.autoPauseBlur.desc': 'Automatically pauses the shift when switching browser tabs.',
    'set.lowRepPause.label': 'Emergency pause on low Reputation',
    'set.lowRepPause.desc': 'Pauses once per shift when Reputation drops below threshold.',
    'set.confirmSell.label': 'Confirm selling Tier 3+ towers',
    'set.confirmSell.desc': 'Requires a second click to sell specialized Tier 3+ turrets.',
    'set.rememberSpeed.label': 'Remember speed between days',
    'set.rememberSpeed.desc': 'Keeps your chosen 0.5x–4x speed into the next night shift.',
    'set.contBuild.label': 'Continuous build placement',
    'set.contBuild.desc': 'Keeps the selected tower in hand after placing while you can afford it.',

    // Settings — Graphics
    'set.sec.gfx': 'Graphics & Performance',
    'set.preset.label': 'Graphics Preset',
    'set.preset.desc': 'Quickly balance 3D visual fidelity and frame rate.',
    'set.pixelRatio.label': 'Resolution Scale (Pixel Ratio)',
    'set.pixelRatio.desc': 'Lower value gives a big FPS boost on laptops.',
    'set.shadows.label': 'Shadow Quality',
    'set.shadows.desc': '3D directional sun shadow map resolution.',
    'set.particles.label': 'Particles & Weather',
    'set.particles.desc': 'Foam, embers, celebration stars, and storm particles.',
    'set.shake.label': 'Screen Shake',
    'set.shake.desc': 'Camera shake on Giant Barrel, Closing Bell, and Boss.',
    'set.fps.label': 'Show FPS Counter',
    'set.fps.desc': 'Displays live frame rate in the top-left corner.',
    'set.fullscreen.label': 'Fullscreen Mode',
    'set.fullscreen.desc': 'Toggle browser fullscreen view.',
    'set.fullscreen.enter': 'Enter Fullscreen',
    'set.fullscreen.exit': 'Exit Fullscreen',

    // Settings — Audio
    'set.sec.audio': 'Audio Channels',
    'set.mute.label': 'Mute All Audio',
    'set.mute.desc': 'Instantly silences all procedural Web Audio effects.',
    'set.masterVol.label': 'Master Volume',
    'set.combatVol.label': 'Turret & Combat SFX',
    'set.combatVol.desc': 'Drink launches, trapdoors, shield shatters, barrels.',
    'set.uiVol.label': 'Tavern & UI SFX',
    'set.uiVol.desc': 'Coins, clicks, page flips, building, VIP slots.',
    'set.alertVol.label': 'Alerts & Guest Voices',
    'set.alertVol.desc': 'Sober leaks, bells, morning chimes.',
    'set.muteBg.label': 'Mute in Background',
    'set.muteBg.desc': 'Silences audio while the browser tab is hidden.',

    // Settings — UI
    'set.sec.ui': 'User Interface',
    'set.hudScale.label': 'HUD Scale',
    'set.hudScale.desc': 'Adjusts the size of HUD bars and controls.',
    'set.floatText.label': 'Floating Popups',
    'set.floatText.desc': 'Filter floating gold, weakness, and status popups.',
    'set.insults.label': 'Angry Guest Insults',
    'set.insults.desc': 'Show angry callout bubbles when sober guests reach the bar.',
    'set.rangeRings.label': 'Tower Range Rings',
    'set.rangeRings.desc': 'Choose when turret attack range circles are displayed.',
    'set.guestBars.label': 'Guest Status Bars',
    'set.guestBars.desc': 'Show overhead bars always or only after first hit.',
    'set.skillDetails.label': 'Skill Tree Descriptions',
    'set.skillDetails.desc': 'Show numeric stats with an expandable Details toggle, or always display full descriptions.',
    'set.contrast.label': 'High Contrast / Colorblind Mode',
    'set.contrast.desc': 'Stronger outlines and distinct hues on bars and badges.',

    // Settings — Controls
    'set.sec.cam': 'Camera Settings',
    'set.panSens.label': 'Camera Pan Sensitivity',
    'set.zoomSpd.label': 'Scroll Zoom Speed',
    'set.invertZoom.label': 'Invert Zoom Direction',
    'set.invertZoom.desc': 'Flips mouse wheel zoom-in / zoom-out direction.',
    'set.defFollow.label': 'Camera Follow Enabled by Default',
    'set.defFollow.desc': 'Automatically follow the Bartender at shift start.',
    'set.sec.keys': 'Keybindings (click to rebind)',
    'set.keys.press': 'Press any key... (ESC to cancel)',
    'set.keys.reset': 'Reset Default Keys',

    // Keybind labels
    'key.moveUp': 'Move Up',
    'key.moveDown': 'Move Down',
    'key.moveLeft': 'Move Left',
    'key.moveRight': 'Move Right',
    'key.interact': 'Interact / Open Door',
    'key.pause': 'Toggle Pause',
    'key.overview': 'Full Tavern Camera',
    'key.camFollow': 'Toggle Camera Follow',
    'key.ability1': 'Skill 1 (On the House)',
    'key.ability2': 'Skill 2 (Closing Bell)',
    'key.ability3': 'Skill 3 (Giant Barrel)',
    'key.speedCycle': 'Cycle Speed',
    'key.openBank': 'Savings Vault (Bank)',
    'key.openGuests': 'Open Guest Book',

    // Settings — Save
    'set.sec.save': 'Save Backup & Transfer',
    'set.export.label': 'Export Save',
    'set.export.desc': 'Copy your full progress to clipboard or download as a .json file.',
    'set.export.copy': 'Copy to Clipboard',
    'set.export.dl': 'Download (.json)',
    'set.import.label': 'Import Save',
    'set.import.desc': 'Paste an exported save code or load a .json backup file.',
    'set.import.placeholder': 'Paste save JSON string here...',
    'set.import.btn': 'Load Save',
    'set.import.file': 'Choose File',
    'set.sec.danger': 'Reset Options',
    'set.resetSet.label': 'Reset Settings',
    'set.resetSet.desc': 'Restores all settings to default (keeps your save game).',
    'set.resetSet.btn': 'Reset Defaults',
    'set.wipe.label': 'Wipe All Progress',
    'set.wipe.desc': 'Deletes all XP, tavern progress, Guest Book, and Jackpots.',
    'set.wipe.btn': 'Wipe Save...',

    // Full Reset confirmation popup (#reset-save-modal)
    'reset.badge': 'FULL RESET • WARNING',
    'reset.title': 'Start a brand new game from scratch?',
    'reset.lead':
      'This action will <strong>permanently delete all saved progress</strong> and restart your <strong>Inn keeper</strong> adventure from the beginning — with a fresh World Map pick and the 7-step tutorial!',
    'reset.colReset': '✕ Permanently Deleted',
    'reset.r1': '<strong>All Experience (XP)</strong> and Handbook Bartender upgrades',
    'reset.r2': '<strong>Current tavern</strong> (day, turrets, Gold, Vault, Reputation, Corkboard)',
    'reset.r3': '<strong>Guest Book</strong> discoveries, Milestones, and <strong>Gold Jackpots</strong>',
    'reset.r4': 'Tutorial completion state (restarts on <strong>Day 1</strong>)',
    'reset.colFresh': '★ Fresh Start',
    'reset.f1': 'Opens the <strong>World Map</strong> (4 real-world difficulty regions)',
    'reset.f2': 'Brand new <strong>DAY 1</strong> in a dusty starter tavern',
    'reset.f3': 'Launches the <strong>7-step interactive tutorial</strong>',
    'reset.cancel': 'Cancel',
    'reset.confirm': 'Yes, start a New Game! ▶',

    // Voluntary Open New Tavern popup (#new-tavern-modal)
    'nt.badge': 'REPLACE TAVERN • RESTART FROM DAY 1',
    'nt.title': 'Open a New Tavern',
    'nt.lead':
      'Stuck in the escalating difficulty spiral? Close your current tavern and open a fresh one from <strong>Day 1</strong> — keeping your permanent Bartender mastery, XP, and Gold Jackpot blessings!',
    'nt.colReset': 'Resets Completely!',
    'nt.r1': 'Calendar resets to <strong>DAY 1</strong>',
    'nt.r2': '<strong>ALL Corkboard upgrades</strong> (Arsenal, Turret Skill Trees &amp; Renovations!)',
    'nt.r3': 'All current <strong>Reputation</strong> (starts fresh at base Reputation)',
    'nt.r4': 'Placed turrets, stations, <strong>Gold</strong>, Vault, and Bronze/Silver buffs',
    'nt.colKeep': 'Kept &amp; READY TO SPEND!',
    'nt.k1': 'Collected <strong>Experience (XP)</strong> — spend freely in the Handbook right now!',
    'nt.k2': 'All <strong>Bartender Stats &amp; Active Skills</strong> (Handbook)',
    'nt.k3': 'Discovered <strong>Guest Book</strong>, weaknesses, and Region Milestones',
    'nt.k4': 'All permanent <strong>Gold Jackpot</strong> blessings from the VIP Slot Machine!',
    'nt.confirm': 'Yes — Spend XP & Open New Tavern!',
    'nt.cancel': 'Cancel',

    // World Map (#world-map-modal)
    'wm.title': 'WORLD MAP — WHERE WILL YOU OPEN?',
    'wm.sub': '(DIFFICULTY SELECTOR • BASED ON REAL ALCOHOL CONSUMPTION DATA)',
    'wm.compass': 'N',
    'wm.floors': 'Starter Floor Pads:',
    'wm.startGold': 'Starting Gold:',
    'wm.guestHp': 'Guest HP:',
    'wm.towerCost': 'Tower Cost:',
    'wm.base': 'Base',
    'wm.goldIncome': 'Gold Income:',
    'wm.repLoss': 'Reputation Loss:',
    'wm.xp': 'Experience (XP):',
    'wm.earlyTax': 'Early Tax Collectors!',
    'wm.milestonesTitle': '★ One-Time Milestone XP Rewards:',
    'wm.claimed': '✓ Claimed',
    'wm.openBtn': 'Open Tavern Here! (DAY 1)',
    'wm.handbookBtn': '📖 Bartender Skill Tree ({xp} XP)',

    // Common option texts
    'opt.off': 'Off',
    'opt.on': 'On',
    'opt.low': 'Low',
    'opt.med': 'Medium',
    'opt.high': 'High',
    'opt.custom': 'Custom',
    'opt.few': 'Low',
    'opt.normal': 'Normal',
    'opt.many': 'High',
    'opt.mild': 'Mild',
    'opt.full': 'Full',
    'opt.all': 'All',
    'opt.important': 'Important only',
    'opt.selected': 'Selected only',
    'opt.buildAll': 'All while building',
    'opt.alwaysFaint': 'Always faint',
    'opt.always': 'Always',
    'opt.damaged': 'Damaged only',
    'opt.skillCollapsed': 'Expandable (Details)',
    'opt.skillExpanded': 'Always show text',
    'opt.small': 'Small (85%)',
    'opt.large': 'Large (115%)',
  },
};

let currentLang = 'hu';

export function setLanguage(lang) {
  currentLang = lang === 'en' ? 'en' : 'hu';
  if (typeof document !== 'undefined') {
    document.documentElement.lang = currentLang;
  }
}

export function getLanguage() {
  return currentLang;
}

const REGION_EN = {
  magyarorszag: {
    name: 'Hungary',
    shortName: 'Hungary',
    difficultyLabel: 'EASY',
    consumptionStat: '~11.1 liters / capita / year (WHO)',
    fact: 'One of Europe’s liveliest pub and pálinka cultures: guests love stopping by and happily order another round!',
    flavor: 'Your father’s village tavern — the 4 best central-bend floorboards are already intact!',
    floorLayoutLabel: 'Excellent (central bends)',
  },
  norvegia: {
    name: 'Norway',
    shortName: 'Norway',
    difficultyLabel: 'MEDIUM',
    consumptionStat: '~7.1 liters / capita / year • State Monopoly',
    fact: 'One of Europe’s strictest and costliest alcohol markets: Vinmonopolet monopoly, steep excise taxes, and ad bans!',
    flavor: 'Balanced starter floorboards and +10% tower cost — rewarded with +30% Experience!',
    floorLayoutLabel: 'Mixed (balanced)',
  },
  torokorszag: {
    name: 'Turkey',
    shortName: 'Turkey',
    difficultyLabel: 'HARD',
    consumptionStat: '~1.4 liters / capita / year (WHO / OECD)',
    fact: 'The lowest alcohol consumption in Europe & the OECD, with extreme excise duties and strict nighttime curbs!',
    flavor: 'Weaker outer starter floorboards (the central bends have collapsed!) and +15% tower cost — for +65% XP!',
    floorLayoutLabel: 'Outer (weaker spots)',
  },
  szaud_arabia: {
    name: 'Saudi Arabia',
    shortName: 'Saudi Arabia',
    difficultyLabel: 'EXTREME',
    consumptionStat: '~0.0 liters / capita / year (WHO — Total Prohibition!)',
    fact: 'According to WHO data, the world’s lowest-consumption region (~0.0 L/yr), with full prohibition and strict authorities!',
    flavor: 'Only the 4 worst outer corners are intact, costly towers (+20%), and early Tax Collectors — for +125% XP!',
    floorLayoutLabel: 'Worst outer corners!',
  },
};

export function getLocalizedRegion(reg) {
  if (!reg) return { name: '', shortName: '', difficultyLabel: '' };
  if (currentLang === 'en' && REGION_EN[reg.id]) {
    return { ...reg, ...REGION_EN[reg.id] };
  }
  return reg;
}

export function formatMilestoneLabel(m) {
  if (!m) return '';
  if (currentLang === 'en') {
    return m.day % 5 === 0 ? `Day ${m.day} (Boss)` : `Day ${m.day}`;
  }
  return m.label;
}

export function t(key, vars = null) {
  const dict = LANG_STRINGS[currentLang] || LANG_STRINGS.hu;
  let str = dict[key] ?? LANG_STRINGS.hu[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

export function applyStaticI18n(root = document) {
  if (!root) return;
  for (const el of root.querySelectorAll('[data-i18n]')) {
    const key = el.dataset.i18n;
    if (key) el.textContent = t(key);
  }
  for (const el of root.querySelectorAll('[data-i18n-html]')) {
    const key = el.dataset.i18nHtml;
    if (key) el.innerHTML = t(key);
  }
  for (const el of root.querySelectorAll('[data-i18n-title]')) {
    const key = el.dataset.i18nTitle;
    if (key) el.title = t(key);
  }
  for (const el of root.querySelectorAll('[data-i18n-placeholder]')) {
    const key = el.dataset.i18nPlaceholder;
    if (key) el.placeholder = t(key);
  }
}
