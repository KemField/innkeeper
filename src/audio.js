// Procedurális Web Audio API hangeffektek (külső hangfájlok nélkül)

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
    this.buses = null;
    this.lastPlayed = {};
  }

  ensureContext() {
    if (this.muted || this.bgMuted || this.masterVol <= 0.001) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
      this.buses = {
        combat: this.ctx.createGain(),
        ui: this.ctx.createGain(),
        alert: this.ctx.createGain(),
      };
      this.buses.combat.connect(this.masterGain);
      this.buses.ui.connect(this.masterGain);
      this.buses.alert.connect(this.masterGain);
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

  // Korsó csattanás / lövés
  playMugClink(drinkType = 'sor') {
    if (!this.throttle('clink_' + drinkType, 55)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    let f1 = 780;
    let f2 = 1220;
    if (drinkType === 'palinka') {
      f1 = 1480;
      f2 = 2210;
    } else if (drinkType === 'koktel') {
      f1 = 1120;
      f2 = 1680;
    } else if (drinkType === 'rum') {
      f1 = 520;
      f2 = 790;
    }

    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(f1, t);
    osc.frequency.exponentialRampToValueAtTime(f1 * 0.85, t + 0.09);
    osc2.frequency.setValueAtTime(f2, t);
    osc2.frequency.exponentialRampToValueAtTime(f2 * 0.9, t + 0.09);

    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.out('combat'));

    osc.start(t);
    osc2.start(t);
    osc.stop(t + 0.12);
    osc2.stop(t + 0.12);
  }

  // Csapóajtó mechanikus fa-pattanás újratöltéskor
  playTrapdoorPop() {
    if (!this.throttle('trapdoor', 70)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(340, t + 0.045);
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.09);

    gain.gain.setValueAtTime(0.09, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);

    osc.connect(gain);
    gain.connect(this.out('combat'));
    osc.start(t);
    osc.stop(t + 0.1);
  }

  // Arany érme csilingelés
  playCoinChime() {
    if (!this.throttle('coin', 50)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const notes = [1046.5, 1318.5, 1568.0];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const st = t + idx * 0.045;
      osc.frequency.setValueAtTime(freq, st);
      gain.gain.setValueAtTime(0.075, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.18);
      osc.connect(gain);
      gain.connect(this.out('ui'));
      osc.start(st);
      osc.stop(st + 0.19);
    });
  }

  // Záróra-kolomp (fémes csengő)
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
  }

  // Óriáshordó gurulás (mély fa dübörgés)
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
    filter.frequency.setValueAtTime(190, t);
    filter.frequency.linearRampToValueAtTime(120, t + 1.0);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 1.1);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.out('combat'));
    noise.start(t);
  }

  // A ház ajándéka kürt/fanfár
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
  }

  // Rendelésfelvevő pult szkennelés hang
  playScanPing() {
    if (!this.throttle('scan', 120)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, t);
    osc.frequency.exponentialRampToValueAtTime(1180, t + 0.14);
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

    osc.connect(gain);
    gain.connect(this.out('combat'));
    osc.start(t);
    osc.stop(t + 0.17);
  }

  // Darts / Biliárd elterelés
  playDistract(kind = 'darts') {
    if (!this.throttle('distract_' + kind, 140)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    if (kind === 'biliard') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(920, t);
      osc.frequency.exponentialRampToValueAtTime(340, t + 0.06);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(85, t + 0.08);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    }
    osc.connect(gain);
    gain.connect(this.out('combat'));
    osc.start(t);
    osc.stop(t + 0.1);
  }

  // Építés / fejlesztés / eladás
  playBuild() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(95, t + 0.12);
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(gain);
    gain.connect(this.out('ui'));
    osc.start(t);
    osc.stop(t + 0.15);
  }

  playUpgrade() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const st = t + idx * 0.055;
      osc.frequency.setValueAtTime(f, st);
      gain.gain.setValueAtTime(0.09, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.2);
      osc.connect(gain);
      gain.connect(this.out('ui'));
      osc.start(st);
      osc.stop(st + 0.21);
    });
  }

  // Pajzstörés hang (Tűréshatár megtörésekor: kristályos csörrenés + üveg-roppanás)
  playShieldBreak() {
    if (!this.throttle('shield_break', 80)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    // Magas üvegszilánk csilingelések
    const freqs = [1760, 2349, 3136, 1318];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const st = t + idx * 0.022;
      osc.frequency.setValueAtTime(f, st);
      osc.frequency.exponentialRampToValueAtTime(f * 0.72, st + 0.14);
      gain.gain.setValueAtTime(0.085, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.16);
      osc.connect(gain);
      gain.connect(this.out('combat'));
      osc.start(st);
      osc.stop(st + 0.17);
    });

    // Rövid szűrt roppanás zaj
    const bufLen = Math.floor(ctx.sampleRate * 0.12);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2200, t);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.12, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    noise.connect(hp);
    hp.connect(ng);
    ng.connect(this.out('combat'));
    noise.start(t);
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
    gain.gain.setValueAtTime(0.1, t);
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

  // Koktél shaker zörgés (jégszemek rázása)
  playCocktailShaker() {
    if (!this.throttle('shaker', 95)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const bufLen = Math.floor(ctx.sampleRate * 0.14);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const p = i / bufLen;
      const shake = Math.abs(Math.sin(p * Math.PI * 3));
      data[i] = (Math.random() * 2 - 1) * shake * (1 - p * 0.6);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3400, t);
    bp.Q.setValueAtTime(1.8, t);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    noise.connect(bp);
    bp.connect(gain);
    gain.connect(this.out('combat'));
    noise.start(t);
  }

  // Pergamen lapozás hang a Vendéglistához
  playPageFlip() {
    if (!this.throttle('page_flip', 60)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const bufLen = Math.floor(ctx.sampleRate * 0.16);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const env = Math.sin((i / bufLen) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, t);
    bp.frequency.exponentialRampToValueAtTime(2600, t + 0.14);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    noise.connect(bp);
    bp.connect(gain);
    gain.connect(this.out('ui'));
    noise.start(t);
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

  // Méltatlankodó vendég morgás, ha józanul a pulthoz ér
  playAngryMutters() {
    if (!this.throttle('angry_mutter', 160)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const freqs = [185, 155, 130];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const st = t + i * 0.075;
      osc.frequency.setValueAtTime(f, st);
      osc.frequency.linearRampToValueAtTime(f * 0.82, st + 0.065);
      gain.gain.setValueAtTime(0.055, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.08);
      osc.connect(gain);
      gain.connect(this.out('alert'));
      osc.start(st);
      osc.stop(st + 0.085);
    });
  }

  // Finom kattintás / fa koppanás az emeleti interakciókhoz
  playClick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(240, t + 0.06);
    gain.gain.setValueAtTime(0.08, t);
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

  // Ital kiköpése / ellenállás hang ("Pfuj!" szűrt zaj + fintor-morgás)
  playSpitReject() {
    if (!this.throttle('spit_reject', 180)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    // Rövid sziszegő "pfuj" zajlöket
    const bufLen = Math.floor(ctx.sampleRate * 0.11);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, 1.4);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, t);
    bp.frequency.exponentialRampToValueAtTime(650, t + 0.1);
    bp.Q.value = 1.6;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.14, t);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.out('combat'));
    noise.start(t);

    // Finnyás lefelé csúszó "brrr / fúj" tónus
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(290, t);
    osc.frequency.exponentialRampToValueAtTime(135, t + 0.14);
    oGain.gain.setValueAtTime(0.065, t);
    oGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(oGain);
    oGain.connect(this.out('combat'));
    osc.start(t);
    osc.stop(t + 0.16);
  }
}
