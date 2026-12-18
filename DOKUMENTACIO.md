# Inn keeper — Játéktervezési, Mechanikai és Architektúra Dokumentáció

Ez a dokumentum az **Inn keeper** (3D low-poly böngészős roguelite tower defense játék) összes megvalósított funkcióját, történetét, fájlstruktúráját, játékmechanikáját, egyensúlyi számait és vizuális/technikai rendszerét foglalja össze.

---

## 1. Projekt áttekintés, történet és technikai alapelvek

- **Játék neve:** `Inn keeper`
- **Történeti alaphelyzet (Édesapád hagyatéka):** A lepukkant, poros öreg kocsma a Kocsmáros néhai édesapjának hagyatéka. A cél, hogy napról napra felújítsd, bővítsd és újra **felvirágoztasd a kocsmát** — esténként kiszolgálva a szomjas vendégeket `18:00`-tól `04:00`-ig, majd az **Emeleti hálószobában** megtervezve a következő nap fejlesztéseit.
- **Műfaj:** 3D low-poly roguelite tower defense + fizikai 3D kocsma-felújítás + irányítható hős (Kocsmáros) + 3D emeleti hub
- **Technológiai stack:** Three.js (`^0.172.0`), Vite (`^6.1.0`), Vanilla ES Modules, HTML5/CSS3, inline SVG, Web Audio API
- **Nyelv:** 100% magyar in-game felhasználói felület, gombok, párbeszédek, eszköztippek, lebegő vendég-beszólások, Vendéglista, Parafatabla és Kézikönyv
- **Zero-asset elv:** A projekt **nem használ külső 3D modelleket** (`.glb`/`.obj`) és **nem használ külső képfájlokat** (`.png`/`.jpg`). Minden 3D környezet (kocsma, kültéri táj, emeleti hálószoba), bútor, torony, karakter, lövedék, részecske, HUD ikon, portré és hangeffekt futásidőben, procedurálisan generálódik.

### Futtatás és build

```bash
npm install
npm run dev      # Fejlesztői szerver: http://127.0.0.1:5173/
npm run build    # Produkciós csomag: dist/
npm run preview  # Produkciós előnézet
```

---

## 2. Fájlstruktúra és modul-architektúra

```text
c:\xampp\htdocs\ink keeper\
├── index.html          # Esti HUD (Hírnév, Arany, 18:00–04:00 óra), Főmenü, Világtérkép (4 valós nehézségi helyszín), Csőd modál, Emeleti hálószoba HUD/[E] jelzők, Parafatabla, Kézikönyv, Vendéglista, Tutorial, Menü
├── package.json        # Függőségek (three, vite) és npm scriptek
├── vite.config.js      # Vite konfiguráció (base: './')
├── DOKUMENTACIO.md     # Ez a dokumentáció
└── src/
    ├── main.js         # Belépési pont: modulok, Beállítások és callback-ek bekötése
    ├── config.js       # Játékadatok: Világtérkép (4 ország), italok, tornyok, állomások, vendégek, Takarékpénztár, 18:00–04:00 műszakgenerátor
    ├── settings.js     # Perzisztens 6 füles Beállítások (Grafika, Hang, UI, Játékmenet, Irányítás/Keybindok, Nyelv)
    ├── i18n.js         # Magyar / Angol (HU/EN) kétnyelvű lokalizációs szótár és élő DOM fordító
    ├── storage.js      # Perzisztens localStorage mentés + JSON export/import, Takarékpénztár, Ország-mérföldkövek
    ├── meshes.js       # 100% procedurális 3D modellek: lepukkant/felújított kocsma, kültéri táj, 3D Emeleti hálószoba (szarufák, mezős ablak, Parafatabla, íróasztal könyvvel, ágy), 4 animált torony, 3 állomás, 5 vendég, Kocsmáros
    ├── particles.js    # Optimalizált 3D részecskerendszer (hab, szikra, tűzparázs, pajzstörés, gyűrűk, ünneplő csillagok, por)
    ├── game.js         # Fő 3D motor: izometrikus kamera, WASD hős, 18:00–04:00 műszak & alkony-éjszaka-hajnal fényváltás, Hírnév-veszteség & csőd, 3D emeleti hub ([E] interakció)
    ├── ui.js           # Teljes 2D/világ-UI vezérlő: HUD, körmenü, lebegő vendégsávok, 4 lépéses tutorial, 2 oldalas Vendéglista, Parafatabla (piros/arany fonalakkal), illusztrált Kézikönyv
    ├── audio.js        # Procedurális Web Audio API hangeffekt-szintetizátor (beleértve reggeli ébredés harangjáték és dühös vendég morgás)
    └── style.css       # Középkori szegecselt fa/vas/pergamen/parafatabla/könyv UI stílusok és animációk
```

### Adatfolyam a modulok között

```mermaid
flowchart LR
    MAIN["main.js (Belépési pont)"] --> CFG["config.js (Adatok & 18:00-04:00 Műszak)"]
    MAIN --> ST["storage.js (localStorage & Napok)"]
    MAIN --> SFX["audio.js (Web Audio SFX)"]
    MAIN --> UI["ui.js (HUD, Parafatabla, Kézikönyv, Vendéglista)"]
    MAIN --> GAME["game.js (3D Kocsma & Emeleti Hálószoba)"]

    GAME --> MESH["meshes.js (3D Modellek & Szobák)"]
    GAME --> PART["particles.js (Részecskék)"]
    GAME --> ST
    GAME --> SFX
    GAME -- "Callback-ek (HUD, sávok, beszólások, emelet)" --> UI
    UI -- "Akciók (építés, fejlesztés, képesség, sebesség)" --> GAME
```

---

## 3. Roguelite játékmenet-ciklus (Világtérkép, Napok: 18:00 – 04:00 és Emeleti hálószoba)

### Világtérkép — Nehézség- és Helyszínválasztó (4 valós ország, WHO/OECD adatok alapján)
Az **első játék indításakor** és **minden „Új kocsma nyitása” / csőd utáni újrakezdéskor** (a Kézikönyv Tapasztalat-elköltése után) megnyílik a 100%-ban procedurális pergamen SVG **Világtérkép (`#world-map-modal`)**, ahol 4 valós alkoholfogyasztási és vendéglátási szabályozáson alapuló ország közül választhatsz nehézségi szintet:

| Ország | Nehézség | WHO/OECD adat & háttér | Kezdő Arany | Vendég HP / Sebesség | Toronyár / Bevétel | Különleges hatás | Tapasztalat (`XP`) |
| :--- | :---: | :--- | :---: | :---: | :---: | :--- | :---: |
| **Magyarország** | ★ `KÖNNYŰ` | `~11,1 L/fő/év` — erős közép-európai kocsma- és fröccskultúra | `185g` | `-18%` tűréshatár, `-15%` bódulat, `-6%` sebesség | Alap (`1,0×`) | **4 legjobb központi kanyar-padlódeszka** nyitva (`main_2, 3, 6, 7` — `73,1 m` lefedettség!) | **`1,0×`** |
| **Norvégia** | ★★ `KÖZEPES` | `~7,1 L/fő/év` — állami *Vinmonopolet* monopólium, magas adók | `180g` | `-6%` tűréshatár, `-6%` bódulat, `-1%` sebesség | **`+10%`** toronyár, `-4%` Arany | **Vegyes, kiegyensúlyozott** kezdő padlódeszkák (`52,9 m` lefedettség) | **`+30%` (`1,3×`)** |
| **Törökország** | ★★★ `NEHÉZ` | `~1,4 L/fő/év` — Európában a legalacsonyabb fogyasztás, éjszakai tiltások | `185g` | `+4%` tűréshatár, `+3%` bódulat, `+2%` sebesség | **`+15%`** toronyár, **`-8%`** Arany | **Gyengébb, szélső padlódeszkák** (`45,1 m` — a legjobb U-kanyarok csak a 3. padlójavítással!) | **`+65%` (`1,65×`)** |
| **Szaúd-Arábia** | ★★★★ `EXTRÉM` | `~0,0 L/fő/év` — teljes alkoholtilalom, globális véglet | `240g` | `+12%` tűréshatár, `+10%` bódulat, `+5%` sebesség | **`+20%`** toronyár, **`-12%`** Arany | **Csak a 4 LEGROSSZABB szélső sarok** épen (`main_4, 5, 10, 11` — `41,1 m`) + korai Adóbehajtó! | **`+125%` (`2,25×`)** |

