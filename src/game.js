// Fő 3D játék-motor: kamera, szobabővítés, csapóajtós tornyok, állomások, vendégek és aktív képességek
import * as THREE from 'three';
import {
  ABILITIES,
  ANGRY_GUEST_INSULTS,
  BEER_ADAPT_QUIPS,
  BUILD_PADS,
  DANDY_MIRROR_QUIPS,
  DRINK_TYPES,
  GUEST_TYPES,
  NO_RESTROOM_QUIPS,
  NO_RULES_QUIPS,
  PATH_KEYS,
  REGULAR_PATRON_QUIPS,
  SCARED_FLEE_QUIPS,
  SHIFT_CONFIG,
  TAX_COLLECTOR_INSULTS,
  TOWERS,
  TOWER_UPGRADE_PATHS,
  buildPathWaypoints,
  generateDayShift,
  getRegionPadFloorTier,
  rollDailyEvent,
} from './config.js';
import {
  REGION_VISUAL_THEMES,
  applyRegionVisualTheme,
  buildTavernEnvironment,
  buildUpstairsBedroom,
  createBrokenFloorPitMesh,
  createBuildPadMesh,
  createDrinkPropMesh,
  createGiantBarrelMesh,
  createGoldCoinDropMesh,
  createGuestMesh,
  createInnkeeperMesh,
  createPadBeaconMesh,
  createRegularPatronMesh,
  createSabotageWarningMesh,
  createTowerMesh,
  createWeatherSystem,
  rebuildCobblestonePath,
} from './meshes.js';
import { ParticleSystem } from './particles.js';

