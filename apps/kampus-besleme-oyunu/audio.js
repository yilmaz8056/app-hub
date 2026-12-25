'use strict';

// Kampüs Patileri • Pati Şef — Prosedürel Web Audio Ses & Mırlama Motoru

class PatiAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmOn = false;
    this.purrNodes = null;
    this.purrTimeout = null;
    this.bgmInterval = null;
    this.bgmStep = 0;
  }

  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.muted) {
      this.stopPurr();
      this.stopBgm();
    }
  }

  // Kuru mama dökülme çıtırtısı
  playKibble() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const base = 650 + Math.random() * 480;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.45, now + 0.045);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  // Yaş mama / somon yumuşak düşüş sesi
  playWetPlop() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(290, now);
    osc.frequency.exponentialRampToValueAtTime(125, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.14);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  // Kıtır kıtır yeme sesi
  playCrunch() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.055);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800 + Math.random() * 900;
    filter.Q.value = 2.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  // Su doldurma şırıltısı
  playWater() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const f = 520 + Math.random() * 340;
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(f * 1.42, now + 0.07);

    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  // Sentezlenmiş sevimli kedi miyavlaması
  playMeow(pitch = 1.0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc2.type = 'triangle';

    const base = 520 * pitch;
    osc.frequency.setValueAtTime(base * 0.85, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.32, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(base * 0.92, now + 0.34);

    osc2.frequency.setValueAtTime(base * 1.7, now);
    osc2.frequency.exponentialRampToValueAtTime(base * 2.5, now + 0.11);
    osc2.frequency.exponentialRampToValueAtTime(base * 1.8, now + 0.34);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100 * pitch, now);
    filter.frequency.exponentialRampToValueAtTime(1950 * pitch, now + 0.14);
    filter.frequency.exponentialRampToValueAtTime(950 * pitch, now + 0.34);
    filter.Q.value = 3.2;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.38);
    osc2.stop(now + 0.38);
  }

  // "Pisi Pisi" çağrı sesi
  playPisiPisi() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.13].forEach((offset) => {
      const bufferSize = Math.floor(ctx.sampleRate * 0.09);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 4600;
      hp.Q.value = 3.5;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.08, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.09);

      src.connect(hp);
      hp.connect(gain);
      gain.connect(ctx.destination);
      src.start(now + offset);
    });
  }

  // 26 Hz Gerçekçi Mırlama (Okşarken aktif)
  pulsePurr() {
    const ctx = this.ensure();
    if (!ctx) return;

    if (!this.purrNodes) {
      const carrier = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const master = ctx.createGain();

      carrier.type = 'sawtooth';
      carrier.frequency.value = 26;

      lfo.type = 'sine';
      lfo.frequency.value = 1.6;
      lfoGain.gain.value = 0.035;

      filter.type = 'lowpass';
      filter.frequency.value = 155;

      master.gain.value = 0.07;

      lfo.connect(lfoGain);
      lfoGain.connect(master.gain);
      carrier.connect(filter);
      filter.connect(master);
      master.connect(ctx.destination);

      carrier.start();
      lfo.start();
      this.purrNodes = { carrier, lfo, master };
    }

    if (this.purrTimeout) clearTimeout(this.purrTimeout);
    this.purrTimeout = setTimeout(() => this.stopPurr(), 280);
  }

  stopPurr() {
    if (this.purrTimeout) {
      clearTimeout(this.purrTimeout);
      this.purrTimeout = null;
    }
    if (this.purrNodes) {
      try {
        this.purrNodes.carrier.stop();
        this.purrNodes.lfo.stop();
      } catch (e) {}
      this.purrNodes = null;
    }
  }

  // Kombo yükseldikçe pentatonik çınlama
  playComboChime(combo = 1) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const freq = scale[Math.min(scale.length - 1, Math.max(0, combo - 1))];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.02, now + 0.16);

    gain.gain.setValueAtTime(0.085, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  // Süper Karışım / Tam Doydu kutlama akoru
  playFanfare() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  }

  // Tatlı köpek havlaması (Badem geldiğinde)
  playBark() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.05);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.16);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 720;

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  // Kampüs Lofi Yumuşak Akorlar
  toggleBgm() {
    this.bgmOn = !this.bgmOn;
    if (this.bgmOn && !this.muted) {
      this.startBgm();
    } else {
      this.stopBgm();
    }
    return this.bgmOn;
  }

  startBgm() {
    if (this.bgmInterval || this.muted) return;
    const chords = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0]   // G6
    ];
    const playChord = () => {
      if (!this.bgmOn || this.muted) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const chord = chords[this.bgmStep % chords.length];
      this.bgmStep++;
      chord.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.04);
        filter.type = 'lowpass';
        filter.frequency.value = 900;
        gain.gain.setValueAtTime(0.001, now + i * 0.04);
        gain.gain.linearRampToValueAtTime(0.022, now + i * 0.04 + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.3);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.04);
        osc.stop(now + 2.4);
      });
    };
    playChord();
    this.bgmInterval = setInterval(playChord, 2500);
  }

  stopBgm() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }
}

window.patiAudio = new PatiAudio();