A kiválasztott ország neve megjelenik a **Főmenüben**, a **felső HUD nap-táblán** és az **Emeleti hálószoba** fejlécében is, emellett **egyedi 3D vizuális tájjal és belső kocsma-hangulattal** jelenik meg:
- **Magyarország:** üde zöld rét, fenyves-lombos erdő, szénakazlak, piros-fehér-zöld bejárati falizászló.
- **Norvégia:** havas skandináv táj és hóbuckák, havas csúcsú északi fenyők, fagyos északi égbolt, vörös-kék-fehér zászló.
- **Törökország:** napégette mediterrán arany-okker dombok, terrakotta sziklák, olajzöld fák, meleg homokkő falárnyalat és bíbor-arany zászló.
- **Szaúd-Arábia:** arany sivatagi dűnék, türkiz oázis, **3D sivatagi pálmafák** az oázis körül, homokkő belső árnyalat és smaragd-arany zászló!

---

A játék két szervesen összekapcsolt fázisra oszlik: **Esti műszak (`1. NAP`, `2. NAP`, ... — `18:00`–`04:00`)** lent a kocsmában, és **Napok közötti pihenés & tervezés** fent a 3D **Emeleti hálószobában**.

1. **Előkészület (Setup) & Esti műszak (`18:00` – `04:00`):**
   - **Előkészületi fázis — Kocsmaajtó nyitása (`[E]`):** minden nap **zárt fa kocsmaajtóval** (`18:00 — Előkészület`) indul! Addig szabadon sétálhatsz, építhetsz, fejleszthetsz és elrendezheted a védelmet; amikor készen állsz, sétálj oda a **BEJÁRAT kocsmaajtóhoz** és nyomj **`[E]`**-t — a 3D fa ajtó kitárul, és elindul a folyamatos `18:00`–`04:00` esti műszak!
   - Nincsenek különálló, manuálisan indított hullámok (`Következő hullám` gomb nélkül). Minden Nap egy **folyamatos esti műszak** este `18:00`-tól hajnali `04:00`-ig (`~110` másodperc `1x` sebességen, arányosan skálázva a jobb felső `1x` sebességváltóval).
   - A felső középső tábla élőben mutatja az aktuális napot és órát (pl. **`1. NAP • 18:30`**) előrehaladási sávval és napszak-címkével (`Esti nyitás` → `Csúcsforgalom` → `Éjszakai roham` → `Utolsó körök` → `Záróra!`).
   - A 3D környezeti világítás folyamatosan változik a műszak során: **meleg alkony (`18:00`) → mély éjszaka (`00:00`) → kora hajnal (`04:00`)**.
- **Vendégáramlási görbe & kiegyensúlyozott nehézségi skálázás:** `18:00`–`21:00` között bemelegítés, `21:00`–`02:00` között csúcsforgalom, `02:00`–`04:00` között záróra előtti hullám. A napi vendégszám (`14 → 20 → 27 → 35 → 43+`, majd `×1,11^(nap-5)`, `max 145`) és a vendégek Tűréshatár/Kiszolgáltság értékei simított kamatos görbén nőnek (`+17,5%` tűréshatár és `+15,5%` kiszolgáltság naponta) — így a játék kiszámíthatóan, igazságosan nehezedik. Minden **5. napon** (`5. NAP`, `10. NAP`, `15. NAP`) éjfél körül (`00:00`) megérkezik a főellenség (**Kocsmatöltelék Bajnok**).
   - **Esti Előrejelzés & Nap végi Műszak Elemzés (*Total Information*):** a felső óra alatt futó élő **Esti Előrejelzés sáv (`#shift-forecast-bar`)** már nyitás előtt mutatja, mely felfedezett vendégtípusokból hány érkezik és mekkora a Sör-megszokásuk (az ismeretlen vendégek `? Ismeretlen ×N`-ként jelennek meg). Nap végén és csőd esetén pedig a **Műszak Elemzés** megmutatja a **Top 3 legtöbbet dolgozó tornyot** (`%` megoszlás + kiszolgált vendégszám), a **bejutott problémás vendégeket** (`-Hírnév`), a **Takarékpénztár reggeli kamatát** és az elért **Ország-mérföldköveket**!
   - **Országonkénti Mérföldkő-jutalmak (`3., 5., 8., 10. NAP`):** minden országon egyszeri, örökre megmaradó nagy **Tapasztalat (`XP`)** csomag jár a 3., 5., 8. és 10. nap túléléséért (`Magyarország: 8/15/24/40 XP`, `Norvégia: 14/24/38/60 XP`, `Törökország: 20/34/54/85 XP`, `Szaúd-Arábia: 30/50/80/125 XP`), amely a Világtérképen is nyomon követhető.
   - Nap közben a játékos **Aranyból** épít és fejleszt tornyokat/állomásokat; a Parafatabla és a Kézikönyv kizárólag az Emeleti hálószobában érhető el.
2. **Nap vége — Sikeres záróra (`04:00`) vs. Elveszett Hírnév (`Hírnév <= 0` — Kötelező újrakezdés):**
   - **Sikeres záróra (`04:00`):** `04:00`-kor leáll az új vendégek érkezése. Ha a **VIP Különterem** nyitva van, az utolsó vendég távozása után egy *záróra utáni* pillanatban még pörgethetsz a **VIP Szerencseautomatán (`[E]`)**, majd a felső gombbal felmehetsz az emeletre; egyébként automatikusan felkerülsz a hálószobába. Kapsz napi **Hírnév** bónuszt (a jelenlegi kocsma fejlesztéséhez) és egy minimális **Tapasztalatot (`XP`)** is (`2 XP`-től növekvő, hibátlan napnál `+1 XP`) — ez a meta-valuta marad meg runok között!
   - **Elfogyott a Hírnév (`0` vagy alatta) — Csőd és TELJES kocsma-reset:** minden új kocsma **`18` nyitó Hírnévvel** (+ *Híres Vendéglátó* / Jackpot bónusszal) és **`155` kezdő Arannyal** indul. Ha a Hírneved **`0`-ra vagy az alá csökken**, bezár a kocsma és **MINDEN Parafatabla skill (1. és 2. fül!), minden előző Hírnév, torony és Arany 0-ra nullázódik!** Csak a **Tapasztalat (`XP`)**, a Kocsmáros Kézikönyv statjai, a Vendéglista és az örökös Arany Jackpotok maradnak meg — és ekkor megnyílik a Kézikönyv, hogy elköltsd a Tapasztalatodat az új kocsma indítása előtt!
   - **11. NAP+ Törés (`Acélgyomor` fal):** a **10. nap után (11. naptól)** a vendégek túlnyomó többsége (13. naptól 100%-a) **`ACÉLGYOMOR`** páncéllal és `+25%` sebességgel érkezik (`-65%` sebzés minden toronytól, amíg a Kocsmáros meg nem töri!). A Kocsmáros Tapasztalatból feloldható **`Főnök Tekintélye`** mester képessége azonnal megtöri ezt a védelmet és `+15% / +30%` bónusz sebzést ad rájuk!
