type PandaReactionSound = 'wave' | 'curious' | 'surprised' | 'disappointed' | 'celebrate';

class MysteryAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambienceTimer: number | null = null;
  private birdTimer: number | null = null;
  private breezeSource: AudioBufferSourceNode | null = null;
  private breezeGain: GainNode | null = null;
  private isMuted = false;
  private isPlayingAmbience = false;
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.7;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.7, this.ctx.currentTime, 0.06);
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public startAmbience() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isPlayingAmbience) return;
    this.isPlayingAmbience = true;

    // Gentle filtered meadow breeze
    try {
      const bufferSize = ctx.sampleRate * 3;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.035;
      }

      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 520;
      filter.Q.value = 0.7;

      const gain = ctx.createGain();
      gain.gain.value = 0.08;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      source.start();

      this.breezeSource = source;
      this.breezeGain = gain;
    } catch {
      // Ignore audio errors on restricted devices
    }

    // Soft adventure melody loop (F major pentatonic / mysterious wonder)
    const melody = [349.23, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0, 440.0, 349.23, 293.66, 349.23, 440.0];
    const bass = [174.61, 174.61, 220.0, 220.0, 196.0, 196.0, 174.61, 146.83];

    this.ambienceTimer = window.setInterval(() => {
      if (!this.ctx || !this.masterGain || this.isMuted) return;
      const now = this.ctx.currentTime;
      const freq = melody[this.stepIndex % melody.length];

      // Soft marimba / music-box pluck
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.85);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.9);

      // Gentle warm pad pulse every 2 steps
      if (this.stepIndex % 2 === 0) {
        const bFreq = bass[Math.floor(this.stepIndex / 2) % bass.length];
        const bOsc = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        bOsc.type = 'triangle';
        bOsc.frequency.setValueAtTime(bFreq, now);
        bGain.gain.setValueAtTime(0.001, now);
        bGain.gain.exponentialRampToValueAtTime(0.025, now + 0.12);
        bGain.gain.exponentialRampToValueAtTime(0.0008, now + 1.4);
        bOsc.connect(bGain);
        bGain.connect(this.masterGain);
        bOsc.start(now);
        bOsc.stop(now + 1.45);
      }

      this.stepIndex++;
    }, 680);

    // Subtle occasional distant bird chirp
    this.birdTimer = window.setInterval(() => {
      if (!this.ctx || !this.masterGain || this.isMuted || Math.random() > 0.55) return;
      const now = this.ctx.currentTime;
      const base = 1850 + Math.random() * 550;
      for (let i = 0; i < 2; i++) {
        const t = now + i * 0.14;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base, t);
        osc.frequency.exponentialRampToValueAtTime(base * 1.24, t + 0.07);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.015, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.11);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.12);
      }
    }, 4200);
  }

  public stopAmbience() {
    this.isPlayingAmbience = false;
    if (this.ambienceTimer !== null) {
      clearInterval(this.ambienceTimer);
      this.ambienceTimer = null;
    }
    if (this.birdTimer !== null) {
      clearInterval(this.birdTimer);
      this.birdTimer = null;
    }
    if (this.breezeSource) {
      try {
        this.breezeSource.stop();
      } catch {
        // ignore
      }
      this.breezeSource = null;
    }
    if (this.breezeGain) {
      this.breezeGain.disconnect();
      this.breezeGain = null;
    }
  }

  public playButtonClick() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.07);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playTick(urgent = false) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(urgent ? 1046.5 : 783.99, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(urgent ? 0.08 : 0.04, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.07);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playPandaReaction(type: PandaReactionSound) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;
    const now = ctx.currentTime;

    const chirp = (startFreq: number, endFreq: number, offset: number, duration: number, vol = 0.07) => {
      if (!this.masterGain) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + offset + duration);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.exponentialRampToValueAtTime(vol, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + duration);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + duration + 0.02);
    };

    if (type === 'wave') {
      chirp(480, 680, 0, 0.12);
      chirp(620, 860, 0.13, 0.14);
    } else if (type === 'curious') {
      chirp(420, 610, 0, 0.18, 0.055);
    } else if (type === 'surprised') {
      chirp(520, 920, 0, 0.11, 0.07);
    } else if (type === 'disappointed') {
      chirp(480, 320, 0, 0.18, 0.06);
      chirp(360, 260, 0.19, 0.22, 0.05);
    } else if (type === 'celebrate') {
      chirp(523.25, 659.25, 0, 0.12, 0.07);
      chirp(659.25, 783.99, 0.12, 0.12, 0.07);
      chirp(783.99, 1046.5, 0.24, 0.18, 0.08);
    }
  }

  public playSuccessFanfare() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    notes.forEach((freq, idx) => {
      if (!this.masterGain) return;
      const t = now + idx * 0.095;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.095, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.65);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.7);
    });
  }

  public playExpiredSound() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;
    const now = ctx.currentTime;
    const notes = [440, 392, 349.23, 293.66];
    notes.forEach((freq, idx) => {
      if (!this.masterGain) return;
      const t = now + idx * 0.16;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.07, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.45);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  }
}

export const mysteryAudio = new MysteryAudioEngine();
