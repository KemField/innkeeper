# Inn keeper — Játéktervezési, Mechanikai és Architektúra Dokumentáció

Ez a dokumentum az **Inn keeper** (3D low-poly böngészős roguelite tower defense játék) eddig megvalósított összes funkcióját, fájlstruktúráját, játékmechanikáját, egyensúlyi számait és vizuális/technikai terveit foglalja össze.

---

## 1. Projekt áttekintés és technikai alapelvek

- **Játék neve:** `Inn keeper`
- **Műfaj:** 3D low-poly roguelite tower defense + kocsma-felújítás + irányítható hős (Kocsmáros)
- **Technológiai stack:** Three.js (`^0.172.0`), Vite (`^6.1.0`), Vanilla ES Modules, HTML5/CSS3, inline SVG, Web Audio API
- **Nyelv:** 100% magyar in-game felhasználói felület, gombok, párbeszédek, eszköztippek, lebegő feliratok, Vendéglista és Képességfa
- **Zero-asset elv:** A projekt **nem használ külső 3D modelleket** (`.glb`/`.obj`) és **nem használ külső képfájlokat** (`.png`/`.jpg`). Minden 3D környezet, bútor, torony, karakter, lövedék, részecske, HUD ikon, portré és hangeffekt futásidőben, procedurálisan generálódik.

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
c:\xampp\htdocs\innkeeper\
├── index.html          # HUD, Főmenü, Menet vége, 3 füles Képességfa, 2 oldalas Vendéglista, Tutorial, Pause Menü
├── package.json        # Függőségek (three, vite) és npm scriptek
├── vite.config.js      # Vite konfiguráció (base: './')
├── DOKUMENTACIO.md     # Ez a dokumentáció
└── src/
    ├── main.js         # Belépési pont: modulok példányosítása és callback-ek bekötése (~1,3 KB)
    ├── config.js       # Összes játékadat: italok, tornyok, állomások, vendégek, képességek, 3 füles Képességfa, padok, útvonalak, hullámgenerátor (~31 KB)
    ├── storage.js      # Perzisztens localStorage mentés (Hírnév, Képességfa rangok, felfedezett vendégek, statisztikák, bónusz-kalkulátor) (~8 KB)
    ├── meshes.js       # 100% procedurális 3D modellek: lepukkant/felújított kocsma, kültéri táj (rét, patak, híd), 4 animált torony, 3 állomás, 5 vendég, Kocsmáros (~146 KB)
    ├── particles.js    # Optimalizált 3D részecskerendszer (hab, szikra, tűzparázs, pajzstörés, gyűrűk, ünneplő csillagok, por) (~10 KB)
    ├── game.js         # Fő 3D motor: izometrikus kamera, WASD hős, torony/állomás/szinergia logika, 1x–4x sub-stepped szimuláció, 3D felújítás-szinkron (~94 KB)
    ├── ui.js           # Teljes 2D/világ-UI vezérlő: HUD, körmenü, lebegő vendégsávok, 4 lépéses tutorial, 2 oldalas Vendéglista, 3 füles Képességfa SVG-vel (~106 KB)
    ├── audio.js        # Procedurális Web Audio API hangeffekt-szintetizátor (~14 KB)
    └── style.css       # Középkori szegecselt fa/vas/pergamen UI stílusok, animációk és reszponzív szabályok (~78 KB)
```

### Adatfolyam a modulok között

```mermaid
flowchart LR
    MAIN["main.js (Belépési pont)"] --> CFG["config.js (Adatok & Hullámok)"]
    MAIN --> ST["storage.js (localStorage & Bónuszok)"]
    MAIN --> SFX["audio.js (Web Audio SFX)"]
    MAIN --> UI["ui.js (HUD, Körmenü, Vendéglista, Képességfa)"]
    MAIN --> GAME["game.js (3D Motor & Szimuláció)"]

    GAME --> MESH["meshes.js (3D Modellek & Környezet)"]
    GAME --> PART["particles.js (Részecskék)"]
    GAME --> ST
    GAME --> SFX
    GAME -- "Callback-ek (HUD, sávok, tutorial, gameover)" --> UI
    UI -- "Akciók (építés, fejlesztés, képesség, sebesség)" --> GAME