3. **3D Emeleti hálószoba (`EMELETI HÁLÓSZOBA`) — `[E]` interakciók & „Új kocsma nyitása” (Tapasztalat elköltése):**
   - A játékos `WASD` (vagy nyilak) segítségével sétál a Kocsmárossal a kocsma fölötti padlástéri szobában (fapadló, ferde tetőgerendák / szarufák, szőnyeg, zöld mezőre néző ablak, éjjeli gyertya, Parafatabla, íróasztal és ágy).
   - A 4 interaktív tárgy bármelyikéhez közel sétálva megjelenik fölötte egy lebegő **`[E]`** jelzés — **kizárólag az `[E]` billentyű megnyomása** indítja az interakciót:
     1. **Parafatabla (`[E]`):** Hírnévből megvásárolható, az aktuális kocsmára érvényes **Arzenál & Kombók** (1. fül), **Torony Skillfák** (2. fül) és **Kocsma Felújítása** (3. fül) tervrajzok.
     2. **„Hogyan vezessünk jó kocsmát?” kézikönyv (`[E]`):** **26 egymástól független** Kocsmáros stat & aktív/mester képesség **Tapasztalatból (`XP`)**! **Fontos:** a Tapasztalatot **KIZÁRÓLAG új kocsma nyitásakor** (önkéntes „Új kocsma nyitása” vagy csőd után) lehet elkölteni; futó run közben csak megtekinthető!
     3. **Pénzes Ládikó / Széf (`[E]` a bal elülső 3D vasalt ládánál):** az esti pihenő közben is odasétálhatsz a ládikóhoz, és beírhatod, pontosan mennyi Aranyat szeretnél betenni kamatra — ha betetted, később **kizárólag egyben (teljes összegben)** veheted ki!
     4. **Ágy (`[E]`):** lejátszik egy rövid alvás-átmenetet és reggeli harangjátékot, majd elindítja a következő napot `18:00`-kor.
   - **Önkéntes „Új kocsma nyitása” (Teljes reset + Tapasztalat elköltése):**
     - **0-ra nullázódik:** naptár (`1. NAP`), **MINDEN Parafatabla skill** (1. fül Arzenál/Szinergiák ÉS 2. fül Felújítások!), minden előző **Hírnév**, Arany, tornyok és Bronz/Ezüst buffok.
     - **Megmarad & elkölthető:** összegyűjtött **Tapasztalat (`XP`)** (azonnal megnyílik a Kézikönyv a költéshez!), minden **Kocsmáros stat & képesség**, **Vendéglista** és örökös **Arany Jackpotok**!

---

## 4. 3D Kocsma, kültéri táj és Lepukkant → Felújított átalakulás

### Kültéri környezet (dekoratív, nem beépíthető)
- Domborzatos low-poly zöld rét, fenyő- és lombos fák, bokrok, sziklák, mezei virágok.
- Kanyargó **földút** kavicsokkal és kőlépcsővel a kőboltíves `BEJÁRAT`-hoz.
- Kőkút vödörrel és cseréptetővel, fakerítések, tűzifa rakás, udvari hordók és útjelző tábla.

### Lepukkant kezdőállapot (Édesapád elhanyagolt kocsmája) vs. Felújított kocsma

| Elem | 0. szint (1. Nap — lepukkant állapot) | Felújított állapot (Parafatabla 2. fül) | Játékmechanikai hatás |
| :--- | :--- | :--- | :--- |
| **Padló & Építőhelyek** | 4 építőhely szabad (`main_1, 2, 4, 6`), 7 helyen **törött padlódeszka-gödör** | **Padlódeszkák I–III**: eltünteti a törött gödröket → `6 → 9 → 11` főtermi építőhely | Több taktikai torony- és állomáshely |
| **Mennyezet & Fények** | Csupasz fagerendák, sötétebb fényviszonyok | **Csillárok I–II**: `2 → 4` kovácsoltvas gyertyás csillár + meleg arany fény | `+15% / +30%` hatótáv **minden** toronynak és állomásnak |
| **Kandalló** | Hideg, törmelékes, hamus kőalap tűz nélkül | **Kandalló megépítése**: lobogó 3D kőkandalló, parázs, meleg fény, kéményfüst | Minden benti vendég **15%-kal lassabban** sétál |
| **Asztalok & Bútorzat** | Üres főterem, 1 felborult poros láda, **pókhálók** a sarkokban | **Asztalok és padok I–III**: tölgyfa asztalok, székek, korsók, gyertyák, szőnyeg (3 felújítás után eltűnnek a pókhálók) | Több esti vendég (`+16%`/szint) + **`+15% / +30% / +45%` Arany és Hírnév** bevétel |
| **Söntéspult** | Összetákolt, ferde, foltozott deszkapult 1 kopott hordóval | **Söntéspult I–II**: erős tölgyfa pult rézcsapokkal → vasalt tölgyfa pult 5 óriás hordó piramissal | **`-20% / -40%`** Hírnév-veszteség, ha józan vendég ér a pulthoz |
| **Melléktermek** | Bedeszkázott, lakattal zárt vasrácsos kőboltívek, sötét lepel | **VIP Különterem** (kelet) és **Pincehelyiség** (nyugat) ajtajai kinyílnak, az ösvény kibővül | `+6` építőhely szobánként (összesen akár **23 pad**) + hosszabb útvonal |
| **4 Rejtett Kocsma-berendezés** | Hiányzik (mosdó és házirend nélkül bajkeverők lepik el a kocsmát) | **Mosdó & Dézsa**, **Házirend & Dorong**, **Aranykeretes Tükör**, **Bársonyos Székek** (mindegyik 3D tárgyként megjelenik!) | **Rejtett kocsma-ökoszisztéma:** a leírás nem spoilerezi el, de a hiányuk bajkeverőket vonz, a luxus tárgyak pedig új, jövedelmező vendégeket hívnak be! |

---

## 5. Irányítható Kocsmáros, Kamera és Oktató Mód

### Játszható 3D Kocsmáros
- **Irányítás:** `W / A / S / D` sima mozgás lent a kocsmában (feloldott szobahatárokhoz igazítva) és fent az **Emeleti hálószobában** is.
- **Építés közelség alapján:** távoli padra kattintva a Kocsmáros odasétál és megépíti a tornyot (`[E]` gombbal a közelében is építhető lent).
- **Házigazda Aura:** dinamikusan méretezett arany padlógyűrű (`4,2 m` alap, max `6,75 m`). Az aurán belüli italtornyok gyorsabban töltenek újra (`+15%` → `+25% / +35% / +45%`).
- **Bátorító kiáltás (Kézikönyv):** `Rendelésfelvevő pult`, `Darts` vagy `Biliárd` mellett állva `+50% / +100%`-kal gyorsítja azok időzítőit.
- **Törzsvendég (Kézikönyv, szövetséges dumagép):** Hírnévből feloldható barátságos törzsvendég, aki a megadott éjszakai idősávban besétál a kocsmába, odamegy a vendégekhez, szóval tartja és zaklatja őket — a közelében mindenki lelassul (`-45% / -50% / -55%`), és rövid időre meg is állnak vele dumálni (`1,3–1,85 mp`). Szintekkel nő a bent töltött ideje: **I. szint `00:00–02:00`**, **II. szint `22:00–03:00`**, **III. szint `20:00–04:00`**.

### Kamera
- Emelt izometrikus 3/4 dióráma nézet (`FOV 40°`, VSync-szinkronizált sima mozgás).
- **Zoom:** egérgörgő (`15–50` lent a kocsmában, `11,5–18,5` fent az emeleti szobában).
- **1 kattintásos „Teljes Kocsma” nézet (`[F]` vagy `🗺 [F]` gomb):** egyetlen kattintással/gombnyomással beállítja a kamerát úgy, hogy az összes megnyitott szoba (Főterem + VIP + Pince) egyetlen képernyőn, kényelmesen áttekinthető legyen!
- **Pan:** egér húzás (1:1 talaj-síkra vetített) lent a kocsmában.
- **Kamerakövetés:** `[C]` billentyűvel vagy a `MENÜ`-ben kapcsolható.

