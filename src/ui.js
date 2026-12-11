// Magyar nyelvű letisztult HUD, interaktív Tutorial bekarikázással, SVG ikonok és 3 oszlopos Képességfa
import {
  ABILITIES,
  GUEST_TYPES,
  SKILL_TREE_NODES,
  TOWERS,
  TOWER_ORDER,
} from './config.js';

// Procedurális SVG ikonok (zéró külső képfájl)
export function getSvgIcon(name) {
  const icons = {
    hp: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 21s-7-4.6-9.2-9C1 8.5 3.3 5 6.8 5c2 0 3.7 1.1 5.2 2.8C13.5 6.1 15.2 5 17.2 5 20.7 5 23 8.5 21.2 12c-2.2 4.4-9.2 9-9.2 9z" fill="#e05252" stroke="#ffd4d4" stroke-width="1.4"/></svg>`,
    gold: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" fill="#eab308" stroke="#fff3b0" stroke-width="1.8"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#925b06" stroke-width="1.3"/><path d="M12 8v8M9.8 10.2h4.4" stroke="#925b06" stroke-width="1.4" stroke-linecap="round"/></svg>`,
    hirnev: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 2.5l2.8 5.7 6.3.9-4.5 4.4 1.1 6.2L12 16.8l-5.7 2.9 1.1-6.2-4.5-4.4 6.3-.9L12 2.5z" fill="#c084fc" stroke="#f3e8ff" stroke-width="1.4"/></svg>`,
    wave: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 19V5l14 4-14 4" fill="#d97706" stroke="#fde68a" stroke-width="1.6" stroke-linejoin="round"/><line x1="4" y1="4" x2="4" y2="21" stroke="#fde68a" stroke-width="2" stroke-linecap="round"/></svg>`,

    sor: `<svg viewBox="0 0 32 32" fill="none"><rect x="6" y="10" width="14" height="17" rx="2.5" fill="#e5a324" stroke="#5c3610" stroke-width="1.8"/><path d="M20 13h4a3 3 0 010 6h-4" stroke="#e8c88c" stroke-width="2.5" stroke-linecap="round"/><path d="M5 10c0-3 3-4.5 5.5-3.5C11.5 4.5 15 4.5 16.5 6.5 19 5.5 21.5 7.5 21 10H5z" fill="#fff7e2" stroke="#d4c29a" stroke-width="1.2"/></svg>`,
    palinka: `<svg viewBox="0 0 32 32" fill="none"><path d="M9 8h14l-2.4 17H11.4L9 8z" fill="#ffb347" stroke="#fff0cc" stroke-width="1.8" stroke-linejoin="round"/><path d="M10.4 14h11.2l-1.4 10h-8.4l-1.4-10z" fill="#e86f1c"/><circle cx="16" cy="18" r="2" fill="#ffe8a3"/></svg>`,
    koktel: `<svg viewBox="0 0 32 32" fill="none"><path d="M5 8h22L16 19 5 8z" fill="#ff5fa2" stroke="#ffe0ef" stroke-width="1.6" stroke-linejoin="round"/><line x1="16" y1="19" x2="16" y2="27" stroke="#d8f3f8" stroke-width="2.2"/><line x1="11" y1="27" x2="21" y2="27" stroke="#d8f3f8" stroke-width="2.2" stroke-linecap="round"/><path d="M19 9l5-5" stroke="#5ce1e6" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="4" r="2.2" fill="#5ce1e6"/></svg>`,
    rum: `<svg viewBox="0 0 32 32" fill="none"><rect x="13" y="4" width="6" height="6" rx="1" fill="#5c1f10" stroke="#e6b87d" stroke-width="1.3"/><path d="M11 10h10l2 5v12a2 2 0 01-2 2H11a2 2 0 01-2-2V15l2-5z" fill="#9e3b24" stroke="#e6b87d" stroke-width="1.6"/><rect x="11.5" y="16" width="9" height="7" rx="1" fill="#f2dec0"/><path d="M14 18l4 3m0-3l-4 3" stroke="#5c1f10" stroke-width="1.4"/></svg>`,

    rendeles: `<svg viewBox="0 0 32 32" fill="none"><rect x="6" y="13" width="20" height="14" rx="2" fill="#7c4b27" stroke="#e8c37a" stroke-width="1.6"/><circle cx="16" cy="9" r="5" fill="#4ea8de" stroke="#d9f4ff" stroke-width="1.6"/><path d="M16 6v6M13 9h6" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    darts: `<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="11" fill="#232327" stroke="#f0e4c8" stroke-width="1.5"/><circle cx="16" cy="16" r="8" fill="#f0e4c8"/><circle cx="16" cy="16" r="5" fill="#2f8f4e"/><circle cx="16" cy="16" r="2.4" fill="#d93636"/><path d="M24 8l-7 7" stroke="#ffd046" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    biliard: `<svg viewBox="0 0 32 32" fill="none"><rect x="4" y="9" width="24" height="14" rx="2.5" fill="#1f8a4c" stroke="#855129" stroke-width="3"/><circle cx="13" cy="16" r="2.4" fill="#fff"/><circle cx="19" cy="14" r="2.1" fill="#ffd046"/><circle cx="19" cy="18.5" r="2.1" fill="#d93636"/></svg>`,

    hazAjandeka: `<svg viewBox="0 0 32 32" fill="none"><path d="M7 22l5-12 5 12H7z" fill="#e5a324" stroke="#fff3c4" stroke-width="1.4"/><path d="M15 22l5-12 5 12H15z" fill="#ff7b36" stroke="#fff3c4" stroke-width="1.4"/><path d="M16 4l1.5 3.5L21 9l-3.5 1.5L16 14l-1.5-3.5L11 9l3.5-1.5L16 4z" fill="#ffe066"/></svg>`,
    zaroraKolomp: `<svg viewBox="0 0 32 32" fill="none"><path d="M16 5c-5 0-8 4-8 10v5l-2.5 2.5h21L24 20v-5c0-6-3-10-8-10z" fill="#eab308" stroke="#fff2b2" stroke-width="1.6" stroke-linejoin="round"/><circle cx="16" cy="26" r="2.5" fill="#fff2b2"/></svg>`,
    oriashordo: `<svg viewBox="0 0 32 32" fill="none"><ellipse cx="16" cy="16" rx="11" ry="9" fill="#8a5226" stroke="#303238" stroke-width="2"/><line x1="10" y1="8" x2="10" y2="24" stroke="#303238" stroke-width="2.2"/><line x1="22" y1="8" x2="22" y2="24" stroke="#303238" stroke-width="2.2"/><path d="M6 16h20" stroke="#c28b52" stroke-width="1.4"/></svg>`,

    upgradeArrow: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 4l7 7h-4.5v9h-5v-9H5l7-7z" fill="#fff6d1" stroke="#184a25" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
    sellCoin: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" fill="#ffd447" stroke="#5c2808" stroke-width="1.6"/><path d="M12 7v10M9.5 10h5" stroke="#5c2808" stroke-width="1.7" stroke-linecap="round"/></svg>`,
    padlock: `<svg viewBox="0 0 24 24" fill="none"><rect x="5" y="10" width="14" height="10" rx="2" fill="#d9a43d" stroke="#2c1a0d" stroke-width="1.6"/><path d="M8 10V7.5a4 4 0 018 0V10" stroke="#ffe599" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="15" r="1.6" fill="#2c1a0d"/></svg>`,
    unlockKey: `<svg viewBox="0 0 24 24" fill="none"><circle cx="8" cy="12" r="4.2" fill="#79f298" stroke="#183d22" stroke-width="1.6"/><path d="M12 12h9M17.5 12v3.5M20 12v2.5" stroke="#79f298" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    waveHorn: `<svg viewBox="0 0 28 28" fill="none"><path d="M5 18c4 0 9-2.5 14-8l3 4c-4.5 5.5-9.5 8-17 8v-4z" fill="#ffe082" stroke="#4d140a" stroke-width="1.5" stroke-linejoin="round"/><path d="M18.5 9.5l4-2 2.5 4-4 2-2.5-4z" fill="#ff9f43" stroke="#4d140a" stroke-width="1.3"/></svg>`,
    bossCrown: `<svg viewBox="0 0 28 28" fill="none"><path d="M4 20l2-11 5 5 3-7 3 7 5-5 2 11H4z" fill="#ffd740" stroke="#5c1a0a" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
    shieldCrack: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 2L4 5.5v6c0 5 3.4 9.3 8 10.5 4.6-1.2 8-5.5 8-10.5v-6L12 2z" fill="#7dd3fc" stroke="#ffffff" stroke-width="1.4"/><path d="M13 4l-3 6 4 2-3.5 7.5" stroke="#0c4a6e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };

  if (name === 'sorcsap') return icons.sor;
  return icons[name] || icons.gold;
}

export class TavernUI {
  constructor(storage, sfx) {
    this.storage = storage;
    this.sfx = sfx;
    this.game = null;

    this.el = {
      hud: document.getElementById('hud'),
      hp: document.getElementById('hud-hp'),
      gold: document.getElementById('hud-gold'),
      hirnev: document.getElementById('hud-hirnev'),
      wave: document.getElementById('hud-wave'),
      wavePreview: document.getElementById('wave-preview'),
      btnNextWave: document.getElementById('btn-next-wave'),
      turretCards: document.getElementById('turret-cards'),
      stationSection: document.getElementById('station-section'),
      stationDivider: document.getElementById('station-divider'),
      stationCards: document.getElementById('station-cards'),
      abilityButtons: document.getElementById('ability-buttons'),
      btnPause: document.getElementById('btn-pause'),
      btnSpeed: document.getElementById('btn-speed'),
      btnMute: document.getElementById('btn-mute'),
      btnSkillTree: document.getElementById('btn-skill-tree'),
      skillNotifyDot: document.getElementById('skill-notify-dot'),
      buildHint: document.getElementById('build-hint'),
      // Világ-UI: Bejárati hullámjelző, Tavern Master szobajelzők, Kingdom Rush körmenü
      worldUiLayer: document.getElementById('world-ui-layer'),
      entranceWaveCaller: document.getElementById('entrance-wave-caller'),
      ewcIcon: document.getElementById('ewc-icon'),
      ewcLabel: document.getElementById('ewc-label'),
      roomBadgeCellar: document.getElementById('room-badge-cellar'),
      roomBadgeVip: document.getElementById('room-badge-vip'),
      iconLockCellar: document.getElementById('icon-lock-cellar'),
      iconLockVip: document.getElementById('icon-lock-vip'),
      rebCostCellar: document.getElementById('reb-cost-cellar'),
      rebCostVip: document.getElementById('reb-cost-vip'),
      radialMenu: document.getElementById('radial-menu'),
      radialName: document.getElementById('radial-name'),
      radialLevel: document.getElementById('radial-level'),
      btnRadialUpgrade: document.getElementById('btn-radial-upgrade'),
      iconRadialUp: document.getElementById('icon-radial-up'),
      radialUpCost: document.getElementById('radial-up-cost'),
      btnRadialSell: document.getElementById('btn-radial-sell'),
      radialSellVal: document.getElementById('radial-sell-val'),
      guestBarsLayer: document.getElementById('guest-bars-layer'),
      floatingTextLayer: document.getElementById('floating-text-layer'),
      waveBanner: document.getElementById('wave-banner'),
      tooltip: document.getElementById('tooltip'),
      mainMenu: document.getElementById('main-menu'),
      menuHirnev: document.getElementById('menu-hirnev'),
      menuBestWave: document.getElementById('menu-best-wave'),
      menuServed: document.getElementById('menu-served'),
      btnStartRun: document.getElementById('btn-start-run'),
      btnMenuSkills: document.getElementById('btn-menu-skills'),
      btnReplayTutorial: document.getElementById('btn-replay-tutorial'),
      gameoverModal: document.getElementById('gameover-modal'),
      goWave: document.getElementById('go-wave'),
      goServed: document.getElementById('go-served'),
      goHirnev: document.getElementById('go-hirnev'),
      btnRetry: document.getElementById('btn-retry'),
      btnGoSkills: document.getElementById('btn-go-skills'),
      skillModal: document.getElementById('skill-tree-modal'),
      skillHirnevVal: document.getElementById('skill-hirnev-val'),
      skillColUnlocks: document.getElementById('skill-col-unlocks'),
      skillColUpgrades: document.getElementById('skill-col-upgrades'),
      skillColRooms: document.getElementById('skill-col-rooms'),
      skillDetailBar: document.getElementById('skill-detail-bar'),
      btnCloseSkills: document.getElementById('btn-close-skills'),
      // Tutorial elemek
      tutLayer: document.getElementById('tutorial-layer'),
      tutCircle: document.getElementById('tutorial-circle'),
      tutCircleTag: document.getElementById('tutorial-circle-tag'),
      tutCard: document.getElementById('tutorial-card'),
      tutStepBadge: document.getElementById('tutorial-step-badge'),
      tutTitle: document.getElementById('tutorial-title'),
      tutBody: document.getElementById('tutorial-body'),
      tutActions: document.getElementById('tutorial-actions'),
      btnTutContinue: document.getElementById('btn-tutorial-continue'),
      btnTutSkip: document.getElementById('btn-tutorial-skip'),
    };

    document.getElementById('icon-hp').innerHTML = getSvgIcon('hp');
    document.getElementById('icon-gold').innerHTML = getSvgIcon('gold');
    document.getElementById('icon-hirnev').innerHTML = getSvgIcon('hirnev');
    document.getElementById('icon-wave').innerHTML = getSvgIcon('wave');
    document.getElementById('icon-skill-hirnev').innerHTML = getSvgIcon('hirnev');
    document.getElementById('icon-radial-up').innerHTML = getSvgIcon('upgradeArrow');
    document.getElementById('icon-radial-sell').innerHTML = getSvgIcon('sellCoin');
    this.el.iconLockCellar.innerHTML = getSvgIcon('padlock');
    this.el.iconLockVip.innerHTML = getSvgIcon('padlock');
    this.el.ewcIcon.innerHTML = getSvgIcon('waveHorn');

    this.guestBarEls = new Map();
    this.buildCardEls = new Map();
    this.abilityBtnEls = new Map();
    this.bannerTimeout = null;
    this.selectedSkillId = null;

    // Interaktív Tutorial állapot
    this.tutorialStep = null; // null | 'select_turret' | 'place_turret' | 'start_wave' | 'wait_guest' | 'inspect_guest' | 'wait_wave_end' | 'open_skill_tree'
    this.tutorialTargetGuest = null;

    this.rebuildBuildCardsUI();
    this.buildAbilitiesUI();
    this.bindUIEvents();
    this.refreshMainMenuStats();
  }

  attachGame(game) {
    this.game = game;
    this.refreshHUD();
  }

  // Dinamikusan csak a feloldott tornyokat és állomásokat jeleníti meg (letisztult HUD!)
  rebuildBuildCardsUI() {
    this.el.turretCards.innerHTML = '';
    this.el.stationCards.innerHTML = '';
    this.buildCardEls.clear();

    let lockedCount = 0;
    let unlockedStations = 0;

    for (const id of TOWER_ORDER) {
      const spec = TOWERS[id];
      if (!this.storage.isTowerUnlocked(id)) {
        lockedCount++;
        continue;
      }

      const btn = document.createElement('button');
      btn.className = 'build-card';
      btn.dataset.towerId = id;
      btn.innerHTML = `
        <div class="card-svg">${getSvgIcon(id)}</div>
        <div class="card-name">${spec.shortName}</div>
        <div class="card-cost">${spec.cost}g</div>
      `;

      btn.addEventListener('click', () => {
        if (!this.game) return;
        this.game.selectBuildType(id);
      });

      btn.addEventListener('mouseenter', (e) => {
        this.showTooltip(
          e.clientX,
          e.clientY,
          `${spec.name} (${spec.cost} Arany)`,
          spec.description
        );
      });
      btn.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
      btn.addEventListener('mouseleave', () => this.hideTooltip());

      if (spec.kind === 'turret') {
        this.el.turretCards.appendChild(btn);
      } else {
        unlockedStations++;
        this.el.stationCards.appendChild(btn);
      }
      this.buildCardEls.set(id, btn);
    }

    // Ha vannak még feloldható ágyúk/állomások, tegyünk egy letisztult gyorsgombot a Képességfához
    if (lockedCount > 0) {
      const chip = document.createElement('button');
      chip.className = 'unlock-more-chip';
      chip.innerHTML = `+${lockedCount} új<span>Képességfa</span>`;
      chip.addEventListener('click', () => this.openSkillTree());
      chip.addEventListener('mouseenter', (e) => {
        this.showTooltip(
          e.clientX,
          e.clientY,
          'Új ágyúk és állomások',
          'Nyisd meg a Képességfát, és oldj fel új italtornyokat (Pálinka, Koktél, Rum) és támogató állomásokat Hírnévért!'
        );
      });
      chip.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
      chip.addEventListener('mouseleave', () => this.hideTooltip());
      this.el.turretCards.appendChild(chip);
    }

    // A "Támogató állomások" sáv csak akkor jelenik meg, ha már legalább 1 állomás fel van oldva
    this.el.stationSection.classList.toggle('hidden', unlockedStations === 0);
    this.el.stationDivider.classList.toggle('hidden', unlockedStations === 0);
  }

  buildAbilitiesUI() {
    this.el.abilityButtons.innerHTML = '';
    for (const id of ['hazAjandeka', 'zaroraKolomp', 'oriashordo']) {
      const spec = ABILITIES[id];
      const btn = document.createElement('button');
      btn.className = 'ability-btn';
      btn.dataset.abilityId = id;
      btn.innerHTML = `
        <span class="ab-hotkey">${spec.hotkey}</span>
        <div class="ab-icon">${getSvgIcon(id)}</div>
        <div class="ab-name">${spec.name}</div>
        <div class="ability-cd-overlay hidden">
          <svg class="ability-cd-ring" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,215,94,0.22)" stroke-width="3"/>
            <circle class="cd-arc" cx="18" cy="18" r="15" fill="none" stroke="#ffd75e" stroke-width="3" stroke-dasharray="94.25" stroke-dashoffset="0"/>
          </svg>
          <span class="cd-secs"></span>
        </div>
      `;

      btn.addEventListener('click', () => {
        if (this.game) this.game.triggerAbility(id);
      });
      btn.addEventListener('mouseenter', (e) => {
        this.showTooltip(
          e.clientX,
          e.clientY,
          `${spec.name} [${spec.hotkey}]`,
          `${spec.description} (Újratöltés: ${Math.round(
            spec.cooldown * this.storage.getBonuses().cooldownMultiplier
          )} mp)`
        );
      });
      btn.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
      btn.addEventListener('mouseleave', () => this.hideTooltip());

      this.el.abilityButtons.appendChild(btn);
      this.abilityBtnEls.set(id, btn);
    }
  }

  bindUIEvents() {
    this.el.btnStartRun.addEventListener('click', () => {
      this.sfx.ensureContext();
      this.el.mainMenu.classList.add('hidden');
      this.el.hud.classList.remove('hidden');
      this.el.worldUiLayer.classList.remove('hidden');
      this.rebuildBuildCardsUI();
      this.game.startNewRun();
    });

    this.el.btnReplayTutorial.addEventListener('click', () => {
      this.sfx.ensureContext();
      this.storage.setTutorialDone(false);
      this.el.mainMenu.classList.add('hidden');
      this.el.hud.classList.remove('hidden');
      this.el.worldUiLayer.classList.remove('hidden');
      this.rebuildBuildCardsUI();
      this.game.startNewRun();
    });

    this.el.btnRetry.addEventListener('click', () => {
      this.el.gameoverModal.classList.add('hidden');
      this.el.hud.classList.remove('hidden');
      this.el.worldUiLayer.classList.remove('hidden');
      this.rebuildBuildCardsUI();
      this.game.startNewRun();
    });

    this.el.btnNextWave.addEventListener('click', () => {
      this.sfx.ensureContext();
      if (this.game) this.game.startNextWave();
    });

    this.el.btnPause.addEventListener('click', () => {
      if (this.game) this.game.togglePause();
    });

    this.el.btnSpeed.addEventListener('click', () => {
      if (this.game) this.game.toggleSpeed();
    });

    this.el.btnMute.addEventListener('click', () => {
      const next = !this.sfx.muted;
      this.sfx.setMuted(next);
      this.el.btnMute.textContent = next ? 'Néma' : 'Hang';
      this.el.btnMute.classList.toggle('active-toggle', next);
    });

    this.el.btnSkillTree.addEventListener('click', () => this.openSkillTree());
    this.el.btnMenuSkills.addEventListener('click', () => this.openSkillTree());
    this.el.btnGoSkills.addEventListener('click', () => this.openSkillTree());
    this.el.btnCloseSkills.addEventListener('click', () => this.closeSkillTree());

    // Kingdom Rush Körmenü gombok
    this.el.btnRadialUpgrade.addEventListener('click', (e) => {
      e.stopPropagation();
      this.hideTooltip();
      if (this.game) this.game.upgradeSelectedTower();
    });
    this.el.btnRadialUpgrade.addEventListener('mouseenter', (e) => {
      const t = this.game?.selectedTower;
      if (!t) return;
      const spec = TOWERS[t.typeId];
      const stats = this.game.getTowerStats(t);
      const upState = this.game.getUpgradeStatus(t);
      const detail =
        spec.kind === 'turret'
          ? `Hatótáv: ${stats.range.toFixed(1)} m • Tűzgyorsaság: ${stats.fireRate.toFixed(2)}/mp • Kiszolgálás: ${Math.round(stats.intoxicationDamage)}%`
          : t.typeId === 'rendeles'
          ? `Szkennelési táv: ${stats.range.toFixed(1)} m • Bónusz: +${Math.round((stats.scanBonus - 1) * 100)}%`
          : `Hatótáv: ${stats.range.toFixed(1)} m • Feltartás: ${stats.holdDuration.toFixed(1)} mp (${stats.maxTargets} fő)`;
      if (upState.status === 'locked') {
        this.showTooltip(
          e.clientX,
          e.clientY,
          `${spec.name} — Fejlesztés zárolva`,
          `${detail}<br/><span style="color:#d8a8ff">Oldd fel a <strong>${upState.reqSkillName}</strong> csomópontot a Képességfán Hírnévért!</span>`
        );
      } else {
        this.showTooltip(
          e.clientX,
          e.clientY,
          upState.status === 'max'
            ? `${spec.name} (Max. szint)`
            : `Fejlesztés → ${t.level + 1}. szint (${upState.cost}g)`,
          `${detail}<br/><span style="color:#79f298">${
            upState.status === 'max' ? 'Maximális szint elérve!' : '+35% erő, +12% hatótáv!'
          }</span>`
        );
      }
    });
    this.el.btnRadialUpgrade.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
    this.el.btnRadialUpgrade.addEventListener('mouseleave', () => this.hideTooltip());

    this.el.btnRadialSell.addEventListener('click', (e) => {
      e.stopPropagation();
      this.hideTooltip();
      if (this.game) this.game.sellSelectedTower();
    });
    this.el.btnRadialSell.addEventListener('mouseenter', (e) => {
      const t = this.game?.selectedTower;
      if (!t) return;
      const val = this.game.getSellValue(t);
      this.showTooltip(e.clientX, e.clientY, `Eladás (+${val} Arany)`, 'Lebontja a tornyot és visszatéríti a költség 70%-át.');
    });
    this.el.btnRadialSell.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
    this.el.btnRadialSell.addEventListener('mouseleave', () => this.hideTooltip());

    // Kingdom Rush Bejárati Következő-Hullám Előrejelző Ikon
    this.el.entranceWaveCaller.addEventListener('click', (e) => {
      e.stopPropagation();
      this.hideTooltip();
      this.sfx.ensureContext();
      if (this.game) this.game.startNextWave();
    });
    this.el.entranceWaveCaller.addEventListener('mouseenter', (e) => {
      const next = this.game?.nextWaveSpec;
      if (!next) return;
      const lines = Object.entries(next.counts)
        .map(([k, cnt]) => `• ${cnt}× ${GUEST_TYPES[k]?.name || k}`)
        .join('<br/>');
      this.showTooltip(
        e.clientX,
        e.clientY,
        next.isBossWave
          ? `${next.waveNum}. hullám — FŐELLENSÉG!`
          : `${next.waveNum}. hullám előrejelzés`,
        `${lines}<br/><span style="color:#ffe08a">Kattints az azonnali indításhoz!</span>`
      );
    });
    this.el.entranceWaveCaller.addEventListener('mousemove', (e) => this.moveTooltip(e.clientX, e.clientY));
    this.el.entranceWaveCaller.addEventListener('mouseleave', () => this.hideTooltip());

    // Tavern Master Bővíthető Szobák Jelzőtáblái (kattintásra közvetlen feloldás vagy Képességfa!)
    for (const btn of [this.el.roomBadgeCellar, this.el.roomBadgeVip]) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const skillId = btn.dataset.roomSkill;
        if (this.storage.canBuySkill(skillId)) {
          this.storage.buySkill(skillId);
          this.sfx.playUpgrade();
          this.game?.applyRoomUnlocks(false);
          this.refreshHUD();
          this.showBanner(
            skillId === 'unlockCellar'
              ? 'Pincehelyiség megnyitva! +6 új építési hely!'
              : 'VIP Különterem megnyitva! +6 új építési hely!',
            'gold'
          );
        } else {
          this.selectedSkillId = skillId;
          this.openSkillTree();
        }
      });
    }

    this.el.btnTutSkip.addEventListener('click', () => this.finishTutorial());
    this.el.btnTutContinue.addEventListener('click', () => {
      if (this.tutorialStep === 'inspect_guest') {
        this.game?.setTutorialPause(false);
        this.setTutorialStep('wait_wave_end');
      } else if (this.tutorialStep === 'open_skill_tree') {
        this.finishTutorial();
      }
    });
  }

  // --- INTERAKTÍV TUTORIAL VEZÉRLŐ ---
  handleTutorialEvent(event, payload) {
    if (this.storage.isTutorialDone()) return;

    if (event === 'run_start') {
      this.tutorialTargetGuest = null;
      this.setTutorialStep('select_turret');
    } else if (event === 'build_selected' && this.tutorialStep === 'select_turret') {
      this.setTutorialStep('place_turret');
    } else if (event === 'tower_placed' && (this.tutorialStep === 'place_turret' || this.tutorialStep === 'select_turret')) {
      this.setTutorialStep('start_wave');
    } else if (event === 'wave_started' && this.tutorialStep === 'start_wave') {
      this.setTutorialStep('wait_guest');
    } else if (event === 'guest_in_view' && (this.tutorialStep === 'wait_guest' || this.tutorialStep === 'start_wave')) {
      this.tutorialTargetGuest = payload;
      this.game?.setTutorialPause(true);
      this.setTutorialStep('inspect_guest');
    } else if (event === 'wave_cleared' && (this.tutorialStep === 'wait_wave_end' || this.tutorialStep === 'inspect_guest')) {
      this.game?.setTutorialPause(false);
      this.setTutorialStep('open_skill_tree');
    }
  }

  setTutorialStep(step) {
    this.tutorialStep = step;
    if (!step) {
      this.el.tutLayer.classList.add('hidden');
      this.el.tutCircle.classList.add('hidden');
      this.game?.setTutorialPause(false);
      return;
    }

    // Rejtett várakozó állapotok (amíg a vendég besétál, vagy amíg tart az 1. hullám)
    if (step === 'wait_guest' || step === 'wait_wave_end') {
      this.el.tutLayer.classList.add('hidden');
      this.el.tutCircle.classList.add('hidden');
      return;
    }

    this.el.tutLayer.classList.remove('hidden');
    this.el.tutActions.classList.add('hidden');

    if (step === 'select_turret') {
      this.el.tutStepBadge.textContent = '1 / 5';
      this.el.tutTitle.textContent = 'Üdv, Csapos! Készülj fel!';
      this.el.tutBody.innerHTML =
        'Hamarosan szomjas vendégek érkeznek a kocsmába, akiket ki kell szolgálnod.<br/><br/>Kezdésként kattints lent a <strong>Sörágyú</strong> kártyára!';
      this.el.tutCircleTag.textContent = 'Válaszd ki!';
    } else if (step === 'place_turret') {
      this.el.tutStepBadge.textContent = '2 / 5';
      this.el.tutTitle.textContent = 'Rakj le egy sörágyút!';
      this.el.tutBody.innerHTML =
        'Remek! Most kattints a <strong>bekarikázott padlólapra</strong> az ösvény mellett, hogy felállítsd az első Sörágyúdat! (Többet is letehetsz később.)';
      this.el.tutCircleTag.textContent = 'Kattints ide!';
    } else if (step === 'start_wave') {
      this.el.tutStepBadge.textContent = '3 / 5';
      this.el.tutTitle.textContent = 'Jöhetnek a vendégek!';
      this.el.tutBody.innerHTML =
        'A Sörágyú készen áll! Kattints fent a <strong>Következő hullám</strong> gombra (vagy a bejáratnál lévő jelre) az első vendégek beengedéséhez!';
      this.el.tutCircleTag.textContent = 'Hullám indítása';
    } else if (step === 'inspect_guest') {
      this.el.tutStepBadge.textContent = '4 / 5';
      this.el.tutTitle.textContent = 'Jönnek a vendégek!';
      this.el.tutBody.innerHTML =
        'Ki kell szolgálnod őket, mielőtt józanul a <strong>Söntéspulthoz</strong> érnek!<br/>• <strong>Kék sáv (Tűréshatár):</strong> ezt bontják le először az italok.<br/>• <strong>Arany sáv (Kiszolgáltság):</strong> 100%-nál a vendég boldogan távozik és <strong>Aranyat</strong> ad!';
      this.el.tutCircleTag.textContent = 'Vendég!';
      this.el.tutActions.classList.remove('hidden');
      this.el.btnTutContinue.textContent = 'Értem, folytatás!';
    } else if (step === 'open_skill_tree') {
      this.el.tutStepBadge.textContent = '5 / 5';
      this.el.tutTitle.textContent = 'Új ágyúk a Képességfán!';
      this.el.tutBody.innerHTML =
        'Szép munka, megkaptad az első <strong>Hírnév</strong> jutalmad!<br/><br/>Nyisd meg a <strong>Képességfát</strong>, és oldj fel új típusú ágyúkat (Pálinka, Koktél, Rum), támogató állomásokat és új termeket!';
      this.el.tutCircleTag.textContent = 'Nyisd meg!';
      this.el.tutActions.classList.remove('hidden');
      this.el.btnTutContinue.textContent = 'Kész!';
    }

    this.updateTutorialSpotlight();
  }

  updateTutorialSpotlight() {
    if (!this.tutorialStep || !this.game) return;
    if (this.tutorialStep === 'wait_guest' || this.tutorialStep === 'wait_wave_end') return;

    let cx = null;
    let cy = null;
    let size = 104;

    if (this.tutorialStep === 'select_turret') {
      const card = this.buildCardEls.get('sorcsap');
      if (card) {
        const r = card.getBoundingClientRect();
        cx = r.left + r.width / 2;
        cy = r.top + r.height / 2;
        size = 108;
      }
    } else if (this.tutorialStep === 'place_turret') {
      const pad = this.game.getRecommendedTutorialPad();
      if (pad) {
        const p = this.game.projectToScreen(pad.x, 0.2, pad.z);
        cx = p.x;
        cy = p.y;
        size = 96;
      }
    } else if (this.tutorialStep === 'start_wave') {
      const r = this.el.btnNextWave.getBoundingClientRect();
      cx = r.left + r.width / 2;
      cy = r.top + r.height / 2;
      size = Math.max(r.width + 26, 124);
    } else if (this.tutorialStep === 'inspect_guest') {
      const g =
        (this.tutorialTargetGuest && this.tutorialTargetGuest.state === 'walking'
          ? this.tutorialTargetGuest
          : this.game.getActiveTutorialGuest());
      if (g) {
        const p = this.game.projectToScreen(g.mesh.position.x, 1.1, g.mesh.position.z);
        cx = p.x;
        cy = p.y;
        size = 122;
      }
    } else if (this.tutorialStep === 'open_skill_tree') {
      const r = this.el.btnSkillTree.getBoundingClientRect();
      cx = r.left + r.width / 2;
      cy = r.top + r.height / 2;
      size = Math.max(r.width + 24, 118);
    }

    if (cx !== null && cy !== null) {
      this.el.tutCircle.classList.remove('hidden');
      this.el.tutCircle.style.width = `${size}px`;
      this.el.tutCircle.style.height = `${size}px`;
      this.el.tutCircle.style.transform = `translate3d(${Math.round(cx - size / 2)}px, ${Math.round(
        cy - size / 2
      )}px, 0)`;
    } else {
      this.el.tutCircle.classList.add('hidden');
    }
  }

  finishTutorial() {
    this.storage.setTutorialDone(true);
    this.setTutorialStep(null);
  }

  refreshMainMenuStats() {
    this.el.menuHirnev.textContent = this.storage.getHirnev();
    this.el.menuBestWave.textContent = this.storage.data.bestWave;
    this.el.menuServed.textContent = this.storage.data.totalServed;
  }

  refreshHUD() {
    if (!this.game) return;
    this.el.hp.textContent = `${this.game.tavernHp} / ${this.game.maxTavernHp}`;
    this.el.gold.textContent = `${Math.floor(this.game.gold)} g`;
    this.el.hirnev.textContent = `${this.storage.getHirnev()}`;
    this.el.wave.textContent = `${this.game.wave}`;

    this.el.btnNextWave.disabled = this.game.waveActive;
    this.el.btnNextWave.textContent = this.game.waveActive
      ? `Hullám ${this.game.wave} folyamatban...`
      : `Következő hullám (${this.game.wave + 1})`;

    const preview = this.game.waveActive ? this.game.currentWaveSpec : this.game.nextWaveSpec;
    if (preview) {
      const parts = Object.entries(preview.counts).map(([k, cnt]) => {
        return `${cnt}× ${GUEST_TYPES[k]?.name || k}`;
      });
      this.el.wavePreview.textContent =
        (this.game.waveActive ? 'Érkezők: ' : 'Következik: ') + parts.join(', ');
    }

    this.el.btnPause.textContent = this.game.paused ? 'Folytatás' : 'Szünet';
    this.el.btnPause.classList.toggle('active-toggle', this.game.paused);
    this.el.btnSpeed.textContent = `${this.game.speedMultiplier}×`;
    this.el.btnSpeed.classList.toggle('active-toggle', this.game.speedMultiplier === 2);

    // Képességfa értesítő pötty, ha van megvehető új ágyú vagy fejlesztés
    this.el.skillNotifyDot.classList.toggle('hidden', !this.storage.hasAnyAffordableSkill());

    for (const [id, btn] of this.buildCardEls.entries()) {
      const cost = TOWERS[id].cost;
      btn.classList.toggle('cant-afford', this.game.gold < cost);
    }

    if (this.game.selectedTower) {
      this.showInspector(this.game.selectedTower);
    }
    this.updateAbilities(this.game.abilityCooldowns);
  }

  setSelectedBuild(typeId) {
    for (const [id, btn] of this.buildCardEls.entries()) {
      btn.classList.toggle('selected', id === typeId);
    }
    this.el.buildHint.classList.toggle('hidden', !typeId);
  }

  // Kingdom Rush stílusú körmenü megjelenítése / frissítése
  showInspector(tower) {
    if (!tower) {
      this.el.radialMenu.classList.add('hidden');
      this.hideTooltip();
      return;
    }
    const spec = TOWERS[tower.typeId];
    const upState = this.game.getUpgradeStatus(tower);
    const sellVal = this.game.getSellValue(tower);

    this.el.radialMenu.classList.remove('hidden');
    this.el.radialName.textContent = spec.name;
    this.el.radialLevel.textContent =
      tower.typeId === 'sorcsap'
        ? tower.level === 1
          ? '1. szint (Alap)'
          : tower.level === 2
          ? '2. szint (Fejlesztett)'
          : '3. szint (Nehéz MAX)'
        : tower.typeId === 'koktel'
        ? tower.level === 1
          ? '1. szint (Alap Koktélkeverő)'
          : tower.level === 2
          ? '2. szint (Fejlesztett)'
          : '3. szint (Mester Koktélgyár)'
        : `${tower.level}. szint`;

    if (upState.status === 'max') {
      this.el.radialUpCost.textContent = 'MAX';
      this.el.iconRadialUp.innerHTML = getSvgIcon('upgradeArrow');
      this.el.btnRadialUpgrade.disabled = true;
    } else if (upState.status === 'locked') {
      this.el.radialUpCost.textContent = 'Hírnév kell';
      this.el.iconRadialUp.innerHTML = getSvgIcon('padlock');
      this.el.btnRadialUpgrade.disabled = true;
    } else {
      this.el.radialUpCost.textContent = `${upState.cost}g`;
      this.el.iconRadialUp.innerHTML = getSvgIcon('upgradeArrow');
      this.el.btnRadialUpgrade.disabled = this.game.gold < upState.cost;
    }
    this.el.radialSellVal.textContent = `+${sellVal}g`;
    this.updateWorldOverlays();
  }

  // Világ-térhez kötött 2D UI pozicionálása minden frame-ben (Körmenü, Bejárati hullámjelző, Tavern Master szobajelzők)
  updateWorldOverlays() {
    if (!this.game || this.game.mode !== 'playing') {
      this.el.worldUiLayer.classList.add('hidden');
      return;
    }
    this.el.worldUiLayer.classList.remove('hidden');

    // 1. Kingdom Rush Körmenü a kiválasztott torony körül
    if (this.game.selectedTower) {
      const pad = this.game.selectedTower.pad;
      const p = this.game.projectToScreen(pad.x, 0.9, pad.z);
      this.el.radialMenu.style.transform = `translate3d(${Math.round(p.x - 76)}px, ${Math.round(p.y - 76)}px, 0)`;
    }

    // 2. Kingdom Rush Bejárati Következő-Hullám Előrejelző Ikon (a főbejárat felett, ha nincs aktív hullám)
    if (!this.game.waveActive && this.game.nextWaveSpec) {
      const next = this.game.nextWaveSpec;
      const ep = this.game.projectToScreen(-8.0, 2.35, -8.35);
      this.el.entranceWaveCaller.classList.remove('hidden');
      this.el.entranceWaveCaller.classList.toggle('boss-wave', !!next.isBossWave);
      this.el.ewcLabel.textContent = next.isBossWave
        ? `${next.waveNum}. BOSS!`
        : `${next.waveNum}. hullám`;
      const wantBoss = next.isBossWave ? '1' : '0';
      if (this.el.ewcIcon.dataset.boss !== wantBoss) {
        this.el.ewcIcon.dataset.boss = wantBoss;
        this.el.ewcIcon.innerHTML = getSvgIcon(next.isBossWave ? 'bossCrown' : 'waveHorn');
      }
      this.el.entranceWaveCaller.style.transform = `translate3d(${Math.round(ep.x)}px, ${Math.round(
        ep.y
      )}px, 0) translate(-50%, -85%)`;
    } else {
      this.el.entranceWaveCaller.classList.add('hidden');
    }

    // 3. Tavern Master Bővíthető Szobák Jelzőtáblái (Pincehelyiség és VIP Különterem)
    const bonuses = this.storage.getBonuses();

    if (!bonuses.unlockCellar) {
      const cp = this.game.projectToScreen(-16.7, 1.15, -0.4);
      const canBuyC = this.storage.canBuySkill('unlockCellar');
      this.el.roomBadgeCellar.classList.remove('hidden');
      this.el.roomBadgeCellar.classList.toggle('affordable', canBuyC);
      this.el.rebCostCellar.textContent = canBuyC ? 'Megnyitható! (40 Hírnév)' : '40 Hírnév';
      const wantKeyC = canBuyC ? '1' : '0';
      if (this.el.iconLockCellar.dataset.k !== wantKeyC) {
        this.el.iconLockCellar.dataset.k = wantKeyC;
        this.el.iconLockCellar.innerHTML = getSvgIcon(canBuyC ? 'unlockKey' : 'padlock');
      }
      this.el.roomBadgeCellar.style.transform = `translate3d(${Math.round(cp.x)}px, ${Math.round(
        cp.y
      )}px, 0) translate(-50%, -50%)`;
    } else {
      this.el.roomBadgeCellar.classList.add('hidden');
    }

    if (!bonuses.unlockVip) {
      const vp = this.game.projectToScreen(16.7, 1.15, -0.4);
      const canBuyV = this.storage.canBuySkill('unlockVip');
      this.el.roomBadgeVip.classList.remove('hidden');
      this.el.roomBadgeVip.classList.toggle('affordable', canBuyV);
      this.el.rebCostVip.textContent = canBuyV ? 'Megnyitható! (55 Hírnév)' : '55 Hírnév';
      const wantKeyV = canBuyV ? '1' : '0';
      if (this.el.iconLockVip.dataset.k !== wantKeyV) {
        this.el.iconLockVip.dataset.k = wantKeyV;
        this.el.iconLockVip.innerHTML = getSvgIcon(canBuyV ? 'unlockKey' : 'padlock');
      }
      this.el.roomBadgeVip.style.transform = `translate3d(${Math.round(vp.x)}px, ${Math.round(
        vp.y
      )}px, 0) translate(-50%, -50%)`;
    } else {
      this.el.roomBadgeVip.classList.add('hidden');
    }
  }

  updateAbilities(cooldowns) {
    const cdMult = this.storage.getBonuses().cooldownMultiplier;
    for (const [id, btn] of this.abilityBtnEls.entries()) {
      const rem = cooldowns[id] || 0;
      const total = ABILITIES[id].cooldown * cdMult;
      const overlay = btn.querySelector('.ability-cd-overlay');
      if (rem > 0.05) {
        btn.disabled = true;
        overlay.classList.remove('hidden');
        overlay.querySelector('.cd-secs').textContent = `${Math.ceil(rem)}s`;
        const arc = overlay.querySelector('.cd-arc');
        const ratio = Math.min(1, rem / Math.max(0.1, total));
        arc.style.strokeDashoffset = `${94.25 * (1 - ratio)}`;
      } else {
        btn.disabled = false;
        overlay.classList.add('hidden');
      }
    }
  }

  // Lebegő vendég-sávok: PlateUp!-szerű tiszta fehér gyengeség-buborék + Tűréshatár pajzstörés-animáció
  updateGuestBars(items) {
    const activeIds = new Set();
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      activeIds.add(item.id);
      let entry = this.guestBarEls.get(item.id);
      if (!entry) {
        const el = document.createElement('div');
        el.className = 'guest-bar-wrap';
        if (item.isBoss) el.classList.add('boss');
        if (item.isTaxCollector) el.classList.add('tax');
        el.innerHTML = `
          <div class="plateup-bubble hidden" title="Felfedett italgyengeség"></div>
          <div class="guest-top-row">
            <div class="weakness-badge" title="Ismeretlen italgyengeség (Rendelésfelvevő pult fedi fel)">?</div>
            <span class="guest-name-tag">${item.name}</span>
          </div>
          <div class="dual-bars">
            <div class="bar-track bar-track-tol" title="Tűréshatár"><div class="bar-fill-tol"></div></div>
            <div class="bar-track" title="Kiszolgáltság"><div class="bar-fill-intox"></div></div>
          </div>
        `;
        this.el.guestBarsLayer.appendChild(el);
        entry = {
          el,
          bubble: el.querySelector('.plateup-bubble'),
          tolTrack: el.querySelector('.bar-track-tol'),
          tolFill: el.querySelector('.bar-fill-tol'),
          intoxFill: el.querySelector('.bar-fill-intox'),
          badge: el.querySelector('.weakness-badge'),
          lastTol: -1,
          lastIntox: -1,
          revealed: false,
          broken: false,
        };
        this.guestBarEls.set(item.id, entry);
      }

      const gx = item.x | 0;
      const gy = item.y | 0;
      if (gx !== entry.lastX || gy !== entry.lastY) {
        entry.lastX = gx;
        entry.lastY = gy;
        entry.el.style.transform = `translate3d(${gx}px, ${gy}px, 0) translate(-50%, -100%)`;
      }

      const tolR = Math.round(item.tolerancePct);
      if (tolR !== entry.lastTol) {
        entry.lastTol = tolR;
        entry.tolFill.style.width = `${tolR}%`;
      }

      // Pajzstörés-effekt a Tűréshatár sávon lenullázódáskor
      if (item.shieldJustBroke && !entry.broken) {
        entry.broken = true;
        entry.tolTrack.classList.add('shattered', 'broken');
        const crack = document.createElement('div');
        crack.className = 'shield-crack-burst';
        crack.innerHTML = getSvgIcon('shieldCrack');
        entry.tolTrack.appendChild(crack);
        setTimeout(() => crack.remove(), 620);
      }

      const intoxR = Math.round(item.intoxPct);
      if (intoxR !== entry.lastIntox) {
        entry.lastIntox = intoxR;
        entry.intoxFill.style.width = `${intoxR}%`;
      }

      // PlateUp! fehér buborék megjelenítése a Rendelésfelvevő pult szkennelése után
      if (item.revealed && !entry.revealed) {
        entry.revealed = true;
        entry.badge.classList.add('hidden');
        entry.bubble.innerHTML = getSvgIcon(item.weakness);
        entry.bubble.classList.remove('hidden');
      }
    }

    for (const [id, entry] of this.guestBarEls.entries()) {
      if (!activeIds.has(id)) {
        entry.el.remove();
        this.guestBarEls.delete(id);
      }
    }
  }

  spawnFloatingText(worldX, worldY, worldZ, text, kind = 'gold') {
    if (!this.game) return;
    const screen = this.game.projectToScreen(worldX, worldY, worldZ);
    const el = document.createElement('div');
    el.className = `floating-popup ${kind}`;
    el.textContent = text;
    el.style.left = `${screen.x}px`;
    el.style.top = `${screen.y}px`;
    this.el.floatingTextLayer.appendChild(el);
    setTimeout(() => el.remove(), 1160);
  }

  showBanner(text, style = 'normal') {
    const b = this.el.waveBanner;
    b.textContent = text;
    b.className = '';
    if (style === 'boss') b.classList.add('boss');
    if (style === 'gold') b.classList.add('gold');
    if (this.bannerTimeout) clearTimeout(this.bannerTimeout);
    this.bannerTimeout = setTimeout(() => {
      b.classList.add('hidden');
    }, 3200);
  }

  showGameOver(summary) {
    this.setTutorialStep(null);
    this.el.hud.classList.add('hidden');
    this.el.worldUiLayer.classList.add('hidden');
    this.el.gameoverModal.classList.remove('hidden');
    this.el.goWave.textContent = `${summary.wave}`;
    this.el.goServed.textContent = `${summary.served}`;
    this.el.goHirnev.textContent = `+${summary.hirnevEarned}`;
    this.refreshMainMenuStats();
  }

  // --- LETISZTULT 3 OSZLOPOS KÉPESSÉGFA ---
  openSkillTree() {
    if (this.tutorialStep === 'open_skill_tree') {
      this.finishTutorial();
    }
    this.el.skillModal.classList.remove('hidden');
    this.renderSkillTree();
  }

  closeSkillTree() {
    this.el.skillModal.classList.add('hidden');
    this.rebuildBuildCardsUI();
    this.refreshMainMenuStats();
    if (this.game) {
      this.game.applyRoomUnlocks(false);
      this.refreshHUD();
    }
  }

  renderSkillTree() {
    this.el.skillHirnevVal.textContent = this.storage.getHirnev();
    this.el.skillColUnlocks.innerHTML = '';
    this.el.skillColUpgrades.innerHTML = '';
    this.el.skillColRooms.innerHTML = '';

    const colMap = {
      unlocks: this.el.skillColUnlocks,
      upgrades: this.el.skillColUpgrades,
      rooms: this.el.skillColRooms,
    };

    const byId = Object.fromEntries(SKILL_TREE_NODES.map((n) => [n.id, n]));

    for (const node of SKILL_TREE_NODES) {
      const rank = this.storage.getSkillRank(node.id);
      const cost = this.storage.getSkillCost(node.id);
      const isMax = rank >= node.maxRank;
      const canBuy = this.storage.canBuySkill(node.id);
      const missingReq = node.requires.find((req) => this.storage.getSkillRank(req) <= 0);

      const card = document.createElement('button');
      card.className = 'skill-card';
      if (isMax) card.classList.add('maxed');
      else if (canBuy) card.classList.add('can-buy');
      else if (rank > 0) card.classList.add('unlocked');
      if (missingReq) card.classList.add('locked-req');
      card.dataset.skillId = node.id;

      const rankLabel =
        node.maxRank === 1
          ? isMax
            ? 'Feloldva'
            : missingReq
            ? 'Előfeltétel szükséges'
            : 'Feloldható'
          : `Szint: ${rank} / ${node.maxRank}`;

      card.innerHTML = `
        <div class="skill-card-icon">${getSvgIcon(node.icon)}</div>
        <div class="skill-card-info">
          <div class="skill-card-name">${node.name}</div>
          <div class="skill-card-meta">${rankLabel}</div>
        </div>
        <div class="skill-card-price ${isMax ? 'done' : canBuy ? '' : 'cant'}">
          ${isMax ? '✓' : `${cost} H`}
        </div>
      `;

      card.addEventListener('click', () => {
        this.selectedSkillId = node.id;
        if (this.storage.canBuySkill(node.id)) {
          this.storage.buySkill(node.id);
          this.sfx.playUpgrade();
          this.rebuildBuildCardsUI();
          if (this.game) {
            this.game.applyRoomUnlocks(false);
            this.refreshHUD();
          }
          this.refreshMainMenuStats();
        }
        this.renderSkillTree();
        this.renderSkillDetail(node);
      });

      card.addEventListener('mouseenter', () => this.renderSkillDetail(node));

      const targetCol = colMap[node.category] || this.el.skillColUpgrades;
      targetCol.appendChild(card);
    }

    if (this.selectedSkillId && byId[this.selectedSkillId]) {
      this.renderSkillDetail(byId[this.selectedSkillId]);
    }
  }

  renderSkillDetail(node) {
    const rank = this.storage.getSkillRank(node.id);
    const isMax = rank >= node.maxRank;
    const cost = this.storage.getSkillCost(node.id);
    const canBuy = this.storage.canBuySkill(node.id);
    const missingReq = node.requires.find((req) => this.storage.getSkillRank(req) <= 0);
    const reqName = missingReq
      ? SKILL_TREE_NODES.find((n) => n.id === missingReq)?.name
      : null;

    this.el.skillDetailBar.innerHTML = `
      <div>
        <strong style="color:#ffd368">${node.name}</strong>
        <span style="color:#c9b592"> (${rank}/${node.maxRank})</span> —
        <span>${rank > 0 ? node.effectText(rank) : node.nextEffectText(0)}</span>
        ${!isMax && rank > 0 ? `<div style="font-size:11.5px;color:#a5f3fc">${node.nextEffectText(rank)}</div>` : ''}
        ${reqName ? `<div style="font-size:11.5px;color:#ff9c9c">Előfeltétel: ${reqName}</div>` : ''}
      </div>
      <button id="btn-buy-selected-skill" class="iron-btn hirnev-btn small-btn" ${
        !canBuy ? 'disabled' : ''
      }>
        ${isMax ? 'Feloldva ✓' : node.maxRank === 1 ? `Feloldás (${cost} Hírnév)` : `Fejlesztés (${cost} Hírnév)`}
      </button>
    `;

    const buyBtn = document.getElementById('btn-buy-selected-skill');
    if (buyBtn && canBuy) {
      buyBtn.addEventListener('click', () => {
        if (this.storage.buySkill(node.id)) {
          this.sfx.playUpgrade();
          this.rebuildBuildCardsUI();
          if (this.game) {
            this.game.applyRoomUnlocks(false);
            this.refreshHUD();
          }
          this.refreshMainMenuStats();
          this.renderSkillTree();
          this.renderSkillDetail(node);
        }
      });
    }
  }

  showTooltip(x, y, title, body) {
    this.el.tooltip.innerHTML = `<strong>${title}</strong>${body}`;
    this.el.tooltip.classList.remove('hidden');
    this.moveTooltip(x, y);
  }

  moveTooltip(x, y) {
    const el = this.el.tooltip;
    const pad = 14;
    const rect = el.getBoundingClientRect();
    let left = x + pad;
    let top = y - rect.height - pad;
    if (left + rect.width > window.innerWidth - 10) {
      left = window.innerWidth - rect.width - 10;
    }
    if (top < 10) top = y + pad;
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }

  hideTooltip() {
    this.el.tooltip.classList.add('hidden');
  }
}
