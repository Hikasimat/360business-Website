'use client';

/**
 * Procedural Sea Breeze & Coastal Ambient Music Engine (Web Audio API).
 * Zero external audio files required:
 *  - Layer A: Rolling ocean surf (LFO-modulated low-pass pink noise)
 *  - Layer B: Airy sea breeze across cotton (slowly swept band-pass pink noise)
 *  - Layer C: Warm coastal ambient chords with stereo-like delay
 */
export class SeaBreezeAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private isPlaying = false;
  private volume: number;
  private chordTimer: number | null = null;
  private chordIndex = 0;

  constructor(initialVolume = 1.0) {
    this.volume = Math.max(0, Math.min(1, initialVolume));
  }

  private init() {
    if (this.ctx) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      throw new Error('Web Audio API not supported');
    }

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(this.ctx.destination);

    // 4-second seamless pink noise buffer
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 4;
    const noiseBuffer = this.ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = noiseBuffer.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
        b6 = white * 0.115926;
      }
    }

    // Layer A: Gentle Ocean Waves
    const surfSource = this.ctx.createBufferSource();
    surfSource.buffer = noiseBuffer;
    surfSource.loop = true;

    const surfFilter = this.ctx.createBiquadFilter();
    surfFilter.type = 'lowpass';
    surfFilter.frequency.value = 340;
    surfFilter.Q.value = 0.7;

    const surfGain = this.ctx.createGain();
    surfGain.gain.value = 0.42;

    const waveLfo = this.ctx.createOscillator();
    waveLfo.type = 'sine';
    waveLfo.frequency.value = 0.11;

    const waveFilterDepth = this.ctx.createGain();
    waveFilterDepth.gain.value = 210;
    waveLfo.connect(waveFilterDepth);
    waveFilterDepth.connect(surfFilter.frequency);

    const waveAmpDepth = this.ctx.createGain();
    waveAmpDepth.gain.value = 0.16;
    waveLfo.connect(waveAmpDepth);
    waveAmpDepth.connect(surfGain.gain);

    surfSource.connect(surfFilter);
    surfFilter.connect(surfGain);
    surfGain.connect(this.masterGain);

    // Layer B: Airy Sea Breeze across Cotton
    const breezeSource = this.ctx.createBufferSource();
    breezeSource.buffer = noiseBuffer;
    breezeSource.loop = true;

    const breezeFilter = this.ctx.createBiquadFilter();
    breezeFilter.type = 'bandpass';
    breezeFilter.frequency.value = 780;
    breezeFilter.Q.value = 1.1;

    const breezeGain = this.ctx.createGain();
    breezeGain.gain.value = 0.15;

    const breezeLfo = this.ctx.createOscillator();
    breezeLfo.type = 'sine';
    breezeLfo.frequency.value = 0.07;

    const breezeFreqDepth = this.ctx.createGain();
    breezeFreqDepth.gain.value = 280;
    breezeLfo.connect(breezeFreqDepth);
    breezeFreqDepth.connect(breezeFilter.frequency);

    breezeSource.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(this.masterGain);

    surfSource.start();
    breezeSource.start();
    waveLfo.start();
    breezeLfo.start();

    // Layer C: Warm Coastal Ambient Music Bus with Delay
    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = 0.22;

    const delay = this.ctx.createDelay(1.5);
    delay.delayTime.value = 0.52;
    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.36;
    const delayFilter = this.ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 1200;

    this.musicBus.connect(this.masterGain);
    this.musicBus.connect(delay);
    delay.connect(delayFilter);
    delayFilter.connect(feedback);
    feedback.connect(delay);
    delayFilter.connect(this.masterGain);
  }

  private playCoastalChord() {
    if (!this.ctx || !this.musicBus || !this.isPlaying) return;

    const chords = [
      [261.63, 329.63, 392.0, 493.88, 587.33],
      [220.0, 261.63, 329.63, 392.0, 493.88],
      [174.61, 261.63, 329.63, 392.0, 493.88],
      [196.0, 293.66, 329.63, 392.0, 493.88],
    ];

    const notes = chords[this.chordIndex % chords.length];
    this.chordIndex++;

    const now = this.ctx.currentTime;
    for (let i = 0; i < notes.length; i++) {
      const freq = notes[i];
      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();
      const noteFilter = this.ctx.createBiquadFilter();

      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq * (1 + (Math.random() - 0.5) * 0.004), now);

      noteFilter.type = 'lowpass';
      noteFilter.frequency.value = 950;

      const start = now + i * 0.18;
      const peak = 0.075 / Math.sqrt(notes.length);

      noteGain.gain.setValueAtTime(0.0001, start);
      noteGain.gain.exponentialRampToValueAtTime(peak, start + 2.4);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, start + 7.2);

      osc.connect(noteFilter);
      noteFilter.connect(noteGain);
      noteGain.connect(this.musicBus);

      osc.start(start);
      osc.stop(start + 7.5);
    }
  }

  async toggle(): Promise<boolean> {
    try {
      if (!this.ctx) this.init();
      if (!this.ctx || !this.masterGain) return false;

      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      const now = this.ctx.currentTime;
      if (!this.isPlaying) {
        this.isPlaying = true;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
        this.masterGain.gain.exponentialRampToValueAtTime(Math.max(this.volume, 0.01), now + 1.4);

        this.playCoastalChord();
        this.chordTimer = window.setInterval(() => this.playCoastalChord(), 6200);
      } else {
        this.stop();
      }
      return this.isPlaying;
    } catch {
      return false;
    }
  }

  stop() {
    this.isPlaying = false;
    if (this.chordTimer !== null) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    }
  }

  dispose() {
    this.stop();
    if (this.ctx) {
      const ctxToClose = this.ctx;
      this.ctx = null;
      this.masterGain = null;
      this.musicBus = null;
      window.setTimeout(() => {
        void ctxToClose.close().catch(() => {});
      }, 650);
    }
  }
}