### 7 lépéses Oktató Mód (`OKTATÓ MÓD: ÉDESAPÁD HAGYATÉKA`)
Az első napon automatikusan elindul (a Főmenüből bármikor újrajátszható, és bármikor átugorható a `Kihagyás ✕` gombbal):
1. **Édesapád hagyatéka (`WASD`):** bekarikázza a kijelölt padlólapot (`main_1`), bemutatja a Kocsmárost és a Házigazda Aurát.
2. **Az első Sörágyú:** bekarikázza a `Sörágyú` kártyát, majd a padlólapot az építéshez.
3. **Kocsma megnyitása (`[E]`):** bekarikázza a 3D `BEJÁRAT` kocsmaajtót — elmagyarázza, hogy minden nap zárt ajtóval indul, és az ajtónál `[E]`-vel nyithatod ki a helyet.
4. **Alkohol tűrés & Kiszolgáltság (vendég bekarikázása):** az első vendég belépésekor megállítja az időt, **bekarikázza a vendéget**, és elmagyarázza a két csíkot (**felső kék = Tűréshatár / alkohol tűrés**, **alsó arany = Kiszolgáltság**).
5. **Italgyengeségek (`?`):** bekarikázza a vendég feje feletti `?` ikont — bemutatja a gyengeség-átütést, a Rendelésfelvevő pultot, az immunitást (kiköpés) és a 3 napos Sör-megszokást.
6. **Hírnév és Csőd:** vörös körrel kiemeli a bal felső **`HÍRNÉV`** jelvényt — elmagyarázza, hogy a józanul beérő vendégek Hírnevet visznek el, és ha `0`-ra csökken, csődbe megy és **új kocsmát kell nyitni** (Tapasztalat-költéssel).
7. **Esti műszak (`18:00 → 04:00`):** bekarikázza a napi órát és elindítja a teljes első estét!

---

## 6. Harcrendszer: „Leitatás és Kiszolgálás”, Hírnév-veszteség és Csőd

Minden vendég feje felett két 2D állapotjelző sáv lebeg:
1. **Tűréshatár (kék/ezüst pajzs sáv):** mennyi nem-gyengeség italt bír ki a vendég.
2. **Kiszolgáltság (arany/borostyán sáv):** `0% → 100%` telítődéskor a vendég elégedetten kitántorog.

### Találati és Hírnév-túlélési szabályok
- **Gyengeség-találat (arany szikra):** a vendég kedvenc itala **azonnal átlépi a felső kék Tűréshatár pajzsot**, és **ugyanazzal a normál (`1,0×`) hatásfokkal** közvetlenül a Kiszolgáltság sávot tölti (nincs extra sebzésszorzója).
- **Puha ital-ellenállás (*No Lock & Key*):** a **Főúri Báró** a **Sörnek**, a **Hölgy** pedig a **Pálinkának** erősen ellenáll — nem `0%`-os fal, hanem **`-75%` hatás (`0,25×`)** amíg áll a Tűréshatár pajzsa, és **`-55%` (`0,45×`)** pajzstörés után! Így sosem ragadhatsz meg matematikai zsákutcában, de az okos vegyes védelem továbbra is hatalmas előny.
- **Sör-megszokás (3 naponta nő!):** minden vendégtípusnál számolódik, hány napja jár az aktuális kocsmádba. Minden **3. látogatott nap** után a szervezetük hozzászokik a sörhöz (**`-25%` → `-45%` → `-65%` → `-80%` Sör hatás**; pl. *„Már 3 napja ugyanezt a sört iszom, meg se kottyan!”*), a fejük felett **`SÖR -XX%`** jelvény jelenik meg, és új italtornyok (Pálinkatapult, Koktélágyú, Rumos-ágyú) bevetésére kényszerít! Új kocsma nyitásakor lenullázódik.
- **Nem-gyengeség találat:** először a Tűréshatár pajzsot bontja. `0`-nál **Pajzstörés** animáció + hangeffekt történik, utána minden ital teljes értékkel tölti a Kiszolgáltságot.
- **Kiszolgálás (`100%`):** a vendég ünnepelve kilép, arany csillag- és habrészecskékkel jutalmaz, **Aranyat** (különleges vendégek és a Boss plusz **Hírnevet** is) ad, és megóvja a kocsma jó hírét.
- **Józan vendég a Söntéspultnál — Hírnév-veszteség és dühös beszólások:**
  - Ha egy vendég józanul eléri a Söntéspultot, a karaktertípusától függő **Hírnevet** vesz el (`-3`-tól `-20` Hírnévig; a **Söntéspult I–II** és az **Örökös Jóhírnév** csökkenti ezt a büntetést!), miközben fölötte egy dühös, a kocsmát kritizáló magyar beszólás ugrik fel (pl. *„Itt még egy rendes sört se kapni!”*, *„Micsoda lepukkant csehó!”*, *„Soha többé nem teszem be ide a lábam!”*).
  - Az **Adóbehajtó** a `-3 Hírnév` mellett gúnyos megjegyzéssel akár `45` Aranyat is lop a kasszából.
  - Ha a **HÍRNÉV eléri a `0`-t vagy az alá csökken**, **csődbe megy és bezár a kocsma**: megjelenik a kötelező újrakezdés ablaka, és az **`1. NAP`-tól** kell újranyitnod a kocsmát! (A HUD `HÍRNÉV` jelvénye `10` alatt vörösen lüktetve figyelmeztet.)

---

## 7. Italtornyok (4 db) és Támogató Állomások (3 db)

Kezdetben csak a **Sörágyú (1. szint)** érhető el; a többi torony, támogató állomás, valamint a tornyok 2. és 3. szintű fejlesztései sorban oldhatók fel a **Parafatabla (1. fül)** csomópontjain.

### Italtornyok

| Torony | Költség | Ital | Hatótáv | Tűzgyorsaság | Pajzsbontás | Kiszolgálás | Különlegesség és 3D animáció |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Sörágyú** *(kezdő)* | `55g` | Sör | `5,3 m` | `1,18 /mp` | `0,82` | `13` | Padló csapóajtó felnyílik, ollós emelő megemeli a korsó-ágyút; 1–3. szinten átalakul (2. és 3. szint a Parafatablán oldható fel). |
| **Pálinkatapult** | `120g` | Pálinka | `6,6 m` | `0,46 /mp` | `1,75` | `38` | Lassú, magas ívű (`2,6 m`) kupicás katapult hatalmas burst hatással. Melósok és a Boss fő gyengesége. |
| **Koktélágyú** | `100g` | Koktél | `5,7 m` | `0,74 /mp` | `1,10` | `23` | Kristály keverőtartály + két robotkar (citromkarika + koktélernyő) + rugós kanál; **`1,85 m` területi fröccsenés** (`70%`). Hölgyek gyengesége. |
| **Rumos-ágyú** | `145g` | Rum | `6,3 m` | `0,62 /mp` | `2,35` | `29` | Nehéz réz-tölgy palackágyú csapóajtós töltéssel; kiváló általános pajzsbontó. Úriemberek és Adóbehajtók gyengesége. |

### Támogató Állomások (sorban feloldhatók az Állomások oszlopban)

| Állomás | Költség | Hatótáv | Hatás |
| :--- | :---: | :---: | :--- |
| **Rendelésfelvevő pult** | `70g` | `5,5 m` | `0,35 mp`-enként szkenneli a vendégeket: felfedi rejtett italgyengeségüket fehér PlateUp!-buborékban (`?` helyett ital ikon), és sebzésbónuszt ad rájuk. |
| **Darts tábla** | `80g` | `4,5 m` | Megállít és elterel `1` elhaladó vendéget `3,5 mp`-re (`7,0 mp` egyéni újrafogási idő). |
| **Biliárdasztal** | `140g` | `5,2 m` | Egyszerre akár `2` vendéget (fejlesztve `3`-at) vonz magához és tart fel `5,0 mp`-ig. |