```

---

## 3. Roguelite játékmenet-ciklus (Run-Loop)

A játék szigorúan két fázisra válik: **Aktív menet (Run)** és **Menetek közötti fejlesztés (Meta-haladás)**.

1. **Főmenü / Képességfa (Runok között):**
   - A játékos megnézheti a statisztikáit (`Hírnév`, `Legjobb hullám`, `Kiszolgálva`), és megnyithatja a **3 füles Képességfát** (`KÉPESSÉGFA (RUNOK KÖZÖTT)`).
   - A megvásárolt kocsma-felújítások azonnal megjelennek a háttérben futó élő 3D jelenetben.
   - Az **`ÚJ RUN INDÍTÁSA`** (vagy `Játék indítása`) gomb tiszta menetet indít az 1. hullámtól.
2. **Aktív menet (Run):**
   - **A Képességfa szigorúan zárolva van** a menet alatt (a felső `HÍRNÉV` jelvény csak információs figyelmeztetést ad, a `MENÜ`-ben nincs Képességfa gomb, a zárolt szobajelzők sem vásárolhatók meg menet közben).
   - A hullámok között és közben a játékos kizárólag a menetben szerzett **Aranyból** épít és fejleszt tornyokat/állomásokat.
   - Minden sikeresen teljesített hullám **Hírnevet** ad (hibátlan hullám esetén extra *Tökéletes bónusszal*), minden 5. hullám Boss-a pedig **+25 extra Hírnevet** dob.
3. **Menet vége (Vereség vagy Győzelem):**
   - **Vereség:** ha a Kocsma Élete (`10 / 15 / 20`) eléri a `0`-t.
   - **Győzelem:** a 15. hullám sikeres kiszolgálása után.
   - Az összefoglaló ablakból a játékos beléphet a **Képességfába**, elköltheti a perzisztens **Hírnevét** (mentési kulcs: `localStorage['innkeeper_roguelite_v4']`), és elindíthatja a következő, erősebb és felújítottabb runját.

---

## 4. 3D Kocsma, kültéri táj és Lepukkant → Felújított átalakulás

### Kültéri környezet (dekoratív, nem beépíthető)
- Domborzatos low-poly zöld rét, 3 emeletes fenyőfák, kétlombú lombos fák, bokrok, sziklák, mezei virágok.
- Kanyargó **földút** kavicsokkal és kőlépcsővel a kőboltíves `BEJÁRAT`-hoz.
- Kanyargó **kék patak** a rét északi részén, rajta átívelő **fa híddal** és korláttal.
- Kőkút vödörrel és cseréptetővel, fakerítések, tűzifa rakás, lókötöző, udvari hordók és útjelző tábla.

### Lepukkant kezdőállapot (0 fejlesztés) vs. Teljesen felújított kocsma

| Elem | 0. szint (1. run — lepukkant állapot) | Felújított állapot (2. fül feloldásai) | Játékmechanikai hatás |
| :--- | :--- | :--- | :--- |
| **Padló & Építőhelyek** | 4 építőhely szabad (`main_1, 2, 4, 6`), 7 helyen **törött padlódeszka-gödör** földes aljzattal | **Padlódeszkák I–III**: eltünteti a törött gödröket → `6 → 9 → 11` főtermi építőhely | Több taktikai torony- és állomáshely |
| **Mennyezet & Fények** | Csupasz fagerendák, sötétebb poros fényviszonyok | **Csillárok I–II**: `2 → 4` kovácsoltvas gyertyás csillár + meleg arany világítás | `+15% / +30%` hatótáv **minden** toronynak és állomásnak |
| **Kandalló** | Hideg, törmelékes, hamus kőalap tűz nélkül | **Kandalló megépítése**: lobogó 3D kőkandalló, parázs, meleg fény, felszálló kéményfüst | Minden benti vendég **15%-kal lassabban** sétál |
| **Asztalok & Bútorzat** | Üres főterem, 1 felborult poros láda, **pókhálók** a sarkokban és gerendákon | **Asztalok és padok I–III**: tölgyfa asztalok, székek, korsók, gyertyák, vörös szőnyeg, hordók (3 felújítás után a pókhálók eltűnnek) | Több vendég hullámonként (`+16%`/szint) + **`+15% / +30% / +45%` Arany és Hírnév** bevétel |
| **Söntéspult** | Összetákolt, ferde, foltozott deszkapult 1 kopott hordóval | **Söntéspult I–II**: erős tölgyfa pult rézcsapokkal → vasalt tölgyfa pult 5 óriás hordó piramissal és ónkorsó-szekrénnyel | Maximális Kocsma Élet: **`10 → 15 → 20`** |
| **Melléktermek** | Bedeszkázott, láncokkal és lakattal zárt vasrácsos kőboltívek, sötét lepel | **VIP Különterem** (kelet) és **Pincehelyiség** (nyugat) ajtajai kinyílnak, a macskaköves ösvény kibővül | `+6` építőhely szobánként (összesen akár **23 pad**) + jelentősen hosszabb útvonal |

---

## 5. Irányítható Kocsmáros, Kamera és Oktató Mód

### Játszható 3D Kocsmáros
- **Irányítás:** `W / A / S / D` sima mozgás a kocsma megnyitott padlóján (szoba-határokhoz igazítva).
- **Építés közelség alapján:** ha a játékos egy távoli padra kattint építéskor, a Kocsmáros automatikusan odasétál és felépíti a tornyot (`[E]` gombbal a közelében is építhető).
- **Házigazda Aura:** a Kocsmáros körül látható, dinamikusan méretezett arany padlógyűrű (`4,2 m` alap, max `6,75 m`). Minden aurán belüli italtorony gyorsabban tölt újra (`+20%` alap → `+35% / +50% / +65%`).
- **Bátorító kiáltás (3. fül):** ha a Kocsmáros `Rendelésfelvevő pult`, `Darts` vagy `Biliárd` közelében áll, `+50% / +100%`-kal gyorsítja azok időzítőit.

### Kamera
- Emelt izometrikus 3/4 dióráma nézet (`FOV 40°`, sima csillapított mozgás).
- **Zoom:** egérgörgő (`15–35` tartomány).
- **Pan:** egér húzás (1:1 talaj-síkra vetített) vagy nyílbillentyűk.
- **Kamerakövetés:** `[C]` billentyűvel vagy a `MENÜ`-ben kapcsolható a Kocsmáros követésére.

### 4 lépéses Oktató Mód (`OKTATÓ MÓD`)
Az első menetben automatikusan elindul (a Főmenüből bármikor újrajátszható, és bármikor átugorható a `Kihagyás ✕` gombbal). Bal felül pergamen feladat-tekercs, alul Kocsmáros párbeszédablak (procedurális SVG portréval) és világ-térre vetített pulzáló kör-kiemelés vezeti a játékost:
1. **Mozgás (WASD):** séta a kijelölt ragyogó padlólaphoz (`main_1`).
2. **Első Sörágyú:** a `Sörágyú` kártya kiválasztása és lehelyezése.
3. **Rendelésfelvevő pult:** a `Pult` lehelyezése az ösvény mellé a gyengeségek felfedéséhez.
4. **1. Hullám indítása:** a `Következő hullám` gomb vagy a bejárati hullámjelző megnyomása.

---

## 6. Harcrendszer: „Leitatás és Kiszolgálás”

Minden vendég feje felett két egymásra helyezett 2D állapotjelző sáv lebeg:
1. **Tűréshatár (kék/ezüst pajzs sáv):** mennyi nem-gyengeség italt bír ki a vendég, mielőtt megnyílik.
2. **Kiszolgáltság (arany/borostyán sáv):** `0% → 100%` telítődéskor a vendég boldogan kitántorog.

### Találati szabályok
- **Gyengeség-találat (arany szikra):** ha egy vendéget a saját italgyengesége talál el, a találat **azonnal átlépi a Tűréshatár pajzsot**, és `1,25×` szorzóval közvetlenül a Kiszolgáltság sávot tölti.
- **Nem-gyengeség találat:** először a Tűréshatár pajzsot csökkenti. Amint a Tűréshatár eléri a `0`-t, **Pajzstörés** animáció + repedés-effekt + hangeffekt történik, és ettől kezdve **minden** ital teljes értékkel tölti a Kiszolgáltságot (a túlcsorduló találat is átmegy).
- **Kiszolgálás (100%):** a vendég vidáman ugrálva/forogva kilép, arany csillag- és sörhab-részecskékkel jutalmazza a játékost közvetlen **Arannyal**, és nem csökkenti a Kocsma Életét.
- **Részeges viselkedés:** a Kiszolgáltság arányával nő a vendég dülöngélése, enyhén lassul (`-18%`-ig), és időnként képregényes felkiáltásokat dob fel (`"Hukk!"`, `"Még egy kört!"`).

---

## 7. Italtornyok (4 db) és Támogató Állomások (3 db)

### Italtornyok

| Torony | Költség | Ital | Hatótáv | Tűzgyorsaság | Pajzsbontás | Kiszolgálás | Különlegesség és 3D animáció |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Sörágyú** | `50g` | Sör | `5,8 m` | `1,50 /mp` | `1,0` | `18` | Padló csapóajtó felnyílik, ollós emelő megemeli a korsó-ágyút, fogaskerekek forognak; 1–3. szinten vizuálisan átalakul (3. szint: háromcsövű Mester Korsó-ágyú gőzszeleppel). |
| **Koktélágyú** | `90g` | Koktél | `6,2 m` | `0,92 /mp` | `1,4` | `32` | Kristály keverőtartály + **két csuklós mechanikus robotkar** (citromkarika + koktélernyő felhelyezés) + rugós kanál; **`2,15 m` területi fröccsenés** (`70%` melléksebzés). Hölgyek gyengesége. |
| **Pálinkás-katapult** | `110g` | Pálinka | `7,2 m` | `0,58 /mp` | `2,2` | `52` | Lassú, magas ívű (`2,6 m`) nehéz kupicás katapult kar-animációval, hatalmas burst hatással. Melósok és a Boss fő gyengesége. |
| **Rumos-ágyú** | `130g` | Rum | `6,8 m` | `0,78 /mp` | `3,0` | `40` | Nehéz réz-és-tölgy palackágyú csapóajtós töltéssel; kiváló általános pajzsbontó (5 lövés = 15-ös Melós pajzs). Úriemberek és Adóbehajtók gyengesége. |

### Támogató Állomások

| Állomás | Költség | Hatótáv | Hatás |
| :--- | :---: | :---: | :--- |
| **Rendelésfelvevő pult** | `70g` | `5,5 m` | `0,35 mp`-enként szkenneli a hatótávban lévő vendégeket: felfedi rejtett italgyengeségüket egy tiszta fehér PlateUp!-stílusú buborékban (`?` helyett ital ikon), és sebzésbónuszt ad rájuk. |
| **Darts tábla** | `80g` | `4,5 m` | Megállít és elterel `1` elhaladó vendéget `3,5 mp`-re (`7,0 mp` egyéni újrafogási idő). |
| **Biliárdasztal** | `140g` | `5,2 m` | Egyszerre akár `2` vendéget (3. szintű állomás-fejlesztéssel `3`-at) vonz magához és tart fel `5,0 mp`-ig. |

### Kingdom Rush-stílusú körmenü (Radial Menu)
Bármely lerakott toronyra kattintva megjelenik a hatótáv-gyűrű és a 3 gombos körmenü:
- **Fejlesztés (max. 3. szint):** szintenként **`+35%` erő** és **`+12%` hatótáv** (költség: `upgradeBaseCost × 1,55^(szint-1)`).
- **Eladás:** visszatéríti a toronyba fektetett teljes Arany **`70%`**-át.
- **Célzási prioritás váltó** (tornyoknál): `Legelőrébb` → `Gyengeség` → `Legerősebb` → `Legközelebb`.

---

## 8. Vendégtípusok, Hullámrendszer és Vendéglista

### Vendég archetípusok

| Vendég | Kategória fül | Gyengeség | Tűréshatár | Kiszolgáltság max | Sebesség | Jutalom | Kocsma sebzés / Különlegesség |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Melós** | Melósok | Pálinka | `15` (Magas) | `100` | `1,55` (Lassú) | `20g` | `1` Élet. Sörrel alig törhető, Pálinkától azonnal roggyan. |
| **Hölgy** | Nemesek | Koktél | `8` (Alacsony) | `85` | `2,35` (Gyors) | `22g` | `1` Élet. Gyors léptű, koktél-fröccsenés ellen sebezhető. |
| **Úriember** | Úriemberek | Rum | `12` (Közepes) | `110` | `1,85` (Közepes) | `26g` | `1` Élet. Kiegyensúlyozott vendég, Rumra gyenge. |
| **Adóbehajtó** | Speciális | Rum | `11` (Közepes) | `105` | `2,05` (Fürge) | `42g` | `0` Élet, de ha józanul a pulthoz ér, **`45` Aranyat lop** a kasszából! Leitatva elfelejti az adót. |
| **Kocsmatöltelék Bajnok** | Bossok | Pálinka | `45` (Óriási) | `420` | `1,15` (Lomha) | `135g` + **`+25 Hírnév`** | `5` Élet. Minden **5. hullámban** érkezik (5., 10., 15.). |

### Hullámgenerálás és skálázás
- Az 1–4. hullám kézzel hangolt felvezető ív; az 5. hullámtól dinamikusan skálázódik (`Tűréshatár +12%/hullám`, `Kiszolgáltság +10%/hullám`).
- Az **Asztalok és padok I–III** fejlesztés növeli a vendéglétszámot (`+16%/szint`) és a hullám Hírnév-jutalmát (`+15%/szint`).
- Bejárati előrejelző ikon a kőboltív felett mutatja a következő hullám összetételét, és kattintásra azonnal indítja is.

### Vendéglista (`VENDÉGLISTA`)
- A bal alsó sarok díszes könyv-gombja nyitja meg, **automatikusan szünetelteti a játékot**.
- 2 oldalas, bőrkötéses pergamen könyv procedurális SVG portrékkal, `Tűréshatár`, `Sebesség`, `Fizetség`, lore leírással és alsó `Gyengeség` sávval.
- 5 jobb oldali fül (`MELÓSOK`, `NEMESEK`, `ÚRIEMBEREK`, `SPECIÁLIS`, `BOSSOK`), `ELŐZŐ / LAPOZÁS` gombok, nyílbillentyű-támogatás és procedurális lapozáshang.

---

## 9. Aktív Kocsmáros képességek (jobb alsó sarok)

| Képesség | Billentyű | Alap CD | Alap hatás | 3. füles továbbfejlesztés (`+`) |
| :--- | :---: | :---: | :--- | :--- |
| **A ház ajándéka** | `1` | `24 mp` | Minden lerakott italtorony azonnal lead egy ingyenes, összehangolt sortüzet. | `-18% / -36%` CD és kritikus sortűz (`+45% / +90%` lövéserő). |
| **Záróra-kolomp** | `2` | `28 mp` | Megkondítja a pult csengőjét: max. 8 legközelebbi vendéget hátralök (`5,2 m`) és `2,2 mp`-re megtántorít. | `+35% / +70%` hátralökés és `+1,5 / +3,0 mp` extra bénítás. |
| **Óriáshordó** | `3` | `34 mp` | Óriás tölgyfahordót gurít végig a pulttól az ösvényen (`7` pajzsbontás, `26` kiszolgálás, `45%` lassítás `4,5 mp`-re). | `+35% / +70%` szélesebb hordó + hosszan megmaradó **3D sörhab-ösvény**, amely lelassítja a mögötte jövő vendégeket. |

---

## 10. Perzisztens 3 füles Képességfa (`KÉPESSÉGFA (RUNOK KÖZÖTT)`)

### 1. fül: `1. SÖNTÉS ÉS ARZENÁL`
5 függőleges fejlesztési oszlop (oszloponként 4 csomópont: **Sörágyú**, **Állomások**, **Pálinka**, **Koktél**, **Rum**), amelyeket **6 ragyogó arany Szinergia-híd** köt össze (csak akkor oldhatók fel, ha **mindkét** szomszédos előfeltétel megvan):

| Szinergia-híd | Összekötött elemek | Előfeltétel | Költség | Effektus |
| :--- | :--- | :--- | :---: | :--- |
| **Okos Tüzelés** | Sörágyú + Rendelésfelvevő pult | `sor_t1` + `sta_t1` | `20 H` | Mind a 4 italtorony automatikusan a saját gyengeségű (beolvasott) vagy `0` tűréshatárú vendégeket célozza először. |
| **Ügyetlen Dákó** | Sörágyú + Biliárdasztal | `sor_t3` + `sta_t3` | `25 H` | A sörrel eltalált vendégek `+50%`-kal tovább maradnak a biliárdasztalnál, miközben folyamatosan nő a kiszolgáltságuk (`+14/mp`). |
| **Kóválygó Célozgatás** | Sörágyú + Darts tábla | `sor_t2` + `sta_t2` | `22 H` | A sörrel eltalált vendégek mellédobnak és `+2,5 mp`-cel tovább maradnak feltartva a Darts táblánál. |
| **Harsány Nóta** | Pálinka + Darts / Biliárd | `pal_t2` + `sta_t2` | `26 H` | A pálinkával eltalált vendégek dalra fakadnak az állomásoknál, és `+1` közeli (`4 m`) vendéget is megállítanak nézelődni. |
| **Fényűző Dicsekvés** | Koktél + Pult | `kok_t2` + `sta_t1` | `24 H` | A koktéllal eltalált vendégek dicsekedve automatikusan felfedik a `3,6 m`-en belüli vendégek gyengeségét. |
| **Tengeralattjáró** | Sörágyú + Rumos-ágyú | `sor_t3` + `rum_t2` | `30 H` | Rumtól elázott vendégen a sörtalálat azonnal szilánkokra töri a teljes maradék Tűréshatár pajzsát. |

### 2. fül: `2. KOCSMA FELÚJÍTÁSA`
Balról jobbra haladó, arany csövekkel összekötött fizikai 3D felújítási fa:
- **`Padlódeszkák megjavítása I–III`** (`14 / 28 / 42 H`) → elágazik:
  - **`Csillárok felszerelése I–II`** (`20 / 42 H`)
  - **`Asztalok és padok I–III`** (`16 / 32 / 48 H`)
  - **`Söntéspult megerősítése I–II`** (`18 / 40 H`)
- Mindhárom találkozik a **`Kandalló megépítése`** (`40 H`) csomópontban → elágazik:
  - **`VIP Különterem`** (`50 H`)
  - **`Pincehelyiség`** (`45 H`)

### 3. fül: `3. KOCSMÁROS ÉS HÁZIREND`
- **Kocsmáros sáv:** `Fürge léptek` (I–III: `12 / 24 / 36 H`) → `Házigazda Aura` (I–III: `16 / 32 / 48 H`) → `Bátorító kiáltás` (I–II: `22 / 42 H`)
- **Aktív képesség sáv:** `A ház ajándéka+` (I–II: `18 / 36 H`), `Záróra-kolomp+` (I–II: `20 / 38 H`), `Óriáshordó+` (I–II: `22 / 42 H`)

---

## 11. HUD és Irányítás

### HUD elrendezés
- **Bal felső sarok:** Szegecselt fa/vas jelvények — `ÉLET` (Kocsmáros portréval), `ARANY`, `HÍRNÉV`.
- **Felső közép:** Láncokon függő `HULLÁM` tábla + `Következő hullám` gomb és hullám-előnézet.
- **Jobb felső sarok:** 4-fokozatú kattintható sebességsáv (`1x / 2x / 3x / 4x`) + `MENÜ` gomb.
- **Bal alsó sarok:** `VENDÉGLISTA` könyv gomb.
- **Alsó közép:** Mind a 4 italtorony és 3 támogató állomás pergamen kártyája aranyköltséggel.
- **Jobb alsó sarok:** `KOCSMÁROS KÉPESSÉGEK` — 3 kerek arany medál köríves újratöltés-jelzővel.

### Billentyűkiosztás
| Billentyű | Funkció |
| :--- | :--- |
| `W / A / S / D` | Kocsmáros mozgatása |
| `E` | Gyors építés a legközelebbi szabad padra (ha ki van választva egy torony) |
| `1 / 2 / 3` | Aktív Kocsmáros képességek elsütése |
| `C` | Kamerakövetés be/ki a Kocsmárosra |
| `Szóköz` | Szünet be/ki |
| `Nyilak` / `Egér húzás` / `Görgő` | Kamera mozgatás és zoom |
| `Jobb klikk` / `ESC` | Építés megszakítása / nyitott ablak bezárása |

---

## 12. Procedurális hangrendszer és optimalizációk

### Web Audio API hangeffektek (`src/audio.js`)
Az első felhasználói kattintás után aktiválódik, némítható a Menüben:
- `playTrapdoorPop`, `playMugClink`, `playCocktailShaker`, `playCoinChime`, `playBellRing`, `playBarrelRumble`, `playHouseSpecial`, `playScanPing`, `playDistract`, `playBuild`, `playUpgrade`, `playShieldBreak`, `playLeakWarn`, `playWaveStart`, `playPageFlip`.

### Teljesítmény-optimalizációk
- Megosztott geometria- és anyag-gyorsítótárak (`src/meshes.js`), `InstancedMesh` a kültéri fáknál, bokroknál, virágoknál, kerítéseknél és korsóknál.
- Lövedék-pool (`projectilePools`) a per-frame allokációk elkerülésére.
- Sub-stepping szimuláció `3x` és `4x` gyorsításon, hogy a lövedék- és hordó-ütközések nagy sebességnél is pontosak maradjanak.
- DOM-frissítések diffelése a lebegő vendégsávokon (`lastX`, `lastY`, `lastTol`, `lastIntox`).

---

## 13. Javasolt következő fejlesztési irányok (Roadmap)
- **Végtelen (Endless) mód** a 15. hullám legyőzése után opcionális folytatással.
- **További vendég archetípusok** (pl. Bárd, aki gyorsítja a többieket; Hordótolvaj; Nemes kíséret) a Vendéglista további lapjaira.
- **Kocsmáros belső tárgyak / vizuális jutalmak** (trófeák a falon legyőzött Bossok után, szezonális díszítés).
- **Mentés export/import és profil-reset gomb** a Főmenüben teszteléshez és újrajátszáshoz.
