// Procedurális Web Audio API hangeffektek (külső hangfájlok nélkül)
// Változatos torony-, állomás-, vendég- és Kocsmáros-hangokkal, pitch-variációval és master kompresszorral!

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgMuted = false;
    this.masterVol = 0.85;
    this.combatVol = 0.9;
    this.uiVol = 0.85;
    this.alertVol = 0.95;
    this.masterGain = null;
    this.compressor = null;
    this.buses = null;
    this.noiseBuf = null;
    this.lastPlayed = {};
    this.footstepAlt = 0;
  }

  ensureContext() {
    if (this.muted || this.bgMuted || this.masterVol <= 0.001) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Master dinamika-kompresszor: sok egyidejű harci hangnál sem torzul vagy csattan túl!
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.004, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.14, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);

      this.buses = {
        combat: this.ctx.createGain(),
        ui: this.ctx.createGain(),
        alert: this.ctx.createGain(),
      };
      this.buses.combat.connect(this.masterGain);
      this.buses.ui.connect(this.masterGain);
      this.buses.alert.connect(this.masterGain);

      // Előre generált fehér zaj puffer (zéró per-hang memória-allokáció!)
      const len = Math.floor(this.ctx.sampleRate * 1.2);
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      this.syncGains();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  out(channel = 'ui') {
    if (!this.buses) return this.ctx.destination;
    return this.buses[channel] || this.masterGain || this.ctx.destination;
  }

  syncGains() {
    if (!this.ctx || !this.masterGain || !this.buses) return;
    const t = this.ctx.currentTime;
    const effMaster = this.muted || this.bgMuted ? 0 : this.masterVol;
    this.masterGain.gain.setValueAtTime(effMaster, t);
    this.buses.combat.gain.setValueAtTime(this.combatVol, t);
    this.buses.ui.gain.setValueAtTime(this.uiVol, t);
    this.buses.alert.gain.setValueAtTime(this.alertVol, t);
  }

  applySettings(settings) {
    if (!settings) return;
    this.muted = Boolean(settings.muted);
    this.masterVol = Math.max(0, Math.min(1, Number(settings.masterVolume ?? 0.85)));
    this.combatVol = Math.max(0, Math.min(1, Number(settings.combatVolume ?? 0.9)));
    this.uiVol = Math.max(0, Math.min(1, Number(settings.uiVolume ?? 0.85)));
    this.alertVol = Math.max(0, Math.min(1, Number(settings.alertVolume ?? 0.95)));
    this.syncGains();
  }

  setBackgroundMuted(flag) {
    this.bgMuted = Boolean(flag);
    this.syncGains();
  }

  throttle(key, minMs) {
    const now = performance.now();
    if (this.lastPlayed[key] && now - this.lastPlayed[key] < minMs) {
      return false;
    }
    this.lastPlayed[key] = now;
    return true;
  }

  setMuted(m) {
    this.muted = Boolean(m);
    this.syncGains();
  }

  jitter(val, ratio = 0.08) {
    return val * (1 + (Math.random() * 2 - 1) * ratio);
  }

  // Gyors szűrt zaj-löket segédfüggvény (hab, fújás, léptek, robbanás, ütés)
  playNoiseBurst(ctx, dest, startTime, dur, {
    filterType = 'bandpass',
    freqStart = 1200,
    freqEnd = 600,
    Q = 1.4,
    vol = 0.1,
    attack = 0.005,
  } = {}) {
    if (!this.noiseBuf) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const offset = Math.random() * Math.max(0.05, this.noiseBuf.duration - dur - 0.02);

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(Math.max(40, freqStart), startTime);
    if (freqEnd && freqEnd !== freqStart) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), startTime + dur);
    }
    filter.Q.setValueAtTime(Q, startTime);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0005, startTime);
    g.gain.linearRampToValueAtTime(vol, startTime + Math.min(attack, dur * 0.35));
    g.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(startTime, offset, dur + 0.02);
  }

  // Formáns-szűrt karakter-szótag szintetizátor (különböző vendég- és Kocsmáros-hangokhoz!)
  playVoiceSyllable(ctx, dest, startTime, {
    f0 = 150,
    fEnd = 130,
    dur = 0.14,
    formant1 = 550,
    formant2 = 1250,
    wave = 'sawtooth',
    vol = 0.09,
    vibrato = 0,
  } = {}) {
    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(Math.max(40, f0), startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), startTime + dur);

    if (vibrato > 0) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(vibrato, startTime);
      lfoGain.gain.setValueAtTime(f0 * 0.07, startTime);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(startTime);
      lfo.stop(startTime + dur + 0.02);
    }

    const bp1 = ctx.createBiquadFilter();
    bp1.type = 'bandpass';
    bp1.frequency.setValueAtTime(formant1, startTime);
    bp1.Q.setValueAtTime(4.2, startTime);

    const bp2 = ctx.createBiquadFilter();
    bp2.type = 'bandpass';
    bp2.frequency.setValueAtTime(formant2, startTime);
    bp2.Q.setValueAtTime(5.0, startTime);

    const g1 = ctx.createGain();
    g1.gain.setValueAtTime(0.0005, startTime);
    g1.gain.linearRampToValueAtTime(vol, startTime + Math.min(0.018, dur * 0.25));
    g1.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.0005, startTime);
    g2.gain.linearRampToValueAtTime(vol * 0.55, startTime + Math.min(0.018, dur * 0.25));
    g2.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);

    osc.connect(bp1);
    osc.connect(bp2);
    bp1.connect(g1);
    bp2.connect(g2);
    g1.connect(dest);
    g2.connect(dest);

    osc.start(startTime);
    osc.stop(startTime + dur + 0.03);
  }

  // =========================================================================
  // 1. EGYEDI TORONY LÖVÉS ÉS ÚJRATÖLTÉS HANGOK (Mind a 4 torony teljesen más!)
  // =========================================================================

  playTurretFire(typeId = 'sorcsap', level = 1) {
    if (!this.throttle('fire_' + typeId, 52)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out('combat');
    const lvlBoost = 1 + (Math.max(1, level) - 1) * 0.08;

    if (typeId === 'sorcsap') {
      // SÖRÁGYÚ: Légnyomásos "THOOMP" + habos sör-szisszenés + kerámia korsó-koccanás!
      const thump = ctx.createOscillator();
      const thGain = ctx.createGain();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(this.jitter(195, 0.08), t);
      thump.frequency.exponentialRampToValueAtTime(64, t + 0.11);
      thGain.gain.setValueAtTime(0.14 * lvlBoost, t);
      thGain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      thump.connect(thGain);
      thGain.connect(dest);
      thump.start(t);
      thump.stop(t + 0.13);

      // Habos szisszenés a csőtorkolatból
      this.playNoiseBurst(ctx, dest, t + 0.01, 0.12, {
        filterType: 'bandpass',
        freqStart: this.jitter(2400, 0.12),
        freqEnd: 4600,
        Q: 1.5,
        vol: 0.085 * lvlBoost,
      });

      // Kerámia korsó csattanás (3. szinten kicsit teltebb)
      const mug = ctx.createOscillator();
      const mugG = ctx.createGain();
      mug.type = 'triangle';
      const mf = this.jitter(level >= 3 ? 690 : 790, 0.07);
      mug.frequency.setValueAtTime(mf, t + 0.015);
      mug.frequency.exponentialRampToValueAtTime(mf * 0.86, t + 0.09);
      mugG.gain.setValueAtTime(0.055, t + 0.015);
      mugG.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      mug.connect(mugG);
      mugG.connect(dest);
      mug.start(t + 0.015);
      mug.stop(t + 0.11);
      return;
    }

    if (typeId === 'palinka') {
      // PÁLINKÁS-KATAPULT: Feszülő fa-kötél "TWANG" + nehéz fa ütközés + magas felespohár csiling!
      const twang = ctx.createOscillator();
      const twG = ctx.createGain();
      twang.type = 'sawtooth';
      const fBase = this.jitter(128, 0.08);
      twang.frequency.setValueAtTime(fBase, t);
      twang.frequency.exponentialRampToValueAtTime(fBase * 2.25, t + 0.055);
      twang.frequency.exponentialRampToValueAtTime(fBase * 0.72, t + 0.19);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(980, t);
      lp.frequency.exponentialRampToValueAtTime(260, t + 0.19);
      twG.gain.setValueAtTime(0.14 * lvlBoost, t);
      twG.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      twang.connect(lp);
      lp.connect(twG);
      twG.connect(dest);
      twang.start(t);
      twang.stop(t + 0.21);

      // Fa kar csattanás
      this.playNoiseBurst(ctx, dest, t + 0.03, 0.075, {
        filterType: 'bandpass',
        freqStart: 620,
        freqEnd: 220,
        Q: 2.0,
        vol: 0.11,
      });

      // Éles kisüsti üvegpohár csilingelés
      const clink = ctx.createOscillator();
      const clG = ctx.createGain();
      clink.type = 'sine';
      const cf = this.jitter(1960, 0.06);
      clink.frequency.setValueAtTime(cf, t + 0.04);
      clG.gain.setValueAtTime(0.055, t + 0.04);
      clG.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      clink.connect(clG);
      clG.connect(dest);
      clink.start(t + 0.04);
      clink.stop(t + 0.17);
      return;
    }

    if (typeId === 'koktel') {
      // KOKTÉLÁGYÚ: Jégkockás shaker-rázás + robotkar szervo-pitty + rugós kanál "BOING-TING"!
      this.playNoiseBurst(ctx, dest, t, 0.06, {
        filterType: 'bandpass',
        freqStart: this.jitter(3600, 0.1),
        freqEnd: 4800,
        Q: 2.2,
        vol: 0.08,
      });
      this.playNoiseBurst(ctx, dest, t + 0.055, 0.06, {
        filterType: 'bandpass',
        freqStart: this.jitter(4100, 0.1),
        freqEnd: 3100,
        Q: 2.2,
        vol: 0.075,
      });

      // Rugós koktél-kanál kilövés (vidám felfelé csúszó csiling)
      const spring = ctx.createOscillator();
      const spG = ctx.createGain();
      spring.type = 'triangle';
      spring.frequency.setValueAtTime(this.jitter(480, 0.08), t + 0.05);
      spring.frequency.exponentialRampToValueAtTime(this.jitter(1180, 0.08), t + 0.15);
      spG.gain.setValueAtTime(0.085 * lvlBoost, t + 0.05);
      spG.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      spring.connect(spG);
      spG.connect(dest);
      spring.start(t + 0.05);
      spring.stop(t + 0.19);

      // Kristály koktélospohár csengés
      const crystal = ctx.createOscillator();
      const crG = ctx.createGain();
      crystal.type = 'sine';
      crystal.frequency.setValueAtTime(this.jitter(2480, 0.06), t + 0.07);
      crG.gain.setValueAtTime(0.045, t + 0.07);
      crG.gain.exponentialRampToValueAtTime(0.001, t + 0.21);
      crystal.connect(crG);
      crG.connect(dest);
      crystal.start(t + 0.07);
      crystal.stop(t + 0.22);
      return;
    }

    if (typeId === 'rum') {
      // RUMOS-ÁGYÚ: Mély kalóz ágyú-dörrenés "BOOM" + dugó-pukkanás "POP"!
      const boom = ctx.createOscillator();
      const bG = ctx.createGain();
      boom.type = 'sine';
      boom.frequency.setValueAtTime(this.jitter(128, 0.07), t);
      boom.frequency.exponentialRampToValueAtTime(36, t + 0.22);
      bG.gain.setValueAtTime(0.2 * lvlBoost, t);
      bG.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      boom.connect(bG);
      bG.connect(dest);
      boom.start(t);
      boom.stop(t + 0.25);

      // Ágyú lőpor / tölgyfa döngés
      this.playNoiseBurst(ctx, dest, t, 0.16, {
        filterType: 'lowpass',
        freqStart: 640,
        freqEnd: 130,
        Q: 1.0,
        vol: 0.16 * lvlBoost,
      });

      // Rumosüveg parafadugó pukkanás!
      const pop = ctx.createOscillator();
      const pG = ctx.createGain();
      pop.type = 'sine';
      pop.frequency.setValueAtTime(this.jitter(270, 0.09), t + 0.025);
      pop.frequency.exponentialRampToValueAtTime(this.jitter(640, 0.09), t + 0.07);
      pG.gain.setValueAtTime(0.095, t + 0.025);
      pG.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
      pop.connect(pG);
      pG.connect(dest);
      pop.start(t + 0.025);
      pop.stop(t + 0.09);
      return;
    }

    // Tartalék alapértelmezett lövés
    this.playMugClink(typeId);
  }

  // Torony-specifikus mechanikus újratöltési hang
  playTurretReload(typeId = 'sorcsap') {
    if (!this.throttle('reload_' + typeId, 110)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out('combat');

    if (typeId === 'sorcsap') {
      // Csapóajtó nyitás + fogaskerék kattanás
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(this.jitter(155, 0.08), t);
      osc.frequency.exponentialRampToValueAtTime(320, t + 0.04);
      osc.frequency.exponentialRampToValueAtTime(115, t + 0.085);
      g.gain.setValueAtTime(0.065, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + 0.095);
    } else if (typeId === 'palinka') {
      // Katapult csörlő racsni (két fa kattanás)
      for (let i = 0; i < 2; i++) {
        this.playNoiseBurst(ctx, dest, t + i * 0.055, 0.028, {
          filterType: 'bandpass',
          freqStart: 950 + i * 240,
          freqEnd: 420,
          Q: 2.5,
          vol: 0.055,
        });
      }
    } else if (typeId === 'koktel') {
      // Két robotkar finom szervo-zümmögése (citrom + esernyő)
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(this.jitter(640, 0.08), t);
      osc.frequency.linearRampToValueAtTime(880, t + 0.065);
      g.gain.setValueAtTime(0.032, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      osc.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + 0.08);
    } else if (typeId === 'rum') {
      // Réz ágyúzár fémes kattanás
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(this.jitter(220, 0.07), t);
      osc.frequency.exponentialRampToValueAtTime(110, t + 0.065);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(750, t);
      g.gain.setValueAtTime(0.048, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(lp);
      lp.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + 0.075);
    }
  }

  // Visszafelé kompatibilis aliasok
  playMugClink(drinkType = 'sor') {
    const map = { sor: 'sorcsap', palinka: 'palinka', koktel: 'koktel', rum: 'rum' };
    this.playTurretFire(map[drinkType] || 'sorcsap', 1);
  }

  playTrapdoorPop() {
    this.playTurretReload('sorcsap');
  }

  playCocktailShaker() {
    this.playTurretFire('koktel', 1);
  }

  // =========================================================================
  // 2. ITAL BECSAPÓDÁS, GYENGESÉG-TALÁLAT ÉS KRITIKUS HANGOK
  // =========================================================================

  playDrinkImpact(drinkType = 'sor', isSplash = false) {
    if (!this.throttle('impact_' + drinkType, 55)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out('combat');
    const mult = isSplash ? 1.25 : 1.0;

    if (drinkType === 'sor') {
      // Habos sör fröccsenés
      this.playNoiseBurst(ctx, dest, t, 0.09, {
        filterType: 'bandpass',
        freqStart: this.jitter(1450, 0.14),
        freqEnd: 620,
        Q: 1.4,
        vol: 0.068 * mult,
      });
    } else if (drinkType === 'palinka') {
      // Égető pálinka csattanás + maró sercegés
      this.playNoiseBurst(ctx, dest, t, 0.11, {
        filterType: 'highpass',
        freqStart: this.jitter(2800, 0.12),
        freqEnd: 1800,
        Q: 1.1,
        vol: 0.075 * mult,
      });
      const hit = ctx.createOscillator();
      const hg = ctx.createGain();
      hit.type = 'triangle';
      hit.frequency.setValueAtTime(this.jitter(320, 0.1), t);
      hit.frequency.exponentialRampToValueAtTime(110, t + 0.08);
      hg.gain.setValueAtTime(0.075, t);
      hg.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      hit.connect(hg);
      hg.connect(dest);
      hit.start(t);
      hit.stop(t + 0.095);
    } else if (drinkType === 'koktel') {
      // Buborékos-gyümölcsös koktél csobbanás + csillogás
      this.playNoiseBurst(ctx, dest, t, 0.1, {
        filterType: 'bandpass',
        freqStart: this.jitter(2200, 0.12),
        freqEnd: 3800,
        Q: 1.8,
        vol: 0.062 * mult,
      });
      [0, 0.032].forEach((delay, idx) => {
        const bub = ctx.createOscillator();
        const bg = ctx.createGain();
        bub.type = 'sine';
        const f = this.jitter(720 + idx * 380, 0.1);
        bub.frequency.setValueAtTime(f, t + delay);
        bub.frequency.exponentialRampToValueAtTime(f * 1.48, t + delay + 0.045);
        bg.gain.setValueAtTime(0.045, t + delay);
        bg.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.055);
        bub.connect(bg);
        bg.connect(dest);
        bub.start(t + delay);
        bub.stop(t + delay + 0.06);
      });
    } else if (drinkType === 'rum') {
      // Nehéz rumosüveg csattanás + mély kotyogás
      const glug = ctx.createOscillator();
      const gg = ctx.createGain();
      glug.type = 'sine';
      glug.frequency.setValueAtTime(this.jitter(210, 0.09), t);
      glug.frequency.exponentialRampToValueAtTime(88, t + 0.09);
      gg.gain.setValueAtTime(0.1 * mult, t);
      gg.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      glug.connect(gg);
      gg.connect(dest);
      glug.start(t);
      glug.stop(t + 0.11);
      this.playNoiseBurst(ctx, dest, t + 0.01, 0.085, {
        filterType: 'bandpass',
        freqStart: 920,
        freqEnd: 420,
        Q: 1.4,
        vol: 0.07 * mult,
      });
    }
  }

  // Gyengeség-találat: arany szikrázó csengő
  playWeaknessHit() {
    if (!this.throttle('weak_hit', 75)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out('combat');
    const base = this.jitter(1174.66, 0.04); // ~D6
    [base, base * 1.26].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const st = t + i * 0.032;
      osc.frequency.setValueAtTime(f, st);
      g.gain.setValueAtTime(0.052, st);
      g.gain.exponentialRampToValueAtTime(0.0008, st + 0.13);
      osc.connect(g);
      g.connect(dest);
      osc.start(st);
      osc.stop(st + 0.14);
    });
  }

  // Kritikus találat / Habrobbanás 2×
  playCritHit() {
    if (!this.throttle('crit_hit', 90)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out('combat');
    const notes = [587.33, 880, 1174.66];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const st = t + i * 0.02;
      osc.frequency.setValueAtTime(this.jitter(f, 0.03), st);
      g.gain.setValueAtTime(0.068, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.18);
      osc.connect(g);
      g.connect(dest);
      osc.start(st);
      osc.stop(st + 0.19);
    });
  }

  // =========================================================================
  // 3. VENDÉG / ELLENSÉG KARAKTERHANGOK (Mind a 10 vendégtípus saját hanggal!)
  // =========================================================================

  playGuestVoice(guestType = 'melos', mood = 'callout') {
    const minGap = mood === 'spawn' ? 320 : mood === 'served' ? 140 : 280;
    if (!this.throttle(`gv_${guestType}_${mood}`, minGap)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out(mood === 'angry' ? 'alert' : 'combat');

    // Karakterenkénti hangprofil (alaphang, formánsok, stílus)
    const profiles = {
      melos: { f0: 126, f1: 520, f2: 1080, wave: 'sawtooth', vol: 0.075 },
      holgy: { f0: 365, f1: 780, f2: 2150, wave: 'triangle', vol: 0.068 },
      uriember: { f0: 178, f1: 580, f2: 1420, wave: 'sawtooth', vol: 0.068 },
      adobehajto: { f0: 235, f1: 860, f2: 1950, wave: 'sawtooth', vol: 0.07 },
      agressziv: { f0: 104, f1: 480, f2: 980, wave: 'sawtooth', vol: 0.095 },
      budos: { f0: 94, f1: 420, f2: 860, wave: 'sawtooth', vol: 0.085 },
      dandy: { f0: 335, f1: 820, f2: 2050, wave: 'triangle', vol: 0.068 },
      baro: { f0: 112, f1: 460, f2: 1020, wave: 'sawtooth', vol: 0.085 },
      boss: { f0: 68, f1: 380, f2: 820, wave: 'sawtooth', vol: 0.13 },
      szurkolo: { f0: 220, f1: 680, f2: 1650, wave: 'sawtooth', vol: 0.082 },
    };
    const p = profiles[guestType] || profiles.melos;

    // Különleges vendég-specifikus hangok!
    if (guestType === 'boss') {
      // Kocsmatöltelék Bajnok: dübörgő mély hordó-ordítás + padló-döngés!
      const f = this.jitter(p.f0, 0.06);
      const rise = mood === 'served' ? 1.25 : mood === 'angry' ? 0.72 : 0.85;
      this.playVoiceSyllable(ctx, dest, t, {
        f0: f * (mood === 'spawn' ? 1.12 : 1.0),
        fEnd: f * rise,
        dur: mood === 'spawn' ? 0.42 : 0.28,
        formant1: p.f1,
        formant2: p.f2,
        wave: 'sawtooth',
        vol: p.vol,
        vibrato: 11,
      });
      this.playVoiceSyllable(ctx, dest, t + 0.01, {
        f0: f * 0.52,
        fEnd: f * 0.45,
        dur: 0.34,
        formant1: 240,
        formant2: 520,
        wave: 'triangle',
        vol: p.vol * 0.8,
      });
      return;
    }

    if (guestType === 'budos' && (mood === 'callout' || mood === 'spawn')) {
      // Büdös alkesz: komikus rezgő böfögés / krákogás ("Büff!")
      const f = this.jitter(86, 0.1);
      this.playVoiceSyllable(ctx, dest, t, {
        f0: f * 1.15,
        fEnd: f * 0.68,
        dur: 0.24,
        formant1: 390,
        formant2: 780,
        wave: 'sawtooth',
        vol: 0.09,
        vibrato: 26,
      });
      this.playNoiseBurst(ctx, dest, t + 0.03, 0.18, {
        filterType: 'bandpass',
        freqStart: 480,
        freqEnd: 240,
        Q: 2.2,
        vol: 0.055,
      });
      return;
    }

    if (guestType === 'agressziv' && (mood === 'callout' || mood === 'spawn' || mood === 'angry')) {
      // Agresszív iszákos: két szótagos morcos kiáltás ("HEJ! IDE!")
      const f = this.jitter(p.f0, 0.08);
      this.playVoiceSyllable(ctx, dest, t, {
        f0: f * 1.15,
        fEnd: f * 1.35,
        dur: 0.11,
        formant1: 560,
        formant2: 1180,
        wave: 'sawtooth',
        vol: p.vol,
      });
      this.playVoiceSyllable(ctx, dest, t + 0.12, {
        f0: f * 1.25,
        fEnd: f * 0.82,
        dur: 0.16,
        formant1: 480,
        formant2: 960,
        wave: 'sawtooth',
        vol: p.vol * 0.92,
      });
      return;
    }

    if (guestType === 'szurkolo' && (mood === 'callout' || mood === 'spawn')) {
      // Fociszurkoló: lelkes kétütemű "RIA-RIA!" szurkolás
      const f = this.jitter(p.f0, 0.07);
      this.playVoiceSyllable(ctx, dest, t, {
        f0: f,
        fEnd: f * 1.22,
        dur: 0.1,
        formant1: 720,
        formant2: 1750,
        vol: p.vol,
      });
      this.playVoiceSyllable(ctx, dest, t + 0.12, {
        f0: f * 1.15,
        fEnd: f * 1.36,
        dur: 0.13,
        formant1: 760,
        formant2: 1850,
        vol: p.vol,
      });
      return;
    }

    if (guestType === 'adobehajto' && (mood === 'spawn' || mood === 'angry')) {
      // Adóbehajtó: szúrós hivatalnoki "Hmph!" + pénzérme-csörrenés
      const f = this.jitter(p.f0, 0.07);
      this.playVoiceSyllable(ctx, dest, t, {
        f0: f * 1.1,
        fEnd: f * 0.78,
        dur: 0.13,
        formant1: p.f1,
        formant2: p.f2,
        vol: p.vol,
      });
      const coin = ctx.createOscillator();
      const cg = ctx.createGain();
      coin.type = 'sine';
      coin.frequency.setValueAtTime(this.jitter(2200, 0.06), t + 0.07);
      cg.gain.setValueAtTime(0.04, t + 0.07);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
      coin.connect(cg);
      cg.connect(dest);
      coin.start(t + 0.07);
      coin.stop(t + 0.18);
      return;
    }

    // Általános hangulatok minden karakterre (served = boldog kuncogás/hukk, callout = csuklás/beszéd, angry = morgás)
    const f = this.jitter(p.f0, 0.09);
    if (mood === 'served') {
      // Vidám, részeges "Hukk-hahá!" felfelé kanyarodó két szótag
      this.playVoiceSyllable(ctx, dest, t, {
        f0: f * 0.95,
        fEnd: f * 1.35,
        dur: 0.095,
        formant1: p.f1,
        formant2: p.f2,
        wave: p.wave,
        vol: p.vol * 0.9,
      });
      this.playVoiceSyllable(ctx, dest, t + 0.105, {
        f0: f * 1.22,
        fEnd: f * 1.48,
        dur: 0.12,
        formant1: p.f1 * 1.12,
        formant2: p.f2 * 1.08,
        wave: p.wave,
        vol: p.vol * 0.8,
      });
    } else if (mood === 'angry') {
      // Méltatlankodó, lefelé csúszó kettős morgás
      this.playVoiceSyllable(ctx, dest, t, {
        f0: f * 1.05,
        fEnd: f * 0.78,
        dur: 0.11,
        formant1: p.f1 * 0.85,
        formant2: p.f2 * 0.85,
        wave: 'sawtooth',
        vol: p.vol * 1.05,
      });
      this.playVoiceSyllable(ctx, dest, t + 0.12, {
        f0: f * 0.9,
        fEnd: f * 0.68,
        dur: 0.14,
        formant1: p.f1 * 0.8,
        formant2: p.f2 * 0.8,
        wave: 'sawtooth',
        vol: p.vol,
      });
    } else if (mood === 'spawn') {
      // Rövid belépő köhintés / köszöntés
      this.playVoiceSyllable(ctx, dest, t, {
        f0: f,
        fEnd: f * 1.12,
        dur: 0.11,
        formant1: p.f1,
        formant2: p.f2,
        wave: p.wave,
        vol: p.vol * 0.78,
      });
    } else {
      // Komikus "Hukk!" / kocsmai beszéd
      const isHiccup = Math.random() < 0.45;
      if (isHiccup) {
        this.playVoiceSyllable(ctx, dest, t, {
          f0: f * 0.92,
          fEnd: f * 1.62,
          dur: 0.08,
          formant1: p.f1 * 1.15,
          formant2: p.f2,
          wave: p.wave,
          vol: p.vol * 0.85,
        });
      } else {
        this.playVoiceSyllable(ctx, dest, t, {
          f0: f,
          fEnd: f * 1.16,
          dur: 0.095,
          formant1: p.f1,
          formant2: p.f2,
          wave: p.wave,
          vol: p.vol * 0.8,
        });
        this.playVoiceSyllable(ctx, dest, t + 0.105, {
          f0: f * 1.12,
          fEnd: f * 0.92,
          dur: 0.11,
          formant1: p.f1 * 0.95,
          formant2: p.f2,
          wave: p.wave,
          vol: p.vol * 0.72,
        });
      }
    }
  }

  // Fociszurkoló dobszó ("BUMM-BUMM!") a gyorsító aura pulzálásakor
  playFanDrumBeat() {
    if (!this.throttle('fan_drum', 550)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out('combat');
    [0, 0.13].forEach((offset, idx) => {
      const drum = ctx.createOscillator();
      const g = ctx.createGain();
      drum.type = 'sine';
      const f = this.jitter(idx === 0 ? 115 : 132, 0.06);
      drum.frequency.setValueAtTime(f, t + offset);
      drum.frequency.exponentialRampToValueAtTime(44, t + offset + 0.12);
      g.gain.setValueAtTime(0.11, t + offset);
      g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.13);
      drum.connect(g);
      g.connect(dest);
      drum.start(t + offset);
      drum.stop(t + offset + 0.14);
    });
  }

  // Megijedt vendég felkiáltása (amikor a Büdös alkesz elől menekülnek)
  playGuestFleeGasp() {
    if (!this.throttle('flee_gasp', 520)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out('combat');
    const f = this.jitter(290, 0.16);
    this.playVoiceSyllable(ctx, dest, t, {
      f0: f,
      fEnd: f * 1.55,
      dur: 0.11,
      formant1: 820,
      formant2: 2000,
      wave: 'triangle',
      vol: 0.065,
    });
  }

  // =========================================================================
  // 4. KOCSMÁROS (JÁTSZHATÓ HŐS) HANGOK: LÉPTEK, HANGADÁS, ÉPÍTÉS, JAVÍTÁS, AJTÓ
  // =========================================================================

  // Kocsmáros léptek (fa padló vs. kő pincepadló, enyhe bal/jobb váltakozással)
  playBartenderFootstep(surface = 'wood') {
    if (!this.throttle('footstep', 195)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out('combat');
    this.footstepAlt = 1 - this.footstepAlt;
    const altPitch = this.footstepAlt ? 1.07 : 0.94;

    if (surface === 'stone') {
      // Pincehelyiség: élesebb csizma-koppanás kőpadlón
      this.playNoiseBurst(ctx, dest, t, 0.045, {
        filterType: 'bandpass',
        freqStart: this.jitter(1150 * altPitch, 0.09),
        freqEnd: 460,
        Q: 2.0,
        vol: 0.048,
      });
    } else {
      // Főterem / Emelet / VIP: meleg, tompa csizma-döngés fa padlódeszkán
      const thud = ctx.createOscillator();
      const g = ctx.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(this.jitter(118 * altPitch, 0.08), t);
      thud.frequency.exponentialRampToValueAtTime(52, t + 0.055);
      g.gain.setValueAtTime(0.05, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      thud.connect(g);
      g.connect(dest);
      thud.start(t);
      thud.stop(t + 0.065);

      this.playNoiseBurst(ctx, dest, t, 0.038, {
        filterType: 'lowpass',
        freqStart: this.jitter(540 * altPitch, 0.1),
        freqEnd: 220,
        Q: 1.0,
        vol: 0.032,
      });
    }
  }

  // Kocsmáros jellegzetes, barátságos bariton hangja különféle akciókhoz!
  playBartenderVoice(action = 'cheer') {
    if (!this.throttle('hero_voice_' + action, 220)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out('combat');
    const base = this.jitter(136, 0.06); // Meleg, telt kocsmáros bariton

    if (action === 'build' || action === 'repair') {
      // Elégedett "Hopp!" / "Megvan!" munkamorgás
      this.playVoiceSyllable(ctx, dest, t, {
        f0: base * 0.96,
        fEnd: base * 1.24,
        dur: 0.12,
        formant1: 520,
        formant2: 1180,
        wave: 'sawtooth',
        vol: 0.072,
      });
    } else if (action === 'door') {
      // Vendégváró "Na, gyertek!" kocsma-nyitó hang
      this.playVoiceSyllable(ctx, dest, t + 0.06, {
        f0: base,
        fEnd: base * 1.28,
        dur: 0.13,
        formant1: 580,
        formant2: 1260,
        wave: 'sawtooth',
        vol: 0.08,
      });
      this.playVoiceSyllable(ctx, dest, t + 0.2, {
        f0: base * 1.18,
        fEnd: base * 1.38,
        dur: 0.14,
        formant1: 620,
        formant2: 1320,
        wave: 'sawtooth',
        vol: 0.075,
      });
    } else if (action === 'ability' || action === 'cheer') {
      // Lelkes "Egészség!" / "Rajta!" kiáltás
      this.playVoiceSyllable(ctx, dest, t, {
        f0: base * 1.08,
        fEnd: base * 1.42,
        dur: 0.18,
        formant1: 640,
        formant2: 1380,
        wave: 'sawtooth',
        vol: 0.095,
      });
    } else if (action === 'heave') {
      // Erőlködő "Hoo-opp!" az Óriáshordó elgurításakor
      this.playVoiceSyllable(ctx, dest, t, {
        f0: base * 0.82,
        fEnd: base * 1.18,
        dur: 0.16,
        formant1: 480,
        formant2: 1020,
        wave: 'sawtooth',
        vol: 0.095,
      });
    } else if (action === 'authority') {
      // Parancsoló "Elég legyen!" tekintélyhang Acélgyomor törésekor
      this.playVoiceSyllable(ctx, dest, t, {
        f0: base * 0.92,
        fEnd: base * 0.72,
        dur: 0.22,
        formant1: 460,
        formant2: 1080,
        wave: 'sawtooth',
        vol: 0.11,
      });
    }
  }

  // Kocsmaajtó nyikorgó kinyitása (Esti műszak nyitása [E])
  playDoorOpen() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out('ui');

    // Nehéz tölgyfa ajtó zsanér-nyikorgása
    const creak = ctx.createOscillator();
    const cg = ctx.createGain();
    creak.type = 'sawtooth';
    creak.frequency.setValueAtTime(165, t);
    creak.frequency.linearRampToValueAtTime(240, t + 0.12);
    creak.frequency.linearRampToValueAtTime(195, t + 0.25);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(620, t);
    bp.Q.setValueAtTime(5.5, t);
    cg.gain.setValueAtTime(0.06, t);
    cg.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    creak.connect(bp);
    bp.connect(cg);
    cg.connect(dest);
    creak.start(t);
    creak.stop(t + 0.29);

    // Ajtó koccanás a falnál + Kocsmáros köszöntés
    this.playNoiseBurst(ctx, dest, t + 0.22, 0.08, {
      filterType: 'lowpass',
      freqStart: 380,
      freqEnd: 120,
      vol: 0.12,
    });
    this.playBartenderVoice('door');
  }

  // Szabotált torony megjavítása ([E] csavarkulcs + kalapács + Kocsmáros hang)
  playRepair() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out('combat');

    // Két gyors fémes csavarkulcs-koccanás
    [0, 0.085].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const f = this.jitter(1180 + i * 260, 0.06);
      osc.frequency.setValueAtTime(f, t + offset);
      osc.frequency.exponentialRampToValueAtTime(f * 0.65, t + offset + 0.075);
      g.gain.setValueAtTime(0.095, t + offset);
      g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.085);
      osc.connect(g);
      g.connect(dest);
      osc.start(t + offset);
      osc.stop(t + offset + 0.09);
    });
    this.playBartenderVoice('repair');
  }

  // Torony eladása (fa bontás + aranyzsák csörrenés)
  playSell() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out('ui');
    this.playNoiseBurst(ctx, dest, t, 0.09, {
      filterType: 'lowpass',
      freqStart: 420,
      freqEnd: 140,
      vol: 0.1,
    });
    this.playCoinChime();
  }

  // =========================================================================
  // 5. KÉPESSÉGEK, ÁLLOMÁSOK ÉS UI HANGEFFEKTEK
  // =========================================================================

  // Arany érme csilingelés (finom pitch-variációval!)
  playCoinChime() {
    if (!this.throttle('coin', 50)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const shift = this.jitter(1, 0.045);
    const notes = [1046.5 * shift, 1318.5 * shift, 1568.0 * shift];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const st = t + idx * 0.042;
      osc.frequency.setValueAtTime(freq, st);
      gain.gain.setValueAtTime(0.068, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.17);
      osc.connect(gain);
      gain.connect(this.out('ui'));
      osc.start(st);
      osc.stop(st + 0.18);
    });
  }

  // Záróra-kolomp (fémes csengő + Kocsmáros kiáltás)
  playBellRing() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const partials = [
      { f: 660, a: 0.14, d: 1.1 },
      { f: 1320, a: 0.1, d: 0.9 },
      { f: 1995, a: 0.06, d: 0.65 },
      { f: 2680, a: 0.04, d: 0.45 },
    ];
    for (const p of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.f, t);
      gain.gain.setValueAtTime(p.a, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + p.d);
      osc.connect(gain);
      gain.connect(this.out('alert'));
      osc.start(t);
      osc.stop(t + p.d + 0.05);
    }
    this.playBartenderVoice('ability');
  }

  // Óriáshordó gurulás (mély fa dübörgés + Kocsmáros "Hoo-opp!")
  playBarrelRumble() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const bufferSize = ctx.sampleRate * 1.1;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      const pulse = 0.65 + 0.35 * Math.sin(i * 0.006);
      data[i] = (Math.random() * 2 - 1) * env * pulse;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(195, t);
    filter.frequency.linearRampToValueAtTime(115, t + 1.0);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 1.1);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.out('combat'));
    noise.start(t);
    this.playBartenderVoice('heave');
  }

  // A ház ajándéka kürt/fanfár + Kocsmáros "Egészség!"
  playHouseSpecial() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const st = t + i * 0.06;
      osc.frequency.setValueAtTime(f, st);
      gain.gain.setValueAtTime(0.11, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.28);
      osc.connect(gain);
      gain.connect(this.out('combat'));
      osc.start(st);
      osc.stop(st + 0.3);
    });
    this.playBartenderVoice('cheer');
  }

  // Rendelésfelvevő pult: pult-csengő "DING!" + kristályos felfedés
  playScanPing() {
    if (!this.throttle('scan', 120)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out('combat');

    const ding = ctx.createOscillator();
    const dg = ctx.createGain();
    ding.type = 'sine';
    const f = this.jitter(1396.9, 0.04);
    ding.frequency.setValueAtTime(f, t);
    dg.gain.setValueAtTime(0.055, t);
    dg.gain.exponentialRampToValueAtTime(0.0008, t + 0.22);
    ding.connect(dg);
    dg.connect(dest);
    ding.start(t);
    ding.stop(t + 0.24);

    const shimmer = ctx.createOscillator();
    const sg = ctx.createGain();
    shimmer.type = 'triangle';
    shimmer.frequency.setValueAtTime(f * 1.5, t + 0.04);
    shimmer.frequency.exponentialRampToValueAtTime(f * 2.0, t + 0.16);
    sg.gain.setValueAtTime(0.036, t + 0.04);
    sg.gain.exponentialRampToValueAtTime(0.0008, t + 0.17);
    shimmer.connect(sg);
    sg.connect(dest);
    shimmer.start(t + 0.04);
    shimmer.stop(t + 0.18);
  }

  // Darts tábla (suhanás + parafatábla "THWACK!") / Biliárdasztal (dákó "tock" + golyók összekoccanása "CLACK-CLACK!")
  playDistract(kind = 'darts') {
    if (!this.throttle('distract_' + kind, 140)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out('combat');

    if (kind === 'biliard') {
      // Dákó ütés
      const cue = ctx.createOscillator();
      const cg = ctx.createGain();
      cue.type = 'triangle';
      cue.frequency.setValueAtTime(this.jitter(360, 0.08), t);
      cue.frequency.exponentialRampToValueAtTime(140, t + 0.035);
      cg.gain.setValueAtTime(0.075, t);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      cue.connect(cg);
      cg.connect(dest);
      cue.start(t);
      cue.stop(t + 0.045);

      // Két éles elefántcsont biliárdgolyó összekoccanása ("CLACK-clack!")
      [0.045, 0.105].forEach((delay, idx) => {
        const ball = ctx.createOscillator();
        const bg = ctx.createGain();
        ball.type = 'sine';
        const bf = this.jitter(idx === 0 ? 2450 : 2920, 0.06);
        ball.frequency.setValueAtTime(bf, t + delay);
        ball.frequency.exponentialRampToValueAtTime(bf * 0.72, t + delay + 0.035);
        bg.gain.setValueAtTime(idx === 0 ? 0.095 : 0.065, t + delay);
        bg.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.042);
        ball.connect(bg);
        bg.connect(dest);
        ball.start(t + delay);
        ball.stop(t + delay + 0.048);
      });
    } else {
      // Darts nyíl suhanás + tompa parafa "THWACK!"
      this.playNoiseBurst(ctx, dest, t, 0.045, {
        filterType: 'bandpass',
        freqStart: 2600,
        freqEnd: 1200,
        Q: 2.0,
        vol: 0.048,
      });
      const thwack = ctx.createOscillator();
      const tg = ctx.createGain();
      thwack.type = 'sine';
      thwack.frequency.setValueAtTime(this.jitter(220, 0.1), t + 0.032);
      thwack.frequency.exponentialRampToValueAtTime(68, t + 0.105);
      tg.gain.setValueAtTime(0.13, t + 0.032);
      tg.gain.exponentialRampToValueAtTime(0.001, t + 0.115);
      thwack.connect(tg);
      tg.connect(dest);
      thwack.start(t + 0.032);
      thwack.stop(t + 0.12);
    }
  }

  // Építés: dupla kalapácsütés fán + Kocsmáros elégedett "Hopp!"
  playBuild() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out('ui');

    [0, 0.085].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const f = this.jitter(idx === 0 ? 195 : 245, 0.07);
      osc.frequency.setValueAtTime(f, t + offset);
      osc.frequency.exponentialRampToValueAtTime(f * 0.48, t + offset + 0.09);
      gain.gain.setValueAtTime(idx === 0 ? 0.14 : 0.12, t + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.1);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t + offset);
      osc.stop(t + offset + 0.11);

      this.playNoiseBurst(ctx, dest, t + offset, 0.045, {
        filterType: 'bandpass',
        freqStart: 920 + idx * 240,
        freqEnd: 320,
        Q: 1.5,
        vol: 0.08,
      });
    });
    this.playBartenderVoice('build');
  }

  playUpgrade() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const st = t + idx * 0.05;
      osc.frequency.setValueAtTime(f, st);
      gain.gain.setValueAtTime(0.085, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.22);
      osc.connect(gain);
      gain.connect(this.out('ui'));
      osc.start(st);
      osc.stop(st + 0.23);
    });
  }

  // Pajzstörés hang (Tűréshatár megtörésekor: kristályos csörrenés + üveg-roppanás)
  playShieldBreak() {
    if (!this.throttle('shield_break', 80)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out('combat');

    const freqs = [1760, 2349, 3136, 1318];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const st = t + idx * 0.022;
      osc.frequency.setValueAtTime(this.jitter(f, 0.05), st);
      osc.frequency.exponentialRampToValueAtTime(f * 0.72, st + 0.14);
      gain.gain.setValueAtTime(0.085, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.16);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(st);
      osc.stop(st + 0.17);
    });

    this.playNoiseBurst(ctx, dest, t, 0.12, {
      filterType: 'highpass',
      freqStart: 2200,
      freqEnd: 1600,
      Q: 1.0,
      vol: 0.12,
    });
  }

  // Józan vendég bejutása / adórablás figyelmeztetés
  playLeakWarn() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.linearRampToValueAtTime(135, t + 0.28);
    gain.gain.setValueAtTime(0.095, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    osc.connect(gain);
    gain.connect(this.out('alert'));
    osc.start(t);
    osc.stop(t + 0.32);
  }

  // Éjszakai műszak indítás / Boss kürt
  playWaveStart(isBoss = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = isBoss ? [146.8, 138.6, 110.0] : [330, 392, 493.88];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isBoss ? 'sawtooth' : 'triangle';
      const st = t + i * (isBoss ? 0.18 : 0.08);
      osc.frequency.setValueAtTime(f, st);
      gain.gain.setValueAtTime(isBoss ? 0.1 : 0.085, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + (isBoss ? 0.45 : 0.25));
      osc.connect(gain);
      gain.connect(this.out('alert'));
      osc.start(st);
      osc.stop(st + (isBoss ? 0.48 : 0.28));
    });
  }

  // Pergamen lapozás hang a Vendéglistához és Kézikönyvhöz
  playPageFlip() {
    if (!this.throttle('page_flip', 60)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.playNoiseBurst(ctx, this.out('ui'), t, 0.15, {
      filterType: 'bandpass',
      freqStart: this.jitter(1400, 0.1),
      freqEnd: 2600,
      Q: 1.5,
      vol: 0.11,
      attack: 0.025,
    });
  }

  // Reggeli ébredés harangjáték (Ágy [E] -> következő nap indulása)
  playMorningChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const st = t + i * 0.095;
      osc.frequency.setValueAtTime(f, st);
      gain.gain.setValueAtTime(0.09, st);
      gain.gain.exponentialRampToValueAtTime(0.0008, st + 0.55);
      osc.connect(gain);
      gain.connect(this.out('alert'));
      osc.start(st);
      osc.stop(st + 0.58);
    });
  }

  // Méltatlankodó vendég morgás (egyedi vendégtípus hanggal!)
  playAngryMutters(guestType = 'melos') {
    this.playGuestVoice(guestType, 'angry');
  }

  // Finom kattintás / fa koppanás az emeleti interakciókhoz
  playClick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(this.jitter(420, 0.06), t);
    osc.frequency.exponentialRampToValueAtTime(240, t + 0.06);
    gain.gain.setValueAtTime(0.075, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    osc.connect(gain);
    gain.connect(this.out('ui'));
    osc.start(t);
    osc.stop(t + 0.075);
  }

  // VIP Szerencseautomata kar-lehúzás
  playSlotLever() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(175, t);
    osc.frequency.exponentialRampToValueAtTime(92, t + 0.14);
    gain.gain.setValueAtTime(0.11, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(gain);
    gain.connect(this.out('ui'));
    osc.start(t);
    osc.stop(t + 0.17);
  }

  // VIP Szerencseautomata tárcsa pörgetés kattanás
  playSlotTick(pitchOffset = 0) {
    if (!this.throttle('slot_tick', 42)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(760 + pitchOffset * 55, t);
    osc.frequency.exponentialRampToValueAtTime(340, t + 0.032);
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.038);
    osc.connect(gain);
    gain.connect(this.out('ui'));
    osc.start(t);
    osc.stop(t + 0.04);
  }

  // VIP Szerencseautomata tárcsa megállás koccanás
  playSlotStop(reelIndex = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const base = 360 + reelIndex * 110;
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(base * 0.62, t + 0.09);
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    osc.connect(gain);
    gain.connect(this.out('ui'));
    osc.start(t);
    osc.stop(t + 0.12);
  }

  // VIP Szerencseautomata nyeremény fanfár (Bronz / Ezüst / Arany Jackpot!)
  playSlotWin(tier = 'bronze') {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes =
      tier === 'jackpot'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0]
        : tier === 'silver'
        ? [587.33, 739.99, 880.0, 1174.66]
        : [440.0, 554.37, 659.25];

    const step = tier === 'jackpot' ? 0.075 : 0.065;
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = tier === 'jackpot' ? 'triangle' : 'sine';
      const st = t + idx * step;
      osc.frequency.setValueAtTime(f, st);
      gain.gain.setValueAtTime(tier === 'jackpot' ? 0.13 : 0.095, st);
      gain.gain.exponentialRampToValueAtTime(0.0008, st + (tier === 'jackpot' ? 0.45 : 0.28));
      osc.connect(gain);
      gain.connect(this.out('ui'));
      osc.start(st);
      osc.stop(st + (tier === 'jackpot' ? 0.48 : 0.3));
    });
  }

  // Ital kiköpése / ellenállás hang ("Pfuj!" — Hölgy magasabb, Báró mélyebb fújása!)
  playSpitReject(guestType = 'holgy') {
    if (!this.throttle('spit_reject', 180)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out('combat');

    this.playNoiseBurst(ctx, dest, t, 0.11, {
      filterType: 'bandpass',
      freqStart: guestType === 'baro' ? 1100 : 1850,
      freqEnd: guestType === 'baro' ? 450 : 780,
      Q: 1.6,
      vol: 0.13,
    });

    const isLow = guestType === 'baro' || guestType === 'melos' || guestType === 'boss';
    this.playVoiceSyllable(ctx, dest, t + 0.02, {
      f0: this.jitter(isLow ? 135 : 320, 0.08),
      fEnd: isLow ? 82 : 185,
      dur: 0.14,
      formant1: isLow ? 440 : 760,
      formant2: isLow ? 960 : 1850,
      wave: 'sawtooth',
      vol: 0.075,
    });
  }

  // Tutorial örökség-szinematic nosztalgikus hárfás / lant-akkordjai (4 jelenet)
  playCinematicChord(sceneIndex = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const dest = this.out('ui');

    // 0: Megöregedés (Dm9 - borongós, meleg), 1: Békés elmúlás (Am7 - meghitt),
    // 2: Hagyaték átadása (Fmaj7 - felemelő), 3: Új nemzedék +5 XP (Cmaj9 - reményteli!)
    const progressions = [
      [146.83, 220.0, 261.63, 329.63, 349.23],
      [110.0, 164.81, 220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63, 329.63, 440.0],
      [130.81, 196.0, 246.94, 293.66, 329.63, 523.25],
    ];
    const notes = progressions[Math.max(0, Math.min(progressions.length - 1, sceneIndex))];
    const step = sceneIndex === 3 ? 0.095 : 0.115;

    notes.forEach((freq, idx) => {
      const st = t + idx * step;
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, st);
      harm.type = 'sine';
      harm.frequency.setValueAtTime(freq * 2, st);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(sceneIndex === 3 ? 2200 : 1500, st);
      filter.frequency.exponentialRampToValueAtTime(420, st + 1.35);

      const peak = idx === 0 ? 0.085 : 0.068;
      gain.gain.setValueAtTime(0.0001, st);
      gain.gain.linearRampToValueAtTime(peak, st + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0008, st + 1.55);

      const harmGain = ctx.createGain();
      harmGain.gain.setValueAtTime(0.22, st);

      osc.connect(filter);
      harm.connect(harmGain);
      harmGain.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      osc.start(st);
      harm.start(st);
      osc.stop(st + 1.6);
      harm.stop(st + 1.6);
    });
  }
}