### In-game Toronyfejlesztés — Teljes Magasságú Jobb Oldali Kör-Ikonos Fejlődési Fa (`#tower-upgrade-drawer`) & Állomás Körmenü
- **Italtornyok (`Sörágyú`, `Pálinkatapult`, `Koktélágyú`, `Rumos-ágyú`):** Bármely lerakott italtoronyra kattintva a jobb szél **teljes magasságát kitöltő** (`top: 66px; bottom: 10px; width: min(448px, 35vw)`) **vertikális kör-ikonos fejlődési fa** nyílik meg (az aktív képességek simán balra csúsznak, így semmi nem takar ki semmit; az apró passzív mikro-buffok nem terhelik a meccs UI-t):
  1. **Közös Törzs (`1. szint ↓ 2. szint`):** 2 arany kör-medál kifejező SVG ikonokkal (először ezt kell felfejleszteni `1.` majd `2.` szintre Aranyért).
  2. **3. szint — 3-irányú Elágazás (`A | B | C`):** Mind a 3 oszlop végig látszik a jobb szélen kör-medálokkal és fénylő csövekkel (`3. ↓ 4. ↓ 5. szint`) — a `2.` szint után választhatsz 1 specializációt (pl. Sörágyúnál **`Guruló Hordóvető`** 3D továbbguruló hordókkal, **`Sör-Gattling Sorozó`** villámgyors sorozatlövéssel, vagy **`Habágyú Permetező`** területi hab-AoE-val).
  3. **Továbbfejlesztés a választott ágon (`4. szint ↓ 5. szint`):** A kiválasztott ág aranyba borul és tovább fejleszthető `4.` és `5.` szintre (pl. **Lassítás**, **Bénítás**, **Hátralökés**, **Extra Arany**, **3× sorozat**, **`5,8 m` guruló hordó**)!
  - A panel élőben mutatja a statokat (`Hatótáv`, `Tűzgyorsaság`, `Kiszolgálás`, `Pajzsbontás`), az összegyűjtött passzív fa-buffokat, a **Célzási prioritást** és az **Eladás (`70%`)** gombot.
- **Támogató Állomások (`Rendelésfelvevő pult`, `Darts tábla`, `Biliárdasztal`):** Kattintásra továbbra is a **Kingdom Rush-stílusú körmenü (Radial Menu)** nyílik meg (`1–3. szint` és eladás).

---

## 8. Vendégtípusok, Esti Műszak Skálázás és Vendéglista

### Vendég archetípusok

| Vendég | Kategória fül | Megjelenési feltétel | Gyengeség | Ellenállás (`-75% / -55%`) | Tűréshatár | Sebesség | Jutalom | Kiszökés / Különlegesség |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Melós** | Melósok | 1. Naptól (alap csehó) | Pálinka | — | `18` (Magas) | `1,55` (Lassú) | `15g` | **`-4 Hírnév`** + dühös beszólás. Az egyetlen alap vendég felújítás nélkül. |
| **Hölgy** | Nemesek | **`Aranykeretes Tükör`** után | Koktél | **Pálinka** *(-75% / -55%)* | `11` (Alacsony) | `2,35` (Gyors) | `16g` | **`-4 Hírnév`** + dühös beszólás. A pálinkát alig bírja meginni! |
| **Hiú Dandy** | Nemesek | **`Csillárok I–II`** után | Koktél | — | `18` (Magas) | `2,15` (Fürge) | `34g` + **`+1 Hírnév`** | **`-9 Hírnév`!** A tükörnél megáll `2,4 mp`-re igazgatni magát, józanul súlyos pletykát terjeszt! |
| **Úriember** | Úriemberek | **`Asztalok és padok`** után | Rum | — | `16` (Közepes) | `1,85` (Közepes) | `19g` | **`-5 Hírnév`** + dühös beszólás. Asztalok nélkül nem tér be! |
| **Főúri Báró** | Úriemberek | **`Bársonyos Székek`** után | Rum | **Sör** *(-75% / -55%)* | `36` (Óriási) | `1,32` (Lomha) | `46g` + **`+2 Hírnév`** | **`-12 Hírnév`!** A közönséges sör alig hat rá! |
| **Adóbehajtó** | Speciális | 3. Naptól *(Szaúd-Arábia: 1. Nap)* | Rum | — | `15` (Közepes) | `2,05` (Fürge) | `28g` | **`-3 Hírnév`** és józanul a pulthoz érve **`45` Aranyat is lop** a kasszából! |
| **Agresszív iszákos** | Speciális | 2. Naptól *(ha nincs `Házirend`)* | Rum | — | `30` (Nagyon magas) | `1,40` (Lassú) | `26g` | **`-7 Hírnév`**. **PROVOKÁL:** minden italtorony kizárólag őt támadja! |
| **Büdös alkesz** | Speciális | 2. Naptól *(ha nincs `Mosdó`)* | Koktél | — | `14` (Közepes) | `1,95` (Fürge) | `22g` | **`-5 Hírnév`**. **BŰZ-KERGETÉS:** az előtte haladó vendégek **`+55%`-kal felgyorsulnak**! |
| **Fociszurkoló** | Speciális | `Focimeccs` napi esemény alatt | Sör | — *(nincs Sör-megszokás!)* | `16` (Közepes) | `2,02` (Fürge) | `24g` | **`-6 Hírnév`**. **DOBSZÓ-AURA (`4,6 m`):** 3D fa dobbal **`+28–52%`** gyorsítást ad a közeli vendégeknek és lerázza az állomásokat! |
| **Kocsmatöltelék Bajnok** | Bossok | 5., 10., 15. Nap (`00:00`) | Pálinka | — | `65` (Gigantikus) | `1,15` (Lomha) | `90g` + **`+14 Hírnév`** | **`-20 Hírnév`!** + dühös beszólás. Éjfélkor érkezik! |

### Véletlenszerű Napi Események (`3. NAPTÓL`, Világtérkép nehézséggel skálázva!)
A **3. naptól** minden este véletlenszerűen (`82%` esély, soha nem ismételve az előző estét) egy **Napi Esemény** sújtja a kocsmát — a **Magyarország (`ENYHE`) → Norvégia (`KÖZEPES`) → Törökország (`KEMÉNY`) → Szaúd-Arábia (`BRUTÁLIS`)** skálán egyre durvábban, de egyre nagyobb záróra-jutalommal! Az esemény már az ajtónyitás előtti előkészületi fázisban látszik a felső óra alatti jelvényen (`#hud-event-pill`) és a Hírlap-bannerben:
- **🌧 / ❄ / 🌪 Szakad az eső! / Északi Hóvihar! / Sivatagi Homokvihar!:** 3D időjárási részecskék, **`+35% → +85%`** több betérő vendég (Homokviharban `-12%` hatótáv), cserébe `-10%` tűréshatár és **`+25%` Arany**!
- **🚽 Megrongálták a budit!:** zöld bűzfelhő, a Mosdó védelme egy estére kiesik, **`+3 → +9`** extra **Büdös alkesz** özönlik be (`+40%` Arany értük).
- **🥊 Kocsmai bunyó este!:** a Házirend egy estére kiesik, **`+3 → +9`** extra **Agresszív iszákos** érkezik, de minden leitatott kötekedő **`+1 Hírnevet`** ad!
- **⚽ Focimeccs utáni roham!:** **`4 → 11`** dobos **Fociszurkoló** (`szurkolo`) érkezik 3D fa dobbal és sállal (`+28% → +52%` dobszó-gyorsítás), `+18%` tömeg, de **`+6 → +15` Hírnév** túlélési bónusz!
- **🔧 Torony-szabotázs!:** randalírozók **`26 → 15` mp-enként** tönkretesznek `1–2` tornyot (villogó piros 3D `X` és lebegő `[E] Azonnali javítás` jelző) — sétálj oda a Kocsmárossal és nyomj **`[E]`**-t a megjavításhoz! Bónusz: **`+30%` Arany** és **`+5 → +14` Hírnév**!
- **💰 Adórazzia & Fizetésnap!:** **`+2 → +7`** extra **Adóbehajtó** és `+12% → +32%` tűréshatár, viszont minden vendég **`+45%` Aranyat** fizet!

