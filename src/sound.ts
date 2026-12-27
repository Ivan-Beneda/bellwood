import { type Journey, type Place, type Ending, spirits } from './world.ts';
import { seed } from './paint.ts';

const themes: Record<Place, number[]> = {
  home: [0, -1, 7, 9, 7, 3, 2, -1, 0, -1, 3, 5, 7, -1, 5, 2],
  river: [2, 5, 7, -1, 2, 5, 9, 7, 5, -1, 3, 2, 0, -1, 2, -1],
  wood: [0, -1, 3, -1, 7, 5, 3, -1, 10, -1, 7, 3, 5, -1, 2, -1],
  glade: [12, 10, 7, 9, -1, 5, 3, -1, 0, 3, -1, 7, 12, -1, 10, 7],
  peak: [7, -1, 12, 10, 9, -1, 7, 5, 9, -1, 7, -1, 5, 3, 2, -1],
  bell: [0, -1, -1, 7, -1, 5, -1, -1, 3, -1, 2, -1, 0, -1, -1, -1],
};
const note = (n: number) => 293.665 * Math.pow(2, n / 12);
const pipe = [0, 3, 7, 10];

interface Bus {
  ctx: AudioContext;
  master: GainNode;
  music: GainNode;
  weather: GainNode;
  noise: AudioBuffer;
}
export interface Mix {
  muted: boolean;
  music: boolean;
  volume: number;
}

