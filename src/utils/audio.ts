/**
 * Moteur Audio Premium — Grandmaster Arena
 * Créateur : Hylst — Geoffroy
 * Création assistée par IA
 * 
 * Système audio procédural complet :
 * - 3 bandes-son ambiante distinctes
 * - Sound FX cinématiques spatialisés
 * - Reverb et effets de métamorphose
 */

export type OscType = 'sine' | 'sawtooth' | 'square' | 'triangle';
export type AmbientTrackType = 'ephemere' | 'profondeur' | 'eclat';

interface SfxOptions {
  detune?: number;
  gain?: number;
  pan?: number;
  delay?: number;
}

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private musicNodes: AudioNode[] = [];
  private musicIntervals: number[] = [];
  private musicPlaying = false;
  private musicEnabled = true;
  private sfxEnabled = true;
  private currentTrack: AmbientTrackType = 'ephemere';

  private initCtx() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.88;
        this.masterGain.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.2;
        this.musicGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 1.0;
        this.sfxGain.connect(this.masterGain);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  // === Contrôles ===
  public setSfxEnabled(e: boolean) { this.sfxEnabled = e; }
  public isSfxEnabled() { return this.sfxEnabled; }
  public setEnabled(e: boolean) { this.sfxEnabled = e; }
  public isEnabled() { return this.sfxEnabled; }

  public setMusicEnabled(e: boolean) {
    this.musicEnabled = e;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.musicGain.gain.linearRampToValueAtTime(e ? 0.2 : 0, this.ctx.currentTime + 1);
    }
  }
  public isMusicEnabled() { return this.musicEnabled; }

  public setAmbientTrack(track: AmbientTrackType) {
    this.currentTrack = track;
    if (this.musicPlaying) {
      this.stopMusic();
      this.startMusic();
    }
  }
  public getAmbientTrack() { return this.currentTrack; }

  // === Synthèse de base ===

  private playTone(freq: number, duration: number, type: OscType = 'sine', opts: SfxOptions = {}) {
    if (!this.sfxEnabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGain) return;

    const base = this.ctx.currentTime + (opts.delay || 0);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.value = freq;
    if (opts.detune) osc.detune.value = opts.detune;

    filter.type = 'lowpass';
    filter.frequency.value = freq * 5;
    filter.Q.value = 0.7;

    const gv = opts.gain ?? 0.3;
    gain.gain.setValueAtTime(0, base);
    gain.gain.linearRampToValueAtTime(gv, base + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, base + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(base);
    osc.stop(base + duration + 0.05);
  }

  private playNoise(duration: number, type: BiquadFilterType = 'bandpass', freq = 800, q = 3, gainVal = 0.4) {
    if (!this.sfxEnabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * duration);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const n = this.ctx.createBufferSource();
    n.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    n.connect(f); f.connect(g); g.connect(this.sfxGain);
    n.start(now); n.stop(now + duration);
  }

  // === Sound FX ===
  public playClick() {
    this.playTone(1200, 0.04, 'sine', { gain: 0.1 });
    this.playTone(2400, 0.03, 'sine', { gain: 0.06 });
  }

  public playMove() {
    this.playTone(280, 0.15, 'sine', { gain: 0.18, pan: -0.1 });
    this.playTone(180, 0.2, 'triangle', { gain: 0.12, pan: 0.1 });
    this.playNoise(0.06, 'lowpass', 400, 1, 0.08);
  }

  public playCapture() {
    this.playNoise(0.12, 'bandpass', 1800, 6, 0.55);
    this.playTone(160, 0.18, 'sawtooth', { gain: 0.4, pan: -0.2 });
    this.playTone(100, 0.25, 'square', { gain: 0.2, pan: 0.2 });
    this.playTone(60, 0.3, 'sine', { gain: 0.25 });
  }

  public playCheck() {
    this.playTone(880, 0.12, 'triangle', { gain: 0.35 });
    this.playTone(1320, 0.18, 'triangle', { gain: 0.3 });
    this.playTone(1760, 0.25, 'sine', { gain: 0.25 });
    this.playTone(2200, 0.35, 'sine', { gain: 0.18 });
  }

  public playCastle() {
    this.playTone(320, 0.08, 'square', { gain: 0.2, pan: -0.3 });
    this.playTone(240, 0.12, 'sine', { gain: 0.2, pan: 0.3, delay: 0.08 });
  }

  public playInvalid() {
    this.playTone(150, 0.12, 'sawtooth', { gain: 0.2 });
    this.playTone(110, 0.18, 'sawtooth', { gain: 0.15 });
  }

  public playVictory() {
    const n = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
    n.forEach((f, i) => {
      this.playTone(f, 0.6, 'sine', { gain: 0.22, delay: i * 0.12 });
      this.playTone(f / 2, 0.6, 'triangle', { gain: 0.12, delay: i * 0.12 });
    });
  }

  public playDefeat() {
    [392, 349.23, 293.66, 261.63, 196].forEach((f, i) => {
      this.playTone(f, 0.7, 'sine', { gain: 0.2, delay: i * 0.22 });
    });
  }

  public playSelect() {
    this.playTone(660, 0.08, 'sine', { gain: 0.15 });
    this.playTone(990, 0.1, 'sine', { gain: 0.1 });
  }

  public playPromotion() {
    [523, 659, 784].forEach((f, i) => this.playTone(f, 0.1, 'sine', { gain: 0.2, delay: i * 0.08 }));
    this.playTone(1047, 0.3, 'triangle', { gain: 0.3, delay: 0.24 });
    this.playTone(1319, 0.4, 'sine', { gain: 0.2, delay: 0.32 });
  }

  public playGameStart() {
    this.playTone(220, 0.8, 'sine', { gain: 0.35 });
    this.playTone(110, 1.0, 'sine', { gain: 0.25 });
    this.playTone(55, 1.2, 'sine', { gain: 0.2 });
  }

  public playStyleChange() {
    this.playTone(587.33, 0.15, 'sine', { gain: 0.25, pan: -0.2 });
    this.playTone(880, 0.2, 'triangle', { gain: 0.2, pan: 0.2, delay: 0.05 });
    this.playTone(1174.66, 0.35, 'sine', { gain: 0.2, delay: 0.1 });
    this.playNoise(0.2, 'bandpass', 2400, 4, 0.15);
  }

  public playMagicHint() {
    this.playTone(1046.50, 0.2, 'sine', { gain: 0.2 });
    this.playTone(1318.51, 0.3, 'sine', { gain: 0.15, delay: 0.08 });
    this.playTone(1567.98, 0.45, 'sine', { gain: 0.1, delay: 0.16 });
  }

  // ========================================================================
  // BANDES-SON AMBIANTE — 3 PISTES DISTINTES
  // ========================================================================

  public startMusic() {
    if (this.musicPlaying) return;
    this.initCtx();
    if (!this.ctx || !this.musicGain) return;
    this.musicPlaying = true;
    this.scheduleForTrack(this.currentTrack);
  }

  private scheduleForTrack(track: AmbientTrackType) {
    switch (track) {
      case 'ephemere': this.scheduleEphemere(); break;
      case 'profondeur': this.scheduleProfondeur(); break;
      case 'eclat': this.scheduleEclat(); break;
    }
  }

  // Pistes 1 : ÉPHÉMÈRE — ondes douces et aériennes
  private scheduleEphemere() {
    // Pads nageurs en mi majeur
    this.spawnPad(164.81, 'sine', 0.028, 500, 0.06 + Math.random() * 0.08);
    this.spawnPad(196.00, 'sine', 0.022, 600, 0.07 + Math.random() * 0.09);
    this.spawnPad(246.94, 'triangle', 0.015, 450, 0.08 + Math.random() * 0.1);

    this.scheduleNotes([523.25, 659.25, 783.99, 1046.50], 0.04, 3500, 8000);
    this.scheduleBassLine([82.41, 110, 130.81], 5000, 9000);
  }

  // Piste 2 : PROFONDEUR — basses profondes et mystérieuses
  private scheduleProfondeur() {
    this.spawnPad(55.00, 'sine', 0.04, 200, 0.1 + Math.random() * 0.15);
    this.spawnPad(82.41, 'triangle', 0.03, 300, 0.08 + Math.random() * 0.12);
    this.spawnPad(110.00, 'sine', 0.02, 350, 0.06 + Math.random() * 0.1);

    this.scheduleNotes([196.00, 233.08, 293.66, 349.23, 392.00], 0.03, 4000, 9000);
    this.scheduleBassLine([41.20, 55.00, 73.42, 82.41], 6000, 11000);
  }

  // Piste 3 : ÉCLAT — lumineuse et inspirante
  private scheduleEclat() {
    this.spawnPad(220.00, 'sine', 0.025, 700, 0.05 + Math.random() * 0.07);
    this.spawnPad(277.18, 'triangle', 0.018, 550, 0.06 + Math.random() * 0.08);
    this.spawnPad(329.63, 'sine', 0.015, 800, 0.04 + Math.random() * 0.06);

    this.scheduleNotes([659.25, 783.99, 880.00, 1046.50, 1318.51], 0.035, 2500, 6000);
    this.scheduleBassLine([110.00, 130.81, 146.83, 164.81], 4000, 7500);
  }

  // === Générateurs de sons réutilisables ===

  private spawnPad(freq: number, type: OscType, gain: number, filterFreq: number, lfoRate: number) {
    if (!this.ctx || !this.musicGain || !this.musicPlaying) return;

    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gainNode = this.ctx.createGain();

    osc.type = type;
    osc.frequency.value = freq;

    lfo.type = 'sine';
    lfo.frequency.value = lfoRate;
    lfoGain.gain.value = freq * 0.15;

    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.2;

    gainNode.gain.value = gain;

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.musicGain);

    osc.start();
    lfo.start();

    this.musicNodes.push(osc, lfo, gainNode);
  }

  private scheduleNotes(notes: number[], gain: number, minDelay: number, maxDelay: number) {
    if (!this.musicPlaying || !this.ctx || !this.musicGain) return;

    const freq = notes[Math.floor(Math.random() * notes.length)];
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const f = this.ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.value = freq * (Math.random() > 0.5 ? 1 : 0.5);

    f.type = 'lowpass';
    f.frequency.value = 2000;
    f.Q.value = 1.5;

    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 4);

    osc.connect(f);
    f.connect(g);
    g.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + 4.5);

    const next = minDelay + Math.random() * (maxDelay - minDelay);
    const id = window.setTimeout(() => this.scheduleNotes(notes, gain, minDelay, maxDelay), next);
    this.musicIntervals.push(id);
  }

  private scheduleBassLine(notes: number[], minDelay: number, maxDelay: number) {
    if (!this.musicPlaying || !this.ctx || !this.musicGain) return;

    const freq = notes[Math.floor(Math.random() * notes.length)];
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const f = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.value = freq;

    f.type = 'lowpass';
    f.frequency.value = 200;
    f.Q.value = 1;

    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.06, now + 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 3);

    osc.connect(f);
    f.connect(g);
    g.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + 3.5);

    const next = minDelay + Math.random() * (maxDelay - minDelay);
    const id = window.setTimeout(() => this.scheduleBassLine(notes, minDelay, maxDelay), next);
    this.musicIntervals.push(id);
  }

  public stopMusic() {
    this.musicPlaying = false;
    this.musicIntervals.forEach(id => clearTimeout(id));
    this.musicIntervals = [];
    const t = this.ctx?.currentTime ?? 0;
    this.musicNodes.forEach(node => {
      try { if ('stop' in node) (node as OscillatorNode).stop(t + 0.5); } catch {}
    });
    this.musicNodes = [];
  }
}

export const sound = new SoundEngine();
export const soundEffects = sound;