export class TavernGame {
  constructor(canvas, storage, sfx, callbacks, settings = null) {
    this.canvas = canvas;
    this.storage = storage;
    this.sfx = sfx;
    this.cb = callbacks;
    this.settings = settings;
    this.shakeStrength = 0;
    this.fpsFrames = 0;
    this.fpsAccum = 0;
    this.lowRepPausedThisShift = false;
    this.isRebindingKey = false;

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

    // Napfényes, friss low-poly táj + dinamikusan melegedő kocsmai világítás (felújításoktól függően!)
    this.hemiLight = new THREE.HemisphereLight(0xf2f8ff, 0x6b5c42, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 0.78);
    this.sunLight.position.set(14, 28, 14);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 512;
    this.sunLight.shadow.mapSize.height = 512;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 58;
    this.sunLight.shadow.camera.left = -24;
    this.sunLight.shadow.camera.right = 24;
    this.sunLight.shadow.camera.top = 15;
    this.sunLight.shadow.camera.bottom = -15;
    this.sunLight.shadow.bias = -0.001;
    this.scene.add(this.sunLight);

    // Környezet és részecskék
    this.env = buildTavernEnvironment(this.scene);
    this.particles = new ParticleSystem(this.scene);

    // Emeleti Fogadós Szoba (külön 3D jelenet a kocsma fölött — napok közötti pihenő + falitábla!)
    this.upstairsScene = new THREE.Scene();
    this.upstairsEnv = buildUpstairsBedroom(this.upstairsScene);
    const upPlayerMesh = createInnkeeperMesh();
    if (upPlayerMesh.userData.auraGroup) {
      upPlayerMesh.userData.auraGroup.visible = false;
    }
    upPlayerMesh.position.set(-1.55, 0, -1.05);
    this.upstairsScene.add(upPlayerMesh);
    this.upstairsPlayer = {
      mesh: upPlayerMesh,
      x: -1.55,
      z: -1.05,
      angle: 0.75,
      speed: 5.2,
      walkPhase: 0,
      pendingInteract: null,
      nearInteract: null,
    };
    this.upstairsModalOpen = false;
    this.upstairsHoveredInteract = null;

    // Építési pontok (Build Pads) + törött padlódeszka-gödrök a zárolt főtermi helyeken!
    this.pads = [];
    this.unlockedHitColliders = [];
    this.colliderToPad = new Map();
    for (const pData of BUILD_PADS) {
      const mesh = createBuildPadMesh(pData);
      this.scene.add(mesh);
      let brokenPitMesh = null;
      if (pData.room === 'main') {
        brokenPitMesh = createBrokenFloorPitMesh(pData.x, pData.z);
        this.scene.add(brokenPitMesh);
      }
      const pad = {
        ...pData,
        mesh,
        brokenPitMesh,
        unlocked: pData.room === 'main' && getRegionPadFloorTier(this.storage.getRegionId(), pData.id) === 0,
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

    // Opcionális halvány hatótáv-gyűrűk minden lerakott toronyhoz (UI beállítás: Mindig halványan / Építéskor mind)
    this.ambientRangeGroup = new THREE.Group();
    this.scene.add(this.ambientRangeGroup);
    this._ambientRingGeo = new THREE.RingGeometry(0.96, 1.0, 40);
    this._ambientRingMat = new THREE.MeshBasicMaterial({
      color: 0xffd25a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    this._lastAmbientRingSig = '';

    // Kocsmáros képesség hatókör előnézet (a Kocsmáros körül!)
    this.abilityPreviewRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.0, 48),
      new THREE.MeshBasicMaterial({
        color: 0xffb833,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      })
    );
    this.abilityPreviewRing.rotation.x = -Math.PI / 2;
    this.abilityPreviewRing.position.y = 0.17;
    this.abilityPreviewRing.visible = false;
    this.scene.add(this.abilityPreviewRing);

    this.abilityPreviewFill = new THREE.Mesh(
      new THREE.CircleGeometry(0.96, 48),
      new THREE.MeshBasicMaterial({
        color: 0xffb833,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.15,
        depthWrite: false,
      })
    );
    this.abilityPreviewFill.rotation.x = -Math.PI / 2;
    this.abilityPreviewFill.position.y = 0.16;
    this.abilityPreviewFill.visible = false;
    this.scene.add(this.abilityPreviewFill);
    this.previewAbilityId = null;

    // Tutorial / célpont ragyogó arany pad-jelző
    this.padBeacon = createPadBeaconMesh();
    this.scene.add(this.padBeacon);

    // Játszható 3D Kocsmáros karakter
    const playerMesh = createInnkeeperMesh();
    playerMesh.position.set(-2.2, 0, -2.0);
    this.scene.add(playerMesh);
    this.player = {
      mesh: playerMesh,
      x: -2.2,
      z: -2.0,
      angle: 0.35,
      speed: 6.5,
      walkPhase: 0,
      buildReach: 3.6,
      pickupRadius: 2.35,
      magnetRadius: 3.4,
      pendingBuild: null,
      actionAnim: 0,
      tutorialPadReached: false,
      nearSlotMachine: false,
      nearFrontDoor: false,
      nearBrokenTower: null,
    };

    // Felszedhető elhagyott aranyérmék, hordó-csapások, hab-ösvény és 3D időjárás-részecskék
    this.goldDrops = [];
    this.barrelSlams = [];
    this.foamTrails = [];
    this.weather = createWeatherSystem(this.scene);
    this.activeEvent = null;
    this.sabotageTimer = 0;
    this.eventFxAcc = 0;

    // Játék állapot
    const initBonuses = this.storage.getBonuses();
    this.mode = 'menu'; // 'menu' | 'playing' | 'upstairs'
    this.paused = false;
    this.cameraFollow = false;
    this.tutorialPaused = false;
    this.tutorialGuestNotified = false;
    this.waitingTutorialStart = false;
    this.isTutorialRun = false;
    this.tutorialRushAnnounced = false;
    this.waitingDoorOpen = false;
    this.speedMultiplier = 1;
    this.gold = initBonuses.startingGold;
    this.currentDay = this.storage.getCurrentDay();
    this.shiftTime = 0;
    this.shiftDuration = SHIFT_CONFIG.durationSeconds;
    this.shiftActive = false;
    this.shiftQueue = [];
    this.shiftSpec = generateDayShift(this.currentDay, initBonuses.tableRank, initBonuses);
    this.shiftClosingAnnounced = false;
    this.shiftAfterHours = false;
    this.slotModalOpen = false;
    this.bossAnnounced = false;
    this.dayLeaks = 0;
    this.dayLeaksByType = {};
    this.overviewCamera = false;
    this.lastClockLabel = '18:00';
    this.servedCount = 0;
    this.runHirnevEarned = 0;

    // Scratch színek a 18:00–04:00 alkony/éjszaka/hajnal fényváltáshoz
    this._skyColor = new THREE.Color();
    this._fogColor = new THREE.Color();
    this._sunColor = new THREE.Color();
    this._hemiSkyColor = new THREE.Color();
    this._hemiGroundColor = new THREE.Color();

    this.towers = [];
    this.guests = [];
    this.projectiles = [];
    this.barrels = [];
    this.regularPatron = null;
    this.regularPatronDoneToday = false;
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

  // Fizikai 3D kocsma-felújítások és szobabővítések alkalmazása (lepukkant → berendezett kocsma!)
  applyRoomUnlocks(instant = false) {
    const bonuses = this.storage.getBonuses();
    const cellarOpen = bonuses.unlockCellar;
    const vipOpen = bonuses.unlockVip;

    // 0. Ország-specifikus 3D vizuális táj és kocsma-árnyalat frissítése (Magyar / Norvég / Török / Szaúdi!)
    if (this._lastVisualRegionId !== bonuses.regionId) {
      this._lastVisualRegionId = bonuses.regionId;
      applyRegionVisualTheme(this.env, bonuses.regionId);
    }

    // 1. Kandalló: hideg kőtörmelék vs. lobogó 3D kandalló + kéményfüst
    if (this.env.fireplaceColdGroup) this.env.fireplaceColdGroup.visible = !bonuses.hasFireplace;
    if (this.env.fireplace) {
      this.env.fireplace.group.visible = bonuses.hasFireplace;
      if (this.env.fireplace.light) this.env.fireplace.light.visible = bonuses.hasFireplace;
    }
    if (this.env.smokePuffs) {
      for (const sp of this.env.smokePuffs) sp.mesh.visible = bonuses.hasFireplace;
    }

    // 2. Söntéspult: 0. szint (düledező) -> 1. szint (erős tölgyfa) -> 2. szint (vasalt + 5 hordós piramis)
    if (this.env.barRickety) this.env.barRickety.group.visible = bonuses.barRank === 0;
    if (this.env.bar) {
      this.env.bar.group.visible = bonuses.barRank >= 1;
      if (this.env.bar.tier2Group) this.env.bar.tier2Group.visible = bonuses.barRank >= 2;
      if (this.env.bar.barLight) this.env.bar.barLight.visible = bonuses.barRank >= 1;
    }

    // 3. Csillárok I–II és dinamikus beltéri világítás (sötét poros kezdés -> meleg arany ragyogás!)
    if (this.env.chandelierGroups) {
      this.env.chandelierGroups[0].visible = bonuses.chandRank >= 1;
      this.env.chandelierGroups[1].visible = bonuses.chandRank >= 2;
    }
    const warmth = Math.min(1, bonuses.chandRank * 0.35 + (bonuses.hasFireplace ? 0.3 : 0));
    if (this.hemiLight) {
      this.hemiLight.intensity = 0.64 + warmth * 0.52;
    }
    if (this.sunLight) {
      this.sunLight.intensity = 0.72 + warmth * 0.42;
    }
    this.renderer.toneMappingExposure = 0.92 + warmth * 0.22;

    // 4. Asztalok és padok I–III + pókhálók és poros láda eltűnése
    if (this.env.tableGroups) {
      this.env.tableGroups[0].visible = bonuses.tableRank >= 1;
      this.env.tableGroups[1].visible = bonuses.tableRank >= 2;
      this.env.tableGroups[2].visible = bonuses.tableRank >= 3;
    }
    if (this.env.cobwebsGroup) {
      this.env.cobwebsGroup.visible = bonuses.renovationCount < 3;
    }
    if (this.env.dustyPropsGroup) {
      this.env.dustyPropsGroup.visible = bonuses.tableRank === 0;
    }

    // 4b. 4 rejtett kocsma-berendezés (Mosdó, Házirend & Dorong, Arany Tükör, Bársonyos Székek)
    if (this.env.restroomGroup) this.env.restroomGroup.visible = !!bonuses.hasRestroom;
    if (this.env.houseRulesGroup) this.env.houseRulesGroup.visible = !!bonuses.hasHouseRules;
    if (this.env.mirrorGroup) this.env.mirrorGroup.visible = !!bonuses.hasMirror;
    if (this.env.velvetChairsGroup) this.env.velvetChairsGroup.visible = !!bonuses.hasVelvetChairs;

    // 5. Szoba-ajtók és kordonok (Pincehelyiség & VIP Különterem)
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
    if (this.env.vipSlotMachine) this.env.vipSlotMachine.group.visible = vipOpen;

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

    // 6. Padok engedélyezése (ország-specifikus kezdő padlódeszkák + Padlódeszkák I–III javítás!)
    this.unlockedHitColliders.length = 0;
    for (const pad of this.pads) {
      if (pad.room === 'main') {
        pad.floorTier = getRegionPadFloorTier(bonuses.regionId, pad.id);
      }
      const floorOk = pad.room !== 'main' || (pad.floorTier || 0) <= bonuses.floorRank;
      pad.unlocked =
        (pad.room === 'main' && floorOk) ||
        (pad.room === 'cellar' && cellarOpen) ||
        (pad.room === 'vip' && vipOpen);
      pad.mesh.visible = pad.unlocked;
      if (pad.brokenPitMesh) {
        pad.brokenPitMesh.visible = !pad.unlocked;
      }
      if (pad.unlocked) {
        this.unlockedHitColliders.push(pad.mesh.userData.hitCollider);
      }
    }

    // 7. Útvonal újratervezése (ha épp nincs aktív esti műszak, vagy induláskor)
    if (instant || !this.shiftActive) {
      this.waypoints = buildPathWaypoints(cellarOpen, vipOpen);
      this.computePathMetrics();
      rebuildCobblestonePath(this.env.pathGroup, this.waypoints);
    }
    this.updateShiftLighting();
  }

  // Aktuális óra formázása (18:00 -> 04:00, 5 perces lépésekben)
  getFormattedClock() {
    const progress = Math.max(0, Math.min(1, this.shiftTime / Math.max(1, this.shiftDuration)));
    const totalMinutes = Math.round((progress * SHIFT_CONFIG.durationHours * 60) / 5) * 5;
    const clampedMin = Math.min(SHIFT_CONFIG.durationHours * 60, totalMinutes);
    const hour = (SHIFT_CONFIG.startHour + Math.floor(clampedMin / 60)) % 24;
    const min = clampedMin % 60;
    return `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
  }

  getShiftPhaseLabel() {
    if (this.waitingDoorOpen) return 'Előkészület — Ajtó [E]';
    const p = Math.max(0, Math.min(1, this.shiftTime / Math.max(1, this.shiftDuration)));
    if (p >= 1) return 'Záróra!';
    if (p < 0.25) return 'Esti nyitás';
    if (p < 0.55) return 'Csúcsforgalom';
    if (p < 0.8) return 'Éjszakai roham';
    return 'Utolsó körök';
  }

  // Finom környezeti fényváltás: 18:00 meleg alkony -> 00:00 mély éjszaka -> 04:00 kora hajnal
  updateShiftLighting() {
    const bonuses = this.storage.getBonuses();
    const warmth = Math.min(1, bonuses.chandRank * 0.35 + (bonuses.hasFireplace ? 0.3 : 0));
    const p = this.mode === 'playing' ? Math.max(0, Math.min(1, this.shiftTime / Math.max(1, this.shiftDuration))) : 0.08;

    // Kulcs-színek: alkony (0.0), este (0.28), éjfél (0.60), kora hajnal (1.0)
    const stops = [
      { t: 0.0, sky: 0xd9a173, fog: 0xcf9b78, sun: 0xffc78a, hemiS: 0xffdfbd, hemiG: 0x6b5038, sunI: 0.86, hemiI: 0.72 },
      { t: 0.28, sky: 0x4d5a84, fog: 0x47547a, sun: 0x9eb2e0, hemiS: 0x9fb4de, hemiG: 0x4b3f36, sunI: 0.58, hemiI: 0.58 },
      { t: 0.6, sky: 0x161f38, fog: 0x1a2440, sun: 0x6f8bc7, hemiS: 0x7690c7, hemiG: 0x3b2d22, sunI: 0.44, hemiI: 0.5 },
      { t: 1.0, sky: 0x8b93b8, fog: 0xa09bb3, sun: 0xffd2a1, hemiS: 0xd6d4f0, hemiG: 0x5c4a3a, sunI: 0.76, hemiI: 0.68 },
    ];

    let a = stops[0];
    let b = stops[stops.length - 1];
    for (let i = 0; i < stops.length - 1; i++) {
      if (p >= stops[i].t && p <= stops[i + 1].t) {
        a = stops[i];
        b = stops[i + 1];
        break;
      }
    }
    const frac = b.t > a.t ? (p - a.t) / (b.t - a.t) : 0;

    this._skyColor.setHex(a.sky).lerp(new THREE.Color(b.sky), frac);
    this._fogColor.setHex(a.fog).lerp(new THREE.Color(b.fog), frac);
    this._sunColor.setHex(a.sun).lerp(new THREE.Color(b.sun), frac);
    this._hemiSkyColor.setHex(a.hemiS).lerp(new THREE.Color(b.hemiS), frac);
    this._hemiGroundColor.setHex(a.hemiG).lerp(new THREE.Color(b.hemiG), frac);

    // Finom ország-specifikus égbolt & köd hangulat (havas észak, mediterrán alkony, arany sivatag!)
    const regTheme = REGION_VISUAL_THEMES[bonuses.regionId];
    if (regTheme && regTheme.skyBlend > 0) {
      const tint = new THREE.Color(regTheme.skyTint);
      this._skyColor.lerp(tint, regTheme.skyBlend);
      this._fogColor.lerp(tint, regTheme.skyBlend * 0.85);
    }

    this.scene.background.copy(this._skyColor);
    if (this.scene.fog) this.scene.fog.color.copy(this._fogColor);
    if (this.sunLight) {
      this.sunLight.color.copy(this._sunColor);
      this.sunLight.intensity = a.sunI + (b.sunI - a.sunI) * frac + warmth * 0.24;
    }
    if (this.hemiLight) {
      this.hemiLight.color.copy(this._hemiSkyColor);
      this.hemiLight.groundColor.copy(this._hemiGroundColor);
      this.hemiLight.intensity = a.hemiI + (b.hemiI - a.hemiI) * frac + warmth * 0.34;
    }
    this.renderer.toneMappingExposure = 0.94 + warmth * 0.18;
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
  startNewRun(options = {}) {
    const { silentBanner = false } = options || {};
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
    for (const d of this.goldDrops) {
      this.scene.remove(d.mesh);
    }
    for (const s of this.barrelSlams) {
      this.scene.remove(s.mesh);
    }
    for (const ft of this.foamTrails) {
      this.scene.remove(ft.mesh);
    }

    this.towers = [];
    this.guests = [];
    this.projectiles = [];
    this.barrels = [];
    this.goldDrops = [];
    this.barrelSlams = [];
    this.foamTrails = [];
    if (this.regularPatron) {
      this.scene.remove(this.regularPatron.mesh);
      this.regularPatron = null;
    }
    this.regularPatronDoneToday = false;

    // Kocsmáros alaphelyzetbe állítása az első építési pont közelében
    this.player.x = -2.2;
    this.player.z = -2.2;
    this.player.angle = -0.6;
    this.player.walkPhase = 0;
    this.player.pendingBuild = null;
    this.player.actionAnim = 0;
    this.player.tutorialPadReached = false;
    this.player.mesh.position.set(this.player.x, 0, this.player.z);
    this.player.mesh.rotation.y = this.player.angle;
    this.padBeacon.visible = false;
    this.hideAbilityPreview();

    const bonuses = this.storage.getBonuses();
    this.mode = 'playing';
    this.storage.setCanSpendXp(false); // Műszak indulásakor a Tapasztalat költése bezárul a következő új kocsmáig!
    this.paused = false;
    this.cameraFollow = Boolean(this.settings?.get('defaultCameraFollow'));
    this.tutorialPaused = false;
    this.tutorialGuestNotified = false;
    this.lowRepPausedThisShift = false;
    const savedSpd = this.settings?.get('rememberSpeed') ? Number(this.settings.get('lastSpeed') || 1) : 1;
    this.speedMultiplier = [0.5, 1, 2, 3, 4].includes(savedSpd) ? savedSpd : 1;

    this.currentDay = this.storage.getCurrentDay();
    const savedGold = this.storage.getTavernGold();
    if (savedGold === null) {
      this.gold = bonuses.startingGold;
    } else {
      this.gold = savedGold + (bonuses.dailyGoldStipend || 0);
    }

    // 3. naptól véletlenszerű napi esemény (a Világtérkép nehézsége alapján durvulva!)
    this.activeEvent = rollDailyEvent(this.currentDay, bonuses.regionId, this.storage.getLastEventId());
    this.sabotageTimer = this.activeEvent?.id === 'torony_szabotazs' ? Math.max(8, (this.activeEvent.sabotageInterval || 22) * 0.55) : 0;
    this.configureWeather(this.activeEvent?.weatherKind || null);

    this.isTutorialRun = !this.storage.isTutorialDone();
    this.tutorialRushAnnounced = false;
    this.shiftSpec = this.isTutorialRun
      ? this.buildTutorialScriptedShift()
      : generateDayShift(this.currentDay, bonuses.tableRank, bonuses, this.activeEvent);
    this.shiftDuration = this.shiftSpec.durationSeconds;
    this.shiftTime = 0;
    this.shiftQueue = this.shiftSpec.spawns.map((s) => ({ ...s }));
    this.shiftClosingAnnounced = false;
    this.shiftAfterHours = false;
    this.slotModalOpen = false;
    this.bossAnnounced = false;
    this.dayLeaks = 0;
    this.dayLeaksByType = {};
    this.overviewCamera = false;
    this.lastClockLabel = '18:00';
    this.servedCount = 0;
    this.runHirnevEarned = 0;
    this.selectedBuildType = null;
    this.selectedTower = null;
    this.abilityCooldowns = { hazAjandeka: 0, zaroraKolomp: 0, oriashordo: 0 };

    // Minden nap előkészületi fázissal (zárt kocsmaajtóval) indul:
    // addig szabadon építhetsz, majd odasétálsz a BEJÁRAT ajtóhoz és [E]-vel kinyitod a kocsmát!
    this.waitingTutorialStart = this.isTutorialRun;
    this.waitingDoorOpen = true;
    this.shiftActive = false;
    this.player.nearFrontDoor = false;
    if (this.env.frontDoor) {
      this.env.frontDoor.doorPivot.rotation.y = 0;
      this.env.frontDoor.doorBeacon.visible = true;
    }

    this.applyRoomUnlocks(true);
    if (!this.isTutorialRun) {
      this.restoreSavedTavernTowers();
      this.storage.saveTavernSnapshot(this.gold, this.towers);
    }
    this.hideRange();
    this.upstairsModalOpen = false;
    this.camPitch = 0.72;
    this.camYaw = 0.44;
    this.targetCamTarget.set(0, 0.2, 0.2);
    this.targetCamZoom = bonuses.unlockCellar || bonuses.unlockVip ? 32 : 28;
    this.updateCameraPosition(true, 0.016, true);

    this.cb.onStateChange();
    this.cb.onSelectTower(null);
    this.cb.onSelectBuild(null);

    if (this.waitingTutorialStart) {
      this.cb.onTutorialEvent?.('run_start');
    } else if (silentBanner) {
      // Hagyaték szinematic után tiszta visszatérés az örökölt kocsmába, felesleges plusz feliratok nélkül
    } else if (this.activeEvent) {
      this.cb.onBanner(
        `MAI HÍRLAP (${this.activeEvent.diffLabel}): ${this.activeEvent.icon} ${this.activeEvent.title} — ${this.activeEvent.description}`,
        this.activeEvent.lvl >= 2 ? 'boss' : 'warn'
      );
    } else {
      const stipendNote =
        savedGold !== null && bonuses.dailyGoldStipend > 0
          ? ` (+${bonuses.dailyGoldStipend} Örökös Aranyeső!)`
          : '';
      this.cb.onBanner(
        `${this.currentDay}. NAP — Előkészület! Állítsd be a tornyokat, majd nyisd ki a kocsmaajtót [E]-vel!${stipendNote}`,
        'gold'
      );
    }
  }

  // Jelenlegi kocsma elmentett tornyainak visszaállítása az új nap elején (napról napra megmaradnak!)
  restoreSavedTavernTowers() {
    const saved = this.storage.getTavernTowers();
    if (!saved || saved.length === 0) return;
    for (const item of saved) {
      const spec = TOWERS[item.typeId];
      const pad = this.pads.find((p) => p.id === item.padId);
      if (!spec || !pad || !pad.unlocked || pad.tower) continue;
      const lvl = Math.max(1, Math.min(3, item.level || 1));
      const mesh = createTowerMesh(item.typeId, lvl);
      mesh.position.set(pad.x, 0.1, pad.z);
      if (item.typeId !== 'sorcsap' && item.typeId !== 'koktel' && lvl > 1) {
        mesh.scale.setScalar(1 + (lvl - 1) * 0.09);
      }
      this.scene.add(mesh);
      let spent = spec.cost;
      for (let l = 1; l < lvl; l++) {
        spent += Math.round(spec.upgradeBaseCost * Math.pow(1.55, l - 1));
      }
      const tower = {
        id: `tw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        typeId: item.typeId,
        kind: spec.kind,
        pad,
        mesh,
        level: lvl,
        trunkRank: item.trunkRank || 0,
        chosenBranch: item.chosenBranch || null,
        branchRank: item.branchRank || 0,
        burstQueue: 0,
        burstTimer: 0,
        totalSpent: item.totalSpent || spent,
        cooldown: 0.1,
        reloadAnim: 0,
        reloadDuration: 0.52,
        armAnim: 0,
        scanTimer: 0,
        heldGuests: [],
        damageDealt: 0,
        servedCount: 0,
        targetPriority: item.targetPriority || 'first',
      };
      pad.tower = tower;
      this.towers.push(tower);
    }
  }

  setSlotModalOpen(flag) {
    this.slotModalOpen = !!flag;
    if (this.slotModalOpen) {
      this.keys = {};
      this._wasPausedBeforeSlot = this.paused;
      this.paused = true;
    } else if (!this._wasPausedBeforeSlot && this.mode === 'playing') {
      this.paused = false;
    }
    this.cb.onStateChange();
  }

  spendGoldForSlotSpin(cost) {
    if (this.gold < cost) return false;
    this.gold = Math.max(0, this.gold - cost);
    if (this.env.vipSlotMachine) {
      this.env.vipSlotMachine.leverAnim = 0.65;
    }
    this.storage.saveTavernSnapshot(this.gold, this.towers);
    this.cb.onStateChange();
    return true;
  }

  applySlotBuffReward(buff) {
    this.storage.recordSlotOutcome(buff);
    if (buff.id === 'jackpot_patience') {
      this.storage.addHirnev(10);
    }
    this.storage.saveTavernSnapshot(this.gold, this.towers);
    if (this.env.vipSlotMachine) {
      this.particles.burstCelebration(
        new THREE.Vector3(this.env.vipSlotMachine.x, 1.8, this.env.vipSlotMachine.z + 0.6)
      );
    }
    this.cb.onStateChange();
  }

  finishAfterHoursAndGoUpstairs() {
    if (this.mode !== 'playing' || !this.shiftAfterHours) return;
    this.shiftAfterHours = false;
    this.endDay(true);
  }

  openNewTavernAndStart() {
    this.storage.openNewTavern();
    this.startNewRun();
  }

  restartAfterBankruptcy() {
    this.startNewRun();
  }

  // Esti műszak indítása (18:00) — a Kocsmaajtó [E] kinyitásakor (vagy tutorial végén)!
  beginNightShift() {
    if (this.mode !== 'playing' || this.shiftActive) return;
    this.waitingTutorialStart = false;
    this.tutorialRushAnnounced = false;
    this.waitingDoorOpen = false;
    this.player.nearFrontDoor = false;
    this.player.actionAnim = 0.4;
    this.shiftActive = true;
    this.sfx.playDoorOpen();
    this.sfx.playWaveStart(false);
    if (this.env.frontDoor) {
      this.env.frontDoor.doorBeacon.visible = false;
      this.particles.spawnRing(new THREE.Vector3(this.env.frontDoor.standX, 0.05, this.env.frontDoor.standZ), 0x7ef29a, 3.2, 0.6);
    }
    const adaptedToday = Object.keys(this.shiftSpec?.counts || {})
      .map((t) => ({ type: t, name: GUEST_TYPES[t]?.name || t, ...this.storage.getGuestBeerAdaptation(t) }))
      .filter((a) => a.resistPct > 0);
    const adaptBannerNote =
      adaptedToday.length > 0
        ? ` • Sör-megszokás: ${adaptedToday.slice(0, 2).map((a) => `${a.name} (-${a.resistPct}%)`).join(', ')}!`
        : '';
    this.cb.onBanner(
      this.shiftSpec?.isBreakpointDay
        ? `${this.currentDay}. NAP — TÖRÉS! Acélgyomrú vendégek (-85% sebzés a „Főnök Tekintélye” nélkül)!`
        : this.shiftSpec?.isBossDay
        ? `${this.currentDay}. NAP — 18:00 Nyitás! Éjfélkor érkezik a Kocsmatöltelék Bajnok!${adaptBannerNote}`
        : `${this.currentDay}. NAP — 18:00 Nyitás! Megnyílt a kocsmaajtó, jönnek a vendégek!${adaptBannerNote}`,
      this.shiftSpec?.isBreakpointDay || this.shiftSpec?.isBossDay ? 'boss' : adaptedToday.length > 0 ? 'warn' : 'gold'
    );
    this.cb.onStateChange();
    this.cb.onTutorialEvent?.('shift_started');
  }

  // Belépés az Emeleti hálószobába (nap vége után vagy a főmenüből — [E] interakciókkal!)
  enterUpstairsBedroom(options = {}) {
    const {
      fromDayEnd = false,
      survived = false,
      earlyClosing = false,
      goldLost = 0,
      hirnevLost = 0,
      day = this.storage.getCurrentDay(),
      nextDay = this.storage.getCurrentDay(),
      served = 0,
      hirnevEarned = 0,
      perfect = false,
      clockStr = '04:00',
    } = options;

    this.mode = 'upstairs';
    this.paused = false;
    this.shiftActive = false;
    this.selectedBuildType = null;
    this.selectTower(null);
    this.hideRange();
    this.hideAbilityPreview();
    this.clearActiveShiftEntities();
    this.upstairsModalOpen = false;
    this.keys = {};

    const p = this.upstairsPlayer;
    p.x = fromDayEnd ? -1.45 : 0.1;
    p.z = fromDayEnd ? -0.95 : 1.1;
    p.angle = fromDayEnd ? 0.85 : 3.0;
    p.walkPhase = 0;
    p.pendingInteract = null;
    p.nearInteract = null;
    p.mesh.position.set(p.x, 0, p.z);
    p.mesh.rotation.y = p.angle;

    this.camPitch = 0.66;
    this.camYaw = 0.46;
    this.targetCamTarget.set(0.1, 0.55, -0.35);
    this.targetCamZoom = 14.8;
    this.updateCameraPosition(true, 0.016, true);

    this.cb.onStateChange();
    this.cb.onUpstairsEntered?.({
      fromDayEnd,
      survived,
      earlyClosing,
      goldLost,
      hirnevLost,
      day,
      nextDay,
      served,
      hirnevEarned,
      perfect,
      clockStr,
    });
  }

  // Aktív vendégek, lövedékek, hordók, érmék és lebegő sávjaik teljes letakarítása nap végén / kilépéskor
  clearActiveShiftEntities() {
    for (const g of this.guests) this.scene.remove(g.mesh);
    for (const p of this.projectiles) this.releaseProjectileMesh(p.drinkType, p.mesh);
    for (const b of this.barrels) this.scene.remove(b.mesh);
    for (const d of this.goldDrops) this.scene.remove(d.mesh);
    for (const s of this.barrelSlams) this.scene.remove(s.mesh);
    for (const ft of this.foamTrails) this.scene.remove(ft.mesh);
    this.guests = [];
    this.projectiles = [];
    this.barrels = [];
    this.goldDrops = [];
    this.barrelSlams = [];
    this.foamTrails = [];
    if (this.regularPatron) {
      this.scene.remove(this.regularPatron.mesh);
      this.regularPatron = null;
    }
    this.shiftQueue = [];
    this.cb.onUpdateGuestBars?.([]);
  }

  setUpstairsModalOpen(flag) {
    this.upstairsModalOpen = !!flag;
    if (this.upstairsModalOpen) {
      this.keys = {};
    }
  }

  // KIZÁRÓLAG [E] billentyűvel aktiválható emeleti interakció (Parafatabla / Kézikönyv / Ágy)
  interactUpstairs(interactId) {
    if (this.mode !== 'upstairs' || this.upstairsModalOpen) return;
    if (interactId === 'board') {
      this.sfx.playClick();
      this.cb.onUpstairsAction?.('board');
    } else if (interactId === 'handbook') {
      this.sfx.playPageFlip();
      this.cb.onUpstairsAction?.('handbook');
    } else if (interactId === 'bed') {
      this.sfx.playMorningChime();
      this.cb.onUpstairsAction?.('bed');
    } else if (interactId === 'chest') {
      this.sfx.playCoinChime();
      this.cb.onUpstairsAction?.('chest');
    }
  }

  // Szkriptelt oktató este: természetes esti ritmus — 1 bemutató Melós, majd 3×3 fős Melós csoport (1 Sörágyúval kb. 1-et lehet kiszedni belőlük)
  buildTutorialScriptedShift() {
    const spawns = [
      // 1. vendég: rajta mutatja meg a tutorial a kék Tűréshatárt, a ? gyengeséget és a Hírnév rendszert
      { type: 'melos', delay: 0.45, tolMult: 0.88, intoxMult: 0.92 },
      // 1. csoport (3 Melós egyszerre)
      { type: 'melos', delay: 4.8, tolMult: 1.05, intoxMult: 1.08 },
      { type: 'melos', delay: 5.55, tolMult: 1.05, intoxMult: 1.08 },
      { type: 'melos', delay: 6.3, tolMult: 1.05, intoxMult: 1.08 },
      // 2. csoport (3 Melós egyszerre)
      { type: 'melos', delay: 13.2, tolMult: 1.12, intoxMult: 1.15 },
      { type: 'melos', delay: 13.95, tolMult: 1.12, intoxMult: 1.15 },
      { type: 'melos', delay: 14.7, tolMult: 1.12, intoxMult: 1.15 },
      // 3. csoport (3 Melós egyszerre)
      { type: 'melos', delay: 21.6, tolMult: 1.18, intoxMult: 1.2 },
      { type: 'melos', delay: 22.35, tolMult: 1.18, intoxMult: 1.2 },
      { type: 'melos', delay: 23.1, tolMult: 1.18, intoxMult: 1.2 },
    ];
    return {
      dayNum: 1,
      durationSeconds: 180,
      isBossDay: false,
      isBreakpointDay: false,
      spawns,
      counts: { melos: spawns.length },
      hirnevBase: 10,
      hirnevPerfectBonus: 4,
      xpReward: 5,
    };
  }

  // Ha a játékos a Kihagyás gombbal átugorja az oktatást: korlátozás feloldása és normál 1. nap betöltése
  cancelTutorialScript() {
    if (!this.isTutorialRun) return;
    this.isTutorialRun = false;
    this.waitingTutorialStart = false;
    if (!this.shiftActive && this.mode === 'playing') {
      const bonuses = this.storage.getBonuses();
      this.shiftSpec = generateDayShift(this.currentDay, bonuses.tableRank, bonuses, this.activeEvent);
      this.shiftDuration = this.shiftSpec.durationSeconds;
      this.shiftTime = 0;
      this.shiftQueue = this.shiftSpec.spawns.map((s) => ({ ...s }));
    }
    this.cb.onStateChange();
  }

  selectBuildType(typeId) {
    if (this.mode !== 'playing') return;
    if (typeId && !this.storage.isTowerUnlocked(typeId)) return;
    if (this.isTutorialRun && typeId && this.towers.length >= 1) {
      this.cb.onBanner('Az oktató estén csak 1 Sörágyút rakhatsz le — nyisd ki a BEJÁRAT ajtót [E]-vel!', 'warn');
      return;
    }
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

  // Vertikális torony-fejlődés (Törzs 1->2, majd választott ág 3->4->5) módosítóinak összesítése
  getTowerPathMods(tower) {
    const out = {
      dmgMult: 1,
      tolMult: 1,
      rateMult: 1,
      rangeMult: 1,
      splashMult: 1,
      splashRadius: 0,
      multiShot: 1,
      burstCount: 1,
      rollDistance: 0,
      critChance: 0,
      critMult: 1,
      slowFactor: 1,
      slowDuration: 0,
      stunDuration: 0,
      knockback: 0,
      revealRadius: 0,
      bonusGoldMult: 1,
      markVulnMult: 1,
      shatterThreshold: 0,
      bossMelosMult: 1,
      nobleBonusMult: 1,
      visualLevel: 1,
    };
    const cfg = TOWER_UPGRADE_PATHS[tower?.typeId];
    if (!cfg) return out;

    const applyMods = (m) => {
      if (!m) return;
      if (m.dmgMult) out.dmgMult *= m.dmgMult;
      if (m.tolMult) out.tolMult *= m.tolMult;
      if (m.rateMult) out.rateMult *= m.rateMult;
      if (m.rangeMult) out.rangeMult *= m.rangeMult;
      if (m.splashMult) out.splashMult *= m.splashMult;
      if (m.splashRadius) out.splashRadius = Math.max(out.splashRadius, m.splashRadius);
      if (m.multiShot) out.multiShot = Math.max(out.multiShot, m.multiShot);
      if (m.burstCount) out.burstCount = Math.max(out.burstCount, m.burstCount);
      if (m.rollDistance) out.rollDistance = Math.max(out.rollDistance, m.rollDistance);
      if (m.rollDistanceAdd) out.rollDistance += m.rollDistanceAdd;
      if (m.critChance) {
        out.critChance = Math.max(out.critChance, m.critChance);
        out.critMult = Math.max(out.critMult, m.critMult || 2);
      }
      if (m.slowFactor) {
        out.slowFactor = Math.min(out.slowFactor, m.slowFactor);
        out.slowDuration = Math.max(out.slowDuration, m.slowDuration || 2.2);
      }
      if (m.stunDuration) out.stunDuration = Math.max(out.stunDuration, m.stunDuration);
      if (m.knockback) out.knockback = Math.max(out.knockback, m.knockback);
      if (m.revealRadius) out.revealRadius = Math.max(out.revealRadius, m.revealRadius);
      if (m.bonusGoldMult) out.bonusGoldMult = Math.max(out.bonusGoldMult, m.bonusGoldMult);
      if (m.markVulnMult) out.markVulnMult = Math.max(out.markVulnMult, m.markVulnMult);
      if (m.shatterThreshold) out.shatterThreshold = Math.max(out.shatterThreshold, m.shatterThreshold);
      if (m.bossMelosMult) out.bossMelosMult = Math.max(out.bossMelosMult, m.bossMelosMult);
      if (m.nobleBonusMult) out.nobleBonusMult = Math.max(out.nobleBonusMult, m.nobleBonusMult);
      if (m.visualLevel) out.visualLevel = Math.max(out.visualLevel, m.visualLevel);
    };

    const tRank = tower.trunkRank || 0;
    const trunkList = cfg.trunk || [];
    for (let i = 0; i < Math.min(tRank, trunkList.length); i++) {
      applyMods(trunkList[i].mods);
    }

    if (tower.chosenBranch && cfg[tower.chosenBranch]) {
      const bRank = tower.branchRank || 0;
      const bTiers = cfg[tower.chosenBranch].tiers || [];
      for (let i = 0; i < Math.min(bRank, bTiers.length); i++) {
        applyMods(bTiers[i].mods);
      }
    }

    return out;
  }

  // Közös Törzs szint (1. és 2. szint) megvehetőségének ellenőrzése
  getTowerTrunkTierStatus(tower, tier) {
    const cfg = TOWER_UPGRADE_PATHS[tower?.typeId];
    const tierSpec = cfg?.trunk?.[tier - 1];
    if (!tierSpec) return { status: 'invalid', cost: null, tierSpec: null };

    const curTrunk = tower.trunkRank || 0;
    const costMult = this.storage.getBonuses().towerCostMult || 1;
    const effCost = Math.round((tierSpec.goldCost * costMult) / 5) * 5;

    if (curTrunk >= tier) return { status: 'owned', cost: effCost, tierSpec };
    if (!this.storage.isTurretTrunkTierUnlocked(tower.typeId, tier)) {
      return { status: 'locked_tree', cost: effCost, tierSpec };
    }
    if (tier > curTrunk + 1) {
      return { status: 'locked_prev', cost: effCost, tierSpec };
    }
    return { status: 'ready', cost: effCost, tierSpec };
  }

  // 3. szint (3 ágból 1 választás!) + 4. & 5. szint továbbfejlesztés állapotának ellenőrzése
  getTowerBranchTierStatus(tower, pathKey, tier) {
    const cfg = TOWER_UPGRADE_PATHS[tower?.typeId];
    const idx = tier - 3; // 3 -> 0, 4 -> 1, 5 -> 2
    const tierSpec = cfg?.[pathKey]?.tiers?.[idx];
    if (!tierSpec) return { status: 'invalid', cost: null, tierSpec: null };

    const curTrunk = tower.trunkRank || 0;
    const chosen = tower.chosenBranch || null;
    const curBranchRank = tower.branchRank || 0;
    const costMult = this.storage.getBonuses().towerCostMult || 1;
    const effCost = Math.round((tierSpec.goldCost * costMult) / 5) * 5;

    if (chosen === pathKey && curBranchRank >= idx + 1) {
      return { status: 'owned', cost: effCost, tierSpec };
    }
    if (chosen && chosen !== pathKey) {
      return { status: 'locked_other', cost: effCost, tierSpec, reason: 'Másik ág aktív' };
    }
    if (!this.storage.isTurretPathTierUnlocked(tower.typeId, pathKey, tier)) {
      return { status: 'locked_tree', cost: effCost, tierSpec };
    }
    if (curTrunk < 2) {
      return { status: 'locked_trunk', cost: effCost, tierSpec, reason: 'Előbb: 2. szint' };
    }
    if (idx + 1 > curBranchRank + 1) {
      return { status: 'locked_prev', cost: effCost, tierSpec };
    }
    return { status: 'ready', cost: effCost, tierSpec };
  }

  applyTowerVisualLevel(tower, targetLvl) {
    const clamped = Math.max(1, Math.min(3, targetLvl));
    if (clamped <= tower.level) return;
    tower.level = clamped;
    if (tower.typeId === 'sorcsap' || tower.typeId === 'koktel') {
      const prevRotY = tower.mesh.userData.head ? tower.mesh.userData.head.rotation.y : 0;
      this.scene.remove(tower.mesh);
      const nextMesh = createTowerMesh(tower.typeId, tower.level);
      nextMesh.position.set(tower.pad.x, 0.1, tower.pad.z);
      if (nextMesh.userData.head) nextMesh.userData.head.rotation.y = prevRotY;
      this.scene.add(nextMesh);
      tower.mesh = nextMesh;
    } else {
      const trim = tower.mesh.userData.trimRing;
      if (trim) {
        trim.material.color.setHex(tower.level === 2 ? 0xdca83b : 0xffe066);
        trim.material.emissive.setHex(tower.level === 2 ? 0x4a3105 : 0x7a5108);
        trim.material.emissiveIntensity = 0.45;
      }
      tower.mesh.scale.setScalar(1 + (tower.level - 1) * 0.06);
    }
  }

  upgradeTowerTrunk(tower) {
    if (!tower || tower.kind !== 'turret') return false;
    const nextTier = (tower.trunkRank || 0) + 1;
    const st = this.getTowerTrunkTierStatus(tower, nextTier);
    if (st.status !== 'ready') return false;
    if (this.gold < st.cost) {
      this.cb.onFloatingText(tower.pad.x, 1.8, tower.pad.z, 'Nincs elég Arany!', 'warn');
      return false;
    }

    this.gold -= st.cost;
    tower.trunkRank = nextTier;
    tower.totalSpent += st.cost;

    const pMods = this.getTowerPathMods(tower);
    this.applyTowerVisualLevel(tower, pMods.visualLevel);

    this.sfx.playUpgrade();
    this.particles.burstCelebration(new THREE.Vector3(tower.pad.x, 0.55, tower.pad.z));
    this.cb.onFloatingText(tower.pad.x, 2.0, tower.pad.z, `${st.tierSpec.name}!`, 'gold');

    this.showRange(tower.pad.x, tower.pad.z, this.getTowerRange(tower));
    this.storage.saveTavernSnapshot(this.gold, this.towers);
    this.cb.onSelectTower(tower);
    this.cb.onStateChange();
    return true;
  }

  upgradeTowerBranch(tower, pathKey) {
    if (!tower || tower.kind !== 'turret') return false;
    const nextIdx = tower.chosenBranch === pathKey ? (tower.branchRank || 0) : 0;
    const nextTier = nextIdx + 3; // 3, 4, 5
    const st = this.getTowerBranchTierStatus(tower, pathKey, nextTier);
    if (st.status !== 'ready') return false;
    if (this.gold < st.cost) {
      this.cb.onFloatingText(tower.pad.x, 1.8, tower.pad.z, 'Nincs elég Arany!', 'warn');
      return false;
    }

    this.gold -= st.cost;
    tower.chosenBranch = pathKey;
    tower.branchRank = nextIdx + 1;
    tower.totalSpent += st.cost;

    const pMods = this.getTowerPathMods(tower);
    this.applyTowerVisualLevel(tower, pMods.visualLevel);

    this.sfx.playUpgrade();
    this.particles.burstCelebration(new THREE.Vector3(tower.pad.x, 0.55, tower.pad.z));
    this.cb.onFloatingText(tower.pad.x, 2.0, tower.pad.z, `${st.tierSpec.name}!`, 'gold');

    this.showRange(tower.pad.x, tower.pad.z, this.getTowerRange(tower));
    this.storage.saveTavernSnapshot(this.gold, this.towers);
    this.cb.onSelectTower(tower);
    this.cb.onStateChange();
    return true;
  }

  getTowerRange(tower, overrideLevel = null) {
    const spec = TOWERS[tower.typeId];
    const lvl = overrideLevel ?? tower.level;
    const bonuses = this.storage.getBonuses();
    let mult = bonuses.globalRangeMult || 1;
    if (tower.typeId === 'sorcsap') mult = bonuses.rangeMult.sor;
    else if (tower.typeId === 'palinka') mult = bonuses.rangeMult.palinka;
    else if (tower.typeId === 'koktel') mult = bonuses.rangeMult.koktel;
    else if (tower.typeId === 'rum') mult = bonuses.rangeMult.rum;
    else if (tower.typeId === 'rendeles') mult = bonuses.rangeMult.rendeles;
    else if (spec.kind === 'station') mult = bonuses.rangeMult.station;
    const evRangeMult = this.activeEvent?.rangeMult || 1;
    if (spec.kind === 'turret') {
      const pMods = this.getTowerPathMods(tower);
      return spec.range * mult * pMods.rangeMult * evRangeMult;
    }
    return spec.range * (1 + (lvl - 1) * 0.12) * mult * evRangeMult;
  }

  getTowerStats(tower, overrideLevel = null) {
    const spec = TOWERS[tower.typeId];
    const lvl = overrideLevel ?? tower.level;
    const bonuses = this.storage.getBonuses();

    if (spec.kind === 'turret') {
      const pMods = this.getTowerPathMods(tower);
      const potency = bonuses.drinkPotency[spec.drinkType] || 1;
      const tolPassive = bonuses.drinkTolMult?.[spec.drinkType] || 1;
      const rateMult = bonuses.fireRateMult[spec.drinkType] || 1;
      const splashPassive = tower.typeId === 'koktel' ? 1 : (bonuses.turretSplashMult?.[spec.drinkType] || 1);
      const splashBase = Math.max(
        tower.typeId === 'koktel'
          ? spec.splashRadius * bonuses.koktelSplashMult
          : tower.typeId === 'palinka' && bonuses.palinkaSplash
          ? 2.2
          : spec.splashRadius || 0,
        pMods.splashRadius || 0
      );
      return {
        range: this.getTowerRange(tower, lvl),
        fireRate: spec.fireRate * rateMult * pMods.rateMult,
        toleranceDamage: spec.toleranceDamage * potency * tolPassive * pMods.tolMult,
        intoxicationDamage: spec.intoxicationDamage * potency * pMods.dmgMult,
        splashRadius: splashBase ? splashBase * splashPassive * pMods.splashMult : 0,
        pathMods: pMods,
      };
    }

    if (tower.typeId === 'rendeles') {
      return {
        range: this.getTowerRange(tower, lvl),
        scanBonus: 1 + (lvl - 1) * 0.12 + bonuses.stationScanBonusAdd,
      };
    }

    const extraHold = tower.typeId === 'darts' ? bonuses.dartsHoldBonus : bonuses.biliardHoldBonus;
    const extraSlots = tower.typeId === 'biliard' ? bonuses.biliardExtraSlot : 0;
    return {
      range: this.getTowerRange(tower, lvl),
      maxTargets: spec.maxTargets + extraSlots,
      holdDuration: spec.holdDuration + (lvl - 1) * 0.65 + extraHold,
      reengageCooldown: Math.max(4.0, spec.reengageCooldown - (lvl - 1) * 0.7),
    };
  }

  cycleSelectedTowerPriority() {
    const tower = this.selectedTower;
    if (!tower || tower.kind !== 'turret') return;
    const order = ['first', 'weakness', 'closest', 'strongest'];
    const cur = order.indexOf(tower.targetPriority || 'first');
    tower.targetPriority = order[(cur + 1) % order.length];
    this.sfx.playScanPing();
    this.cb.onSelectTower(tower);
  }

  toggleCameraFollow() {
    this.cameraFollow = !this.cameraFollow;
    if (this.cameraFollow) this.overviewCamera = false;
    this.cb.onBanner(
      this.cameraFollow ? 'Kamerakövetés: Be (Kocsmáros követése)' : 'Kamerakövetés: Ki (Szabad kamera)',
      'normal'
    );
    this.cb.onStateChange();
  }

  // 1 kattintásos „Teljes Kocsma” kamera-nézet ([F]): minden nyitott szoba egyetlen képernyőn, görgetés nélkül!
  toggleOverviewCamera() {
    if (this.mode !== 'playing') return;
    this.overviewCamera = !this.overviewCamera;
    const bonuses = this.storage.getBonuses();
    if (this.overviewCamera) {
      this.cameraFollow = false;
      const hasC = bonuses.unlockCellar;
      const hasV = bonuses.unlockVip;
      if (hasC && hasV) {
        this.targetCamTarget.set(0, 0.2, 0.2);
        this.targetCamZoom = 46;
      } else if (hasC) {
        this.targetCamTarget.set(-5.4, 0.2, 0.2);
        this.targetCamZoom = 37;
      } else if (hasV) {
        this.targetCamTarget.set(5.4, 0.2, 0.2);
        this.targetCamZoom = 37;
      } else {
        this.targetCamTarget.set(0, 0.2, 0.2);
        this.targetCamZoom = 29;
      }
      this.cb.onBanner('Teljes Kocsma áttekintő nézet [F] — minden nyitott szoba látható!', 'info');
    } else {
      this.targetCamTarget.set(this.player?.x || 0, 0.2, this.player?.z || 0.2);
      this.targetCamZoom = 25;
      this.cb.onBanner('Normál közelítő nézet [F]', 'normal');
    }
    this.cb.onStateChange();
  }

  // Kocsmai Takarékpénztár (Bank): szabad befizetés & kivétel (akár a teljes pénz berakható!)
  getAvailableGoldForBank() {
    if (this.mode === 'playing') return Math.max(0, Math.floor(this.gold));
    const saved = this.storage.getTavernGold();
    return Math.max(0, Math.floor(saved !== null ? saved : this.storage.getBonuses().startingGold));
  }

  depositGoldToBank(amount) {
    const avail = this.getAvailableGoldForBank();
    const amt = Math.max(0, Math.min(avail, Math.floor(amount)));
    if (amt <= 0) return 0;
    if (this.mode === 'playing') {
      this.gold -= amt;
      this.storage.saveTavernSnapshot(this.gold, this.towers);
    } else {
      this.storage.data.tavernGold = avail - amt;
      this.storage.save();
    }
    this.storage.depositToBank(amt);
    this.sfx.playCoinChime();
    this.cb.onStateChange();
    return amt;
  }

  withdrawGoldFromBank() {
    const withdrawn = this.storage.withdrawFromBank();
    if (withdrawn <= 0) return 0;
    if (this.mode === 'playing') {
      this.gold += withdrawn;
      this.storage.saveTavernSnapshot(this.gold, this.towers);
    } else {
      const cur = this.getAvailableGoldForBank();
      this.storage.data.tavernGold = cur + withdrawn;
      this.storage.save();
    }
    this.sfx.playCoinChime();
    this.cb.onStateChange();
    return withdrawn;
  }

  buildShiftAnalytics() {
    const turretStats = this.towers
      .filter((t) => t.kind === 'turret')
      .map((t) => ({
        name: TOWERS[t.typeId]?.shortName || t.typeId,
        typeId: t.typeId,
        branch: t.chosenBranch || null,
        stage: (t.trunkRank || 0) + (t.branchRank || 0),
        damage: Math.round(t.damageDealt || 0),
        served: t.servedCount || 0,
      }))
      .sort((a, b) => b.damage - a.damage);
    const totalDamage = turretStats.reduce((s, t) => s + t.damage, 0);
    const topTowers = turretStats.slice(0, 3).map((t) => ({
      ...t,
      sharePct: totalDamage > 0 ? Math.round((t.damage / totalDamage) * 100) : 0,
    }));
    const leaksList = Object.entries(this.dayLeaksByType || {})
      .map(([type, info]) => ({
        type,
        name: GUEST_TYPES[type]?.name || type,
        count: info.count || 0,
        hirnevLost: info.hirnevLost || 0,
      }))
      .sort((a, b) => b.hirnevLost - a.hirnevLost);
    return { topTowers, leaksList, totalDamage };
  }

  getTowerCost(typeId) {
    const spec = TOWERS[typeId];
    if (!spec) return 0;
    const mult = this.storage.getBonuses().towerCostMult || 1;
    return Math.round((spec.cost * mult) / 5) * 5;
  }

  getUpgradeCost(tower) {
    if (tower.level >= 3) return null;
    if (tower.level >= this.storage.getMaxTowerLevel(tower.typeId)) return null;
    const spec = TOWERS[tower.typeId];
    const mult = this.storage.getBonuses().towerCostMult || 1;
    return Math.round((spec.upgradeBaseCost * Math.pow(1.65, tower.level - 1) * mult) / 5) * 5;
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
      } else if (tower.typeId === 'palinka') {
        reqSkillName = tower.level === 1 ? 'Pálinka 2. szint' : 'Pálinka 3. szint (MAX)';
      } else if (tower.typeId === 'koktel') {
        reqSkillName = tower.level === 1 ? 'Koktélágyú 2. szint' : 'Koktélágyú 3. szint (MAX)';
      } else if (tower.typeId === 'rum') {
        reqSkillName = tower.level === 1 ? 'Rumos-ágyú 2. szint' : 'Rumos-ágyú 3. szint (MAX)';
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

  placeTowerOnPad(pad, typeId, bypassReach = false) {
    const spec = TOWERS[typeId];
    if (!spec || !this.storage.isTowerUnlocked(typeId) || !pad.unlocked || pad.tower) return false;
    if (this.isTutorialRun && this.towers.length >= 1) {
      this.cb.onFloatingText(pad.x, 1.5, pad.z, 'Oktató módban csak 1 torony engedélyezett!', 'warn');
      this.cb.onBanner('Az oktató estén csak 1 Sörágyút rakhatsz le!', 'warn');
      this.selectedBuildType = null;
      this.cb.onSelectBuild(null);
      return false;
    }
    const effCost = this.getTowerCost(typeId);
    if (this.gold < effCost) {
      this.cb.onFloatingText(pad.x, 1.4, pad.z, 'Nincs elég Arany!', 'warn');
      return false;
    }

    // Ha a Kocsmáros távol van a padlólaptól, normál játékban odasétál — SZÜNET alatti tervezéskor viszont azonnal lerakható!
    const dist = Math.hypot(pad.x - this.player.x, pad.z - this.player.z);
    if (!bypassReach && !this.paused && dist > this.player.buildReach) {
      this.player.pendingBuild = { pad, typeId };
      this.cb.onFloatingText(this.player.x, 2.2, this.player.z, 'Odasétálok építeni!', 'info');
      return true;
    }

    // Kocsmáros a pad felé fordul és felépíti a tornyot
    this.player.pendingBuild = null;
    this.player.angle = Math.atan2(pad.x - this.player.x, pad.z - this.player.z);
    this.player.mesh.rotation.y = this.player.angle;
    this.player.actionAnim = 0.36;

    this.gold -= effCost;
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
      trunkRank: 0,
      chosenBranch: null,
      branchRank: 0,
      burstQueue: 0,
      burstTimer: 0,
      totalSpent: effCost,
      cooldown: 0.1,
      reloadAnim: 0, // >0: csapóajtó nyitási animáció folyamatban
      reloadDuration: 0.52,
      armAnim: 0,
      scanTimer: 0,
      heldGuests: [],
      damageDealt: 0,
      servedCount: 0,
      targetPriority: 'first',
    };

    pad.tower = tower;
    this.towers.push(tower);
    this.sfx.playBuild();
    this.particles.burstDrinkSplash(new THREE.Vector3(pad.x, 0.5, pad.z), 0xffd25a, 7);

    const keepBuilding =
      Boolean(this.settings?.get('continuousBuild')) &&
      this.gold >= this.getTowerCost(typeId);
    if (!keepBuilding) {
      this.selectedBuildType = null;
      this.cb.onSelectBuild(null);
      this.selectTower(tower);
    } else {
      this.cb.onSelectBuild(this.selectedBuildType);
    }
    this.storage.saveTavernSnapshot(this.gold, this.towers);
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
      if (tower.sabotageMesh) {
      this.scene.remove(tower.sabotageMesh);
      tower.sabotageMesh = null;
    }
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
    this.storage.saveTavernSnapshot(this.gold, this.towers);
    this.cb.onSelectTower(tower);
    this.cb.onStateChange();
    return true;
  }

  sellSelectedTower() {
    const tower = this.selectedTower;
    if (!tower) return false;
    if (this.isTutorialRun) {
      this.cb.onFloatingText(tower.pad.x, 1.8, tower.pad.z, 'Az oktató ágyú nem eladható!', 'warn');
      return false;
    }
    const refund = this.getSellValue(tower);
    this.gold += refund;

    // Esetlegesen feltartott vendégek elengedése
    for (const g of tower.heldGuests) {
      if (g.distractedBy === tower) {
        g.distractedBy = null;
        g.distractTimer = 0;
      }
    }

    if (tower.sabotageMesh) {
      this.scene.remove(tower.sabotageMesh);
      tower.sabotageMesh = null;
    }
    this.scene.remove(tower.mesh);
    tower.pad.tower = null;
    this.towers = this.towers.filter((t) => t !== tower);

    this.sfx.playSell();
    this.cb.onFloatingText(tower.pad.x, 1.6, tower.pad.z, `+${refund} Arany`, 'gold');
    this.selectTower(null);
    this.storage.saveTavernSnapshot(this.gold, this.towers);
    this.cb.onStateChange();
    return true;
  }

  // --- AKTÍV KOCSMÁROS KÉPESSÉGEK (3 DB — Képesség-mester erősíti!) ---
  showAbilityPreview() {}
  hideAbilityPreview() {}

  triggerAbility(abilityId) {
    if (this.mode !== 'playing' || this.paused) return false;
    const spec = ABILITIES[abilityId];
    if (!spec) return false;
    if (!this.storage.isAbilityUnlocked(abilityId)) {
      this.cb.onBanner(
        `A(z) „${spec.name}” képesség az Emeleti hálószoba Kézikönyvében [E] oldható fel!`,
        'warn'
      );
      return false;
    }
    if (this.abilityCooldowns[abilityId] > 0) return false;

    const bonuses = this.storage.getBonuses();
    const cdMult = bonuses.abilityCooldownMult?.[abilityId] ?? bonuses.cooldownMultiplier ?? 1;
    const cd = spec.cooldown * cdMult;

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
      const volleyMult = bonuses.hazVolleyMult || 1;
      this.abilityCooldowns[abilityId] = cd;
      this.player.actionAnim = 0.45;
      this.sfx.playHouseSpecial();
      this.particles.spawnRing(new THREE.Vector3(this.player.x, 0, this.player.z), 0xffd25a, bonuses.auraRadius, 0.55);
      this.cb.onBanner(
        bonuses.hazVolleyCrit
          ? 'A ház ajándéka+! KRITIKUS összehangolt sortűz!'
          : 'A ház ajándéka! Összehangolt ingyenes sortűz!',
        'gold'
      );

      for (const t of turrets) {
        this.particles.spawnRing(new THREE.Vector3(t.pad.x, 0, t.pad.z), 0xffd25a, 2.4, 0.55);
        let target = this.findBestTarget(t, this.getTowerRange(t) * 1.75);
        if (!target && activeGuests.length > 0) {
          target = activeGuests.reduce((best, g) => (g.pathDist > best.pathDist ? g : best), activeGuests[0]);
        }
        if (target) {
          this.fireTurret(t, target, true, volleyMult);
        }
      }
      this.cb.onStateChange();
      return true;
    }

    if (abilityId === 'zaroraKolomp') {
      this.abilityCooldowns[abilityId] = cd;
      this.player.actionAnim = 0.45;
      this.bellSwingTimer = 1.6;
      this.sfx.playBellRing();
      this.triggerShake(0.42);
      this.particles.spawnRing(new THREE.Vector3(2.5, 0, 6.4), 0xffd740, 12, 0.75);
      this.cb.onBanner(
        bonuses.bellExtraStun > 0
          ? 'Záróra-kolomp+! Hatalmas hátralökés és bénítás!'
          : 'Záróra-kolomp! A vendégek hátratántorodtak!',
        'gold'
      );

      const kbMult = bonuses.bellKnockbackMult || 1;
      const extraStun = bonuses.bellExtraStun || 0;
      const candidates = this.guests
        .filter((g) => g.state === 'walking')
        .sort((a, b) => b.pathDist - a.pathDist)
        .slice(0, Math.round(spec.maxAffected * kbMult));

      for (const g of candidates) {
        if (bonuses.bossAuthorityRank > 0 && g.ironWill && !g.ironWillBroken) {
          this.shatterIronWill(g);
        }
        const kb = (g.isBoss ? spec.knockbackDistance * 0.45 : spec.knockbackDistance) * kbMult;
        g.pathDist = Math.max(0.5, g.pathDist - kb);
        const stunDur = (g.isBoss ? 1.1 : spec.staggerDuration) + (g.isBoss ? extraStun * 0.5 : extraStun);
        g.staggerTimer = Math.max(g.staggerTimer, stunDur);
        g.distractedBy = null;
        g.distractTimer = 0;
        const pos = this.samplePath(g.pathDist);
        g.mesh.position.set(pos.x, 0, pos.z);
        this.particles.burstDrinkSplash(g.mesh.position, 0xffd740, 6);
        this.cb.onFloatingText(pos.x, 2.0, pos.z, extraStun > 0 ? 'Bénítva!' : 'Hátralökve!', 'info');
      }
      this.cb.onStateChange();
      return true;
    }

    if (abilityId === 'oriashordo') {
      this.abilityCooldowns[abilityId] = cd;
      this.player.actionAnim = 0.45;
      this.sfx.playBarrelRumble();
      this.triggerShake(0.55);
      this.cb.onBanner(
        bonuses.barrelFoamTrail
          ? 'Óriáshordó+! Széles hordó és lassító sörhab-ösvény!'
          : 'Óriáshordó gurítás a Söntéspulttól!',
        'gold'
      );

      const widthMult = bonuses.barrelWidthMult || 1;
      const mesh = createGiantBarrelMesh();
      mesh.scale.set(widthMult, 1 + (widthMult - 1) * 0.35, 1 + (widthMult - 1) * 0.35);
      const start = this.samplePath(this.totalPathLength);
      mesh.position.set(start.x, 0, start.z);
      mesh.rotation.y = start.angle + Math.PI;
      this.scene.add(mesh);

      this.barrels.push({
        mesh,
        pathDist: this.totalPathLength,
        speed: spec.speed,
        widthMult,
        powerMult: widthMult,
        foamTrail: bonuses.barrelFoamTrail,
        foamDuration: bonuses.barrelFoamDuration || 5.0,
        foamAcc: 0,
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
    const newlyDiscovered = this.storage.markGuestDiscovered(spawnEntry.type);
    const spec = GUEST_TYPES[spawnEntry.type];
    const mesh = createGuestMesh(spawnEntry.type);
    mesh.scale.setScalar(spec.scale);
    const start = this.samplePath(0);
    mesh.position.set(start.x, 0, start.z);
    mesh.rotation.y = start.angle;
    this.scene.add(mesh);

    // Kiemelt vagy ritkább vendégek belépő karakterhangja (Boss, Agresszív, Adóbehajtó, Büdös, Szurkoló, Báró, Dandy)
    const notableSpawn =
      spec.isBoss ||
      spec.isTaxCollector ||
      spec.tauntsTurrets ||
      spec.scaresAheadRadius > 0 ||
      spec.drumAuraRadius > 0 ||
      spawnEntry.type === 'baro' ||
      spawnEntry.type === 'dandy' ||
      Math.random() < 0.35;
    if (notableSpawn) {
      this.sfx.playGuestVoice(spawnEntry.type, 'spawn');
    }

    const bonuses = this.storage.getBonuses();
    let maxTol = Math.round(spec.tolerance * spawnEntry.tolMult * 10) / 10;
    // Házirend & dorong tekintélye: ha mégis jön Agresszív iszákos, 20%-kal kisebb a tűréshatára!
    if (spawnEntry.type === 'agressziv' && bonuses.hasHouseRules) {
      maxTol = Math.max(4, Math.round(maxTol * 0.8 * 10) / 10);
    }
    const maxIntox = Math.round(spec.intoxicationMax * spawnEntry.intoxMult);
    let scaresRadius = spec.scaresAheadRadius || 0;
    // Mosdó & friss levegő: ha mégis betéved egy Büdös alkesz, a tiszta kocsma csökkenti a bűzét!
    if (spawnEntry.type === 'budos' && bonuses.hasRestroom) {
      scaresRadius = scaresRadius * 0.48;
    }

    const isIronWill = !!spawnEntry.ironWill;
    let ironWillRing = null;
    if (isIronWill) {
      ironWillRing = new THREE.Mesh(
        new THREE.RingGeometry(0.68, 0.94, 18),
        new THREE.MeshBasicMaterial({
          color: 0xa66eff,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.82,
          depthWrite: false,
        })
      );
      ironWillRing.rotation.x = -Math.PI / 2;
      ironWillRing.position.y = 0.09;
      mesh.add(ironWillRing);
    }

    const beerAdapt = this.storage.getGuestBeerAdaptation(spawnEntry.type);
    const guest = {
      id: this.nextGuestId++,
      type: spawnEntry.type,
      name: spec.name,
      weakness: spec.weakness,
      weaknessRevealed: false,
      revealedByCounter: false,
      ironWill: isIronWill,
      ironWillBroken: false,
      ironWillRing,
      ironWillQuipCd: 0,
      beerAdaptMult: beerAdapt.mult,
      beerAdaptPct: beerAdapt.resistPct,
      beerAdaptDays: beerAdapt.daysSeen,
      beerAdaptQuipCd: 0,
      scanBonus: 1,
      tolerance: maxTol,
      maxTolerance: maxTol,
      intoxication: 0,
      maxIntoxication: maxIntox,
      baseSpeed: spec.speed * (bonuses.guestSpeedMult || 1),
      goldReward: spec.goldReward,
      hirnevBonus: spec.hirnevBonus || 0,
      hirnevDamage: spec.hirnevDamage || 4,
      goldSteal: spec.goldSteal || 0,
      isTaxCollector: !!spec.isTaxCollector,
      isBoss: !!spec.isBoss,
      tauntsTurrets: !!spec.tauntsTurrets,
      scaresAheadRadius: scaresRadius,
      hasteBoost: spec.hasteBoost || 1,
      drumAuraRadius: spec.drumAuraRadius || 0,
      drumHasteBoost: this.activeEvent?.drumHasteBoost || 1.32,
      drumPulseCd: 0.6,
      drumHasteTimer: 0,
      drumHasteMult: 1,
      admiresMirror: !!spec.admiresMirror,
      admiredMirrorDone: false,
      mirrorAdmireTimer: 0,
      resistDrink: spec.resistDrink || null,
      resistMult: spec.resistMult || 0.25,
      resistBrokenMult: spec.resistBrokenMult || 0.45,
      immuneQuips: spec.immuneQuips || null,
      immuneQuipCd: 0,
      pathDist: 0,
      mesh,
      state: 'walking', // 'walking' | 'celebrating'
      celebrateTimer: 0,
      exitDir: new THREE.Vector3((Math.random() - 0.5) * 2, 0, -1).normalize(),
      walkPhase: Math.random() * Math.PI * 2,
      slowTimer: 0,
      slowFactor: 1,
      regularSlowTimer: 0,
      regularSlowFactor: 1,
      regularChatStopTimer: 0,
      regularStopCooldown: 0,
      scaredHasteTimer: 0,
      scaredHasteMult: 1,
      scaredCalloutCooldown: 0,
      staggerTimer: 0,
      distractedBy: null,
      distractTimer: 0,
      distractCooldown: 0,
      // Szinergia-státusz időzítők + komikus felkiáltások
      beerHitTimer: 0,
      palinkaHitTimer: 0,
      rumHitTimer: 0,
      calloutTimer: 3.5 + Math.random() * 5.5,
    };

    this.guests.push(guest);
    if (newlyDiscovered) {
      this.cb.onFloatingText(start.x, 2.55, start.z, `Új vendég a naplóban: ${spec.name}!`, 'info');
    } else if (beerAdapt.resistPct > 0 && Math.random() < 0.42) {
      const q = BEER_ADAPT_QUIPS[(Math.random() * BEER_ADAPT_QUIPS.length) | 0];
      this.cb.onFloatingText(start.x, 2.5, start.z, `„${q}” (-${beerAdapt.resistPct}% Sör)`, 'callout');
    } else if (spawnEntry.type === 'budos' && !bonuses.hasRestroom && Math.random() < 0.48) {
      const q = NO_RESTROOM_QUIPS[(Math.random() * NO_RESTROOM_QUIPS.length) | 0];
      this.cb.onFloatingText(start.x, 2.45, start.z, `„${q}”`, 'callout');
    } else if (spawnEntry.type === 'agressziv' && !bonuses.hasHouseRules && Math.random() < 0.48) {
      const q = NO_RULES_QUIPS[(Math.random() * NO_RULES_QUIPS.length) | 0];
      this.cb.onFloatingText(start.x, 2.45, start.z, `„${q}”`, 'callout');
    }
  }

  // Célpont választás:
  // 1) HA van Agresszív iszákos (tauntsTurrets) a hatótávban, MINDEN torony KÖTELEZŐEN őt lövi először!
  // 2) Különben a torony prioritása (Legelőrébb / Gyengeség / Legközelebb / Legerősebb) és az Okos Tüzelés dönt!
  findBestTarget(tower, range) {
    const spec = TOWERS[tower.typeId];
    const bonuses = this.storage.getBonuses();

    // AGRESSZÍV ISZÁKOS TAUNT — minden tornyot magára ránt!
    let tauntTarget = null;
    for (const g of this.guests) {
      if (g.state !== 'walking' || !g.tauntsTurrets) continue;
      const dist = Math.hypot(g.mesh.position.x - tower.pad.x, g.mesh.position.z - tower.pad.z);
      if (dist <= range) {
        if (!tauntTarget || g.pathDist > tauntTarget.pathDist) {
          tauntTarget = g;
        }
      }
    }
    if (tauntTarget) return tauntTarget;

    const prio = tower.targetPriority || 'first';
    let best = null;
    let bestScore = -Infinity;
    for (const g of this.guests) {
      if (g.state !== 'walking') continue;
      const dist = Math.hypot(g.mesh.position.x - tower.pad.x, g.mesh.position.z - tower.pad.z);
      if (dist > range) continue;

      let score = g.pathDist;
      if (prio === 'closest') score = -dist * 5;
      else if (prio === 'strongest') score = g.maxIntoxication + g.tolerance * 8;
      else if (prio === 'weakness' && g.weaknessRevealed && g.weakness === spec.drinkType) score += 200;

      // OKOS TÜZELÉS SZINERGIA: minden italtorony automatikusan a saját gyengeségű vagy 0 tűréshatárú vendégeket lövi először!
      if (bonuses.synOkosTuzeles) {
        if (g.resistDrink && g.resistDrink === spec.drinkType) {
          score -= 220;
        } else if (g.weaknessRevealed && g.weakness === spec.drinkType) {
          score += 240;
        } else if (g.tolerance <= 0) {
          score += 120;
        }
      } else if (g.weaknessRevealed && g.weakness === spec.drinkType) {
        score += 80;
      }

      if (score > bestScore) {
        bestScore = score;
        best = g;
      }
    }
    return best;
  }

  fireTurret(tower, target, isFreeVolley = false, powerMult = 1, isBurstFollowup = false) {
    const spec = TOWERS[tower.typeId];
    const stats = this.getTowerStats(tower);

    const head = tower.mesh.userData.head;
    let aimAngle = 0;
    if (head) {
      const dx = target.mesh.position.x - tower.pad.x;
      const dz = target.mesh.position.z - tower.pad.z;
      aimAngle = Math.atan2(dx, dz);
      head.rotation.y = aimAngle;
    }

    if (tower.typeId === 'sorcsap') {
      const muzzleY = tower.level === 1 ? 1.06 : tower.level === 2 ? 1.24 : 1.3;
      this.particles.burstFoamMuzzle(
        tower.pad.x,
        muzzleY,
        tower.pad.z,
        aimAngle,
        tower.level
      );
    }

    tower.reloadAnim = tower.reloadDuration;
    tower.armAnim = 0.25;
    this.sfx.playTurretFire(tower.typeId, tower.level);
    if (!isFreeVolley) {
      setTimeout(() => this.sfx.playTurretReload(tower.typeId), 95);
    }

    const spawnProjectileAt = (tgt, offsetAngle = 0) => {
      const pMesh = this.acquireProjectileMesh(spec.drinkType);
      const spawnFwd = tower.typeId === 'sorcsap' ? (tower.level >= 3 ? 0.68 : tower.level === 2 ? 0.52 : 0.42) : 0;
      const spawnY = tower.typeId === 'sorcsap' ? (tower.level === 1 ? 1.08 : tower.level === 2 ? 1.26 : 1.32) : 1.35;
      const startPos = new THREE.Vector3(
        tower.pad.x + Math.sin(aimAngle + offsetAngle) * spawnFwd,
        spawnY,
        tower.pad.z + Math.cos(aimAngle + offsetAngle) * spawnFwd
      );
      pMesh.position.copy(startPos);
      pMesh.rotation.set(0, 0, 0);
      pMesh.visible = true;

      const endPos = tgt.mesh.position.clone().add(new THREE.Vector3(0, 1.1, 0));
      const dist = startPos.distanceTo(endPos);
      const travelTime = Math.max(0.14, dist / spec.projectileSpeed);

      this.projectiles.push({
        mesh: pMesh,
        drinkType: spec.drinkType,
        target: tgt,
        startPos,
        lastTargetPos: endPos,
        elapsed: 0,
        duration: travelTime,
        arcHeight: spec.arcHeight || 0.75,
        toleranceDamage: stats.toleranceDamage * powerMult,
        intoxicationDamage: stats.intoxicationDamage * powerMult,
        splashRadius: stats.splashRadius,
        pathMods: stats.pathMods || null,
        sourceTower: tower,
      });
    };

    spawnProjectileAt(target, 0);

    // Többcélpontú lövés (Kettős Parittya 2–3, Kartács-Sortűz 3–4 célpont egyszerre!)
    const extraShots = Math.max(0, (stats.pathMods?.multiShot || 1) - 1);
    if (extraShots > 0) {
      const candidates = this.guests
        .filter(
          (g) =>
            g.state === 'walking' &&
            g !== target &&
            Math.hypot(g.mesh.position.x - tower.pad.x, g.mesh.position.z - tower.pad.z) <= stats.range
        )
        .sort((a, b) => b.pathDist - a.pathDist);
      for (let sIdx = 0; sIdx < Math.min(extraShots, candidates.length); sIdx++) {
        spawnProjectileAt(candidates[sIdx], (sIdx % 2 === 0 ? 1 : -1) * 0.14 * (1 + Math.floor(sIdx / 2)));
      }
    }

    // Villám-sorozatlövés (Sör-Gattling / Robotkar-Sorozó: 2 vagy 3 gyors lövés sorozatban!)
    if (!isBurstFollowup && (stats.pathMods?.burstCount || 1) > 1) {
      tower.burstQueue = stats.pathMods.burstCount - 1;
      tower.burstTimer = 0.095;
    }
  }

  // Ital hatásának alkalmazása: Puha ellenállás (-75% / -55% megtört pajzsnál), Gyengeség pajzs-átütés (1,0× normál hatásfok), 6 Szinergia-híd + 3-ágú módosítók!
  applyDrinkHit(guest, drinkType, tolDmg, intoxDmg, pathMods = null, sourceTower = null) {
    if (guest.state !== 'walking') return;
    const bonuses = this.storage.getBonuses();

    // PUHA ITAL-ELLENÁLLÁS (Defender's Quest „No Lock & Key” elv: 0% immunitás helyett -75% ellenállás, megtört pajzsnál -55%!)
    let resistDrinkMult = 1;
    if (guest.resistDrink && guest.resistDrink === drinkType) {
      resistDrinkMult = guest.tolerance > 0 ? (guest.resistMult || 0.25) : (guest.resistBrokenMult || 0.45);
      this.particles.burstDrinkSplash(guest.mesh.position, 0xd8e4ec, 4);
      if (guest.immuneQuipCd <= 0) {
        guest.immuneQuipCd = 3.2;
        this.sfx.playSpitReject(guest.type);
        const pct = Math.round((1 - resistDrinkMult) * 100);
        this.cb.onFloatingText(guest.mesh.position.x, 2.45, guest.mesh.position.z, `Ellenáll (-${pct}%)`, 'warn');
      }
    }

    // Szinergia-státuszok frissítése
    if (drinkType === 'sor') guest.beerHitTimer = 6.5;
    if (drinkType === 'palinka') guest.palinkaHitTimer = 6.5;
    if (drinkType === 'rum') {
      guest.rumHitTimer = 6.5;
      if (bonuses.rumSlows) {
        guest.slowTimer = Math.max(guest.slowTimer, 2.5);
        guest.slowFactor = Math.min(guest.slowFactor, 0.75);
      }
    }

    // SZINERGIA: FÉNYŰZŐ DICSEKVÉS (Koktél + Pult) — koktél találat felfedi a közeli vendégek gyengeségét!
    if (drinkType === 'koktel' && bonuses.synFenyuzoDicsekves) {
      let revealedAny = false;
      for (const other of this.guests) {
        if (other.state !== 'walking' || other.weaknessRevealed) continue;
        const d = Math.hypot(
          other.mesh.position.x - guest.mesh.position.x,
          other.mesh.position.z - guest.mesh.position.z
        );
        if (d <= 3.6) {
          other.weaknessRevealed = true;
          revealedAny = true;
        }
      }
      if (revealedAny) {
        this.sfx.playScanPing();
        this.cb.onFloatingText(guest.mesh.position.x, 2.4, guest.mesh.position.z, 'Fényűző dicsekvés!', 'info');
      }
    }

    // SZINERGIA: TENGERALATTJÁRÓ (Sörágyú + Rumos-ágyú) — rumos vendégen a sör azonnal szétrobbantja a maradék pajzsot!
    if (drinkType === 'sor' && bonuses.synTengeralattjaro && guest.rumHitTimer > 0 && guest.tolerance > 0) {
      guest.tolerance = 0;
      this.triggerShieldShatter(guest);
      this.cb.onFloatingText(guest.mesh.position.x, 2.6, guest.mesh.position.z, 'TENGERALATTJÁRÓ!', 'shatter');
    }

    const isWeakness = guest.weakness === drinkType;
    const heldMult = guest.distractedBy ? bonuses.heldDamageMult : 1;
    const totalSlotCrit = Math.min(1, (bonuses.slotCritChance || 0) + (bonuses.turretCritAdd?.[drinkType] || 0));
    const isSlotCrit = totalSlotCrit > 0 && Math.random() < totalSlotCrit;
    const isPathCrit = pathMods?.critChance > 0 && Math.random() < pathMods.critChance;
    const critMult = (isSlotCrit ? bonuses.slotCritMult : 1) * (isPathCrit ? pathMods.critMult || 2 : 1);
    const passiveGoldMult = bonuses.turretGoldMult?.[drinkType] || 1;
    if (passiveGoldMult > 1) {
      guest.pathBonusGoldMult = Math.max(guest.pathBonusGoldMult || 1, passiveGoldMult);
    }

    // 3-ágú torony-speciális effektek (lassítás, bénítás, hátralökés, felfedés, arany-jelölés, pajzszúzás!)
    let targetSpecMult = 1;
    if (pathMods) {
      if (pathMods.bossMelosMult > 1 && (guest.type === 'melos' || guest.isBoss)) {
        targetSpecMult *= pathMods.bossMelosMult;
      }
      if (pathMods.nobleBonusMult > 1 && (guest.type === 'uriember' || guest.isTaxCollector || guest.type === 'baro')) {
        targetSpecMult *= pathMods.nobleBonusMult;
      }
      if (pathMods.slowFactor < 1 && pathMods.slowDuration > 0) {
        guest.slowTimer = Math.max(guest.slowTimer, pathMods.slowDuration);
        guest.slowFactor = Math.min(guest.slowFactor, pathMods.slowFactor);
      }
      if (pathMods.stunDuration > 0 && guest.staggerTimer <= 0.1) {
        guest.staggerTimer = Math.max(guest.staggerTimer, pathMods.stunDuration);
      }
      if (pathMods.knockback > 0) {
        guest.pathDist = Math.max(0, guest.pathDist - pathMods.knockback);
      }
      if (pathMods.revealRadius > 0) {
        for (const other of this.guests) {
          if (other.state !== 'walking' || other.weaknessRevealed) continue;
          const d = Math.hypot(other.mesh.position.x - guest.mesh.position.x, other.mesh.position.z - guest.mesh.position.z);
          if (d <= pathMods.revealRadius) other.weaknessRevealed = true;
        }
      }
      if (pathMods.bonusGoldMult > 1) {
        guest.pathBonusGoldMult = Math.max(guest.pathBonusGoldMult || 1, pathMods.bonusGoldMult);
      }
      if (pathMods.markVulnMult > 1) {
        guest.pathVulnMult = Math.max(guest.pathVulnMult || 1, pathMods.markVulnMult);
      }
      if (pathMods.shatterThreshold > 0 && guest.tolerance > 0 && guest.tolerance / Math.max(1, guest.maxTolerance) <= pathMods.shatterThreshold) {
        guest.tolerance = 0;
        this.triggerShieldShatter(guest);
      }
    }
    const vulnMult = guest.pathVulnMult || 1;
    // SÖR-MEGSZOKÁS (3 naponta nő a visszatérő vendégek sör-rezisztenciája — „Már meg se kottyan ez a sör!”)
    let beerAdaptMult = 1;
    if (drinkType === 'sor' && guest.beerAdaptPct > 0 && guest.beerAdaptMult < 1) {
      beerAdaptMult = guest.beerAdaptMult;
      if (guest.beerAdaptQuipCd <= 0) {
        guest.beerAdaptQuipCd = 4.6;
        this.cb.onFloatingText(
          guest.mesh.position.x,
          2.45,
          guest.mesh.position.z,
          `Megszokta a sört! (-${guest.beerAdaptPct}%)`,
          'warn'
        );
      }
    }
    // 11. NAP+ ACÉLGYOMOR TÖRÉS: a „Főnök Tekintélye” nélkül -65% sebzés (puha fal — okos builddel + Aurával leküzdhető!)
    const ironWillActive = !!(guest.ironWill && !guest.ironWillBroken);
    let ironMult = 1;
    if (ironWillActive) {
      ironMult = 0.35;
      if (guest.ironWillQuipCd <= 0) {
        guest.ironWillQuipCd = 4.2;
        this.cb.onFloatingText(guest.mesh.position.x, 2.55, guest.mesh.position.z, 'ACÉLGYOMOR (-65%)!', 'danger');
      }
    } else if (guest.ironWill && guest.ironWillBroken) {
      ironMult = bonuses.authorityBonusMult || 1;
    }

    const mult = (guest.scanBonus || 1) * heldMult * critMult * targetSpecMult * vulnMult * beerAdaptMult * ironMult * resistDrinkMult;
    const effTolDmg = tolDmg * targetSpecMult * vulnMult * beerAdaptMult * ironMult * resistDrinkMult;

    if (isSlotCrit || isPathCrit) {
      this.sfx.playCritHit();
      this.particles.burstDrinkSplash(guest.mesh.position, 0xffe478, 5);
      this.cb.onFloatingText(guest.mesh.position.x, 2.45, guest.mesh.position.z, isPathCrit ? 'HABROBBANÁS 2×!' : 'KRITIKUS BÓDULAT!', 'gold');
    }

    let trackedImpact = 0;
    if (isWeakness && !ironWillActive) {
      // GYENGESÉG: arany szikrával azonnal átlépi a kék Tűréshatár pajzsot (1,0× — azonos hatásfokkal, mint pajzstörés után)!
      const gain = intoxDmg * mult;
      trackedImpact = gain;
      guest.intoxication = Math.min(guest.maxIntoxication, guest.intoxication + gain);
      this.sfx.playWeaknessHit();
      this.particles.burstDrinkSplash(guest.mesh.position, 0xffd740, 6);
      const pctGain = Math.max(1, Math.round((gain / guest.maxIntoxication) * 100));
      this.cb.onFloatingText(
        guest.mesh.position.x,
        2.1,
        guest.mesh.position.z,
        `Gyengeség! +${pctGain}%`,
        'weakness'
      );
    } else if (guest.tolerance > 0) {
      const prevTol = guest.tolerance;
      guest.tolerance = Math.max(0, guest.tolerance - effTolDmg);
      trackedImpact = (prevTol - guest.tolerance) * 6;
      if (guest.tolerance <= 0 && prevTol > 0) {
        this.triggerShieldShatter(guest);
        const overflow = Math.max(0, (effTolDmg - prevTol) / Math.max(0.01, effTolDmg));
        if (overflow > 0) {
          const ovGain = intoxDmg * overflow * mult;
          trackedImpact += ovGain;
          guest.intoxication = Math.min(guest.maxIntoxication, guest.intoxication + ovGain);
        }
      }
    } else {
      const gain = intoxDmg * mult;
      trackedImpact = gain;
      guest.intoxication = Math.min(guest.maxIntoxication, guest.intoxication + gain);
    }

    if (sourceTower && trackedImpact > 0) {
      sourceTower.damageDealt = (sourceTower.damageDealt || 0) + trackedImpact;
    }

    if (guest.intoxication >= guest.maxIntoxication) {
      if (sourceTower) sourceTower.servedCount = (sourceTower.servedCount || 0) + 1;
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

  // Főnök Tekintélye (Tapasztalat mester képesség): megtöri a 11. naptól érkező Acélgyomor védelmet!
  shatterIronWill(guest) {
    if (!guest || !guest.ironWill || guest.ironWillBroken) return;
    guest.ironWillBroken = true;
    if (guest.ironWillRing) {
      guest.ironWillRing.visible = false;
    }
    this.sfx.playShieldBreak();
    this.sfx.playBartenderVoice('authority');
    this.particles.spawnRing(guest.mesh.position.clone(), 0xffd740, 2.6, 0.55);
    this.particles.burstShieldShatter(guest.mesh.position);
    this.cb.onFloatingText(
      guest.mesh.position.x,
      2.65,
      guest.mesh.position.z,
      'TEKINTÉLY MEGTÖRTE!',
      'gold'
    );
  }

  spawnGoldDrop(x, z, amount) {
    const mesh = createGoldCoinDropMesh();
    const ox = (Math.random() - 0.5) * 0.65;
    const oz = (Math.random() - 0.5) * 0.65;
    mesh.position.set(x, 0.6, z);
    this.scene.add(mesh);
    this.goldDrops.push({
      mesh,
      x: x + ox,
      z: z + oz,
      startX: x,
      startZ: z,
      amount,
      age: 0,
      spinPhase: Math.random() * Math.PI * 2,
    });
  }

  serveGuestComplete(guest) {
    if (guest.state !== 'walking') return;
    guest.state = 'celebrating';
    guest.celebrateTimer = 1.65;
    guest.distractedBy = null;
    guest.distractTimer = 0;

    const bonuses = this.storage.getBonuses();
    let evGoldMult = this.activeEvent?.goldMult || 1;
    if (guest.type === 'budos' && this.activeEvent?.budosGoldMult) {
      evGoldMult *= this.activeEvent.budosGoldMult;
    }
    const reward = Math.round(guest.goldReward * bonuses.goldRewardMult * evGoldMult * (guest.pathBonusGoldMult || 1));
    this.servedCount += 1;
    this.gold += reward;
    const evHirnevBonus =
      guest.type === 'agressziv' && this.activeEvent?.agresszivHirnevBonus
        ? this.activeEvent.agresszivHirnevBonus
        : 0;
    const totalHirnevBonus = (guest.hirnevBonus || 0) + evHirnevBonus;
    this.sfx.playCoinChime();
    this.sfx.playGuestVoice(guest.type, 'served');
    this.particles.burstCelebration(guest.mesh.position);
    this.particles.burstDrinkSplash(guest.mesh.position, 0xfff6dc, 6);

    // Ha Rendelésfelvevő pult felfedte a gyengeségét ÉS úgy sikerült kiszolgálni, örökre bekerül a Vendéglistába!
    if (guest.weaknessRevealed && guest.revealedByCounter) {
      if (this.storage.markWeaknessDiscovered(guest.type)) {
        const dName = DRINK_TYPES[guest.weakness]?.name || guest.weakness;
        this.cb.onBanner(
          `Vendéglista: ${guest.name} gyengesége (${dName}) végleg feljegyezve!`,
          'gold'
        );
      }
    }

    if (guest.isTaxCollector) {
      this.cb.onFloatingText(
        guest.mesh.position.x,
        2.3,
        guest.mesh.position.z,
        `Elfelejtette az adót! +${reward} Arany`,
        'gold'
      );
    } else if (totalHirnevBonus > 0) {
      this.storage.addHirnev(totalHirnevBonus);
      this.runHirnevEarned += totalHirnevBonus;
      const prefix = guest.isBoss ? 'Bajnok kiszolgálva! ' : '';
      this.cb.onFloatingText(
        guest.mesh.position.x,
        guest.isBoss ? 2.6 : 2.3,
        guest.mesh.position.z,
        `${prefix}+${reward} Arany, +${totalHirnevBonus} Hírnév`,
        'gold'
      );
    } else {
      this.cb.onFloatingText(
        guest.mesh.position.x,
        2.15,
        guest.mesh.position.z,
        `+${reward} Arany`,
        'gold'
      );
    }
    this.cb.onStateChange();
  }

  guestReachedBar(guest) {
    const gx = guest.mesh.position.x;
    const gz = guest.mesh.position.z;
    this.scene.remove(guest.mesh);
    guest.state = 'removed';
    this.dayLeaks += 1;
    this.sfx.playLeakWarn();
    this.sfx.playAngryMutters(guest.type);

    const bonuses = this.storage.getBonuses();
    let loss = Math.max(1, Math.round((guest.hirnevDamage || 4) * (bonuses.hirnevLossMult || 1)));
    // Normál 18 Hírnévnél sima -4 (5 Melós = csőd); csak extra magas Hírnévvel való újrajátszáskor skálázunk
    if (this.isTutorialRun) {
      const curH = this.storage.getHirnev();
      if (curH > 22) {
        loss = Math.max(loss, Math.ceil(curH / 5));
      } else {
        loss = Math.max(loss, 4);
      }
    }
    if (!this.dayLeaksByType) this.dayLeaksByType = {};
    if (!this.dayLeaksByType[guest.type]) {
      this.dayLeaksByType[guest.type] = { count: 0, hirnevLost: 0 };
    }
    this.dayLeaksByType[guest.type].count += 1;
    this.dayLeaksByType[guest.type].hirnevLost += loss;
    const prevHirnev = this.storage.getHirnev();
    const nextHirnev = prevHirnev - loss;
    this.storage.addHirnev(-loss);

    if (guest.isTaxCollector) {
      const stolen = Math.min(this.gold, guest.goldSteal);
      this.gold -= stolen;
      const quip = TAX_COLLECTOR_INSULTS[Math.floor(Math.random() * TAX_COLLECTOR_INSULTS.length)];
      this.cb.onFloatingText(gx, 2.75, gz, `„${quip}”`, 'insult');
      const txt =
        stolen > 0
          ? `-${loss} Hírnév • -${stolen} Arany (Adóbehajtó)!`
          : `-${loss} Hírnév (Adóbehajtó)!`;
      this.cb.onFloatingText(2.5, 2.05, 6.2, txt, 'danger');
    } else {
      const insult = ANGRY_GUEST_INSULTS[Math.floor(Math.random() * ANGRY_GUEST_INSULTS.length)];
      this.cb.onFloatingText(gx, 2.75, gz, `„${insult}”`, 'insult');
      this.cb.onFloatingText(2.5, 2.0, 6.2, `-${loss} Hírnév (${guest.name})!`, 'danger');
    }

    if (nextHirnev <= 0 || this.storage.getHirnev() <= 0) {
      this.triggerBankruptcy(guest, loss);
      return;
    }
    const lowRepThresh = Number(this.settings?.get('lowRepAutoPause') || 0);
    if (lowRepThresh > 0 && !this.lowRepPausedThisShift && this.storage.getHirnev() <= lowRepThresh) {
      this.lowRepPausedThisShift = true;
      this.paused = true;
      this.cb.onBanner(`⚠ VÉSZ-SZÜNET! A Hírneved ${this.storage.getHirnev()}-ra csökkent — rendezd át a védelmet!`, 'boss');
    }
    this.cb.onStateChange();
  }

  // Hírnév <= 0: CSŐD! Bezár a kocsma — kötelező újrakezdés az 1. Naptól (örökös tudás és Jackpotok megmaradnak)!
  triggerBankruptcy(lastGuest, lastLoss) {
    if (this.mode !== 'playing') return;
    const wasTutorialRun = this.isTutorialRun;
    const failedDay = this.currentDay;
    const clockStr = this.getFormattedClock();
    const served = this.servedCount;
    const shiftAnalytics = this.buildShiftAnalytics();

    this.mode = 'bankrupt';
    this.isTutorialRun = false;
    this.waitingTutorialStart = false;
    this.shiftActive = false;
    this.shiftAfterHours = false;
    this.slotModalOpen = false;
    this.clearActiveShiftEntities();

    if (wasTutorialRun) {
      // Oktató este lezárása: garantált +5 Tapasztalat (XP), hogy biztosan ki tudjon venni 1–2 képességet a Kézikönyvben!
      this.storage.setTutorialDone(true);
    }

    // Vigasz-tapasztalat (oktató estén +5 XP, normál bukásnál 1 XP, ha már túljutottál az első rohamon)
    const consolationXp = wasTutorialRun ? 5 : failedDay >= 2 || served >= 10 ? 1 : 0;
    if (consolationXp > 0) {
      this.storage.addXp(consolationXp);
    }

    // Azonnali TELJES kocsma + Parafatabla + Hírnév nullázás + Tapasztalat-költés feloldása!
    this.storage.resetBankruptTavern();
    if (wasTutorialRun) {
      // Oktató este után a fiú ugyanezt a kocsmát örökli — nem kell újra országot választania a Világtérképen!
      this.storage.selectRegion(this.storage.getRegionId());
    }

    if (!wasTutorialRun) {
      this.cb.onBanner('Elveszett a kocsma hírneve — Csőd!', 'boss');
    }
    this.cb.onStateChange();
    this.cb.onBankruptcy?.({
      isTutorialLegacy: wasTutorialRun,
      day: failedDay,
      clockStr,
      served,
      lastGuestName: lastGuest?.name || 'Józan vendég',
      lastLoss: lastLoss || 0,
      xpEarned: consolationXp,
      totalXp: this.storage.getXp(),
      newStartingHirnev: this.storage.getHirnev(),
      shiftAnalytics,
    });
  }

  // Nap sikeres lezárása (04:00 záróra): napi Hírnév + minimális Tapasztalat (XP) -> Nap + 1
  endDay(survived = true) {
    if (this.mode !== 'playing') return;
    this.shiftActive = false;
    this.shiftAfterHours = false;
    this.slotModalOpen = false;

    const bonuses = this.storage.getBonuses();
    const spec = this.shiftSpec;
    const perfect = survived && this.dayLeaks === 0;
    const clockStr = survived ? '04:00' : this.getFormattedClock();

    let closingBonus = 0;
    let xpEarned = 0;
    if (survived) {
      const evClearBonus = this.activeEvent?.hirnevClearBonus || 0;
      closingBonus =
        Math.round((spec.hirnevBase + (perfect ? spec.hirnevPerfectBonus : 0)) * (bonuses.hirnevGainMult || 1)) +
        evClearBonus;
      this.storage.addHirnev(closingBonus);
      this.runHirnevEarned += closingBonus;
      xpEarned = (spec.xpReward || 2) + (perfect ? 1 : 0);
      this.storage.addXp(xpEarned);
      this.sfx.playUpgrade();
      const evNote = evClearBonus > 0 ? ` (ebből +${evClearBonus} Hírnév event-bónusz!)` : '';
      this.cb.onBanner(
        perfect
          ? `${this.currentDay}. NAP hibátlanul lezárva (04:00)! +${closingBonus} Hírnév${evNote} • +${xpEarned} Tapasztalat`
          : `${this.currentDay}. NAP teljesítve (04:00)! +${closingBonus} Hírnév${evNote} • +${xpEarned} Tapasztalat`,
        'gold'
      );
    }

    // Jelenlegi kocsma Arany + tornyok mentése + esemény & sör-megszokás rögzítése!
    this.storage.setLastEventId(this.activeEvent?.id || null);
    this.configureWeather(null);
    for (const tw of this.towers) {
      if (tw.sabotageMesh) {
        this.scene.remove(tw.sabotageMesh);
        tw.sabotageMesh = null;
      }
      tw.sabotagedTimer = 0;
    }
    this.storage.saveTavernSnapshot(this.gold, this.towers);
    const newlyAdapted = this.storage.recordGuestTypesSeenToday(Object.keys(spec?.counts || {}));
    if (survived && newlyAdapted.length > 0) {
      const names = newlyAdapted.map((a) => `${a.name} (-${a.resistPct}% Sör)`).join(', ');
      this.cb.onBanner(`Új Sör-megszokás holnaptól! ${names} — hozzászoktak a sörödhöz!`, 'warn');
    }

    const finishedDay = this.currentDay;
    const shiftAnalytics = this.buildShiftAnalytics();
    const milestoneRes = survived
      ? this.storage.claimMilestonesForDay(bonuses.regionId, finishedDay)
      : { totalXp: 0, claimedList: [] };
    if (milestoneRes.totalXp > 0) {
      xpEarned += milestoneRes.totalXp;
      const mLabels = milestoneRes.claimedList.map((m) => `${m.label} (+${m.xp} XP)`).join(', ');
      this.cb.onBanner(`★ ORSZÁG MÉRFÖLDKŐ TELJESÍTVE! ${mLabels}`, 'gold');
    }

    this.storage.recordRunStats(finishedDay, this.servedCount, survived);
    const nextDay = this.storage.getCurrentDay();
    const bankPayout = survived ? this.storage.applyMorningBankInterest(nextDay) : null;
    if (bankPayout && bankPayout.interest > 0) {
      const evTxt = bankPayout.eventTitle ? ` (${bankPayout.eventTitle} — ${bankPayout.ratePct}%!)` : ` (${bankPayout.ratePct}%)`;
      this.cb.onBanner(`Takarékpénztár kamat: +${bankPayout.interest} Arany a széfbe${evTxt}!`, 'gold');
    }

    // Közvetlen áttérés az Emeleti hálószobába (Nap + 1 előkészítése)
    this.enterUpstairsBedroom({
      fromDayEnd: true,
      survived,
      day: finishedDay,
      nextDay,
      served: this.servedCount,
      hirnevEarned: this.runHirnevEarned,
      xpEarned,
      perfect,
      clockStr,
      bankPayout,
      milestonesClaimed: milestoneRes.claimedList,
      shiftAnalytics,
    });
  }

  setTutorialPause(flag) {
    this.tutorialPaused = !!flag;
  }

  getRecommendedTutorialPad() {
    const starterIds = this.storage.getRegion()?.padTiers?.[0] || [];
    for (const id of starterIds) {
      const found = this.pads.find((p) => p.id === id && p.unlocked && !p.tower);
      if (found) return found;
    }
    return this.pads.find((p) => p.unlocked && !p.tower) || null;
  }

  getActiveTutorialGuest() {
    return this.guests.find((g) => g.state === 'walking') || null;
  }

  setPadBeacon(pad) {
    if (!pad) {
      this.padBeacon.visible = false;
      return;
    }
    this.padBeacon.position.set(pad.x, 0.04, pad.z);
    this.padBeacon.visible = true;
  }

  // --- FŐ FRISSÍTÉSI CIKLUS ---
  loop(now) {
    requestAnimationFrame(this._loop);
    const rawDt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.elapsed += rawDt;

    if (this.shakeStrength > 0) {
      this.shakeStrength = Math.max(0, this.shakeStrength - rawDt * 1.9);
    }
    if (this.settings?.get('showFps')) {
      this.fpsFrames += 1;
      this.fpsAccum += rawDt;
      if (this.fpsAccum >= 0.4) {
        const fps = Math.round(this.fpsFrames / this.fpsAccum);
        this.cb.onFpsTick?.(fps);
        this.fpsFrames = 0;
        this.fpsAccum = 0;
      }
    }

    this.updateCamera(rawDt);
    this.processPendingHover();
    this.updateAmbientRangeRings();

    if (this.mode === 'upstairs') {
      this.updateUpstairs(rawDt);
      this.renderer.render(this.upstairsScene, this.camera);
      this.cb.onWorldOverlayTick?.();
      return;
    }

    this.updateEnvironmentFX(rawDt);

    const activePlay = this.mode === 'playing' && !this.paused && !this.tutorialPaused;
    if (activePlay) {
      // A Kocsmáros mozgása és érmefelszedése mindig kényelmes, valós idejű sebességgel fut!
      this.updatePlayer(rawDt);
      this.updateGoldDrops(rawDt);
      this.updateBarrelSlams(rawDt);
    }

    const simDt = activePlay ? rawDt * this.speedMultiplier : 0;
    if (simDt > 0) {
      // 3x–4x gyorsításnál kisebb al-lépésekre bontjuk, hogy pontos maradjon a célzás és ütközés
      const subSteps = simDt > 0.045 ? Math.min(4, Math.ceil(simDt / 0.04)) : 1;
      const stepDt = simDt / subSteps;
      for (let s = 0; s < subSteps; s++) {
        if (this.mode !== 'playing') break;
        this.updateAbilities(stepDt);
        this.updateShiftSpawner(stepDt);
        if (this.mode !== 'playing') break;
        this.updateRegularPatron(stepDt);
        this.updateTowers(stepDt);
        this.updateProjectiles(stepDt);
        this.updateBarrels(stepDt);
        this.updateGuests(stepDt);
      }
    }

    if (this.mode === 'upstairs') {
      this.cb.onUpdateGuestBars?.([]);
      this.renderer.render(this.upstairsScene, this.camera);
      this.cb.onWorldOverlayTick?.();
      return;
    }

    this.particles.update(simDt > 0 ? simDt : rawDt * 0.45);
    this.renderer.render(this.scene, this.camera);

    // Lebegő vendég-sávok, világ-UI (körmenü, bejárati hullámjelző, szobajelzők) és tutorial vetítése
    this.updateFloatingBars();
    this.cb.onWorldOverlayTick?.();
    this.cb.onTutorialTick?.();
  }

  updateEnvironmentFX(dt) {
    // Kandalló lángjainak pislákolása és parázs (csak ha meg van építve!)
    if (this.env.fireplace && this.env.fireplace.group.visible) {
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

    // Lágyan felszálló kéményfüst animáció (csak ha a kandalló meg van építve!)
    if (this.env.smokePuffs && this.env.fireplace && this.env.fireplace.group.visible) {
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

    // Záróra-kolomp lengése (mindkét pult-változaton!)
    const bellPivots = [this.env.bar?.bellPivot, this.env.barRickety?.bellPivot].filter(Boolean);
    if (this.bellSwingTimer > 0) {
      this.bellSwingTimer = Math.max(0, this.bellSwingTimer - dt);
      const rotZ = Math.sin(this.bellSwingTimer * 18) * 0.65 * Math.min(1, this.bellSwingTimer);
      for (const bp of bellPivots) bp.rotation.z = rotZ;
    } else {
      for (const bp of bellPivots) bp.rotation.z *= 0.9;
    }

    // VIP Szerencseautomata animációja (villogó arany izzók, finoman gördülő tárcsák, kar-visszaugrás)
    const slot = this.env.vipSlotMachine;
    if (slot && slot.group.visible) {
      for (const b of slot.bulbs) {
        b.mat.emissiveIntensity = 0.8 + 0.75 * Math.sin(this.elapsed * 5.2 + b.phase);
      }
      if (slot.light) {
        slot.light.intensity = 4.8 + Math.sin(this.elapsed * 4.5) * 0.65;
      }
      if (slot.leverAnim > 0) {
        slot.leverAnim = Math.max(0, slot.leverAnim - dt);
        const prog = 1 - slot.leverAnim / 0.65;
        slot.leverPivot.rotation.x = Math.sin(prog * Math.PI) * 1.15;
        for (let r = 0; r < slot.reels.length; r++) {
          slot.reels[r].rotation.x += dt * (14 + r * 3);
        }
      } else {
        slot.leverPivot.rotation.x *= 0.85;
      }
      if (slot.glowRing) {
        const nearSlot = this.player?.nearSlotMachine;
        slot.glowRing.scale.setScalar(
          nearSlot ? 1.12 + Math.sin(this.elapsed * 6) * 0.06 : 0.98 + Math.sin(this.elapsed * 3.5) * 0.04
        );
        slot.glowRing.material.opacity = nearSlot ? 1.0 : 0.6;
      }
    }

    // Időjárás 3D részecske-animáció (Eső / Hóvihar / Homokvihar) és megrongált budi bűz-effekt!
    if (this.weather && this.weather.points.visible) {
      const w = this.weather;
      const pos = w.positions;
      const speedY = w.kind === 'rain' ? 24 : w.kind === 'snow' ? 4.2 : 5.5;
      const driftX = w.kind === 'sand' ? 18 : w.kind === 'snow' ? 2.2 : 3.2;
      for (let i = 0; i < w.count; i++) {
        const idx = i * 3;
        pos[idx] += (driftX + Math.sin(this.elapsed * 2 + w.seeds[i]) * (w.kind === 'snow' ? 1.8 : 0.4)) * dt;
        pos[idx + 1] -= speedY * dt;
        if (pos[idx + 1] < 0) {
          pos[idx + 1] = 17.5 + Math.random() * 2;
          pos[idx] = (Math.random() - 0.5) * 52;
          pos[idx + 2] = (Math.random() - 0.5) * 44;
        }
        if (pos[idx] > 26) pos[idx] -= 52;
      }
      w.geo.attributes.position.needsUpdate = true;
    }
    if (this.activeEvent?.id === 'megrongalt_budi' && this.mode === 'playing') {
      this.eventFxAcc += dt;
      if (this.eventFxAcc >= 0.9) {
        this.eventFxAcc = 0;
        this.particles.burstDrinkSplash(new THREE.Vector3(-9.4, 1.1, -6.2), 0x86c949, 4);
      }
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

  updateShiftSpawner(dt) {
    if (!this.shiftActive || this.mode !== 'playing') return;

    const prevTime = this.shiftTime;
    this.shiftTime = Math.min(this.shiftDuration, this.shiftTime + dt);

    // Finom 18:00 -> 00:00 -> 04:00 fényváltás és óra frissítés
    this.updateShiftLighting();
    const clockStr = this.getFormattedClock();
    if (clockStr !== this.lastClockLabel) {
      this.lastClockLabel = clockStr;
      this.cb.onStateChange();
    }

    // Ha a 3×3 fős Melós csoport után mégis maradna Hírnév, természetes ritmusban jön újabb 3 Melós
    if (this.isTutorialRun && this.shiftQueue.length === 0 && this.shiftTime > 24.5) {
      this.shiftQueue.push(
        { type: 'melos', delay: this.shiftTime + 4.5, tolMult: 1.25, intoxMult: 1.25 },
        { type: 'melos', delay: this.shiftTime + 5.25, tolMult: 1.25, intoxMult: 1.25 },
        { type: 'melos', delay: this.shiftTime + 6.0, tolMult: 1.25, intoxMult: 1.25 }
      );
    }

    // Vendégek folyamatos érkezése a 18:00–04:00 műszak görbéje mentén
    while (this.shiftQueue.length > 0 && this.shiftQueue[0].delay <= this.shiftTime) {
      const entry = this.shiftQueue.shift();
      if (entry.isBossSpawn && !this.bossAnnounced) {
        this.bossAnnounced = true;
        this.sfx.playWaveStart(true);
        this.cb.onBanner('00:00 ÉJFÉL — Megérkezett a Kocsmatöltelék Bajnok!', 'boss');
      }
      this.spawnGuest(entry);
    }

    // 04:00 elérésekor leállnak az új vendégek; ha az utolsó vendég is távozott:
    // - ha a VIP Különterem nyitva van, adunk egy záróra utáni „after-hours” lehetőséget a VIP Automatához [E],
    // - különben azonnal felmegyünk az Emeleti hálószobába!
    if (this.shiftTime >= this.shiftDuration) {
      if (!this.shiftClosingAnnounced && prevTime < this.shiftDuration) {
        this.shiftClosingAnnounced = true;
        this.cb.onBanner('04:00 — Záróra! Szolgáld ki a bent maradt vendégeket!', 'gold');
        this.cb.onStateChange();
      }
      const remaining = this.guests.some((g) => g.state === 'walking');
      if (!remaining && this.shiftQueue.length === 0) {
        const bonuses = this.storage.getBonuses();
        if (bonuses.unlockVip) {
          this.shiftActive = false;
          this.shiftAfterHours = true;
          this.sfx.playUpgrade();
          this.cb.onBanner(
            '04:00 — Minden vendég távozott! Pörgethetsz a VIP Automatán [E], vagy menj fel aludni!',
            'gold'
          );
          this.cb.onStateChange();
        } else {
          this.endDay(true);
        }
      }
    }
  }

  configureWeather(kind) {
    if (!this.weather) return;
    this.weather.kind = kind || null;
    if (!kind) {
      this.weather.points.visible = false;
      return;
    }
    this.weather.points.visible = true;
    if (kind === 'rain') {
      this.weather.mat.color.setHex(0x9ed4ff);
      this.weather.mat.size = 0.34;
      this.weather.mat.opacity = 0.78;
    } else if (kind === 'snow') {
      this.weather.mat.color.setHex(0xf4f9ff);
      this.weather.mat.size = 0.48;
      this.weather.mat.opacity = 0.9;
    } else if (kind === 'sand') {
      this.weather.mat.color.setHex(0xe8be74);
      this.weather.mat.size = 0.46;
      this.weather.mat.opacity = 0.72;
    }
  }

  sabotageRandomTower() {
    const candidates = this.towers.filter((t) => !(t.sabotagedTimer > 0));
    if (candidates.length === 0) return;
    const chosen = candidates[(Math.random() * candidates.length) | 0];
    chosen.sabotagedTimer = this.activeEvent?.sabotageAutoFix || 18;
    if (!chosen.sabotageMesh) {
      chosen.sabotageMesh = createSabotageWarningMesh();
      chosen.sabotageMesh.position.set(chosen.pad.x, 0.1, chosen.pad.z);
      this.scene.add(chosen.sabotageMesh);
    }
    this.sfx.playShieldBreak();
    this.particles.burstDrinkSplash(new THREE.Vector3(chosen.pad.x, 1.3, chosen.pad.z), 0xff4d4d, 8);
    const tName = TOWERS[chosen.typeId]?.shortName || 'Torony';
    this.cb.onFloatingText(chosen.pad.x, 2.5, chosen.pad.z, `${tName} tönkretették! [E] Javítás!`, 'danger');
    this.cb.onBanner(`SZABOTÁZS! Egy ${tName} leállt — sétálj oda a Kocsmárossal és nyomj [E]-t a javításhoz!`, 'warn');
  }

  repairBrokenTower(tower) {
    if (!tower || !(tower.sabotagedTimer > 0)) return false;
    tower.sabotagedTimer = 0;
    if (tower.sabotageMesh) {
      this.scene.remove(tower.sabotageMesh);
      tower.sabotageMesh = null;
    }
    if (tower.mesh?.userData?.head) {
      tower.mesh.userData.head.rotation.z = 0;
    }
    this.player.actionAnim = 0.45;
    this.sfx.playRepair();
    this.particles.burstCelebration(new THREE.Vector3(tower.pad.x, 1.0, tower.pad.z));
    this.cb.onFloatingText(tower.pad.x, 2.35, tower.pad.z, 'Megjavítva! 🔧', 'gold');
    return true;
  }

  updateTowers(dt) {
    // Torony-szabotázs napi esemény időzítője (csak aktív esti műszak közben!)
    if (this.shiftActive && this.activeEvent?.id === 'torony_szabotazs' && this.towers.length > 0) {
      this.sabotageTimer -= dt;
      if (this.sabotageTimer <= 0) {
        this.sabotageTimer = this.activeEvent.sabotageInterval || 22;
        const curBroken = this.towers.filter((t) => t.sabotagedTimer > 0).length;
        const maxBroken = this.activeEvent.sabotageMaxBroken || 1;
        if (curBroken < maxBroken) {
          this.sabotageRandomTower();
        }
      }
    }

    for (const tower of this.towers) {
      // Ha szabotálva / tönkretéve van a torony: nem lő, villog a piros X, [E]-vel azonnal javítható!
      if (tower.sabotagedTimer > 0) {
        tower.sabotagedTimer -= dt;
        if (tower.sabotageMesh) {
          const ud = tower.sabotageMesh.userData;
          const p = 0.92 + Math.sin(this.elapsed * 8) * 0.14;
          ud.ring.scale.setScalar(p);
          ud.xGroup.rotation.y += dt * 3.2;
          ud.xGroup.position.y = 2.05 + Math.sin(this.elapsed * 6) * 0.14;
        }
        if (tower.mesh?.userData?.head) {
          tower.mesh.userData.head.rotation.z = 0.34;
        }
        if (tower.sabotagedTimer <= 0) {
          this.repairBrokenTower(tower);
        }
        continue;
      }

      const stats = this.getTowerStats(tower);

      if (tower.kind === 'turret') {
        if (tower.typeId === 'sorcsap') {
          // Sörágyú (Korsó-kilövő) egyedi mechanikus animáció: nyitott akna, visszarúgás, rugó/lift rugózás, fogaskerekek, gőz!
          const ud = tower.mesh.userData;
          const td = ud.trapdoorPivot;
          const prop = ud.reloadProp;
          const baseOpen = ud.trapdoorBaseAngle ?? 2.02;

          if (tower.reloadAnim > 0) {
            tower.reloadAnim = Math.max(0, tower.reloadAnim - dt);
            const p = 1 - tower.reloadAnim / tower.reloadDuration; // 0 -> 1

            // Éles visszarúgás + rugó/ollós lift összenyomódás a lövés első felében
            const kickProg = Math.min(1, p / 0.42);
            const kick = Math.sin(kickProg * Math.PI);
            if (ud.recoilGroup) {
              ud.recoilGroup.position.z = -kick * (tower.level >= 3 ? 0.16 : 0.13);
              ud.recoilGroup.position.y = -kick * (tower.level === 1 ? 0.1 : 0.06);
            }
            if (ud.liftGroup) {
              ud.liftGroup.scale.y = 1 - kick * (tower.level === 1 ? 0.22 : 0.1);
            }
            // A nyitott csapóajtó finoman megrázkódik a lövés erejétől
            if (td) {
              td.rotation.z = baseOpen + Math.sin(p * Math.PI * 2.5) * 0.065 * (1 - p);
            }
            // Fogaskerekek forgása az aknában újratöltéskor
            if (ud.gears) {
              for (const gear of ud.gears) {
                gear.mesh.rotation.z += dt * gear.speed;
              }
            }
            // Alagsori korsótárból felbukkanó friss söröskorsó
            if (prop) {
              prop.visible = p > 0.18 && p < 0.86;
              const lift = Math.sin(Math.min(1, Math.max(0, (p - 0.18) / 0.68)) * Math.PI);
              prop.position.y = 0.08 + lift * 0.56;
              prop.rotation.y += dt * 5;
            }
          } else {
            if (ud.recoilGroup) {
              ud.recoilGroup.position.set(0, 0, 0);
            }
            if (ud.liftGroup) {
              ud.liftGroup.scale.y = 1;
            }
            if (td) td.rotation.z = baseOpen;
            if (prop) prop.visible = false;
          }

          // 3. szint: lágyan gomolygó gőzpamacsok a gőzszelep felett
          if (ud.steamPuffs && ud.steamPuffs.length > 0) {
            for (const sp of ud.steamPuffs) {
              const t = (this.elapsed * 0.95 + sp.phase) % 1;
              sp.mesh.position.y = sp.baseY + t * 0.34;
              sp.mesh.position.z = sp.baseZ - t * 0.14;
              const sc = 0.55 + Math.sin(t * Math.PI) * 0.7;
              sp.mesh.scale.setScalar(sc);
              sp.mesh.rotation.y += dt * 1.4;
            }
          }
        } else {
          // Csapóajtó mechanikus újratöltési animáció (más italtornyokhoz)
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
              const baseY = tower.typeId === 'koktel' ? 0.02 : 0.48;
              prop.position.y = baseY + lift * 0.52;
              prop.rotation.y += dt * 5;
            }

            // Koktélágyú KÉT csuklós robotkar animációja: előbb citromkarika, majd koktél-esernyő!
            if (tower.typeId === 'koktel') {
              const lArm = tower.mesh.userData.lemonArm;
              const uArm = tower.mesh.userData.umbrellaArm;
              if (lArm) {
                const lp = p < 0.5 ? Math.sin((p / 0.5) * Math.PI) : 0;
                lArm.rotation.x = lp * 0.62;
              }
              if (uArm) {
                const up = p >= 0.35 && p <= 0.9 ? Math.sin(((p - 0.35) / 0.55) * Math.PI) : 0;
                uArm.rotation.x = up * 0.58;
              }
            }
          } else {
            if (td) td.rotation.x = 0;
            if (prop) prop.visible = false;
            if (tower.mesh.userData.lemonArm) tower.mesh.userData.lemonArm.rotation.x = 0;
            if (tower.mesh.userData.umbrellaArm) tower.mesh.userData.umbrellaArm.rotation.x = 0;
          }
        }

        // Pálinkás / Koktél katapult kar animáció
        if (tower.mesh.userData.arm) {
          if (tower.armAnim > 0) {
            tower.armAnim = Math.max(0, tower.armAnim - dt);
            const prog = 1 - tower.armAnim / 0.25;
            tower.mesh.userData.arm.rotation.x = Math.sin(prog * Math.PI) * 1.15;
          } else {
            tower.mesh.userData.arm.rotation.x = 0;
          }
        }

        // Házigazda Aura: ha a Kocsmáros a torony közelében áll, gyorsabban tölt újra!
        const bonuses = this.storage.getBonuses();
        const inAura =
          Math.hypot(tower.pad.x - this.player.x, tower.pad.z - this.player.z) <= bonuses.auraRadius;
        const reloadRate = inAura ? bonuses.auraReloadBoost : 1;

        // Sorozatlövő (Gattling / Robotkar-Sorozó) gyors utó-lövései
        if (tower.burstQueue > 0) {
          tower.burstTimer -= dt;
          if (tower.burstTimer <= 0) {
            tower.burstQueue -= 1;
            tower.burstTimer = 0.095;
            const bTarget = this.findBestTarget(tower, stats.range);
            if (bTarget) {
              this.fireTurret(tower, bTarget, true, 0.85, true);
            } else {
              tower.burstQueue = 0;
            }
          }
        }

        // Tüzelés
        tower.cooldown -= dt * reloadRate;
        if (tower.cooldown <= 0) {
          const target = this.findBestTarget(tower, stats.range);
          if (target) {
            this.fireTurret(tower, target, false);
            tower.cooldown = 1 / stats.fireRate;
          }
        }
      } else if (tower.typeId === 'rendeles') {
        // Rendelésfelvevő pult: pulzáló kristály + vendégek beolvasása (Bátorító kiáltás gyorsítja!)
        const bonuses = this.storage.getBonuses();
        const inAura =
          Math.hypot(tower.pad.x - this.player.x, tower.pad.z - this.player.z) <= bonuses.auraRadius;
        const stationRate = inAura ? bonuses.rallyStationMult : 1;
        const orb = tower.mesh.userData.orb;
        if (orb) {
          orb.rotation.y += dt * 2.2 * stationRate;
          orb.position.y = 1.98 + Math.sin(this.elapsed * 3.5) * 0.08;
        }
        tower.scanTimer -= dt * stationRate;
        if (tower.scanTimer <= 0) {
          tower.scanTimer = TOWERS.rendeles.scanInterval;
          let scannedAny = false;
          for (const g of this.guests) {
            if (g.state !== 'walking') continue;
            const dist = Math.hypot(g.mesh.position.x - tower.pad.x, g.mesh.position.z - tower.pad.z);
            if (dist <= stats.range) {
              g.scanBonus = Math.max(g.scanBonus, stats.scanBonus);
              g.revealedByCounter = true;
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
        const bonuses = this.storage.getBonuses();
        const inAura =
          Math.hypot(tower.pad.x - this.player.x, tower.pad.z - this.player.z) <= bonuses.auraRadius;
        const rallyMult = inAura ? bonuses.rallyStationMult : 1;

        // Bátorító kiáltás: ha a Kocsmáros az állomás mellett áll, gyorsabban fog újra vendéget!
        if (rallyMult > 1) {
          for (const g of this.guests) {
            if (g.state !== 'walking' || g.distractedBy || g.distractCooldown <= 0) continue;
            const d = Math.hypot(g.mesh.position.x - tower.pad.x, g.mesh.position.z - tower.pad.z);
            if (d <= stats.range + 1.2) {
              g.distractCooldown = Math.max(0, g.distractCooldown - dt * (rallyMult - 1));
            }
          }
        }

        tower.heldGuests = tower.heldGuests.filter(
          (g) => g.state === 'walking' && g.distractedBy === tower && g.distractTimer > 0
        );

        if (tower.heldGuests.length < stats.maxTargets) {
          for (const g of this.guests) {
            if (tower.heldGuests.length >= stats.maxTargets) break;
            if (g.state !== 'walking' || g.distractedBy || g.distractCooldown > 0) continue;
            const dist = Math.hypot(g.mesh.position.x - tower.pad.x, g.mesh.position.z - tower.pad.z);
            if (dist <= stats.range) {
              let dur = g.isBoss ? stats.holdDuration * 0.45 : stats.holdDuration;
              let synLabel = null;

              // SZINERGIA: ÜGYETLEN DÁKÓ (Sörágyú + Biliárdasztal): +50% tartás + extra kiszolgáltság!
              if (tower.typeId === 'biliard' && bonuses.synUgyetlenDako && g.beerHitTimer > 0) {
                dur *= 1.5;
                g.clumsyCueActive = true;
                synLabel = 'Ügyetlen dákó! (+50%)';
              } else {
                g.clumsyCueActive = false;
              }

              // SZINERGIA: KÓVÁLYGÓ CÉLOZGATÁS (Sörágyú + Darts tábla): +2,5 mp tartás!
              if (tower.typeId === 'darts' && bonuses.synKovalygoCelozgatas && g.beerHitTimer > 0) {
                dur += 2.5;
                synLabel = 'Kóválygó célozgatás! (+2,5s)';
              }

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
                synLabel || (tower.typeId === 'biliard' ? 'Biliárdozik!' : 'Dartsozik!'),
                synLabel ? 'gold' : 'info'
              );

              // SZINERGIA: HARSÁNY NÓTA (Pálinka + Darts/Biliárd): +1 közeli vendég is megáll nézelődni!
              if (bonuses.synHarsanyNota && g.palinkaHitTimer > 0) {
                const bystander = this.guests.find(
                  (o) =>
                    o !== g &&
                    o.state === 'walking' &&
                    !o.distractedBy &&
                    Math.hypot(o.mesh.position.x - g.mesh.position.x, o.mesh.position.z - g.mesh.position.z) <= 4.0
                );
                if (bystander) {
                  bystander.distractedBy = tower;
                  bystander.distractTimer = Math.min(3.2, dur * 0.7);
                  bystander.distractCooldown = stats.reengageCooldown;
                  tower.heldGuests.push(bystander);
                  this.cb.onFloatingText(
                    bystander.mesh.position.x,
                    2.25,
                    bystander.mesh.position.z,
                    'Harsány nóta!',
                    'gold'
                  );
                }
              }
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
        this.sfx.playDrinkImpact(p.drinkType, p.splashRadius > 0);
        this.particles.burstDrinkSplash(p.lastTargetPos, dColor, p.splashRadius > 0 ? 8 : 5);

        if (p.splashRadius > 0) {
          // Területi AoE fröccsenés
          this.particles.spawnRing(p.lastTargetPos, dColor, p.splashRadius, 0.36);
          for (const g of this.guests) {
            if (g.state !== 'walking') continue;
            const d = Math.hypot(g.mesh.position.x - p.lastTargetPos.x, g.mesh.position.z - p.lastTargetPos.z);
            if (d <= p.splashRadius) {
              const factor = g === p.target ? 1 : 0.7;
              this.applyDrinkHit(g, p.drinkType, p.toleranceDamage * factor, p.intoxicationDamage * factor, p.pathMods, p.sourceTower);
            }
          }
        } else if (p.target && p.target.state === 'walking') {
          this.applyDrinkHit(p.target, p.drinkType, p.toleranceDamage, p.intoxicationDamage, p.pathMods, p.sourceTower);
        }

        // GURULÓ HORDÓVETŐ / GURULÓ RUMOSHORDÓ: becsapódás után továbbgurul az ösvényen!
        if (p.pathMods?.rollDistance > 0 && p.target && typeof p.target.pathDist === 'number') {
          this.spawnTurretRollingBarrel(p);
        }

        this.releaseProjectileMesh(p.drinkType, p.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }

  // Torony által kilőtt mini 3D guruló hordó (becsapódástól gurul tovább az ösvényen, több vendéget elütve!)
  spawnTurretRollingBarrel(p) {
    const startDist = Math.max(0.4, p.target.pathDist);
    const sample = this.samplePath(startDist);
    const mesh = createGiantBarrelMesh();
    mesh.scale.setScalar(0.46);
    mesh.position.set(sample.x, 0, sample.z);
    mesh.rotation.y = sample.angle + Math.PI;
    this.scene.add(mesh);
    const hitIds = new Set();
    if (p.target?.id) hitIds.add(p.target.id);

    this.barrels.push({
      isTurretBarrel: true,
      mesh,
      pathDist: startDist,
      remainingDist: p.pathMods.rollDistance || 3.6,
      speed: 7.4,
      dustAcc: 0,
      hitIds,
      drinkType: p.drinkType,
      tolDmg: p.toleranceDamage * 0.85,
      intoxDmg: p.intoxicationDamage * 0.85,
      pathMods: p.pathMods,
      sourceTower: p.sourceTower || null,
      dColor: DRINK_TYPES[p.drinkType]?.hex || 0xe5a324,
    });
  }

  updateBarrels(dt) {
    const spec = ABILITIES.oriashordo;
    for (let i = this.barrels.length - 1; i >= 0; i--) {
      const b = this.barrels[i];
      const step = b.speed * dt;
      b.pathDist -= step;

      if (b.isTurretBarrel) {
        b.remainingDist -= step;
        if (b.remainingDist <= 0 || b.pathDist <= 0) {
          this.particles.burstDrinkSplash(b.mesh.position, b.dColor, 6);
          this.scene.remove(b.mesh);
          this.barrels.splice(i, 1);
          continue;
        }
        const sample = this.samplePath(b.pathDist);
        b.mesh.position.set(sample.x, 0, sample.z);
        b.mesh.rotation.y = sample.angle + Math.PI;
        if (b.mesh.userData.roller) b.mesh.userData.roller.rotation.x += dt * 13;

        b.dustAcc += dt;
        if (b.dustAcc > 0.11) {
          b.dustAcc = 0;
          this.particles.spawnDust(b.mesh.position);
        }

        for (const g of this.guests) {
          if (g.state !== 'walking' || b.hitIds.has(g.id)) continue;
          const d = Math.hypot(g.mesh.position.x - sample.x, g.mesh.position.z - sample.z);
          if (d < 1.25) {
            b.hitIds.add(g.id);
            this.applyDrinkHit(g, b.drinkType, b.tolDmg, b.intoxDmg, b.pathMods, b.sourceTower);
            this.particles.burstDrinkSplash(g.mesh.position, b.dColor, 5);
          }
        }
        continue;
      }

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

      // Óriáshordó+: hosszan megmaradó sörhab-ösvény tócsák az ösvényen!
      if (b.foamTrail) {
        b.foamAcc = (b.foamAcc || 0) + dt;
        if (b.foamAcc >= 0.2) {
          b.foamAcc = 0;
          const puddle = new THREE.Mesh(
            new THREE.CircleGeometry(1.05 * (b.widthMult || 1), 12),
            new THREE.MeshBasicMaterial({
              color: 0xfff3cf,
              transparent: true,
              opacity: 0.72,
              depthWrite: false,
            })
          );
          puddle.rotation.x = -Math.PI / 2;
          puddle.position.set(sample.x, 0.11, sample.z);
          this.scene.add(puddle);
          this.foamTrails.push({
            mesh: puddle,
            x: sample.x,
            z: sample.z,
            radius: 1.2 * (b.widthMult || 1),
            timer: b.foamDuration || 5.5,
            maxTimer: b.foamDuration || 5.5,
          });
        }
      }

      // Ütközés a vendégekkel
      const barrelBonuses = this.storage.getBonuses();
      const hitRad = 1.65 * (b.widthMult || 1);
      for (const g of this.guests) {
        if (g.state !== 'walking' || b.hitIds.has(g.id)) continue;
        const d = Math.hypot(g.mesh.position.x - sample.x, g.mesh.position.z - sample.z);
        if (d < hitRad) {
          b.hitIds.add(g.id);
          if (barrelBonuses.bossAuthorityRank > 0 && g.ironWill && !g.ironWillBroken) {
            this.shatterIronWill(g);
          }
          const pMult = b.powerMult || 1;
          g.slowTimer = Math.max(g.slowTimer, spec.slowDuration * pMult);
          g.slowFactor = spec.slowFactor;
          // Hordó sebzi a tűréshatárt és egy kis kiszolgáltságot is ad
          const prevTol = g.tolerance;
          g.tolerance = Math.max(0, g.tolerance - spec.toleranceDamage * pMult);
          if (prevTol > 0 && g.tolerance <= 0) {
            this.triggerShieldShatter(g);
          }
          g.intoxication = Math.min(g.maxIntoxication, g.intoxication + spec.intoxicationDamage * pMult);
          this.particles.burstDrinkSplash(g.mesh.position, 0xd4a456, 8);
          this.cb.onFloatingText(g.mesh.position.x, 2.2, g.mesh.position.z, 'Hordó találat! Lassítva!', 'warn');
          if (g.intoxication >= g.maxIntoxication) {
            this.serveGuestComplete(g);
          }
        }
      }
    }

    // Sörhab-ösvény tócsák elhalványulása
    for (let i = this.foamTrails.length - 1; i >= 0; i--) {
      const ft = this.foamTrails[i];
      ft.timer -= dt;
      if (ft.timer <= 0) {
        this.scene.remove(ft.mesh);
        ft.mesh.geometry.dispose();
        ft.mesh.material.dispose();
        this.foamTrails.splice(i, 1);
      } else {
        ft.mesh.material.opacity = Math.min(0.72, (ft.timer / ft.maxTimer) * 0.85);
      }
    }
  }

  // TÖRZSVENDÉG (Kocsmáros skilltree — a megadott éjszakai idősávban járkál, dumál és feltartja a vendégeket!)
  updateRegularPatron(dt) {
    const bonuses = this.storage.getBonuses();
    const regCfg = bonuses.regularCfg;
    if (!regCfg) return;

    const progress = Math.max(0, Math.min(1, this.shiftTime / Math.max(1, this.shiftDuration)));

    // Megjelenés az idősáv elején (pl. 1. szint: 00:00, 2. szint: 22:00, 3. szint: 20:00)
    if (!this.regularPatron && !this.regularPatronDoneToday && this.shiftActive && progress >= regCfg.start && progress < regCfg.end) {
      const mesh = createRegularPatronMesh();
      mesh.position.set(-8.0, 0, -7.8);
      if (mesh.userData.chatterRing) mesh.userData.chatterRing.scale.setScalar(regCfg.radius);
      if (mesh.userData.chatterFill) mesh.userData.chatterFill.scale.setScalar(regCfg.radius);
      this.scene.add(mesh);
      this.regularPatron = {
        mesh,
        x: -8.0,
        z: -7.8,
        angle: 0,
        speed: 4.5,
        walkPhase: 0,
        state: 'active', // 'active' | 'leaving'
        quipTimer: 2.2,
      };
      this.sfx.playHouseSpecial();
      this.cb.onBanner(
        `Megérkezett a Törzsvendég (${regCfg.label})! Dumál és feltartja a vendégeket!`,
        'gold'
      );
      return;
    }

    const rp = this.regularPatron;
    if (!rp) return;
    const u = rp.mesh.userData;

    // Ha lejárt az idősávja (pl. 02:00 / 03:00 / 04:00) -> hazasétál!
    if (rp.state === 'active' && (progress >= regCfg.end || !this.shiftActive)) {
      rp.state = 'leaving';
      this.regularPatronDoneToday = true;
      this.cb.onFloatingText(rp.x, 2.35, rp.z, 'Na jó éjt, holnap jövök!', 'gold');
    }

    let targetX = -1.8;
    let targetZ = -0.6;
    let focusGuest = null;

    if (rp.state === 'leaving') {
      targetX = -8.0;
      targetZ = -8.8;
    } else {
      // Keresse meg a legközelebbi / legelőrébb haladó aktív vendéget, akit zaklathat dumával!
      let bestScore = -Infinity;
      for (const g of this.guests) {
        if (g.state !== 'walking') continue;
        const d = Math.hypot(g.mesh.position.x - rp.x, g.mesh.position.z - rp.z);
        const sc = g.pathDist * 0.45 - d * 1.4 + (g.regularStopCooldown <= 0 ? 4 : 0);
        if (sc > bestScore) {
          bestScore = sc;
          focusGuest = g;
        }
      }
      if (focusGuest) {
        targetX = focusGuest.mesh.position.x;
        targetZ = focusGuest.mesh.position.z;
      }
    }

    const dx = targetX - rp.x;
    const dz = targetZ - rp.z;
    const dist = Math.hypot(dx, dz);

    if (rp.state === 'leaving' && dist < 0.75) {
      this.scene.remove(rp.mesh);
      this.regularPatron = null;
      return;
    }

    const stopDist = rp.state === 'leaving' ? 0.1 : focusGuest ? 1.15 : 0.4;
    const moving = dist > stopDist;
    if (moving) {
      const step = Math.min(dist - stopDist, rp.speed * dt);
      rp.x += (dx / dist) * step;
      rp.z += (dz / dist) * step;
      const targetAngle = Math.atan2(dx, dz);
      let diff = targetAngle - rp.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rp.angle += diff * Math.min(1, dt * 10);
      rp.walkPhase += dt * 10;
    } else if (focusGuest) {
      rp.angle = Math.atan2(dx, dz);
    }

    rp.mesh.position.set(rp.x, moving ? Math.abs(Math.sin(rp.walkPhase)) * 0.08 : 0, rp.z);
    rp.mesh.rotation.y = rp.angle;
    const stride = moving ? Math.sin(rp.walkPhase) * 0.55 : 0;
    u.leftLeg.rotation.x = stride;
    u.rightLeg.rotation.x = -stride;
    u.leftArm.rotation.x = moving ? -stride * 0.7 : -0.45 + Math.sin(this.elapsed * 7) * 0.35;
    u.rightArm.rotation.x = -0.35 + Math.sin(this.elapsed * 5.5) * 0.25;
    u.head.rotation.y = moving ? 0 : Math.sin(this.elapsed * 5) * 0.22;

    if (u.chatterRing) {
      const pulse = regCfg.radius * (0.97 + Math.sin(this.elapsed * 3.8) * 0.03);
      u.chatterRing.scale.setScalar(pulse);
      u.chatterFill.scale.setScalar(pulse);
    }

    if (rp.state !== 'active') return;

    // Dumálás & zaklatás: minden közelében lévő vendéget erősen lassít, és a közvetlen közelit meg is állítja!
    rp.quipTimer -= dt;
    let talkedNow = false;
    for (const g of this.guests) {
      if (g.state !== 'walking') continue;
      const dg = Math.hypot(g.mesh.position.x - rp.x, g.mesh.position.z - rp.z);
      if (dg <= regCfg.radius) {
        g.regularSlowTimer = 0.4;
        g.regularSlowFactor = regCfg.slow;

        if (dg <= 1.75 && g.regularStopCooldown <= 0 && g.regularChatStopTimer <= 0 && !g.distractedBy) {
          g.regularChatStopTimer = g.isBoss ? regCfg.stopDur * 0.45 : regCfg.stopDur;
          g.regularStopCooldown = 5.5;
          talkedNow = true;
        }
      }
    }

    if ((talkedNow || rp.quipTimer <= 0) && focusGuest && dist <= regCfg.radius + 0.6) {
      rp.quipTimer = 4.2 + Math.random() * 2.5;
      const quip = REGULAR_PATRON_QUIPS[(Math.random() * REGULAR_PATRON_QUIPS.length) | 0];
      this.cb.onFloatingText(rp.x, 2.3, rp.z, `„${quip}”`, 'info');
    }
  }

  updateGuests(dt) {
    // BÜDÖS ALKESZ KERGETÉS: minden előtte haladó vendég menekül a bűzétől és +55%-kal felgyorsul!
    const stinkers = this.guests.filter((g) => g.state === 'walking' && g.scaresAheadRadius > 0);
    if (stinkers.length > 0) {
      for (const st of stinkers) {
        for (const other of this.guests) {
          if (other === st || other.state !== 'walking' || other.scaresAheadRadius > 0) continue;
          const aheadDist = other.pathDist - st.pathDist;
          if (aheadDist > 0.2 && aheadDist <= st.scaresAheadRadius) {
            other.scaredHasteTimer = 0.6;
            other.scaredHasteMult = Math.max(other.scaredHasteMult, st.hasteBoost);
            if (other.distractedBy && other.distractTimer > 0) {
              // A bűztől gyorsabban otthagyják a Darts-ot / Biliárdot is!
              other.distractTimer = Math.max(0, other.distractTimer - dt * 1.4);
            }
            if (other.scaredCalloutCooldown <= 0) {
              other.scaredCalloutCooldown = 4.8 + Math.random() * 2.2;
              this.sfx.playGuestFleeGasp();
              const q = SCARED_FLEE_QUIPS[(Math.random() * SCARED_FLEE_QUIPS.length) | 0];
              this.cb.onFloatingText(other.mesh.position.x, 2.35, other.mesh.position.z, q, 'danger');
            }
          }
        }
      }
    }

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
      if (g.beerHitTimer > 0) g.beerHitTimer = Math.max(0, g.beerHitTimer - dt);
      if (g.palinkaHitTimer > 0) g.palinkaHitTimer = Math.max(0, g.palinkaHitTimer - dt);
      if (g.rumHitTimer > 0) g.rumHitTimer = Math.max(0, g.rumHitTimer - dt);
      if (g.slowTimer > 0) {
        g.slowTimer -= dt;
        if (g.slowTimer <= 0) g.slowFactor = 1;
      }
      if (g.regularSlowTimer > 0) {
        g.regularSlowTimer -= dt;
        if (g.regularSlowTimer <= 0) g.regularSlowFactor = 1;
      }
      if (g.regularChatStopTimer > 0) {
        g.regularChatStopTimer = Math.max(0, g.regularChatStopTimer - dt);
      }
      if (g.regularStopCooldown > 0) {
        g.regularStopCooldown = Math.max(0, g.regularStopCooldown - dt);
      }
      if (g.scaredHasteTimer > 0) {
        g.scaredHasteTimer -= dt;
        if (g.scaredHasteTimer <= 0) g.scaredHasteMult = 1;
      }
      if (g.drumHasteTimer > 0) {
        g.drumHasteTimer -= dt;
        if (g.drumHasteTimer <= 0) g.drumHasteMult = 1;
      }
      if (g.drumAuraRadius > 0) {
        if (u.drumRing) {
          const dp = 0.92 + Math.sin(this.elapsed * 8.5 + g.id) * 0.14;
          u.drumRing.scale.setScalar(dp);
        }
        g.drumPulseCd -= dt;
        if (g.drumPulseCd <= 0) {
          g.drumPulseCd = 1.15;
          this.sfx.playFanDrumBeat();
          this.particles.spawnRing(g.mesh.position.clone(), 0xffb732, g.drumAuraRadius * 0.72, 0.45);
          for (const other of this.guests) {
            if (other.state !== 'walking' || other === g) continue;
            const d = Math.hypot(
              other.mesh.position.x - g.mesh.position.x,
              other.mesh.position.z - g.mesh.position.z
            );
            if (d <= g.drumAuraRadius) {
              other.drumHasteTimer = Math.max(other.drumHasteTimer, 1.5);
              other.drumHasteMult = Math.max(other.drumHasteMult || 1, g.drumHasteBoost || 1.32);
              if (other.distractedBy && other.distractTimer > 0.6) {
                other.distractTimer = Math.max(0.4, other.distractTimer - 0.85);
              }
            }
          }
        }
      }
      if (g.scaredCalloutCooldown > 0) {
        g.scaredCalloutCooldown = Math.max(0, g.scaredCalloutCooldown - dt);
      }
      if (g.immuneQuipCd > 0) {
        g.immuneQuipCd = Math.max(0, g.immuneQuipCd - dt);
      }
      if (g.beerAdaptQuipCd > 0) {
        g.beerAdaptQuipCd = Math.max(0, g.beerAdaptQuipCd - dt);
      }
      if (g.ironWillQuipCd > 0) {
        g.ironWillQuipCd = Math.max(0, g.ironWillQuipCd - dt);
      }
      if (g.mirrorAdmireTimer > 0) {
        g.mirrorAdmireTimer = Math.max(0, g.mirrorAdmireTimer - dt);
      }

      // 11. nap+ Acélgyomor gyűrű animáció + Főnök Tekintélye (Házigazda Aura) megtörés!
      if (g.ironWill && !g.ironWillBroken) {
        if (g.ironWillRing) {
          const ip = 0.92 + Math.sin(this.elapsed * 6.5 + g.id) * 0.12;
          g.ironWillRing.scale.setScalar(ip);
        }
        const authBonuses = this.storage.getBonuses();
        if (authBonuses.bossAuthorityRank > 0 && this.player) {
          const dp = Math.hypot(g.mesh.position.x - this.player.x, g.mesh.position.z - this.player.z);
          if (dp <= authBonuses.auraRadius + 0.8) {
            this.shatterIronWill(g);
          }
        }
      }
      if (g.staggerTimer > 0) {
        g.staggerTimer -= dt;
      }

      // Egyedi 3D vizuális effektek: Agresszív iszákos provokáló gyűrű + Büdös alkesz bűzfelhő!
      if (u.tauntRing) {
        const tp = 0.94 + Math.sin(this.elapsed * 7.5 + g.id) * 0.12;
        u.tauntRing.scale.setScalar(tp);
        u.tauntRing.material.opacity = 0.58 + Math.sin(this.elapsed * 7.5 + g.id) * 0.28;
      }
      if (u.stinkClouds) {
        for (let s = 0; s < u.stinkClouds.length; s++) {
          const sc = u.stinkClouds[s];
          const ang = sc.phase + this.elapsed * (1.8 + (s % 2) * 0.5);
          sc.mesh.position.set(
            Math.cos(ang) * sc.radius,
            sc.baseY + Math.sin(this.elapsed * 3.2 + s) * 0.16,
            Math.sin(ang) * sc.radius
          );
          sc.mesh.rotation.y += dt * 1.4;
        }
      }
      if (g.distractCooldown > 0 && !g.distractedBy) {
        g.distractCooldown -= dt;
      }

      // Komikus részeges felkiáltások ("Hukk!", "Még egy kört!")
      g.calloutTimer -= dt;
      if (g.calloutTimer <= 0) {
        g.calloutTimer = 7.5 + Math.random() * 7.0;
        const lines = GUEST_TYPES[g.type]?.callouts;
        if (lines && lines.length > 0 && (g.intoxication > 0 || Math.random() < 0.38)) {
          const phrase = lines[(Math.random() * lines.length) | 0];
          this.sfx.playGuestVoice(g.type, 'callout');
          this.cb.onFloatingText(g.mesh.position.x, 2.35, g.mesh.position.z, phrase, 'callout');
        }
      }

      // Ha el van terelve (Darts / Biliárd)
      if (g.distractedBy && g.distractTimer > 0) {
        g.distractTimer -= dt;
        // Ügyetlen Dákó: sörös vendég extra kiszolgáltságot kap biliárdozás közben!
        if (g.clumsyCueActive) {
          g.intoxication = Math.min(g.maxIntoxication, g.intoxication + dt * 14);
          if (g.intoxication >= g.maxIntoxication) {
            this.serveGuestComplete(g);
            continue;
          }
        }
        const dx = g.distractedBy.pad.x - g.mesh.position.x;
        const dz = g.distractedBy.pad.z - g.mesh.position.z;
        g.mesh.rotation.y = Math.atan2(dx, dz);
        u.rightArm.rotation.x = -0.8 + Math.sin(this.elapsed * 9 + g.id) * 0.5;
        u.leftArm.rotation.x = -0.3;
        u.leftLeg.rotation.x = 0;
        u.rightLeg.rotation.x = 0;
        if (g.distractTimer <= 0) {
          g.distractedBy = null;
          g.clumsyCueActive = false;
        }
        continue;
      }

      // Megtántorodott (Záróra-kolomp) vagy a Törzsvendég épp feltartotta egy sztorival!
      if (g.staggerTimer > 0) {
        u.bodyPivot.rotation.z = Math.sin(this.elapsed * 18 + g.id) * 0.32;
        u.head.rotation.z = Math.cos(this.elapsed * 16) * 0.25;
        continue;
      }
      if (g.regularChatStopTimer > 0) {
        u.head.rotation.y = Math.sin(this.elapsed * 5 + g.id) * 0.25;
        u.leftLeg.rotation.x = 0;
        u.rightLeg.rotation.x = 0;
        continue;
      }

      // Hiú Dandy megáll az Aranykeretes Tükör előtt igazgatni a frizuráját!
      const bonuses = this.storage.getBonuses();
      if (g.admiresMirror && !g.admiredMirrorDone && bonuses.hasMirror && this.env?.mirrorPos) {
        const dMirror = Math.hypot(g.mesh.position.x - this.env.mirrorPos.x, g.mesh.position.z - -3.8);
        if (dMirror < 1.35) {
          g.admiredMirrorDone = true;
          g.mirrorAdmireTimer = 2.4;
          const mq = DANDY_MIRROR_QUIPS[(Math.random() * DANDY_MIRROR_QUIPS.length) | 0];
          this.cb.onFloatingText(g.mesh.position.x, 2.4, g.mesh.position.z, `„${mq}”`, 'info');
        }
      }
      if (g.mirrorAdmireTimer > 0) {
        g.mesh.rotation.y = Math.PI;
        u.head.rotation.y = Math.sin(this.elapsed * 4.5 + g.id) * 0.35;
        u.rightArm.rotation.x = -1.15;
        u.leftLeg.rotation.x = 0;
        u.rightLeg.rotation.x = 0;
        continue;
      }

      // Normál / részegesen dülöngélő séta a Söntéspult felé
      // Kandalló (15% lassítás) + Óriáshordó+ sörhab + Törzsvendég lassítás + Büdös alkesz kergetés-gyorsítás!
      let foamSlow = 1.0;
      for (let f = 0; f < this.foamTrails.length; f++) {
        const ft = this.foamTrails[f];
        if (Math.hypot(g.mesh.position.x - ft.x, g.mesh.position.z - ft.z) <= ft.radius) {
          foamSlow = 0.55;
          break;
        }
      }
      const drunkRatio = g.intoxication / g.maxIntoxication;
      const slowCombined = Math.min(g.slowFactor, foamSlow, g.regularSlowFactor);
      const hasteCombined =
        Math.max(
          g.scaredHasteTimer > 0 ? g.scaredHasteMult : 1.0,
          g.drumHasteTimer > 0 ? g.drumHasteMult : 1.0
        ) * (g.ironWill && !g.ironWillBroken ? 1.25 : 1.0);
      const moveSpeed =
        g.baseSpeed * slowCombined * hasteCombined * bonuses.fireplaceSlowMult * (1 - drunkRatio * 0.18);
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
      if (!this.tutorialGuestNotified && !this.storage.isTutorialDone() && g.pathDist >= 3.4) {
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
    if (this.mode !== 'playing') {
      this.cb.onUpdateGuestBars([]);
      return;
    }
    const w = this.viewW;
    const h = this.viewH;
    const items = [];
    const proj = this._projVec;

    const barsMode = this.settings?.get('guestBarsMode') || 'always';
    for (let i = 0; i < this.guests.length; i++) {
      const g = this.guests[i];
      if (g.state !== 'walking') continue;
      if (
        barsMode === 'damaged' &&
        !g.isBoss &&
        !g.weaknessRevealed &&
        g.tolerance >= g.maxTolerance - 0.001 &&
        g.intoxication <= 0.001
      ) {
        continue;
      }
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
        tauntsTurrets: g.tauntsTurrets,
        isStinker: g.scaresAheadRadius > 0,
        isDrummer: g.drumAuraRadius > 0,
        ironWill: !!(g.ironWill && !g.ironWillBroken),
        beerAdaptPct: g.beerAdaptPct || 0,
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
    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeStrength > 0.005) {
      shakeX = (Math.random() - 0.5) * this.shakeStrength;
      shakeY = (Math.random() - 0.5) * this.shakeStrength * 0.7;
    }
    this.camera.position.set(
      this.camTarget.x + Math.sin(this.camYaw) * horiz + shakeX,
      vert + shakeY,
      this.camTarget.z + Math.cos(this.camYaw) * horiz
    );
    this.camera.lookAt(this.camTarget.x + shakeX * 0.35, this.camTarget.y + shakeY * 0.35, this.camTarget.z);
    this.camera.updateMatrixWorld();
  }

  triggerShake(amount = 0.35) {
    const mode = this.settings?.get('screenShake') || 'mild';
    if (mode === 'off') return;
    const mult = mode === 'full' ? 1.15 : 0.55;
    this.shakeStrength = Math.max(this.shakeStrength, amount * mult);
  }

  applySettings(data, changedKey = '*') {
    if (!data) return;
    if (changedKey === '*' || changedKey === 'pixelRatio' || changedKey === 'qualityPreset') {
      const dpr = Math.min(window.devicePixelRatio || 1, Number(data.pixelRatio || 1));
      this.renderer.setPixelRatio(Math.max(0.5, dpr));
      this.renderer.setSize(this.viewW, this.viewH);
    }
    if (changedKey === '*' || changedKey === 'shadows' || changedKey === 'qualityPreset') {
      const sMode = data.shadows || 'low';
      const enabled = sMode !== 'off';
      this.renderer.shadowMap.enabled = enabled;
      if (this.sunLight) {
        this.sunLight.castShadow = enabled;
        const wantSize = sMode === 'high' ? 1024 : 512;
        if (enabled && this.sunLight.shadow.mapSize.width !== wantSize) {
          this.sunLight.shadow.mapSize.width = wantSize;
          this.sunLight.shadow.mapSize.height = wantSize;
          if (this.sunLight.shadow.map) {
            this.sunLight.shadow.map.dispose();
            this.sunLight.shadow.map = null;
          }
        }
      }
      this.renderer.shadowMap.needsUpdate = true;
    }
    if (changedKey === '*' || changedKey === 'particles' || changedKey === 'qualityPreset') {
      this.particles?.setDensity(data.particles || 'normal');
    }
    if (changedKey === 'defaultCameraFollow' && this.mode === 'playing') {
      this.cameraFollow = Boolean(data.defaultCameraFollow);
    }
    if (changedKey === '*' || changedKey === 'rangeRingsMode') {
      this._lastAmbientRingSig = '';
      this.updateAmbientRangeRings();
    }
  }

  updateAmbientRangeRings() {
    if (!this.ambientRangeGroup) return;
    const mode = this.settings?.get('rangeRingsMode') || 'selected';
    const shouldShow =
      this.mode === 'playing' &&
      (mode === 'always' || (mode === 'build' && Boolean(this.selectedBuildType)));
    if (!shouldShow) {
      if (this.ambientRangeGroup.visible) this.ambientRangeGroup.visible = false;
      return;
    }
    this.ambientRangeGroup.visible = true;
    const sig = this.towers
      .map((t) => `${t.id}:${this.getTowerRange(t).toFixed(1)}`)
      .join('|');
    if (sig === this._lastAmbientRingSig) return;
    this._lastAmbientRingSig = sig;
    while (this.ambientRangeGroup.children.length > 0) {
      this.ambientRangeGroup.remove(this.ambientRangeGroup.children[0]);
    }
    for (const tw of this.towers) {
      const r = this.getTowerRange(tw);
      const ring = new THREE.Mesh(this._ambientRingGeo, this._ambientRingMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(tw.pad.x, 0.13, tw.pad.z);
      ring.scale.setScalar(r);
      this.ambientRangeGroup.add(ring);
    }
  }

  clampCameraBounds() {
    const bonuses = this.storage.getBonuses();
    const minX = bonuses.unlockCellar ? -16.5 : -9.5;
    const maxX = bonuses.unlockVip ? 16.5 : 9.5;
    this.targetCamTarget.x = Math.max(minX, Math.min(maxX, this.targetCamTarget.x));
    this.targetCamTarget.z = Math.max(-5.5, Math.min(5.2, this.targetCamTarget.z));
    this.targetCamZoom = Math.max(15, Math.min(50, this.targetCamZoom));

    this.camTarget.x = Math.max(minX, Math.min(maxX, this.camTarget.x));
    this.camTarget.z = Math.max(-5.5, Math.min(5.2, this.camTarget.z));
  }

  screenToGround(clientX, clientY, outVec) {
    this.pointer.x = (clientX / this.viewW) * 2 - 1;
    this.pointer.y = -(clientY / this.viewH) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    return this.raycaster.ray.intersectPlane(this._groundPlane, outVec);
  }

  // Játszható Kocsmáros mozgatása (WASD / Nyilak + kattintásos odasétálás építéshez!)
  updatePlayer(dt) {
    const p = this.player;
    const u = p.mesh.userData;

    let moveRight = 0;
    let moveForward = 0;
    const kUp = this.settings?.getKeybind('moveUp') || 'KeyW';
    const kDown = this.settings?.getKeybind('moveDown') || 'KeyS';
    const kLeft = this.settings?.getKeybind('moveLeft') || 'KeyA';
    const kRight = this.settings?.getKeybind('moveRight') || 'KeyD';
    if (this.keys[kUp] || this.keys['ArrowUp']) moveForward += 1;
    if (this.keys[kDown] || this.keys['ArrowDown']) moveForward -= 1;
    if (this.keys[kLeft] || this.keys['ArrowLeft']) moveRight -= 1;
    if (this.keys[kRight] || this.keys['ArrowRight']) moveRight += 1;

    let vx = 0;
    let vz = 0;

    const bonuses = this.storage.getBonuses();
    const moveSpd = p.speed * bonuses.playerSpeedMult;

    if (moveRight !== 0 || moveForward !== 0) {
      // Kézi WASD irányítás megszakítja az automatikus odasétálást
      p.pendingBuild = null;
      const cosY = Math.cos(this.camYaw);
      const sinY = Math.sin(this.camYaw);
      vx = moveRight * cosY - moveForward * sinY;
      vz = -moveRight * sinY - moveForward * cosY;
      const len = Math.hypot(vx, vz);
      if (len > 0.001) {
        vx = (vx / len) * moveSpd;
        vz = (vz / len) * moveSpd;
      }
    } else if (p.pendingBuild) {
      const { pad, typeId } = p.pendingBuild;
      if (pad.tower || !pad.unlocked) {
        p.pendingBuild = null;
      } else {
        const dx = pad.x - p.x;
        const dz = pad.z - p.z;
        const dist = Math.hypot(dx, dz);
        if (dist <= p.buildReach * 0.78) {
          this.placeTowerOnPad(pad, typeId, true);
        } else {
          vx = (dx / dist) * (moveSpd * 1.15);
          vz = (dz / dist) * (moveSpd * 1.15);
        }
      }
    }

    const moving = Math.hypot(vx, vz) > 0.1;
    if (moving) {
      p.x += vx * dt;
      p.z += vz * dt;

      // Kocsma szobahatárok (Pince / VIP csak feloldva járható be!)
      const bonuses = this.storage.getBonuses();
      const minX = bonuses.unlockCellar ? -21.2 : -9.8;
      const maxX = bonuses.unlockVip ? 21.2 : 9.8;
      p.x = Math.max(minX, Math.min(maxX, p.x));
      const inMain = p.x >= -10.2 && p.x <= 10.2;
      const minZ = inMain ? -7.6 : -7.0;
      const maxZ = inMain ? 6.0 : 7.0;
      p.z = Math.max(minZ, Math.min(maxZ, p.z));

      const targetAngle = Math.atan2(vx, vz);
      let diff = targetAngle - p.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      p.angle += diff * Math.min(1, dt * 14);
      const prevStep = Math.floor(p.walkPhase / Math.PI);
      p.walkPhase += dt * 12;
      if (Math.floor(p.walkPhase / Math.PI) !== prevStep) {
        this.sfx.playBartenderFootstep(p.x < -10.4 ? 'stone' : 'wood');
      }

      // Finom kamera-követés, ha a Kocsmáros a képernyő széle felé sétál
      if (!this.isDragging) {
        const camDx = p.x - this.targetCamTarget.x;
        const camDz = p.z - this.targetCamTarget.z;
        if (Math.abs(camDx) > 5.2) this.targetCamTarget.x += (camDx - Math.sign(camDx) * 5.2) * Math.min(1, dt * 4);
        if (Math.abs(camDz) > 3.6) this.targetCamTarget.z += (camDz - Math.sign(camDz) * 3.6) * Math.min(1, dt * 4);
      }
    }

    // Kocsmáros pozíció + animáció (séta + építés/képesség lendítés)
    let hopY = moving ? Math.abs(Math.sin(p.walkPhase)) * 0.1 : 0;
    if (p.actionAnim > 0) {
      p.actionAnim = Math.max(0, p.actionAnim - dt);
      hopY += Math.sin((p.actionAnim / 0.45) * Math.PI) * 0.28;
    }
    p.mesh.position.set(p.x, hopY, p.z);
    p.mesh.rotation.y = p.angle;

    const stride = moving ? Math.sin(p.walkPhase) * 0.6 : 0;
    u.leftLeg.rotation.x = stride;
    u.rightLeg.rotation.x = -stride;
    u.leftArm.rotation.x = -stride * 0.7;
    u.rightArm.rotation.x = p.actionAnim > 0 ? -0.55 : -0.15 + Math.sin(p.walkPhase) * 0.08;
    u.bodyPivot.rotation.z = moving ? Math.sin(p.walkPhase * 0.5) * 0.06 : 0;
    if (u.compassRing) {
      u.compassRing.rotation.y = -p.angle;
      const pulse = 0.96 + Math.sin(this.elapsed * 4.2) * 0.04;
      u.compassRing.scale.setScalar(pulse);
    }
    if (u.auraGroup) {
      u.auraGroup.scale.setScalar(bonuses.auraRadius);
    }

    // Opcionális kamerakövetés bekapcsolva
    if (this.cameraFollow && !this.isDragging) {
      this.targetCamTarget.x += (p.x - this.targetCamTarget.x) * Math.min(1, dt * 6);
      this.targetCamTarget.z += (p.z - this.targetCamTarget.z) * Math.min(1, dt * 6);
    }

    // Képesség kör-előnézet követi a Kocsmárost
    if (this.previewAbilityId && this.abilityPreviewRing.visible) {
      this.abilityPreviewRing.position.set(p.x, 0.17, p.z);
      this.abilityPreviewFill.position.set(p.x, 0.16, p.z);
    }

    // Ragyogó pad-jelző (pendingBuild vagy tutorial) animáció
    if (p.pendingBuild) {
      this.setPadBeacon(p.pendingBuild.pad);
    }
    if (this.padBeacon.visible) {
      const bm = this.padBeacon.userData;
      bm.beam.material.opacity = 0.16 + Math.sin(this.elapsed * 5) * 0.08;
      bm.ring.scale.setScalar(0.95 + Math.sin(this.elapsed * 6) * 0.07);
    }

    // Kocsmaajtó közelség + 3D ajtónyitás / pulzáló padlógyűrű animáció
    const fd = this.env.frontDoor;
    if (fd) {
      const targetDoorAng = this.waitingDoorOpen ? 0 : -1.72;
      fd.doorPivot.rotation.y += (targetDoorAng - fd.doorPivot.rotation.y) * Math.min(1, dt * 8);
      if (this.waitingDoorOpen) {
        const dDoor = Math.hypot(p.x - fd.standX, p.z - fd.standZ);
        p.nearFrontDoor = dDoor <= fd.radius;
        const pulse = 0.94 + Math.sin(this.elapsed * 5.2) * 0.08;
        fd.doorBeacon.scale.setScalar(pulse);
        fd.doorBeacon.material.opacity = p.nearFrontDoor ? 0.96 : 0.62;
      } else {
        p.nearFrontDoor = false;
      }
    }

    // Szabotált / tönkretett torony közelségének ellenőrzése ([E] azonnali javítás!)
    let nearBroken = null;
    let bestBrokenD = 2.85;
    for (const tw of this.towers) {
      if (!(tw.sabotagedTimer > 0)) continue;
      const d = Math.hypot(p.x - tw.pad.x, p.z - tw.pad.z);
      if (d <= bestBrokenD) {
        bestBrokenD = d;
        nearBroken = tw;
      }
    }
    p.nearBrokenTower = nearBroken;

    // VIP Szerencseautomata közelség ellenőrzése (ha a VIP Különterem fel van oldva)
    const slot = this.env.vipSlotMachine;
    if (bonuses.unlockVip && slot && slot.group.visible) {
      const dSlot = Math.min(
        Math.hypot(p.x - slot.standX, p.z - slot.standZ),
        Math.hypot(p.x - slot.x, p.z - slot.z)
      );
      p.nearSlotMachine = dSlot <= slot.radius;
    } else {
      p.nearSlotMachine = false;
    }

    // Tutorial: ha a Kocsmáros odasétált a kijelölt építési helyhez
    if (!p.tutorialPadReached) {
      const recPad = this.getRecommendedTutorialPad();
      if (recPad && Math.hypot(p.x - recPad.x, p.z - recPad.z) <= 3.1) {
        p.tutorialPadReached = true;
        this.cb.onTutorialEvent?.('hero_reached_pad', recPad);
      }
    }
  }

  // Elhagyott 3D aranyérmék animálása és mágneses felszedése a Kocsmárossal!
  updateGoldDrops(dt) {
    const p = this.player;
    for (let i = this.goldDrops.length - 1; i >= 0; i--) {
      const d = this.goldDrops[i];
      d.age += dt;

      // Rövid kirepülés a vendégből a padlóra (0..0.28s)
      if (d.age < 0.28) {
        const t = d.age / 0.28;
        const curX = d.startX + (d.x - d.startX) * t;
        const curZ = d.startZ + (d.z - d.startZ) * t;
        const arcY = Math.sin(t * Math.PI) * 0.75;
        d.mesh.position.set(curX, arcY, curZ);
      } else {
        // Mágneses beszippantás, ha a Kocsmáros közel sétál
        const dx = p.x - d.x;
        const dz = p.z - d.z;
        const dist = Math.hypot(dx, dz);

        if (dist <= p.magnetRadius) {
          const pull = Math.min(1, dt * 11);
          d.x += dx * pull;
          d.z += dz * pull;
        }

        const bobY = Math.sin(this.elapsed * 4.5 + d.spinPhase) * 0.08;
        d.mesh.position.set(d.x, Math.max(0, bobY), d.z);

        if (dist <= 1.05) {
          this.gold += d.amount;
          this.sfx.playCoinChime();
          this.particles.burstDrinkSplash(new THREE.Vector3(p.x, 0.9, p.z), 0xffd740, 5);
          this.cb.onFloatingText(p.x, 2.2, p.z, `+${d.amount} Arany`, 'gold');
          this.scene.remove(d.mesh);
          this.goldDrops.splice(i, 1);
          this.cb.onStateChange();
          continue;
        }
      }

      const ud = d.mesh.userData;
      ud.coin.rotation.z += dt * 3.4;
      ud.inner.rotation.z += dt * 3.4;
      ud.halo.material.opacity = 0.45 + Math.sin(this.elapsed * 5 + d.spinPhase) * 0.22;
    }
  }

  updateBarrelSlams(dt) {
    for (let i = this.barrelSlams.length - 1; i >= 0; i--) {
      const s = this.barrelSlams[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.scene.remove(s.mesh);
        this.barrelSlams.splice(i, 1);
        continue;
      }
      const prog = 1 - s.life / s.maxLife;
      s.mesh.rotation.y += dt * 11;
      s.mesh.userData.roller.rotation.x += dt * 14;
      const sc = 0.85 + Math.sin(prog * Math.PI) * 0.55;
      s.mesh.scale.setScalar(sc * (1 - prog * 0.35));
    }
  }

  // Emeleti hálószoba animációi, Kocsmáros WASD séta és [E] interakciók (Parafatabla / Kézikönyv / Ágy)
  updateUpstairs(dt) {
    const env = this.upstairsEnv;
    const p = this.upstairsPlayer;
    if (!env || !p) return;

    // Pislákoló éjjeli gyertyák és fali lámpás
    const flick = 0.86 + 0.22 * Math.sin(this.elapsed * 12.5) + 0.1 * Math.cos(this.elapsed * 21.1);
    const flick2 = 0.88 + 0.2 * Math.cos(this.elapsed * 11.2 + 1.4);
    if (env.candleFlame) {
      env.candleFlame.scale.set(0.75 * (0.9 + flick * 0.12), 1.35 * flick, 0.75 * (0.9 + flick * 0.12));
    }
    if (env.deskFlame) {
      env.deskFlame.scale.set(0.75 * (0.9 + flick2 * 0.12), 1.32 * flick2, 0.75 * (0.9 + flick2 * 0.12));
    }
    if (env.candleLight) {
      env.candleLight.intensity = 4.1 + Math.sin(this.elapsed * 13.4) * 0.55;
    }
    if (env.deskLight) {
      env.deskLight.intensity = 4.4 + Math.cos(this.elapsed * 10.6) * 0.45;
    }
    if (env.boardLight) {
      env.boardLight.intensity = 5.9 + Math.sin(this.elapsed * 4.2) * 0.45;
    }

    // Kocsmáros WASD / nyilak mozgatása (ha nincs nyitva a Parafatabla vagy Kézikönyv modál)
    let vx = 0;
    let vz = 0;
    if (!this.upstairsModalOpen) {
      let moveRight = 0;
      let moveForward = 0;
      const kUp = this.settings?.getKeybind('moveUp') || 'KeyW';
      const kDown = this.settings?.getKeybind('moveDown') || 'KeyS';
      const kLeft = this.settings?.getKeybind('moveLeft') || 'KeyA';
      const kRight = this.settings?.getKeybind('moveRight') || 'KeyD';
      if (this.keys[kUp] || this.keys['ArrowUp']) moveForward += 1;
      if (this.keys[kDown] || this.keys['ArrowDown']) moveForward -= 1;
      if (this.keys[kLeft] || this.keys['ArrowLeft']) moveRight -= 1;
      if (this.keys[kRight] || this.keys['ArrowRight']) moveRight += 1;

      if (moveRight !== 0 || moveForward !== 0) {
        const cosY = Math.cos(this.camYaw);
        const sinY = Math.sin(this.camYaw);
        vx = moveRight * cosY - moveForward * sinY;
        vz = -moveRight * sinY - moveForward * cosY;
        const len = Math.hypot(vx, vz);
        if (len > 0.001) {
          vx = (vx / len) * p.speed;
          vz = (vz / len) * p.speed;
        }
      }
    }

    const moving = Math.hypot(vx, vz) > 0.08;
    if (moving) {
      let nx = Math.max(-4.55, Math.min(4.55, p.x + vx * dt));
      let nz = Math.max(-3.05, Math.min(3.55, p.z + vz * dt));

      // Ágy kikerülése (bal hátsó sarok: x < -1.95 && z < -0.65)
      if (nx < -1.95 && nz < -0.65) {
        const pushX = -1.95 - nx;
        const pushZ = -0.65 - nz;
        if (pushX < pushZ) nx = -1.95;
        else nz = -0.65;
      }
      // Íróasztal kikerülése (jobb hátsó rész: x > 2.72 && z < -0.25 && z > -3.05)
      if (nx > 2.72 && nz < -0.25) {
        const pushX = nx - 2.72;
        const pushZ = -0.25 - nz;
        if (pushX < pushZ) nx = 2.72;
        else nz = -0.25;
      }
      // Dekoratív saroklépcső kikerülése (jobb elöl: x > 3.15 && z > 1.35)
      if (nx > 3.15 && nz > 1.35) {
        nx = 3.15;
      }
      // Pénzes Ládikó kikerülése (bal elöl: x < -2.72 && z > 1.58)
      if (nx < -2.72 && nz > 1.58) {
        const pushX = -2.72 - nx;
        const pushZ = nz - 1.58;
        if (pushX < pushZ) nx = -2.72;
        else nz = 1.58;
      }

      p.x = nx;
      p.z = nz;

      const targetAngle = Math.atan2(vx, vz);
      let diff = targetAngle - p.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      p.angle += diff * Math.min(1, dt * 14);
      const prevStep = Math.floor(p.walkPhase / Math.PI);
      p.walkPhase += dt * 12;
      if (Math.floor(p.walkPhase / Math.PI) !== prevStep) {
        this.sfx.playBartenderFootstep('wood');
      }
    }

    const u = p.mesh.userData;
    const hopY = moving ? Math.abs(Math.sin(p.walkPhase)) * 0.09 : 0;
    p.mesh.position.set(p.x, hopY, p.z);
    p.mesh.rotation.y = p.angle;
    const stride = moving ? Math.sin(p.walkPhase) * 0.55 : 0;
    u.leftLeg.rotation.x = stride;
    u.rightLeg.rotation.x = -stride;
    u.leftArm.rotation.x = -stride * 0.65;
    u.rightArm.rotation.x = -0.15 + Math.sin(p.walkPhase) * 0.08;
    u.bodyPivot.rotation.z = moving ? Math.sin(p.walkPhase * 0.5) * 0.05 : 0;
    if (u.compassRing) {
      u.compassRing.rotation.y = -p.angle;
      u.compassRing.scale.setScalar(0.95 + Math.sin(this.elapsed * 4.2) * 0.04);
    }

    // Legközelebbi interakciós pont vizsgálata (Parafatabla / Kézikönyv / Ágy)
    let near = null;
    let bestD = Infinity;
    for (const [id, pt] of Object.entries(env.interactPoints)) {
      const d = Math.hypot(pt.x - p.x, pt.z - p.z);
      if (d <= pt.radius && d < bestD) {
        bestD = d;
        near = id;
      }
    }
    p.nearInteract = near;

    // Padlókörök pulzálása, ha közel áll a Kocsmáros
    const pulse = (ring, active, baseOp) => {
      if (!ring) return;
      ring.scale.setScalar(active ? 1.12 + Math.sin(this.elapsed * 6) * 0.06 : 0.98 + Math.sin(this.elapsed * 3.5) * 0.04);
      ring.material.opacity = active ? 1.0 : baseOp;
    };
    pulse(env.boardRing, near === 'board', 0.6);
    pulse(env.handbookRing, near === 'handbook', 0.58);
    pulse(env.bedRing, near === 'bed', 0.52);
    pulse(env.chestRing, near === 'chest', 0.62);
  }

  updateCamera(dt) {
    if (this.mode === 'upstairs') {
      const p = this.upstairsPlayer;
      this.targetCamTarget.set(p.x * 0.28, 0.55, p.z * 0.22 - 0.35);
      this.targetCamZoom = Math.max(11.5, Math.min(18.5, this.targetCamZoom));
      this.camYaw += (0.46 - this.camYaw) * Math.min(1, dt * 6);
      this.updateCameraPosition(false, dt);
      return;
    }

    if (this.mode === 'menu') {
      // Filmszerű, lassan lebegő főmenü dióráma-kamera (a kocsma a képernyő jobb oldalán ragyog!)
      this.camPitch = 0.56 + Math.sin(this.elapsed * 0.14) * 0.03;
      this.camYaw = 0.52 + Math.sin(this.elapsed * 0.18) * 0.22;
      this.targetCamTarget.set(-3.4 + Math.cos(this.elapsed * 0.12) * 0.7, 0.55, 0.4);
      this.targetCamZoom = 23.5 + Math.sin(this.elapsed * 0.15) * 1.1;
      this.updateCameraPosition(false, dt);
      return;
    }

    // VSync-szinkronizált 1:1 egérhúzás feldolgozása képkockánként egyszer (zéró mikrorángatás!)
    if (this.pendingDragFrom && this.pendingDragTo) {
      const hitPrev = this.screenToGround(this.pendingDragFrom.x, this.pendingDragFrom.y, this._dragPrevWorld);
      const hitCurr = this.screenToGround(this.pendingDragTo.x, this.pendingDragTo.y, this._dragCurrWorld);
      if (hitPrev && hitCurr) {
        const panSens = Number(this.settings?.get('panSensitivity') ?? 1.0);
        const dx = Math.max(-5, Math.min(5, (hitPrev.x - hitCurr.x) * panSens));
        const dz = Math.max(-5, Math.min(5, (hitPrev.z - hitCurr.z) * panSens));
        this.targetCamTarget.x += dx;
        this.targetCamTarget.z += dz;
      }
      this.pendingDragFrom = null;
      this.pendingDragTo = null;
    }

    this.camYaw += (0.44 - this.camYaw) * Math.min(1, dt * 6);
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
    if (!this.pendingHoverCoords || this.isDragging) return;
    if (this.mode !== 'playing') {
      this.pendingHoverCoords = null;
      this.canvas.style.cursor = 'default';
      return;
    }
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

    document.addEventListener('visibilitychange', () => {
      const hidden = document.hidden;
      if (this.settings?.get('muteInBackground')) {
        this.sfx.setBackgroundMuted(hidden);
      }
      if (hidden && this.settings?.get('autoPauseOnBlur') && this.mode === 'playing' && !this.paused) {
        this.paused = true;
        this.keys = {};
        this.cb.onStateChange();
      }
    });

    window.addEventListener('blur', () => {
      this.keys = {};
      if (this.settings?.get('autoPauseOnBlur') && this.mode === 'playing' && !this.paused) {
        this.paused = true;
        this.cb.onStateChange();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (this.isRebindingKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      this.keys[e.code] = true;
      const kInteract = this.settings?.getKeybind('interact') || 'KeyE';
      const kPause = this.settings?.getKeybind('pause') || 'Space';
      const kOverview = this.settings?.getKeybind('overview') || 'KeyF';
      const kFollow = this.settings?.getKeybind('camFollow') || 'KeyC';
      const kAb1 = this.settings?.getKeybind('ability1') || 'Digit1';
      const kAb2 = this.settings?.getKeybind('ability2') || 'Digit2';
      const kAb3 = this.settings?.getKeybind('ability3') || 'Digit3';
      const kSpeed = this.settings?.getKeybind('speedCycle') || 'KeyQ';
      const kBank = this.settings?.getKeybind('openBank') || 'KeyB';
      const kGuests = this.settings?.getKeybind('openGuests') || 'KeyG';

      if (this.mode === 'upstairs') {
        if (!this.upstairsModalOpen && e.code === kInteract && !e.repeat) {
          if (this.upstairsPlayer?.nearInteract) {
            this.interactUpstairs(this.upstairsPlayer.nearInteract);
          }
        }
        return;
      }
      if (this.mode !== 'playing') return;
      if (e.code === 'Escape') {
        this.selectedBuildType = null;
        this.player.pendingBuild = null;
        this.selectTower(null);
        this.cb.onSelectBuild(null);
      } else if (e.code === kInteract && !e.repeat) {
        if (this.player?.nearBrokenTower && !this.slotModalOpen) {
          this.repairBrokenTower(this.player.nearBrokenTower);
          return;
        }
        if (this.waitingDoorOpen && this.player?.nearFrontDoor && !this.slotModalOpen) {
          this.beginNightShift();
          return;
        }
        if (this.player?.nearSlotMachine && !this.slotModalOpen) {
          this.sfx.playClick();
          this.cb.onOpenSlotMachine?.();
          return;
        }
        if (this.selectedBuildType) {
          let nearest = null;
          let bestD = this.player.buildReach;
          for (const pad of this.pads) {
            if (!pad.unlocked || pad.tower) continue;
            const d = Math.hypot(pad.x - this.player.x, pad.z - this.player.z);
            if (d <= bestD) {
              bestD = d;
              nearest = pad;
            }
          }
          if (nearest) this.placeTowerOnPad(nearest, this.selectedBuildType);
        }
      } else if (e.code === kFollow && !e.repeat) {
        this.toggleCameraFollow();
      } else if (e.code === kOverview && !e.repeat) {
        this.toggleOverviewCamera();
      } else if (e.code === kSpeed && !e.repeat) {
        this.toggleSpeed();
      } else if (e.code === kBank && !e.repeat) {
        this.cb.onOpenBank?.();
      } else if (e.code === kGuests && !e.repeat) {
        this.cb.onOpenGuests?.();
      } else if (e.code === kAb1 && !e.repeat) {
        this.triggerAbility('hazAjandeka');
      } else if (e.code === kAb2 && !e.repeat) {
        this.triggerAbility('zaroraKolomp');
      } else if (e.code === kAb3 && !e.repeat) {
        this.triggerAbility('oriashordo');
      } else if (e.code === kPause && !e.repeat) {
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
        const zoomSpd = Number(this.settings?.get('zoomSpeed') ?? 1.0);
        const dir = this.settings?.get('invertZoom') ? -1 : 1;
        const clampedDelta = Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 100) * dir;
        const minZ = this.mode === 'upstairs' ? 11.5 : 15;
        const maxZ = this.mode === 'upstairs' ? 18.5 : 50;
        this.targetCamZoom = Math.max(minZ, Math.min(maxZ, this.targetCamZoom + clampedDelta * 0.016 * zoomSpd));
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

      if (this.mode === 'playing' || this.mode === 'upstairs') {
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

  setPaused(flag) {
    if (this.mode !== 'playing') return;
    this.paused = !!flag;
    this.cb.onStateChange();
  }

  setSpeed(mult) {
    const allowed = [0.5, 1, 2, 3, 4];
    this.speedMultiplier = allowed.includes(mult) ? mult : 1;
    if (this.settings?.get('rememberSpeed')) {
      this.settings.set('lastSpeed', this.speedMultiplier);
    }
    this.cb.onStateChange();
  }

  toggleSpeed() {
    const order = [0.5, 1, 2, 3, 4];
    const idx = order.indexOf(this.speedMultiplier);
    this.setSpeed(order[(idx + 1) % order.length]);
  }

  returnToMainMenu() {
    this.mode = 'menu';
    this.paused = false;
    this.shiftActive = false;
    this.upstairsModalOpen = false;
    this.selectedBuildType = null;
    this.selectTower(null);
    this.hideRange();
    this.clearActiveShiftEntities();
    this.camPitch = 0.72;
    this.camYaw = 0.44;
    this.targetCamTarget.set(0, 0.2, 0.2);
    this.targetCamZoom = 29;
    this.updateCameraPosition(true, 0.016, true);
    this.updateShiftLighting();
    this.cb.onStateChange();
  }
}