// Original short motifs. The same scheduler and pitch table serve sound cues,
// the shepherd's puzzle and the final chord built from the player's promises.
export class Sound {
  bus?: Bus;
  mix: Mix;
  beat = 0;
  nextBeat = 0;
  area?: Place;
  asleep = false;
  constructor(mix: Mix) {
    this.mix = mix;
  }
  unlock() {
    if (this.mix.muted || !window.AudioContext) return;
    if (!this.bus) {
      try {
        const ctx = new AudioContext();
        const master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);
        const music = ctx.createGain();
        music.connect(master);
        const delay = ctx.createDelay(0.7);
        delay.delayTime.value = 0.34;
        const feedback = ctx.createGain();
        feedback.gain.value = 0.18;
        music.connect(delay);
        delay.connect(feedback);
        feedback.connect(delay);
        feedback.connect(master);
        const weather = ctx.createGain();
        weather.gain.value = 0;
        weather.connect(music);
        const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
        const r = seed(77111);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = r(-1, 1);
        const wind = ctx.createBufferSource();
        wind.buffer = noise;
        wind.loop = true;
        const low = ctx.createBiquadFilter();
        low.frequency.value = 730;
        low.Q.value = 0.75;
        wind.connect(low);
        low.connect(weather);
        wind.start();
        this.bus = { ctx, master, music, weather, noise };
        this.adjust();
      } catch {
        // The entire journey, including the pipes, can be played silently.
        return;
      }
    }
    if (!this.asleep && this.bus.ctx.state === 'suspended')
      void this.bus.ctx.resume().catch(() => {});
  }
  adjust() {
    if (!this.bus) return;
    const { ctx, master, music } = this.bus;
    master.gain.setTargetAtTime(
      this.mix.muted ? 0 : this.mix.volume * 0.006,
      ctx.currentTime,
      0.028
    );
    music.gain.setTargetAtTime(this.mix.music ? 0.78 : 0, ctx.currentTime, 0.04);
  }
  sleep(value: boolean) {
    this.asleep = value;
    if (!this.bus) return;
    const { ctx } = this.bus;
    if (value) void ctx.suspend().catch(() => {});
    else if (!this.mix.muted) void ctx.resume().catch(() => {});
  }
  private tone(
    hz: number,
    level: number,
    length: number,
    delay = 0,
    type: OscillatorType = 'sine',
    attack = 0.012,
    music = false
  ) {
    if (!this.bus || this.mix.muted || this.asleep) return;
    const { ctx } = this.bus;
    const at = ctx.currentTime + delay;
    const source = ctx.createOscillator(),
      envelope = ctx.createGain();
    source.type = type;
    source.frequency.value = hz;
    envelope.gain.setValueAtTime(0.0001, at);
    envelope.gain.exponentialRampToValueAtTime(level, at + attack);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(envelope);
    envelope.connect(music ? this.bus.music : this.bus.master);
    source.start(at);
    source.stop(at + length + 0.02);
  }
  tick(place: Place, quiet: boolean) {
    const b = this.bus;
    if (!b || this.asleep || this.mix.muted || b.ctx.state !== 'running') return;
    const now = b.ctx.currentTime;
    if (this.area !== place) {
      this.area = place;
      this.nextBeat = now + 0.2;
      this.beat = 0;
      b.weather.gain.setTargetAtTime(
        place === 'river' ? 0.26 : place === 'peak' ? 0.125 : 0.05,
        now,
        0.55
      );
    }
    if (!this.mix.music || now + 0.13 < this.nextBeat) return;
    const offset = Math.max(0, this.nextBeat - now);
    const n = this.beat % 16,
      phrase = Math.floor(this.beat / 16) % 4;
    this.beat++;
    this.nextBeat = Math.max(now, this.nextBeat) + (place === 'peak' ? 0.41 : 0.493);
    if (quiet) return;
    const step = themes[place][n];
    const root = [0, 0, -5, 0][phrase];
    if (n % 8 === 0) {
      this.tone(note(root - 24), 0.108, 5.17, offset, 'triangle', 0.69, true);
      this.tone(note(root - 17), 0.042, 4.81, offset + 0.17, 'sine', 0.64, true);
    }
    if (step >= 0 && (phrase !== 3 || n % 4 === 0)) {
      const flute = phrase === 1 || place === 'peak';
      const pitch = note(step + (flute ? 0 : -12));
      this.tone(
        pitch,
        0.091,
        flute ? 1.63 : 2.55,
        offset,
        flute ? 'sine' : 'triangle',
        flute ? 0.15 : 0.015,
        true
      );
      this.tone(pitch * 2.004, 0.025, 1.3, offset, 'sine', 0.033, true);
      if (n % 4 === 2) this.tone(pitch * 1.5, 0.036, 1.79, offset + 0.243, 'sine', 0.017, true);
    }
  }
  tap() {
    this.tone(616, 0.074, 0.11, 0, 'triangle');
    this.tone(911, 0.024, 0.164, 0.035);
  }
  ring(n = 0, wait = 0, strength = 1) {
    const hz = note(n);
    for (const [ratio, amp, length] of [
      [1, 0.164, 2.4],
      [2.014, 0.054, 1.91],
      [2.6, 0.037, 0.81],
      [4.12, 0.032, 0.64],
    ]) {
      this.tone(hz * ratio, amp * strength, length, wait, 'sine', 0.007);
    }
  }
  success() {
    [0, 7, 12].forEach((v, i) => this.ring(v, i * 0.124, 0.65));
  }
  wrong() {
    this.tone(182, 0.11, 0.265, 0, 'triangle');
    this.tone(136, 0.075, 0.36, 0.069, 'triangle');
  }
  playPipe(i: number) {
    this.tone(note(pipe[i]), 0.255, 1.19, 0, 'sine', 0.054);
    this.tone(note(pipe[i] + 12), 0.068, 0.92, 0, 'sine', 0.075);
  }
  // Sliding storybook leaves and the brittle snap of the ice. Keep these
  // separate from music, which can be turned off on its own.
  paper(ice = false) {
    if (!this.bus || this.asleep || this.mix.muted) return;
    const { ctx, noise, master } = this.bus;
    for (let j = 0; j < (ice ? 3 : 1); j++) {
      const hiss = ctx.createBufferSource(),
        gain = ctx.createGain(),
        band = ctx.createBiquadFilter();
      const at = ctx.currentTime + [0, 0.057, 0.128][j];
      const end = ice ? 0.097 : 0.33;
      hiss.buffer = noise;
      band.type = 'bandpass';
      band.Q.value = ice ? 3.2 : 1.4;
      band.frequency.setValueAtTime(ice ? 4800 - j * 900 : 610, at);
      band.frequency.exponentialRampToValueAtTime(ice ? 1100 : 2400, at + end);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(ice ? 0.35 : 0.088, at + (ice ? 0.008 : 0.08));
      gain.gain.exponentialRampToValueAtTime(0.0001, at + end);
      hiss.connect(band);
      band.connect(gain);
      gain.connect(master);
      hiss.start(at, at % 2, end);
      hiss.stop(at + end + 0.02);
    }
    if (ice) this.tone(1540, 0.038, 0.19, 0.035);
  }
  step(place: Place) {
    if (!this.bus || this.asleep || this.mix.muted) return;
    const { ctx, master, noise } = this.bus;
    const f = ctx.createBiquadFilter(),
      env = ctx.createGain(),
      foot = ctx.createBufferSource();
    f.type = 'lowpass';
    f.frequency.value = place === 'peak' ? 2090 : 970;
    foot.buffer = noise;
    const now = ctx.currentTime;
    env.gain.setValueAtTime(0.092, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.158);
    foot.connect(f);
    f.connect(env);
    env.connect(master);
    foot.start(now, now % 2);
    foot.stop(now + 0.16);
    this.tone(place === 'wood' ? 108 : 91, 0.058, 0.103, 0, 'triangle');
  }
  finale(s: Journey, id: Ending) {
    const sequence = spirits.map((k, i) => [0, 3, 7][i] + (s.tones[k] === 'clear' ? 12 : 0));
    if (id === 'tower') this.ring(-12, 0, 1.36);
    if (id === 'quiet') sequence.reverse();
    if (id === 'round') sequence.push(10);
    if (id === 'road') sequence.push(12, 15, 12);
    sequence.forEach((v, i) => this.ring(v, 0.39 * i, id === 'quiet' ? 0.39 : 0.89));
  }
}