### Vendéglista (`VENDÉGLISTA`)
- A bal alsó sarok díszes könyv-gombja nyitja meg, automatikusan szünetelteti az esti műszakot.
- **Felfedezés-alapú napló:** egy vendégtípus **csak akkor kerül be a Vendéglistába**, ha már legalább egyszer találkoztál vele a kocsmában (az ismeretlen vendégek a napi műszak-előrejelzésben is `Ismeretlen vendég`-ként szerepelnek).
- **Gyengeség feloldása (`?` → ital ikon):** a Vendéglistában minden vendég gyengesége **`?`** marad (és a leírása sem árulja el), amíg egy **Rendelésfelvevő pult** fel nem fedi a kocsmában **ÉS** úgy ki nem szolgálod `100%`-ra! Amint ez egyszer megtörténik, a gyengesége végleg (még *„Új kocsma nyitása”* után is) rögzül a naplóban.
- 2 oldalas bőrkötéses pergamen könyv procedurális SVG portrékkal, `Tűréshatár`, `Sebesség`, `Fizetség`, dinamikus leírással és felfedezési számlálóval.

---

## 9. Aktív Kocsmáros képességek (jobb alsó sarok)

Mindhárom aktív képesség zárolva indul, és az Emeleti hálószoba íróasztalán lévő **„Hogyan vezessünk jó kocsmát?” kézikönyv** jobb oldalán oldható fel sorban (`1. szint`: feloldás, `2–3. szint`: erősítés):

| Képesség | Billentyű | Alap CD | 1. szint (Feloldás) | 2–3. szint (Továbbfejlesztés) |
| :--- | :---: | :---: | :--- | :--- |
| **A ház ajándéka** | `1` | `24 mp` | Minden lerakott italtorony azonnal lead egy ingyenes, összehangolt sortüzet. | `-18% / -36%` CD és kritikus sortűz (`+45% / +90%` lövéserő). |
| **Záróra-kolomp** | `2` | `28 mp` | Megkondítja a pult csengőjét: max. 8 közeli vendéget hátralök (`5,2 m`) és `2,2 mp`-re megtántorít. | `+35% / +70%` hátralökés és `+1,5 / +3,0 mp` extra bénítás. |
| **Óriáshordó** | `3` | `34 mp` | Óriás tölgyfahordót gurít végig a pulttól (`7` pajzsbontás, `26` kiszolgálás, `45%` lassítás). | `+35% / +70%` szélesebb hordó + lassító **3D sörhab-ösvény**. |

---

## 10. Emeleti hálószoba fejlesztési rendszerei (Előfeltételes fák)

Minden fejlesztés szigorú előfeltétel-lánchoz kötött, két külön 3D tárgyra bontva az **Emeleti hálószobában**:

### A) Parafatabla (`[E]` a falon) — Szinte teljes képernyős nézet (`98vw × 94vh`), 3 fül, összesen `196` skill csomópont!
Minden fejlesztési fa több mint **2× akkora** lett: a nagy mérföldkövek mellett **`111` olcsó, apró passzív mikro-buff (`+1%..+4%` erő, gyorsaság, hatótáv, pajzsbontás, krit, Arany, költségcsökkentés)** is sorakozik — ezek **automatikusan, passzívan érvényesülnek** és **NEM szerepelnek** a meccs közbeni jobb oldali Arany-fejlesztő panelen!

- **1. fül — `1. ARZENÁL & KOMBÓK` (`56` node):** 5 oszlop (**Sörágyú**, **Állomások**, **Pálinkatapult**, **Koktél**, **Rum**), **6 arany Kombó Szinergia-híd** (az egyéni torony skillfák mérföldkő-haladásához kötve), valamint a tábla alatti **`30` apró passzív Arzenál finomhangolás** (5 oszlop × 5 soros `+2–3%` buff + 5 globális mikro-buff):

| Szinergia-híd | Összekötött elemek | Előfeltétel (+ Torony Skillfa küszöb) | Költség | Effektus |
| :--- | :--- | :--- | :---: | :--- |
| **Okos Tüzelés** | Sörágyú + Rendelésfelvevő pult | `sor_t1` + `sta_t1` • **Sörágyú fa: 1/11** | `20 H` | Mind a 4 italtorony automatikusan a saját gyengeségű (beolvasott) vagy `0` tűréshatárú vendégeket célozza először. |
| **Ügyetlen Dákó** | Sörágyú + Biliárdasztal | `sor_t3` + `sta_t3` • **Sörágyú fa: 3/11** | `25 H` | A sörrel eltalált vendégek `+50%`-kal tovább maradnak a biliárdasztalnál extra kiszolgáltsággal. |
| **Kóválygó Célozgatás** | Sörágyú + Darts tábla | `sor_t2` + `sta_t2` • **Sörágyú fa: 2/11** | `22 H` | A sörrel eltalált vendégek mellédobnak és `+2,5 mp`-cel tovább maradnak a Darts táblánál. |
| **Harsány Nóta** | Pálinka + Darts / Biliárd | `pal_t2` + `sta_t2` • **Pálinka fa: 2/11** | `26 H` | A pálinkával eltalált vendégek dalra fakadnak és `+1` közeli (`4 m`) vendéget is megállítanak nézelődni. |
| **Fényűző Dicsekvés** | Koktél + Pult | `kok_t2` + `sta_t1` • **Koktél fa: 2/11** | `24 H` | A koktéllal eltalált vendégek dicsekedve felfedik a `3,6 m`-en belüli vendégek gyengeségét. |
| **Tengeralattjáró** | Sörágyú + Rumos-ágyú | `sor_t3` + `rum_t2` • **Sörágyú fa: 3/11 + Rum fa: 2/11** | `30 H` | Rumtól elázott vendégen a sörtalálat azonnal szilánkokra töri a teljes maradék Tűréshatár pajzsát. |

- **2. fül — `2. TORONY SKILLFÁK (3 ÁG)` (`88` node = `4 torony × 22 node` — VERTIKÁLIS FEJLŐDÉSI FA!):**
  - **Közös Törzs (fentről lefelé középen):** `tm0` (mikro) → **`1. SZINT`** → `tm1` (mikro) → **`2. SZINT`** → 3 irányú elágazás (`A | B | C`)!
  - **3 Vertikális Specializációs Oszlop (`A / B / C`):** `m1` → **`3. SZINT (Specializáció)`** → `m2` → **`4. SZINT (pl. Lassítás / Stun / Arany)`** → `m3` → **`5. SZINT (Mester Csúcs)`**!
  - **Sörágyú:** `A: Guruló Hordóvető` (3D továbbguruló söröshordók → Ragacsos Sörhab lassítás → Óriás Tölgy-Törő) • `B: Sör-Gattling Sorozó` (2×→3× korsó sorozatlövés + Jeges lassítás & krit) • `C: Habágyú Permetező` (hab-AoE → Csúszós Habfürdő → Arany Hab-Cunami).
  - **Pálinkatapult:** `A: 70°-os Betyár Üst` (Boss/Melós burst → Bódító stun → Királyi Kisüsti) • `B: Pálinka-Gőzbomba` (robbanó pára-AoE → Köd lassítás → Hordó-Bomba) • `C: Kettős Parittya` (2×→3× kupica egyszerre + Acélrugó lassítás).
  - **Koktélágyú:** `A: Flambírozott Koktélgyár` (óriási splash + Jeges lassítás + Vulkán) • `B: Robotkar-Sorozó` (2×→3× pohár sorozat + Citromos lassítás & Nemes-vadász) • `C: Díszes Esernyő-Mix` (felfedés + VIP Borravaló + Arany Fesztivál).
  - **Rumos-ágyú:** `A: Kalóz Pajzszúzó` (pajzstörés + Sokkoló stun + Feketeszakáll Ágyúja) • `B: Guruló Rumoshordó` (3D továbbguruló & hátralökő rumoshordó → Hab-Csík lassítás → Lavina) • `C: Kartács-Sortűz` (3→4 célpont kartács + Csempész Zsákmány + Admirális).

