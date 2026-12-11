// Fő 3D játék-motor: kamera, szobabővítés, csapóajtós tornyok, állomások, vendégek és aktív képességek
import * as THREE from 'three';
import {
  ABILITIES,
  BUILD_PADS,
  DRINK_TYPES,
  GUEST_TYPES,
  TOWERS,
  buildPathWaypoints,
  generateWave,
} from './config.js';
import {
  buildTavernEnvironment,
  createBuildPadMesh,
  createDrinkPropMesh,
  createGiantBarrelMesh,
  createGuestMesh,
  createTowerMesh,
  rebuildCobblestonePath,
} from './meshes.js';
import { ParticleSystem } from './particles.js';

export class TavernGame {
  constructor(canvas, storage, sfx, callbacks) {
    this.canvas = canvas;
    this.storage = storage;
    this.sfx = sfx;
    this.cb = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xcce3ee);
    this.scene.fog = new THREE.Fog(0xd4e6ef, 48, 118);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      stencil: false,
      powerPreference: 'high-performance',
    });
    // Stabil, akadásmentes 60+ FPS (1x natív pixelarány + AA)
    this.renderer.setPixelRatio(1);
    this.viewW = window.innerWidth;
    this.viewH = window.innerHeight;
    this.renderer.setSize(this.viewW, this.viewH);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    // Izometrikus 3/4 dióráma kamera (mint a két referencia képen!)
    this.camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.5, 140);
    this.camTarget = new THREE.Vector3(0, 0.2, 0.3);
    this.camZoom = 29;
    this.camPitch = 0.72; // ~41 fokos klasszikus izometrikus rálátás
    this.camYaw = 0.44;   // ~25 fokos oldalirányú dióráma-szög
    this.targetCamTarget = this.camTarget.clone();
    this.targetCamZoom = this.camZoom;
    this.updateCameraPosition(true);

    // Napfényes, friss low-poly táj + meleg kocsmai hangulat (3. referencia kép!)
    const hemi = new THREE.HemisphereLight(0xf2f8ff, 0x6b5c42, 1.15);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff1d6, 1.12);
    sun.position.set(14, 28, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 512;
    sun.shadow.mapSize.height = 512;
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 58;
    sun.shadow.camera.left = -24;
    sun.shadow.camera.right = 24;
    sun.shadow.camera.top = 15;
    sun.shadow.camera.bottom = -15;
    sun.shadow.bias = -0.001;
    this.scene.add(sun);

    // Környezet és részecskék
    this.env = buildTavernEnvironment(this.scene);
    this.particles = new ParticleSystem(this.scene);

    // Építési pontok (Build Pads)
    this.pads = [];
    this.unlockedHitColliders = [];
    this.colliderToPad = new Map();
    for (const pData of BUILD_PADS) {
      const mesh = createBuildPadMesh(pData);
      this.scene.add(mesh);
      const pad = {
        ...pData,
        mesh,
        unlocked: pData.room === 'main',
        tower: null,
      };
      this.pads.push(pad);
      this.colliderToPad.set(mesh.userData.hitCollider, pad);
    }

    // Scratch vektorok, talaj-sík (1:1 egérhúzáshoz) és lövedék pool (zéró per-frame allokáció)
    this._projVec = new THREE.Vector3();
    this._tmpVec = new THREE.Vector3();
    this._groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this._dragPrevWorld = new THREE.Vector3();
    this._dragCurrWorld = new THREE.Vector3();
    this.pendingDragFrom = null;
    this.pendingDragTo = null;
    this.projectilePools = { sor: [], palinka: [], koktel: [], rum: [] };
    this.pendingHoverCoords = null;

    // Hatótáv gyűrű a kijelölt / előnézeti toronyhoz
    this.rangeCircle = new THREE.Mesh(
      new THREE.RingGeometry(0.94, 1.0, 48),
      new THREE.MeshBasicMaterial({
        color: 0xffd25a,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      })
    );
    this.rangeCircle.rotation.x = -Math.PI / 2;
    this.rangeCircle.position.y = 0.15;
    this.rangeCircle.visible = false;
    this.scene.add(this.rangeCircle);

    this.rangeFill = new THREE.Mesh(
      new THREE.CircleGeometry(0.95, 48),
      new THREE.MeshBasicMaterial({
        color: 0xffd25a,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      })
    );
    this.rangeFill.rotation.x = -Math.PI / 2;
    this.rangeFill.position.y = 0.14;
    this.rangeFill.visible = false;
    this.scene.add(this.rangeFill);

    // Játék állapot
    this.mode = 'menu'; // 'menu' | 'playing' | 'gameover'
    this.paused = false;
    this.tutorialPaused = false;
    this.tutorialGuestNotified = false;
    this.speedMultiplier = 1;
    this.tavernHp = 20;
    this.maxTavernHp = 20;
    this.gold = 220;
    this.wave = 0;
    this.waveActive = false;
    this.waveQueue = [];
    this.waveTimer = 0;
    this.waveLeaks = 0;
    this.currentWaveSpec = null;
    this.nextWaveSpec = generateWave(1);
    this.servedCount = 0;
    this.runHirnevEarned = 0;

    this.towers = [];
    this.guests = [];
    this.projectiles = [];
    this.barrels = [];
    this.nextGuestId = 1;

    this.selectedBuildType = null;
    this.selectedTower = null;
    this.hoveredPad = null;

    // Aktív képesség újratöltési idők
    this.abilityCooldowns = {
      hazAjandeka: 0,
      zaroraKolomp: 0,
      oriashordo: 0,
    };
    this.bellSwingTimer = 0;

    // Útvonal adatok
    this.waypoints = [];
    this.segmentLengths = [];
    this.totalPathLength = 1;

    // Input állapot
    this.keys = {};
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.isDragging = false;
    this.dragMoved = false;
    this.dragStart = { x: 0, y: 0 };
    this.lastDrag = { x: 0, y: 0 };

    // Szobák inicializálása a perzisztens mentés alapján
    this.applyRoomUnlocks(true);
    this.bindEvents();

    // Animációs ciklus
    this.lastTime = performance.now();
    this.elapsed = 0;
    this.emberAcc = 0;
    this._loop = this.loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  // Szobák feloldásának alkalmazása (ajtók kinyitása, kordon eltávolítása, útvonal bővítése, padok aktiválása)
  applyRoomUnlocks(instant = false) {
    const bonuses = this.storage.getBonuses();
    const cellarOpen = bonuses.unlockCellar;
    const vipOpen = bonuses.unlockVip;

    // Ajtók és kordonok
    for (const d of this.env.cellarDoors) {
      d.ropeGroup.visible = !cellarOpen;
      d.leftPivot.rotation.y = cellarOpen ? -1.45 : 0;
      d.rightPivot.rotation.y = cellarOpen ? 1.45 : 0;
    }
    for (const d of this.env.vipDoors) {
      d.ropeGroup.visible = !vipOpen;
      d.leftPivot.rotation.y = vipOpen ? 1.45 : 0;
      d.rightPivot.rotation.y = vipOpen ? -1.45 : 0;
    }

    if (this.env.cellarVeil) this.env.cellarVeil.visible = !cellarOpen;
    if (this.env.vipVeil) this.env.vipVeil.visible = !vipOpen;
    if (this.env.cellarBorder) this.env.cellarBorder.visible = !cellarOpen;
    if (this.env.vipBorder) this.env.vipBorder.visible = !vipOpen;

    if (!instant && cellarOpen && !this._wasCellarOpen) {
      this.particles.burstCelebration(new THREE.Vector3(-11, 1.2, -5.2));
      this.particles.burstCelebration(new THREE.Vector3(-16.5, 1.0, 0));
    }
    if (!instant && vipOpen && !this._wasVipOpen) {
      this.particles.burstCelebration(new THREE.Vector3(11, 1.2, -3.8));
      this.particles.burstCelebration(new THREE.Vector3(16.5, 1.0, 0));
    }
    this._wasCellarOpen = cellarOpen;
    this._wasVipOpen = vipOpen;

    // Padok engedélyezése + gyors raycast lista frissítése
    this.unlockedHitColliders.length = 0;
    for (const pad of this.pads) {
      pad.unlocked =
        pad.room === 'main' ||
        (pad.room === 'cellar' && cellarOpen) ||
        (pad.room === 'vip' && vipOpen);
      pad.mesh.visible = pad.unlocked;
      if (pad.unlocked) {
        this.unlockedHitColliders.push(pad.mesh.userData.hitCollider);
      }
    }

    // Útvonal újratervezése (ha épp nincs aktív hullám, vagy induláskor)
    if (instant || !this.waveActive) {
      this.waypoints = buildPathWaypoints(cellarOpen, vipOpen);
      this.computePathMetrics();
      rebuildCobblestonePath(this.env.pathGroup, this.waypoints);
    }
  }

  computePathMetrics() {
    this.segmentLengths = [];
    let total = 0;
    for (let i = 0; i < this.waypoints.length - 1; i++) {
      const a = this.waypoints[i];
      const b = this.waypoints[i + 1];
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      this.segmentLengths.push(len);
      total += len;
    }
    this.totalPathLength = Math.max(1, total);
  }

  samplePath(distance) {
    const d = Math.max(0, Math.min(this.totalPathLength, distance));
    let acc = 0;
    for (let i = 0; i < this.segmentLengths.length; i++) {
      const segLen = this.segmentLengths[i];
      if (acc + segLen >= d || i === this.segmentLengths.length - 1) {
        const t = segLen > 0.0001 ? (d - acc) / segLen : 0;
        const a = this.waypoints[i];
        const b = this.waypoints[i + 1];
        const x = a.x + (b.x - a.x) * t;
        const z = a.z + (b.z - a.z) * t;
        const angle = Math.atan2(b.x - a.x, b.z - a.z);
        return { x, z, angle };
      }
      acc += segLen;
    }
    const last = this.waypoints[this.waypoints.length - 1];
    return { x: last.x, z: last.z, angle: 0 };
  }

  // Új roguelike menet indítása
  startNewRun() {
    // Előző entitások törlése
    for (const t of this.towers) {
      this.scene.remove(t.mesh);
    }
    for (const pad of this.pads) {
      pad.tower = null;
    }
    for (const g of this.guests) {
      this.scene.remove(g.mesh);
    }
    for (const p of this.projectiles) {
      this.releaseProjectileMesh(p.drinkType, p.mesh);
    }
    for (const b of this.barrels) {
      this.scene.remove(b.mesh);
    }

    this.towers = [];
    this.guests = [];
    this.projectiles = [];
    this.barrels = [];

    const bonuses = this.storage.getBonuses();
    this.mode = 'playing';
    this.paused = false;
    this.tutorialPaused = false;
    this.tutorialGuestNotified = false;
    this.speedMultiplier = 1;
    this.tavernHp = 20;
    this.maxTavernHp = 20;
    this.gold = bonuses.startingGold;
    this.wave = 0;
    this.waveActive = false;
    this.waveQueue = [];
    this.waveLeaks = 0;
    this.currentWaveSpec = null;
    this.nextWaveSpec = generateWave(1);
    this.servedCount = 0;
    this.runHirnevEarned = 0;
    this.selectedBuildType = null;
    this.selectedTower = null;
    this.abilityCooldowns = { hazAjandeka: 0, zaroraKolomp: 0, oriashordo: 0 };

    this.applyRoomUnlocks(true);
    this.hideRange();
    this.targetCamTarget.set(0, 0.2, 0.2);
    this.targetCamZoom = bonuses.unlockCellar || bonuses.unlockVip ? 32 : 28;

    this.cb.onStateChange();
    this.cb.onSelectTower(null);
    this.cb.onSelectBuild(null);
    this.cb.onTutorialEvent?.('run_start');
  }

  // Következő hullám elindítása
  startNextWave() {
    if (this.mode !== 'playing' || this.waveActive) return;
    this.applyRoomUnlocks(true);

    this.wave += 1;
    this.currentWaveSpec = this.nextWaveSpec || generateWave(this.wave);
    this.nextWaveSpec = generateWave(this.wave + 1);
    this.waveQueue = this.currentWaveSpec.spawns.map((s) => ({ ...s }));
    this.waveTimer = 0;
    this.waveLeaks = 0;
    this.waveActive = true;

    this.sfx.playWaveStart(this.currentWaveSpec.isBossWave);
    if (this.currentWaveSpec.isBossWave) {
      this.cb.onBanner(`Hullám ${this.wave} — FŐELLENSÉG: Kocsmatöltelék Bajnok!`, 'boss');
    } else {
      this.cb.onBanner(`Hullám ${this.wave} elindult!`, 'normal');
    }
    this.cb.onStateChange();
    this.cb.onTutorialEvent?.('wave_started', this.wave);
  }

  selectBuildType(typeId) {
    if (this.mode !== 'playing') return;
    if (typeId && !this.storage.isTowerUnlocked(typeId)) return;
    if (this.selectedBuildType === typeId) {
      this.selectedBuildType = null;
    } else {
      this.selectedBuildType = typeId;
      this.selectedTower = null;
      this.cb.onSelectTower(null);
    }
    this.hideRange();
    this.cb.onSelectBuild(this.selectedBuildType);
    if (this.selectedBuildType) {
      this.cb.onTutorialEvent?.('build_selected', this.selectedBuildType);
    }
  }

  selectTower(tower) {
    this.selectedTower = tower;
    if (tower) {
      this.selectedBuildType = null;
      this.cb.onSelectBuild(null);
      this.showRange(tower.pad.x, tower.pad.z, this.getTowerRange(tower));
    } else {
      this.hideRange();
    }
    this.cb.onSelectTower(tower);
  }

  showRange(x, z, radius) {
    this.rangeCircle.position.set(x, 0.16, z);
    this.rangeCircle.scale.setScalar(radius);
    this.rangeCircle.visible = true;

    this.rangeFill.position.set(x, 0.14, z);
    this.rangeFill.scale.setScalar(radius);
    this.rangeFill.visible = true;
  }

  hideRange() {
    this.rangeCircle.visible = false;
    this.rangeFill.visible = false;
  }

  getTowerRange(tower) {
    const spec = TOWERS[tower.typeId];
    return spec.range * (1 + (tower.level - 1) * 0.12);
  }

  getTowerStats(tower) {
    const spec = TOWERS[tower.typeId];
    const lvl = tower.level;
    const bonuses = this.storage.getBonuses();

    if (spec.kind === 'turret') {
      const potency = bonuses.drinkPotency[spec.drinkType] || 1;
      const lvlMult = 1 + (lvl - 1) * 0.35;
      return {
        range: this.getTowerRange(tower),
        fireRate: spec.fireRate * (1 + (lvl - 1) * 0.14),
        toleranceDamage: spec.toleranceDamage * lvlMult * potency,
        intoxicationDamage: spec.intoxicationDamage * lvlMult * potency,
        splashRadius: spec.splashRadius ? spec.splashRadius * (1 + (lvl - 1) * 0.12) : 0,
      };
    }

    if (tower.typeId === 'rendeles') {
      return {
        range: this.getTowerRange(tower),
        scanBonus: 1 + (lvl - 1) * 0.12, // +12% / +24% kiszolgálás bónusz a beolvasott vendégekre
      };
    }

    return {
      range: this.getTowerRange(tower),
      maxTargets: spec.maxTargets,
      holdDuration: spec.holdDuration + (lvl - 1) * 0.65,
      reengageCooldown: Math.max(4.5, spec.reengageCooldown - (lvl - 1) * 0.7),
    };
  }

  getUpgradeCost(tower) {
    if (tower.level >= 3) return null;
    if (tower.level >= this.storage.getMaxTowerLevel(tower.typeId)) return null;
    const spec = TOWERS[tower.typeId];
    return Math.round(spec.upgradeBaseCost * Math.pow(1.65, tower.level - 1));
  }

  getUpgradeStatus(tower) {
    if (tower.level >= 3) {
      return { status: 'max', cost: null };
    }
    const maxUnlocked = this.storage.getMaxTowerLevel(tower.typeId);
    if (tower.level >= maxUnlocked) {
      let reqSkillName = 'Képességfa fejlesztés';
      if (tower.typeId === 'sorcsap') {
        reqSkillName = tower.level === 1 ? 'Sörágyú 2. szint' : 'Sörágyú 3. szint (MAX)';
      } else if (tower.typeId === 'koktel') {
        reqSkillName = tower.level === 1 ? 'Koktélágyú 2. szint' : 'Koktélágyú 3. szint (MAX)';
      }
      return {
        status: 'locked',
        cost: null,
        reqSkillName,
      };
    }
    return {
      status: 'ok',
      cost: this.getUpgradeCost(tower),
    };
  }

  getSellValue(tower) {
    return Math.round(tower.totalSpent * 0.7);
  }

  placeTowerOnPad(pad, typeId) {
    const spec = TOWERS[typeId];
    if (!spec || !this.storage.isTowerUnlocked(typeId) || !pad.unlocked || pad.tower) return false;
    if (this.gold < spec.cost) {
      this.cb.onFloatingText(pad.x, 1.4, pad.z, 'Nincs elég Arany!', 'warn');
      return false;
    }

    this.gold -= spec.cost;
    const mesh = createTowerMesh(typeId, 1);
    mesh.position.set(pad.x, 0.1, pad.z);
    this.scene.add(mesh);

    const tower = {
      id: `tw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      typeId,
      kind: spec.kind,
      pad,
      mesh,
      level: 1,
      totalSpent: spec.cost,
      cooldown: 0.1,
      reloadAnim: 0, // >0: csapóajtó nyitási animáció folyamatban
      reloadDuration: 0.52,
      armAnim: 0,
      scanTimer: 0,
      heldGuests: [],
    };

    pad.tower = tower;
    this.towers.push(tower);
    this.sfx.playBuild();
    this.particles.burstDrinkSplash(new THREE.Vector3(pad.x, 0.5, pad.z), 0xffd25a, 7);

    this.selectedBuildType = null;
    this.cb.onSelectBuild(null);
    this.selectTower(tower);
    this.cb.onStateChange();
    this.cb.onTutorialEvent?.('tower_placed', tower);
    return true;
  }

  upgradeSelectedTower() {
    const tower = this.selectedTower;
    if (!tower) return false;
    const cost = this.getUpgradeCost(tower);
    if (cost === null || this.gold < cost) return false;

    this.gold -= cost;
    tower.level += 1;
    tower.totalSpent += cost;

    if (tower.typeId === 'sorcsap' || tower.typeId === 'koktel') {
      // A Sörágyú és a Koktélágyú 3D modellje látványosan átalakul 2. és 3. szintre!
      const prevRotY = tower.mesh.userData.head ? tower.mesh.userData.head.rotation.y : 0;
      this.scene.remove(tower.mesh);
      const nextMesh = createTowerMesh(tower.typeId, tower.level);
      nextMesh.position.set(tower.pad.x, 0.1, tower.pad.z);
      if (nextMesh.userData.head) nextMesh.userData.head.rotation.y = prevRotY;
      this.scene.add(nextMesh);
      tower.mesh = nextMesh;
    } else {
      // Vizuális fejlesztés más tornyokhoz: fényesebb arany gyűrű és enyhe méretnövekedés
      const trim = tower.mesh.userData.trimRing;
      if (trim) {
        trim.material.color.setHex(tower.level === 2 ? 0xdca83b : 0xffe066);
        trim.material.emissive.setHex(tower.level === 2 ? 0x4a3105 : 0x7a5108);
        trim.material.emissiveIntensity = 0.45;
      }
      tower.mesh.scale.setScalar(1 + (tower.level - 1) * 0.06);
    }

    this.sfx.playUpgrade();
    this.particles.burstCelebration(new THREE.Vector3(tower.pad.x, 0.5, tower.pad.z));
    this.cb.onFloatingText(tower.pad.x, 1.9, tower.pad.z, `Fejlesztve (Szint ${tower.level})!`, 'gold');

    this.showRange(tower.pad.x, tower.pad.z, this.getTowerRange(tower));
    this.cb.onSelectTower(tower);
    this.cb.onStateChange();
    return true;
  }

  sellSelectedTower() {
    const tower = this.selectedTower;
    if (!tower) return false;
    const refund = this.getSellValue(tower);
    this.gold += refund;

    // Esetlegesen feltartott vendégek elengedése
    for (const g of tower.heldGuests) {
      if (g.distractedBy === tower) {
        g.distractedBy = null;
        g.distractTimer = 0;
      }
    }

    this.scene.remove(tower.mesh);
    tower.pad.tower = null;
    this.towers = this.towers.filter((t) => t !== tower);

    this.sfx.playCoinChime();
    this.cb.onFloatingText(tower.pad.x, 1.6, tower.pad.z, `+${refund} Arany`, 'gold');
    this.selectTower(null);
    this.cb.onStateChange();
    return true;
  }

  // --- AKTÍV CSAPOS KÉPESSÉGEK (3 DB) ---
  triggerAbility(abilityId) {
    if (this.mode !== 'playing' || this.paused) return false;
    const spec = ABILITIES[abilityId];
    if (!spec) return false;
    if (this.abilityCooldowns[abilityId] > 0) return false;

    const bonuses = this.storage.getBonuses();
    const cd = spec.cooldown * bonuses.cooldownMultiplier;

    if (abilityId === 'hazAjandeka') {
      const turrets = this.towers.filter((t) => t.kind === 'turret');
      const activeGuests = this.guests.filter((g) => g.state === 'walking');
      if (turrets.length === 0) {
        this.cb.onBanner('Nincs lerakott italtorony a sortűzhöz!', 'warn');
        return false;
      }
      if (activeGuests.length === 0) {
        this.cb.onBanner('Nincs vendég a kocsmában a sortűzhöz!', 'warn');
        return false;
      }
      this.abilityCooldowns[abilityId] = cd;
      this.sfx.playHouseSpecial();
      this.cb.onBanner('A ház ajándéka! Ingyenes sortűz!', 'gold');

      for (const t of turrets) {
        this.particles.spawnRing(new THREE.Vector3(t.pad.x, 0, t.pad.z), 0xffd25a, 2.4, 0.55);
        // Legelőrébb járó célpont a kibővített hatótávban (vagy bárhol a kocsmában!)
        let target = this.findBestTarget(t, this.getTowerRange(t) * 1.65);
        if (!target && activeGuests.length > 0) {
          target = activeGuests.reduce((best, g) => (g.pathDist > best.pathDist ? g : best), activeGuests[0]);
        }
        if (target) {
          this.fireTurret(t, target, true);
        }
      }
      this.cb.onStateChange();
      return true;
    }

    if (abilityId === 'zaroraKolomp') {
      this.abilityCooldowns[abilityId] = cd;
      this.bellSwingTimer = 1.6;
      this.sfx.playBellRing();
      this.particles.spawnRing(new THREE.Vector3(2.5, 0, 6.4), 0xffd740, 12, 0.75);
      this.cb.onBanner('Záróra-kolomp! A vendégek hátratántorodtak!', 'gold');

      const candidates = this.guests
        .filter((g) => g.state === 'walking')
        .sort((a, b) => b.pathDist - a.pathDist)
        .slice(0, spec.maxAffected);

      for (const g of candidates) {
        const kb = g.isBoss ? spec.knockbackDistance * 0.45 : spec.knockbackDistance;
        g.pathDist = Math.max(0.5, g.pathDist - kb);
        g.staggerTimer = Math.max(g.staggerTimer, g.isBoss ? 1.1 : spec.staggerDuration);
        g.distractedBy = null;
        g.distractTimer = 0;
        const pos = this.samplePath(g.pathDist);
        g.mesh.position.set(pos.x, 0, pos.z);
        this.particles.burstDrinkSplash(g.mesh.position, 0xffd740, 6);
        this.cb.onFloatingText(pos.x, 2.0, pos.z, 'Hátralökve!', 'info');
      }
      this.cb.onStateChange();
      return true;
    }

    if (abilityId === 'oriashordo') {
      this.abilityCooldowns[abilityId] = cd;
      this.sfx.playBarrelRumble();
      this.cb.onBanner('Óriáshordó gurítás!', 'gold');

      const mesh = createGiantBarrelMesh();
      const start = this.samplePath(this.totalPathLength);
      mesh.position.set(start.x, 0, start.z);
      mesh.rotation.y = start.angle + Math.PI;
      this.scene.add(mesh);

      this.barrels.push({
        mesh,
        pathDist: this.totalPathLength,
        speed: spec.speed,
        hitIds: new Set(),
        dustAcc: 0,
      });
      this.cb.onStateChange();
      return true;
    }

    return false;
  }

  // Vendég létrehozása
  spawnGuest(spawnEntry) {
    const spec = GUEST_TYPES[spawnEntry.type];
    const mesh = createGuestMesh(spawnEntry.type);
    mesh.scale.setScalar(spec.scale);
    const start = this.samplePath(0);
    mesh.position.set(start.x, 0, start.z);
    mesh.rotation.y = start.angle;
    this.scene.add(mesh);

    const maxTol = Math.round(spec.tolerance * spawnEntry.tolMult * 10) / 10;
    const maxIntox = Math.round(spec.intoxicationMax * spawnEntry.intoxMult);

    const guest = {
      id: this.nextGuestId++,
      type: spawnEntry.type,
      name: spec.name,
      weakness: spec.weakness,
      weaknessRevealed: false,
      scanBonus: 1,
      tolerance: maxTol,
      maxTolerance: maxTol,
      intoxication: 0,
      maxIntoxication: maxIntox,
      baseSpeed: spec.speed,
      goldReward: spec.goldReward,
      hirnevBonus: spec.hirnevBonus || 0,
      tavernDamage: spec.tavernDamage,
      goldSteal: spec.goldSteal || 0,
      isTaxCollector: !!spec.isTaxCollector,
      isBoss: !!spec.isBoss,
      pathDist: 0,
      mesh,
      state: 'walking', // 'walking' | 'celebrating'
      celebrateTimer: 0,
      exitDir: new THREE.Vector3((Math.random() - 0.5) * 2, 0, -1).normalize(),
      walkPhase: Math.random() * Math.PI * 2,
      slowTimer: 0,
      slowFactor: 1,
      staggerTimer: 0,
      distractedBy: null,
      distractTimer: 0,
      distractCooldown: 0,
    };

    this.guests.push(guest);
  }

  // Célpont választás (legelőrébb lévő vendég a hatótávon belül; ha fel van fedve a gyengesége és egyezik a toronnyal, előnyben részesíti!)
  findBestTarget(tower, range) {
    const spec = TOWERS[tower.typeId];
    let best = null;
    let bestScore = -Infinity;
    for (const g of this.guests) {
      if (g.state !== 'walking') continue;
      const dist = Math.hypot(g.mesh.position.x - tower.pad.x, g.mesh.position.z - tower.pad.z);
      if (dist > range) continue;
      let score = g.pathDist;
      if (g.weaknessRevealed && g.weakness === spec.drinkType) {
        score += 100; // Okos célzás a felderített gyengeségre!
      }
      if (score > bestScore) {
        bestScore = score;
        best = g;
      }
    }
    return best;
  }

  fireTurret(tower, target, isFreeVolley = false) {
    const spec = TOWERS[tower.typeId];
    const stats = this.getTowerStats(tower);

    // Torony elfordítása a célpont felé + Sörhabos torkolattűz a Sörágyúnál!
    const head = tower.mesh.userData.head;
    let aimAngle = 0;
    if (head) {
      const dx = target.mesh.position.x - tower.pad.x;
      const dz = target.mesh.position.z - tower.pad.z;
      aimAngle = Math.atan2(dx, dz);
      head.rotation.y = aimAngle;
    }

    if (tower.typeId === 'sorcsap') {
      this.particles.burstFoamMuzzle(
        tower.pad.x,
        tower.level >= 3 ? 0.96 : 0.84,
        tower.pad.z,
        aimAngle,
        tower.level >= 3
      );
    }

    // Csapóajtó újratöltési animáció elindítása
    tower.reloadAnim = tower.reloadDuration;
    tower.armAnim = 0.25;
    this.sfx.playMugClink(spec.drinkType);
    if (!isFreeVolley) {
      setTimeout(() => this.sfx.playTrapdoorPop(), 90);
    }

    // Lövedék kivétele a poolból (zéró új geometria-allokáció)
    const pMesh = this.acquireProjectileMesh(spec.drinkType);
    const startPos = new THREE.Vector3(tower.pad.x, 1.35, tower.pad.z);
    pMesh.position.copy(startPos);
    pMesh.rotation.set(0, 0, 0);
    pMesh.visible = true;

    const endPos = target.mesh.position.clone().add(new THREE.Vector3(0, 1.1, 0));
    const dist = startPos.distanceTo(endPos);
    const travelTime = Math.max(0.14, dist / spec.projectileSpeed);

    this.projectiles.push({
      mesh: pMesh,
      drinkType: spec.drinkType,
      target,
      startPos,
      lastTargetPos: endPos,
      elapsed: 0,
      duration: travelTime,
      arcHeight: spec.arcHeight || 0.75,
      toleranceDamage: stats.toleranceDamage,
      intoxicationDamage: stats.intoxicationDamage,
      splashRadius: stats.splashRadius,
    });
  }

  // Ital hatásának alkalmazása a Tűréshatár -> Kiszolgáltság / Gyengeség szabály szerint
  applyDrinkHit(guest, drinkType, tolDmg, intoxDmg) {
    if (guest.state !== 'walking') return;

    const isWeakness = guest.weakness === drinkType;
    const mult = guest.scanBonus || 1;

    if (isWeakness) {
      // GYENGESÉG: azonnal átlépi a Tűréshatár pajzsot, az első találattól tölti a Kiszolgáltságot!
      const gain = intoxDmg * 1.25 * mult;
      guest.intoxication = Math.min(guest.maxIntoxication, guest.intoxication + gain);
      const pctGain = Math.max(1, Math.round((gain / guest.maxIntoxication) * 100));
      this.cb.onFloatingText(
        guest.mesh.position.x,
        2.1,
        guest.mesh.position.z,
        `Gyengeség! +${pctGain}%`,
        'weakness'
      );
    } else if (guest.tolerance > 0) {
      // Nem gyengeség: először a Tűréshatár pajzsot bontja
      const prevTol = guest.tolerance;
      guest.tolerance = Math.max(0, guest.tolerance - tolDmg);
      if (guest.tolerance <= 0 && prevTol > 0) {
        this.triggerShieldShatter(guest);
        // Maradék többlet átcsordulása
        const overflow = Math.max(0, (tolDmg - prevTol) / Math.max(0.01, tolDmg));
        if (overflow > 0) {
          guest.intoxication = Math.min(guest.maxIntoxication, guest.intoxication + intoxDmg * overflow * mult);
        }
      }
    } else {
      // Tűréshatár 0 -> minden ital teljes hatékonysággal tölti a Kiszolgáltságot!
      guest.intoxication = Math.min(guest.maxIntoxication, guest.intoxication + intoxDmg * mult);
    }

    if (guest.intoxication >= guest.maxIntoxication) {
      this.serveGuestComplete(guest);
    }
  }

  triggerShieldShatter(guest) {
    guest.shieldJustBroke = true;
    this.sfx.playShieldBreak();
    this.particles.burstShieldShatter(guest.mesh.position);
    this.cb.onFloatingText(
      guest.mesh.position.x,
      2.3,
      guest.mesh.position.z,
      'Pajzs megtört!',
      'shatter'
    );
  }

  serveGuestComplete(guest) {
    if (guest.state !== 'walking') return;
    guest.state = 'celebrating';
    guest.celebrateTimer = 1.65;
    guest.distractedBy = null;
    guest.distractTimer = 0;

    this.servedCount += 1;
    this.gold += guest.goldReward;
    this.sfx.playCoinChime();
    this.particles.burstCelebration(guest.mesh.position);

    if (guest.isTaxCollector) {
      this.cb.onFloatingText(
        guest.mesh.position.x,
        2.3,
        guest.mesh.position.z,
        `Elfelejtette az adót! +${guest.goldReward} Arany`,
        'gold'
      );
    } else if (guest.isBoss) {
      this.storage.addHirnev(guest.hirnevBonus);
      this.runHirnevEarned += guest.hirnevBonus;
      this.cb.onFloatingText(
        guest.mesh.position.x,
        2.6,
        guest.mesh.position.z,
        `Bajnok kiszolgálva! +${guest.goldReward} Arany, +${guest.hirnevBonus} Hírnév`,
        'gold'
      );
    } else {
      this.cb.onFloatingText(
        guest.mesh.position.x,
        2.15,
        guest.mesh.position.z,
        `+${guest.goldReward} Arany`,
        'gold'
      );
    }
    this.cb.onStateChange();
  }

  guestReachedBar(guest) {
    this.scene.remove(guest.mesh);
    guest.state = 'removed';
    this.waveLeaks += 1;
    this.sfx.playLeakWarn();

    if (guest.isTaxCollector) {
      const stolen = Math.min(this.gold, guest.goldSteal);
      this.gold -= stolen;
      this.cb.onFloatingText(
        2.5,
        2.2,
        6.2,
        stolen > 0 ? `-${stolen} Arany! (Adóbehajtó)` : 'Adóbehajtó elment!',
        'danger'
      );
    } else {
      this.tavernHp = Math.max(0, this.tavernHp - guest.tavernDamage);
      this.cb.onFloatingText(2.5, 2.2, 6.2, `-${guest.tavernDamage} Kocsma Élet!`, 'danger');
      if (this.tavernHp <= 0) {
        this.triggerGameOver();
      }
    }
    this.cb.onStateChange();
  }

  triggerGameOver() {
    this.mode = 'gameover';
    this.waveActive = false;
    this.storage.recordRunStats(Math.max(0, this.wave - 1), this.servedCount);
    this.cb.onGameOver({
      wave: this.wave,
      served: this.servedCount,
      hirnevEarned: this.runHirnevEarned,
    });
  }

  finishWave() {
    this.waveActive = false;
    const spec = this.currentWaveSpec;
    const perfect = this.waveLeaks === 0;
    const earned = spec.hirnevBase + (perfect ? spec.hirnevPerfectBonus : 0);
    this.storage.addHirnev(earned);
    this.runHirnevEarned += earned;
    this.sfx.playUpgrade();

    if (perfect) {
      this.cb.onBanner(
        `Hullám ${this.wave} hibátlanul teljesítve! +${earned} Hírnév (Tökéletes bónusz!)`,
        'gold'
      );
    } else {
      this.cb.onBanner(`Hullám ${this.wave} teljesítve! +${earned} Hírnév`, 'normal');
    }
    this.applyRoomUnlocks(true);
    this.cb.onStateChange();
    this.cb.onTutorialEvent?.('wave_cleared', this.wave);
  }

  setTutorialPause(flag) {
    this.tutorialPaused = !!flag;
  }

  getRecommendedTutorialPad() {
    return (
      this.pads.find((p) => p.id === 'main_1' && !p.tower) ||
      this.pads.find((p) => p.id === 'main_2' && !p.tower) ||
      this.pads.find((p) => p.unlocked && !p.tower) ||
      null
    );
  }

  getActiveTutorialGuest() {
    return this.guests.find((g) => g.state === 'walking') || null;
  }

  // --- FŐ FRISSÍTÉSI CIKLUS ---
  loop(now) {
    requestAnimationFrame(this._loop);
    const rawDt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.elapsed += rawDt;

    this.updateCamera(rawDt);
    this.processPendingHover();
    this.updateEnvironmentFX(rawDt);

    const simDt =
      this.mode === 'playing' && !this.paused && !this.tutorialPaused ? rawDt * this.speedMultiplier : 0;
    if (simDt > 0) {
      this.updateAbilities(simDt);
      this.updateWaveSpawner(simDt);
      this.updateTowers(simDt);
      this.updateProjectiles(simDt);
      this.updateBarrels(simDt);
      this.updateGuests(simDt);
    }

    this.particles.update(simDt > 0 ? simDt : rawDt * 0.45);
    this.renderer.render(this.scene, this.camera);

    // Lebegő vendég-sávok, világ-UI (körmenü, bejárati hullámjelző, szobajelzők) és tutorial vetítése
    this.updateFloatingBars();
    this.cb.onWorldOverlayTick?.();
    this.cb.onTutorialTick?.();
  }

  updateEnvironmentFX(dt) {
    // Kandalló lángjainak pislákolása és parázs
    if (this.env.fireplace) {
      const fp = this.env.fireplace;
      fp.flames.forEach((f, idx) => {
        const flick = 0.82 + 0.28 * Math.sin(this.elapsed * (11 + idx * 3.1) + idx * 1.7);
        f.mesh.scale.set(0.9 + flick * 0.14, flick, 0.9 + flick * 0.14);
        f.mesh.position.y = f.baseY + (flick - 1) * 0.18;
      });
      fp.light.intensity = 8.4 + Math.sin(this.elapsed * 13.7) * 0.95 + Math.cos(this.elapsed * 21.3) * 0.55;
      if (fp.hearthGlow) {
        fp.hearthGlow.material.opacity = 0.14 + Math.sin(this.elapsed * 9.2) * 0.035;
      }

      this.emberAcc += dt;
      if (this.emberAcc > 0.22) {
        this.emberAcc = 0;
        this.particles.spawnFireEmber(fp.emberOrigin, 0.75, 2.2);
      }
    }

    // Fáklyák lobogása
    for (let i = 0; i < this.env.torches.length; i++) {
      const t = this.env.torches[i];
      const s = 0.85 + 0.22 * Math.sin(this.elapsed * 14 + i * 2.1);
      t.flame.scale.set(0.95, s, 0.95);
      if (t.glow) {
        t.glow.scale.setScalar(0.9 + s * 0.14);
      }
    }

    // Lágyan felszálló kéményfüst animáció (zéró allokáció)
    if (this.env.smokePuffs) {
      for (let i = 0; i < this.env.smokePuffs.length; i++) {
        const sp = this.env.smokePuffs[i];
        const t = (this.elapsed * 0.22 + sp.phase) % 1;
        sp.mesh.position.set(
          Math.sin(t * 5 + i) * 0.35 + t * 0.85,
          4.75 + t * 3.4,
          -8.45 - t * 0.5
        );
        const sc = 0.55 + Math.sin(t * Math.PI) * 1.15;
        sp.mesh.scale.setScalar(sc);
        sp.mesh.rotation.y += dt * 0.6;
      }
    }

    // Záróra-kolomp lengése
    if (this.bellSwingTimer > 0 && this.env.bar) {
      this.bellSwingTimer = Math.max(0, this.bellSwingTimer - dt);
      this.env.bar.bellPivot.rotation.z =
        Math.sin(this.bellSwingTimer * 18) * 0.65 * Math.min(1, this.bellSwingTimer);
    } else if (this.env.bar) {
      this.env.bar.bellPivot.rotation.z *= 0.9;
    }

    // Üres padok enyhe pulzálása építési módban
    for (const pad of this.pads) {
      if (!pad.unlocked) continue;
      const ring = pad.mesh.userData.glowRing;
      if (pad.tower) {
        ring.material.opacity = this.selectedTower === pad.tower ? 0.95 : 0.08;
        ring.material.color.setHex(0xffd25a);
      } else if (this.selectedBuildType) {
        const isHov = this.hoveredPad === pad;
        ring.material.opacity = isHov ? 0.95 : 0.48 + 0.22 * Math.sin(this.elapsed * 5);
        ring.material.color.setHex(isHov ? 0x6ef28b : 0xffd25a);
      } else {
        ring.material.opacity = 0.18;
        ring.material.color.setHex(0xd4a456);
      }
    }
  }

  updateAbilities(dt) {
    let changed = false;
    for (const key of Object.keys(this.abilityCooldowns)) {
      if (this.abilityCooldowns[key] > 0) {
        this.abilityCooldowns[key] = Math.max(0, this.abilityCooldowns[key] - dt);
        changed = true;
      }
    }
    if (changed) {
      this.cb.onAbilityTick(this.abilityCooldowns);
    }
  }

  updateWaveSpawner(dt) {
    if (!this.waveActive) return;
    this.waveTimer += dt;

    while (this.waveQueue.length > 0 && this.waveQueue[0].delay <= this.waveTimer) {
      const entry = this.waveQueue.shift();
      this.spawnGuest(entry);
    }

    if (this.waveQueue.length === 0) {
      const remaining = this.guests.some((g) => g.state === 'walking');
      if (!remaining) {
        this.finishWave();
      }
    }
  }

  updateTowers(dt) {
    for (const tower of this.towers) {
      const stats = this.getTowerStats(tower);

      if (tower.kind === 'turret') {
        // Csapóajtó mechanikus újratöltési animáció
        const td = tower.mesh.userData.trapdoorPivot;
        const prop = tower.mesh.userData.reloadProp;
        if (tower.reloadAnim > 0) {
          tower.reloadAnim = Math.max(0, tower.reloadAnim - dt);
          const p = 1 - tower.reloadAnim / tower.reloadDuration; // 0 -> 1
          // 0..0.35: nyitás, 0.35..0.7: ital felemelése, 0.7..1.0: lecsukás
          let openRatio = 0;
          if (p < 0.3) openRatio = p / 0.3;
          else if (p < 0.72) openRatio = 1;
          else openRatio = (1 - p) / 0.28;

          if (td) td.rotation.x = -openRatio * 1.48;
          if (prop) {
            prop.visible = p > 0.15 && p < 0.85;
            const lift = Math.sin(Math.min(1, Math.max(0, (p - 0.15) / 0.7)) * Math.PI);
            const baseY = tower.typeId === 'sorcsap' || tower.typeId === 'koktel' ? 0.02 : 0.48;
            prop.position.y = baseY + lift * 0.52;
            prop.rotation.y += dt * 5;
          }
        } else {
          if (td) td.rotation.x = 0;
          if (prop) prop.visible = false;
        }

        // Pálinkás katapult kar animáció
        if (tower.mesh.userData.arm) {
          if (tower.armAnim > 0) {
            tower.armAnim = Math.max(0, tower.armAnim - dt);
            const prog = 1 - tower.armAnim / 0.25;
            tower.mesh.userData.arm.rotation.x = Math.sin(prog * Math.PI) * 1.15;
          } else {
            tower.mesh.userData.arm.rotation.x = 0;
          }
        }

        // Tüzelés
        tower.cooldown -= dt;
        if (tower.cooldown <= 0) {
          const target = this.findBestTarget(tower, stats.range);
          if (target) {
            this.fireTurret(tower, target, false);
            tower.cooldown = 1 / stats.fireRate;
          }
        }
      } else if (tower.typeId === 'rendeles') {
        // Rendelésfelvevő pult: pulzáló kristály + vendégek beolvasása
        const orb = tower.mesh.userData.orb;
        if (orb) {
          orb.rotation.y += dt * 2.2;
          orb.position.y = 1.98 + Math.sin(this.elapsed * 3.5) * 0.08;
        }
        tower.scanTimer -= dt;
        if (tower.scanTimer <= 0) {
          tower.scanTimer = TOWERS.rendeles.scanInterval;
          let scannedAny = false;
          for (const g of this.guests) {
            if (g.state !== 'walking') continue;
            const dist = Math.hypot(g.mesh.position.x - tower.pad.x, g.mesh.position.z - tower.pad.z);
            if (dist <= stats.range) {
              g.scanBonus = Math.max(g.scanBonus, stats.scanBonus);
              if (!g.weaknessRevealed) {
                g.weaknessRevealed = true;
                scannedAny = true;
                const dName = DRINK_TYPES[g.weakness]?.name || '';
                this.cb.onFloatingText(
                  g.mesh.position.x,
                  2.25,
                  g.mesh.position.z,
                  `Gyengeség: ${dName}!`,
                  'info'
                );
              }
            }
          }
          if (scannedAny) {
            this.sfx.playScanPing();
            this.particles.spawnRing(new THREE.Vector3(tower.pad.x, 0, tower.pad.z), 0x52c8ff, stats.range, 0.55);
          }
        }
      } else if (tower.typeId === 'darts' || tower.typeId === 'biliard') {
        // Darts tábla (1 fő, 3.5 mp) és Biliárdasztal (2 fő, 5 mp)
        tower.heldGuests = tower.heldGuests.filter(
          (g) => g.state === 'walking' && g.distractedBy === tower && g.distractTimer > 0
        );

        if (tower.heldGuests.length < stats.maxTargets) {
          for (const g of this.guests) {
            if (tower.heldGuests.length >= stats.maxTargets) break;
            if (g.state !== 'walking' || g.distractedBy || g.distractCooldown > 0) continue;
            const dist = Math.hypot(g.mesh.position.x - tower.pad.x, g.mesh.position.z - tower.pad.z);
            if (dist <= stats.range) {
              const dur = g.isBoss ? stats.holdDuration * 0.45 : stats.holdDuration;
              g.distractedBy = tower;
              g.distractTimer = dur;
              g.distractCooldown = stats.reengageCooldown;
              tower.heldGuests.push(g);

              this.sfx.playDistract(tower.typeId);
              this.particles.spawnRing(
                new THREE.Vector3(tower.pad.x, 0, tower.pad.z),
                tower.typeId === 'biliard' ? 0x2ecc71 : 0xff6b6b,
                2.0,
                0.4
              );
              this.cb.onFloatingText(
                g.mesh.position.x,
                2.15,
                g.mesh.position.z,
                tower.typeId === 'biliard' ? 'Biliárdozik!' : 'Dartsozik!',
                'info'
              );
            }
          }
        }
      }
    }
  }

  updateProjectiles(dt) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.elapsed += dt;
      const t = Math.min(1, p.elapsed / p.duration);

      if (p.target && p.target.state === 'walking') {
        p.lastTargetPos.set(p.target.mesh.position.x, 1.05, p.target.mesh.position.z);
      }

      this._tmpVec.lerpVectors(p.startPos, p.lastTargetPos, t);
      this._tmpVec.y += Math.sin(t * Math.PI) * p.arcHeight;
      p.mesh.position.copy(this._tmpVec);
      p.mesh.rotation.x += dt * 10;
      p.mesh.rotation.z += dt * 7;

      if (t >= 1) {
        const dColor = DRINK_TYPES[p.drinkType]?.hex || 0xffcc44;
        this.particles.burstDrinkSplash(p.lastTargetPos, dColor, p.splashRadius > 0 ? 8 : 5);

        if (p.splashRadius > 0) {
          // Koktél AoE fröccsenés
          this.particles.spawnRing(p.lastTargetPos, dColor, p.splashRadius, 0.36);
          for (const g of this.guests) {
            if (g.state !== 'walking') continue;
            const d = Math.hypot(g.mesh.position.x - p.lastTargetPos.x, g.mesh.position.z - p.lastTargetPos.z);
            if (d <= p.splashRadius) {
              const factor = g === p.target ? 1 : 0.7;
              this.applyDrinkHit(g, p.drinkType, p.toleranceDamage * factor, p.intoxicationDamage * factor);
            }
          }
        } else if (p.target && p.target.state === 'walking') {
          this.applyDrinkHit(p.target, p.drinkType, p.toleranceDamage, p.intoxicationDamage);
        }

        this.releaseProjectileMesh(p.drinkType, p.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }

  updateBarrels(dt) {
    const spec = ABILITIES.oriashordo;
    for (let i = this.barrels.length - 1; i >= 0; i--) {
      const b = this.barrels[i];
      b.pathDist -= b.speed * dt;
      if (b.pathDist <= 0) {
        this.scene.remove(b.mesh);
        this.barrels.splice(i, 1);
        continue;
      }

      const sample = this.samplePath(b.pathDist);
      b.mesh.position.set(sample.x, 0, sample.z);
      b.mesh.rotation.y = sample.angle + Math.PI;
      b.mesh.userData.roller.rotation.x += dt * 9;

      b.dustAcc += dt;
      if (b.dustAcc > 0.09) {
        b.dustAcc = 0;
        this.particles.spawnDust(b.mesh.position);
      }

      // Ütközés a vendégekkel
      for (const g of this.guests) {
        if (g.state !== 'walking' || b.hitIds.has(g.id)) continue;
        const d = Math.hypot(g.mesh.position.x - sample.x, g.mesh.position.z - sample.z);
        if (d < 1.65) {
          b.hitIds.add(g.id);
          g.slowTimer = Math.max(g.slowTimer, spec.slowDuration);
          g.slowFactor = spec.slowFactor;
          // Hordó sebzi a tűréshatárt és egy kis kiszolgáltságot is ad
          const prevTol = g.tolerance;
          g.tolerance = Math.max(0, g.tolerance - spec.toleranceDamage);
          if (prevTol > 0 && g.tolerance <= 0) {
            this.triggerShieldShatter(g);
          }
          g.intoxication = Math.min(g.maxIntoxication, g.intoxication + spec.intoxicationDamage);
          this.particles.burstDrinkSplash(g.mesh.position, 0xd4a456, 8);
          this.cb.onFloatingText(g.mesh.position.x, 2.2, g.mesh.position.z, 'Hordó találat! Lassítva!', 'warn');
          if (g.intoxication >= g.maxIntoxication) {
            this.serveGuestComplete(g);
          }
        }
      }
    }
  }

  updateGuests(dt) {
    for (let i = this.guests.length - 1; i >= 0; i--) {
      const g = this.guests[i];
      const u = g.mesh.userData;

      if (g.state === 'removed') {
        this.guests.splice(i, 1);
        continue;
      }

      if (g.state === 'celebrating') {
        g.celebrateTimer -= dt;
        g.mesh.position.addScaledVector(g.exitDir, dt * 2.1);
        g.mesh.position.y = Math.abs(Math.sin(g.celebrateTimer * 10)) * 0.45;
        g.mesh.rotation.y += dt * 7.5;
        u.leftArm.rotation.x = -2.4;
        u.rightArm.rotation.x = -2.4;
        u.bodyPivot.rotation.z = Math.sin(g.celebrateTimer * 14) * 0.25;
        if (g.celebrateTimer < 0.45) {
          g.mesh.scale.setScalar(Math.max(0.01, (g.celebrateTimer / 0.45) * GUEST_TYPES[g.type].scale));
        }
        if (g.celebrateTimer <= 0) {
          this.scene.remove(g.mesh);
          this.guests.splice(i, 1);
        }
        continue;
      }

      // Időzítők
      if (g.slowTimer > 0) {
        g.slowTimer -= dt;
        if (g.slowTimer <= 0) g.slowFactor = 1;
      }
      if (g.staggerTimer > 0) {
        g.staggerTimer -= dt;
      }
      if (g.distractCooldown > 0 && !g.distractedBy) {
        g.distractCooldown -= dt;
      }

      // Ha el van terelve (Darts / Biliárd)
      if (g.distractedBy && g.distractTimer > 0) {
        g.distractTimer -= dt;
        const dx = g.distractedBy.pad.x - g.mesh.position.x;
        const dz = g.distractedBy.pad.z - g.mesh.position.z;
        g.mesh.rotation.y = Math.atan2(dx, dz);
        u.rightArm.rotation.x = -0.8 + Math.sin(this.elapsed * 9 + g.id) * 0.5;
        u.leftArm.rotation.x = -0.3;
        u.leftLeg.rotation.x = 0;
        u.rightLeg.rotation.x = 0;
        if (g.distractTimer <= 0) {
          g.distractedBy = null;
        }
        continue;
      }

      // Megtántorodott (Záróra-kolomp)
      if (g.staggerTimer > 0) {
        u.bodyPivot.rotation.z = Math.sin(this.elapsed * 18 + g.id) * 0.32;
        u.head.rotation.z = Math.cos(this.elapsed * 16) * 0.25;
        continue;
      }

      // Normál / részegesen dülöngélő séta a Söntéspult felé
      const drunkRatio = g.intoxication / g.maxIntoxication;
      const moveSpeed = g.baseSpeed * g.slowFactor * (1 - drunkRatio * 0.18);
      g.pathDist += moveSpeed * dt;

      if (g.pathDist >= this.totalPathLength) {
        this.guestReachedBar(g);
        this.guests.splice(i, 1);
        continue;
      }

      const sample = this.samplePath(g.pathDist);
      g.walkPhase += dt * (5.2 + moveSpeed * 1.6);

      // Részeges dülöngélés az ösvényen
      const sway = Math.sin(g.walkPhase * 0.5) * (0.08 + drunkRatio * 0.26);
      const perpX = Math.cos(sample.angle) * sway;
      const perpZ = -Math.sin(sample.angle) * sway;

      g.mesh.position.set(sample.x + perpX, Math.abs(Math.sin(g.walkPhase)) * 0.08, sample.z + perpZ);
      g.mesh.rotation.y = sample.angle;

      // Első vendég belépett a terembe -> tutorial kiemelés (bekarikázás!)
      if (!this.tutorialGuestNotified && this.wave === 1 && g.pathDist >= 3.2) {
        this.tutorialGuestNotified = true;
        this.cb.onTutorialEvent?.('guest_in_view', g);
      }

      // Végtag animációk
      const stride = Math.sin(g.walkPhase) * 0.55;
      u.leftLeg.rotation.x = stride;
      u.rightLeg.rotation.x = -stride;
      u.leftArm.rotation.x = -stride * 0.7 - drunkRatio * 0.4;
      u.rightArm.rotation.x = stride * 0.7 - drunkRatio * 0.4;
      u.bodyPivot.rotation.z = Math.sin(g.walkPhase * 0.5) * (0.06 + drunkRatio * 0.28);
      u.head.rotation.z = Math.cos(g.walkPhase * 0.5) * (0.04 + drunkRatio * 0.22);
    }
  }

  acquireProjectileMesh(drinkType) {
    const pool = this.projectilePools[drinkType];
    if (pool && pool.length > 0) {
      return pool.pop();
    }
    const mesh = createDrinkPropMesh(drinkType);
    this.scene.add(mesh);
    return mesh;
  }

  releaseProjectileMesh(drinkType, mesh) {
    mesh.visible = false;
    const pool = this.projectilePools[drinkType];
    if (pool && pool.length < 40) {
      pool.push(mesh);
    } else {
      this.scene.remove(mesh);
    }
  }

  // 3D -> 2D vetítés a vendégek feletti két sávhoz és gyengeség ikonhoz (zéró Vector3 allokáció)
  updateFloatingBars() {
    const w = this.viewW;
    const h = this.viewH;
    const items = [];
    const proj = this._projVec;

    for (let i = 0; i < this.guests.length; i++) {
      const g = this.guests[i];
      if (g.state !== 'walking') continue;
      const heightOffset = g.isBoss ? 3.25 : 2.2;
      proj.set(g.mesh.position.x, heightOffset, g.mesh.position.z);
      proj.project(this.camera);
      if (proj.z > 1) continue;
      const sx = (proj.x * 0.5 + 0.5) * w;
      const sy = (-proj.y * 0.5 + 0.5) * h;
      if (sx < -80 || sx > w + 80 || sy < -80 || sy > h + 80) continue;

      items.push({
        id: g.id,
        x: sx,
        y: sy,
        name: g.name,
        tolerancePct: Math.max(0, (g.tolerance / g.maxTolerance) * 100),
        intoxPct: Math.min(100, (g.intoxication / g.maxIntoxication) * 100),
        weakness: g.weakness,
        revealed: g.weaknessRevealed,
        shieldJustBroke: !!g.shieldJustBroke,
        isBoss: g.isBoss,
        isTaxCollector: g.isTaxCollector,
      });
      g.shieldJustBroke = false;
    }
    this.cb.onUpdateGuestBars(items);
  }

  projectToScreen(x, y, z) {
    this._projVec.set(x, y, z).project(this.camera);
    return {
      x: (this._projVec.x * 0.5 + 0.5) * this.viewW,
      y: (-this._projVec.y * 0.5 + 0.5) * this.viewH,
    };
  }

  // --- KAMERA ÉS BEVITEL (VSync-szinkronizált, vajpuha és azonnali!) ---
  updateCameraPosition(instant = false, dt = 0.016, snapZoom = false) {
    if (instant) {
      this.camTarget.copy(this.targetCamTarget);
      if (snapZoom) this.camZoom = this.targetCamZoom;
    } else {
      // Húzás közben ultragyors követés (VSync-re szinkronizálva, így se nem késik, se nem rángat!)
      const panRate = this.isDragging && this.dragMoved ? 36 : 18;
      const panAlpha = 1 - Math.exp(-panRate * dt);
      const zoomAlpha = 1 - Math.exp(-15 * dt);
      this.camTarget.lerp(this.targetCamTarget, panAlpha);
      this.camZoom += (this.targetCamZoom - this.camZoom) * zoomAlpha;
    }

    const horiz = Math.cos(this.camPitch) * this.camZoom;
    const vert = Math.sin(this.camPitch) * this.camZoom;
    this.camera.position.set(
      this.camTarget.x + Math.sin(this.camYaw) * horiz,
      vert,
      this.camTarget.z + Math.cos(this.camYaw) * horiz
    );
    this.camera.lookAt(this.camTarget);
    this.camera.updateMatrixWorld();
  }

  clampCameraBounds() {
    const bonuses = this.storage.getBonuses();
    const minX = bonuses.unlockCellar ? -16.5 : -9.5;
    const maxX = bonuses.unlockVip ? 16.5 : 9.5;
    this.targetCamTarget.x = Math.max(minX, Math.min(maxX, this.targetCamTarget.x));
    this.targetCamTarget.z = Math.max(-5.5, Math.min(5.2, this.targetCamTarget.z));
    this.targetCamZoom = Math.max(15, Math.min(35, this.targetCamZoom));

    this.camTarget.x = Math.max(minX, Math.min(maxX, this.camTarget.x));
    this.camTarget.z = Math.max(-5.5, Math.min(5.2, this.camTarget.z));
  }

  screenToGround(clientX, clientY, outVec) {
    this.pointer.x = (clientX / this.viewW) * 2 - 1;
    this.pointer.y = -(clientY / this.viewH) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    return this.raycaster.ray.intersectPlane(this._groundPlane, outVec);
  }

  updateCamera(dt) {
    if (this.mode === 'menu') {
      this.camYaw = 0.44 + Math.sin(this.elapsed * 0.25) * 0.14;
      this.clampCameraBounds();
      this.updateCameraPosition(false, dt);
      return;
    }

    // VSync-szinkronizált 1:1 egérhúzás feldolgozása képkockánként egyszer (zéró mikrorángatás!)
    if (this.pendingDragFrom && this.pendingDragTo) {
      const hitPrev = this.screenToGround(this.pendingDragFrom.x, this.pendingDragFrom.y, this._dragPrevWorld);
      const hitCurr = this.screenToGround(this.pendingDragTo.x, this.pendingDragTo.y, this._dragCurrWorld);
      if (hitPrev && hitCurr) {
        const dx = Math.max(-4, Math.min(4, hitPrev.x - hitCurr.x));
        const dz = Math.max(-4, Math.min(4, hitPrev.z - hitCurr.z));
        this.targetCamTarget.x += dx;
        this.targetCamTarget.z += dz;
      }
      this.pendingDragFrom = null;
      this.pendingDragTo = null;
    }

    this.camYaw += (0.44 - this.camYaw) * Math.min(1, dt * 6);
    const panSpeed = 13 * dt;
    let moveRight = 0;
    let moveForward = 0;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveForward += 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveForward -= 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveRight -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveRight += 1;

    if (moveRight !== 0 || moveForward !== 0) {
      const cosY = Math.cos(this.camYaw);
      const sinY = Math.sin(this.camYaw);
      this.targetCamTarget.x += (moveRight * cosY - moveForward * sinY) * panSpeed;
      this.targetCamTarget.z += (-moveRight * sinY - moveForward * cosY) * panSpeed;
    }

    this.clampCameraBounds();
    this.updateCameraPosition(false, dt);
  }

  // Gyors, nem-rekurzív raycast kizárólag az aktív padlólapok ütközőhengereire
  raycastPad(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);

    const hits = this.raycaster.intersectObjects(this.unlockedHitColliders, false);
    if (hits.length > 0) {
      return this.colliderToPad.get(hits[0].object) || null;
    }
    return null;
  }

  processPendingHover() {
    if (!this.pendingHoverCoords || this.mode !== 'playing' || this.isDragging) return;
    const { x, y } = this.pendingHoverCoords;
    this.pendingHoverCoords = null;
    const pad = this.raycastPad(x, y);
    this.hoveredPad = pad;
    if (this.selectedBuildType && pad && !pad.tower) {
      this.showRange(pad.x, pad.z, TOWERS[this.selectedBuildType].range);
      this.canvas.style.cursor = 'pointer';
    } else if (pad && pad.tower) {
      this.canvas.style.cursor = 'pointer';
      if (!this.selectedTower) this.hideRange();
    } else {
      this.canvas.style.cursor = 'grab';
      if (!this.selectedTower) this.hideRange();
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.viewW = window.innerWidth;
      this.viewH = window.innerHeight;
      this.camera.aspect = this.viewW / this.viewH;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(this.viewW, this.viewH);
    });

    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      if (this.mode !== 'playing') return;
      if (e.code === 'Escape') {
        this.selectedBuildType = null;
        this.selectTower(null);
        this.cb.onSelectBuild(null);
      } else if (e.code === 'KeyQ') {
        this.triggerAbility('hazAjandeka');
      } else if (e.code === 'KeyW' && e.shiftKey) {
        // Shift+W alternatíva, de a W alapból kamera mozgatás is lehet; az 1/2/3 és kattintás mindig működik
      } else if (e.code === 'Digit1') {
        this.triggerAbility('hazAjandeka');
      } else if (e.code === 'Digit2') {
        this.triggerAbility('zaroraKolomp');
      } else if (e.code === 'Digit3') {
        this.triggerAbility('oriashordo');
      } else if (e.code === 'Space') {
        e.preventDefault();
        this.togglePause();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const clampedDelta = Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 100);
        this.targetCamZoom = Math.max(15, Math.min(35, this.targetCamZoom + clampedDelta * 0.016));
      },
      { passive: false }
    );

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.mode !== 'playing') return;
      if (e.button === 2) {
        // Jobb klikk: építés megszakítása vagy húzás
        if (this.selectedBuildType) {
          this.selectedBuildType = null;
          this.hideRange();
          this.cb.onSelectBuild(null);
          return;
        }
      }
      this.isDragging = true;
      this.dragMoved = false;
      this.dragStart = { x: e.clientX, y: e.clientY };
      this.lastDrag = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointermove', (e) => {
      if (this.isDragging) {
        if (!this.dragMoved && Math.hypot(e.clientX - this.dragStart.x, e.clientY - this.dragStart.y) > 5) {
          this.dragMoved = true;
          this.canvas.style.cursor = 'grabbing';
        }
        if (this.dragMoved) {
          if (!this.pendingDragFrom) {
            this.pendingDragFrom = { x: this.lastDrag.x, y: this.lastDrag.y };
          }
          this.pendingDragTo = { x: e.clientX, y: e.clientY };
        }
        this.lastDrag = { x: e.clientX, y: e.clientY };
        return;
      }

      if (this.mode === 'playing') {
        this.pendingHoverCoords = { x: e.clientX, y: e.clientY };
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (!this.isDragging) return;
      const wasDrag = this.dragMoved;
      this.isDragging = false;
      this.pendingDragFrom = null;
      this.pendingDragTo = null;
      this.canvas.style.cursor = 'grab';
      if (wasDrag || e.button !== 0 || this.mode !== 'playing') return;

      const pad = this.raycastPad(e.clientX, e.clientY);
      if (pad) {
        if (pad.tower) {
          this.selectTower(pad.tower);
        } else if (this.selectedBuildType) {
          this.placeTowerOnPad(pad, this.selectedBuildType);
        } else {
          this.selectTower(null);
        }
      } else {
        this.selectTower(null);
      }
    });
  }

  togglePause() {
    if (this.mode !== 'playing') return;
    this.paused = !this.paused;
    this.cb.onStateChange();
  }

  toggleSpeed() {
    this.speedMultiplier = this.speedMultiplier === 1 ? 2 : 1;
    this.cb.onStateChange();
  }
}