- **3. fül — `3. KOCSMA FELÚJÍTÁSA` (`26` node):** 11 fizikai 3D felújítási tervrajz + **15 apró passzív karbantartási mikro-buff** (`4–9 Hírnév`, pl. `+2% minden sebzés`, `+2% gyorsaság`, `+2% Arany`, `-3% Hírnév-veszteség`, `-2% torony ár`):
  - **`Padlódeszkák megjavítása I–III`** (`14 / 28 / 42 H`) → elágazik:
    - **`Mosdó és Kézmosó dézsa`** (`22 H`: megépítve visszaszorulnak a *Büdös alkeszek* és feleződik a bűzük!)
    - **`Aranykeretes Tükör`** (`18 H` — előrébb hozva!): megnyitja a **Hölgyek** érkezését (*Pálinkára teljesen immunisak, kiköpik!*) → **`Csillárok felszerelése I–II`** (`22 / 44 H`: `+15% / +30%` hatótáv + megnyitja a **Hiú Dandy** érkezését!)
    - **`Asztalok és padok I–III`** (`16 / 32 / 48 H`: több Arany/Hírnév + megnyitja az **Úriemberek** érkezését!)
    - **`Söntéspult megerősítése I–II`** (`18 / 40 H` — `-20% / -40%` Hírnév-veszteség) → **`Házirend tábla és Dorong`** (`24 H`: megépítve visszaszorulnak az *Agresszív iszákosok* és `-20%` tűréshatárral jönnek!)
  - Találkozási pont: **`Kandalló megépítése`** (`40 H`) → elágazik: **`VIP Különterem`** (`50 H`), **`Bársonyos Székek`** (`34 H`: megnyitja a **Főúri Báró** érkezését, aki *Sörre teljesen immunis, kiköpi!*) és **`Pincehelyiség`** (`45 H`).

### B) „Hogyan vezessünk jó kocsmát?” kézikönyv (`[E]` az íróasztalon) — Tapasztalat (`XP`)
**26 egymástól független**, runok között örökre megmaradó csomópont (`12` fő stat/képesség + **`14` apró `1–3 XP`-s örökös finomhangolás**: `+1–2%` sebzés, gyorsaság, hatótáv, pajzsbontás, krit, Arany, Hírnév, `-2%` torony ár, `-3%` aktív CD) — **KIZÁRÓLAG új kocsma nyitásakor költhető rájuk Tapasztalat!**
- **I. Fejezet (Bal oldal — 8 független Kocsmáros Statisztika):**
  - `Fürge léptek` (0/5, `2+2r XP`): `+12%`/szint WASD mozgási sebesség.
  - `Házigazda Aura` (0/5, `3+2r XP`): `+0,65 m` aura sugár + `+8%` aura újratöltés.
  - `Bátorító kiáltás` (0/4, `3+2r XP`): `+35%`/szint állomás-gyorsítás a Kocsmáros mellett.
  - `Törzsvendég` (0/3, `5+4r XP`): barátságos dumagép `00:00–02:00` → `22:00–03:00` → `20:00–04:00`.
  - `Kufár Vénája` (0/5, `3+2r XP`): `+10%`/szint kezdő Arany és `+7%`/szint vendég Arany-borravaló.
  - `Híres Vendéglátó` (0/5, `3+2r XP`): `+4`/szint kezdő Hírnév és `+8%`/szint napi Hírnév-bevétel.
  - `Vas-idegzet` (0/4, `4+3r XP`): `-8%`/szint Hírnév-veszteség kiszökő vendégektől.
  - `Mester Csapoló` (0/5, `4+3r XP`): `+8%`/szint alap italhatás minden italtoronynak örökre.
- **II. Fejezet (Jobb oldal — 4 független Aktív & Mester Képesség):**
  - `A ház ajándéka` (0/4, `4+3r XP`), `Záróra-kolomp` (0/4, `5+3r XP`), `Óriáshordó` (0/4, `6+4r XP`).
  - **`Főnök Tekintélye`** (0/3, `10 / 18 / 26 XP` — **Mester Képesség!**): a Házigazda Aurád (valamint a Záróra-kolomp és Óriáshordó) azonnal **megtöri a 11. naptól érkező `Acélgyomor` (-65% sebzés) védelmet**, és `2–3.` szinten `+15% / +30%` extra sebzést ad rájuk!

---

## 10b. Kocsmai Takarékpénztár / Pénzes Ládikó (`#bank-modal`)

Az **Emeleti hálószobában** elhelyezett 3D vasalt **Pénzes Ládikóhoz (`[E]`)** odasétálva este, valamint a felső HUD `SZÉF` gombján is megnyitható a **Kocsmai Takarékpénztár**, ahol valódi stratégiai kockázatvállalással növelheted az Aranyadat:
- **Szabad összegű befizetés (este is!):** bármennyi Aranyat — **akár az összes (`100%`) pénzedet is** — betehetsz a ládikóba (beírható egyedi összeggel vagy `+25g / +50g / +100g / Összes` gyorsgombokkal).
- **Csak egyben vehető ki (*All-or-Nothing*):** ha egyszer betetted a pénzt a ládikóba, később **nem tudsz belőle kevesebbet kivenni — kizárólag a teljes összeget egyben**! Kivételkor a **hűség-sorozatod `0`-ra nullázódik**!
- **Előre látható, egyenleg-küszöbös Kamat-Események (`1,5×` / `2×` / `3×`):** a ládikó naptárában előre látszanak a kiemelt kamatnapok és a pontos **minimum Arany-egyenleg + tartási követelményük**:
  - **3. Nap reggel — `Piaci Fellendülés`:** **`1,5×` (`15%`)** *(min. **`80g`** a ládikóban, `1` nap tartás)*
  - **5. Nap reggel — `Vásárnap — DUPLA KAMAT!`:** **`2×` (`20%`)** *(min. **`200g`** a ládikóban, `2` nap tartás)*
  - **7. Nap reggel — `Borkereskedők Konvoja`:** **`2×` (`20%`)** *(min. **`350g`** a ládikóban, `2` nap tartás)*
  - **10. Nap reggel — `Arany Jubileum — TRIPLA KAMAT!`:** **`3×` (`30%`)** *(min. **`600g`** a ládikóban, `3` nap tartás)*
  - **Minden további 5. napon (`15., 20., ...`):** **`2,5×` (`25%`)** *(min. `900g / 1200g / ...`, `2` nap tartás)*
- Új kocsma nyitásakor vagy csődnél a széf tartalma is nullázódik (az adott kocsmához kötött gazdasági kockázat!).

---

## 11. VIP Kaszinó Szerencseautomata (`VIP SZERENCSEAUTOMATA`)

Amint a játékos feloldja a **VIP Különterem** felújítást a Parafatablán, megjelenik lent a VIP teremben egy 3D low-poly **réz-és-tölgyfa 3 tárcsás Szerencseautomata** villogó izzókkal és lehúzható mechanikus karral.

- **Interakció:** a Kocsmárossal közel sétálva (esti műszak közben — ekkor automatikusan szünetel a játék — vagy `04:00` záróra után az emeletre menés előtt) megjelenik a lebegő **`[E] Pörgetés`** jelző. Az `[E]` gomb megnyitja az animált 3 tárcsás kaszinó ablakot.
- **Emelkedő pörgetési költség (jelenlegi kocsmán belül):** `60g → 110g → 180g → 280g → 420g`, majd minden további pörgetés **`+65%`** (`695g`, `1145g`, …). Stratégiai döntésre kényszerít a tornyok építése és a passzív buffok szerencsejátéka között.
- **Halmozódó nyeremények (kompakt ikon-jelvényekként láthatók a HUD-on és az Emeleti szobában):**

| Kategória | Esély | Érvényesség | Nyeremények (halmozódnak) |
| :--- | :---: | :--- | :--- |
| **Bronz** *(gyakori)* | `64%` | Jelenlegi kocsma | `+15%` italhatás minden toronynak • `+12%` Arany borravaló • `+12%` torony újratöltés |
| **Ezüst** *(ritka)* | `27%` | Jelenlegi kocsma | `+20%` kritikus bódulat esély (`1,75×`) • `+2,5 mp` Darts és Biliárd feltartás • `+30%` Házigazda Aura sugár |
| **Arany Jackpot** *(3× Arany Korsó)* | `9%` | **ÖRÖKÖS** *(„Új kocsma nyitása” után is megmarad!)* | **Örökös Aranyeső** (`+15%` kezdő és napi Arany) • **Örökös Mesterfogás** (`+10%` alap italhatás örökre) • **Örökös Jóhírnév** (`+10` kezdő Hírnév és `-10%` Hírnév-veszteség örökre) |

---

## 12. HUD és Irányítás

### Esti HUD (Kocsma — `18:00`–`04:00`)
- **Főmenü (Filmes címlap — Title Screen) és Világtérkép:** élő, lassan keringő 3D kocsma dióráma-háttér meleg alkonyi átmenettel és lebegő kandalló-parazsakkal, bal oldali faragott tölgyfa címlap-sávval (`Inn keeper` címer + `Folytatás` / `Új játék — Világtérkép ▶`, **`📖 Kocsmáros Képességfa (XP)`**, `Emeleti hálószoba`, **`⚙ Beállítások`**, `Új játék`), jobb felső gyors **`HU | EN`** nyelvváltóval + fogaskerék gombbal, és jobb alsó lebegő **Kocsma-Krónika** statisztika-kártyával.
- **Bal felső sarok:** Szegecselt fa/vas jelvények — `HÍRNÉV` (életben maradás + fejlesztési valuta, `10` alatt pirosan lüktet!), `ARANY` és a kattintható **`SZÉF`** (Kocsmai Takarékpénztár).
- **Felső közép:** Láncokon függő **`X. NAP • HH:MM`** óra-tábla, műszak-előrehaladási sávval, napszak-címkével, napi esemény-jelvénnyel és a lebegő **Esti Előrejelzés** sávval.
- **Jobb felső sarok:** **`🗺 [F]` Teljes Kocsma nézet** gomb, 1 gombos sebességváltó (**`0.5x → 1x → 2x → 3x → 4x`** — `0.5x` lassított móddal!), mellette **Szünet / Folytatás (`⏸ / ▶`)** gomb (**teljes szünet-tervezéssel**), és közvetlenül mellette a **fogaskerék (`⚙`) Beállítások & Menü** gomb (run közben innen érhető el a `Nap befejezése`, `Nap újraindítása` és a `Kilépés a főmenübe` is).

### 6 füles Beállítások menü (`#settings-modal` — Főmenüből, HUD fogaskerékről, Emeleti HUD-ról és Szünet menüből is elérhető)
1. **Játékmenet & Nyelv (`Játékmenet`):** **Magyar (`HU`) / Angol (`EN`)** élő nyelvváltás, automatikus szünet ablakváltáskor, vész-szünet alacsony Hírnévnél (`Ki / ≤5 / ≤10`), 3+ szintű torony eladásának kettős megerősítése, sebesség megjegyzése napok között, folyamatos építés mód.
2. **Grafika & Teljesítmény (`Grafika`):** `Alacsony / Közepes / Magas` profilok, Felbontás-skála (`75%–150%`), Árnyékok (`Ki / Alacsony / Magas`), Részecskesűrűség, Képernyő-rázkódás (`Ki / Enyhe / Teljes`), **FPS számláló**, **Teljes képernyő**.
3. **Hang (`Hang`):** fő némítás + **4 külön Web Audio GainNode csatorna** (Fő hangerő, Torony & harc, Kocsmai & UI, Riasztások & vendég morgás) + némítás háttérben.
4. **Kezelőfelület (`Kezelőfelület`):** HUD méretezés (`85% / 100% / 115%`), lebegő szövegek szűrése (`Mind / Csak fontosak / Ki`), dühös beszólások ki/be, torony hatótáv gyűrűk (`Csak kijelölve / Építéskor mind / Mindig halványan`), vendég csíkok (`Mindig / Csak sérültnél`), **Magas kontraszt / Színvak mód**.
5. **Irányítás (`Irányítás`):** Kamera húzás érzékenység, Zoom sebesség & megfordítás, alapértelmezett kamerakövetés, valamint **14 kattintással átállítható billentyűkiosztás** (`WASD`, `E`, `Szóköz`, `F`, `C`, `Q`, `B`, `G`, `1/2/3`).
6. **Mentés (`Mentés`):** teljes haladás **exportálása** (vágólapra vagy `.json` fájlba) és **importálása**, beállítások visszaállítása, teljes törlés 0-ról.
- **Bal alsó sarok:** `VENDÉGLISTA` könyv gomb.
- **Alsó közép:** Feloldott italtornyok és állomások pergamen kártyái.
- **Jobb alsó sarok:** `KOCSMÁROS KÉPESSÉGEK` — 3 kerek arany medál (feloldásig lakattal, utána köríves CD-jelzővel).

### Emeleti hálószoba HUD (Napok között)
- **Felső sáv:** `HÍRNÉV` és `TAPASZTALAT` jelvény, `EMELETI HÁLÓSZOBA • X. NAP ELŐTT` tábla, `Új kocsma nyitása` és `FŐMENÜ` gomb.
- **3D lebegő jelzők:** a **Parafatabla**, a **Kézikönyv** és az **Ágy** fölött megjelenő **`[E]`** interakciós jelzések, amikor a Kocsmáros közel sétál.

### Billentyűkiosztás
| Billentyű | Funkció |
| :--- | :--- |
| `W / A / S / D` | Kocsmáros mozgatása (lent a kocsmában és az Emeleti hálószobában is) |
| `E` | **Emeleti hálószobában:** Parafatabla / Kézikönyv / Ágy • **Kocsmában:** Kocsmaajtó kinyitása (előkészületi fázisban a `BEJÁRAT`-nál), VIP Szerencseautomata pörgetése, vagy gyorsépítés a legközelebbi szabad padra |
| `1 / 2 / 3` | Feloldott aktív Kocsmáros képességek elsütése |
| `C` | Kamerakövetés be/ki a Kocsmárosra |
| `F` | 1 kattintásos „Teljes Kocsma” kamera-nézet ki/be (minden feloldott szoba egyszerre látható!) |
| `Szóköz` | Szünet be/ki az esti műszakban (Szünet-tervezés: építés, fejlesztés, eladás és célzás működik szünetben is!) |
| `Egér húzás` / `Görgő` | Kamera mozgatás és zoom |
| `Jobb klikk` / `ESC` | Építés megszakítása / nyitott modál (Parafatabla, Kézikönyv, Vendéglista, Menü) bezárása |

---

## 13. Procedurális hangrendszer és optimalizációk

### Web Audio API hangeffektek (`src/audio.js`)
Az első felhasználói interakció után aktiválódik, némítható a Menüben:
- `playTrapdoorPop`, `playMugClink`, `playCocktailShaker`, `playCoinChime`, `playBellRing`, `playBarrelRumble`, `playHouseSpecial`, `playScanPing`, `playDistract`, `playBuild`, `playUpgrade`, `playShieldBreak`, `playLeakWarn`, `playAngryMutters`, `playWaveStart`, `playPageFlip`, `playMorningChime`, `playClick`, `playSlotLever`, `playSlotTick`, `playSlotStop`, `playSlotWin`.

### Teljesítmény-optimalizációk
- Külön 3D jelenet (`upstairsScene`) az Emeleti hálószobának, így lent és fent is nulla felesleges draw call történik.
- Megosztott geometria- és anyag-gyorsítótárak (`src/meshes.js`), `InstancedMesh` a kültéri elemeknél és korsóknál.
- Lövedék-pool (`projectilePools`) és scratch `THREE.Color` / `THREE.Vector3` vektorok a per-frame allokációk elkerülésére.
- Sub-stepping szimuláció `3x` és `4x` gyorsításon, hogy az `18:00`–`04:00` óra, a lövedékek és a vendég-ütközések nagy sebességen is pontosak maradjanak.
- DOM-frissítések diffelése a lebegő vendégsávokon (`lastX`, `lastY`, `lastTol`, `lastIntox`).
