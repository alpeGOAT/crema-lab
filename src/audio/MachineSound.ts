import type { LoopName, OneShot, SoundScene } from './scene';

/**
 * Procedural machine sounds with the Web Audio API — no audio files, no libraries.
 * Each continuous layer (grinder, pump, pour, froth, heater) is a small synth graph that
 * fades in/out; one-shots (chimes, brew-unit clunk) are short enveloped voices.
 */

interface Loop {
  out: GainNode;
  sources: AudioScheduledSourceNode[];
  setLevel?: (level: number) => void;
}

const MASTER_VOLUME = 0.55;
/** Peak gain of each layer at intensity 1. */
const LOOP_GAIN: Record<LoopName, number> = {
  heater: 0.05,
  pump: 0.1,
  pour: 0.22,
  grinder: 0.12,
  froth: 0.12,
};
const FADE = 0.08;

export class MachineSound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private loops = new Map<LoopName, Loop>();
  private muted = false;

  /** Create / resume the audio context. Call from (or after) a user gesture. */
  unlock(): void {
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.ratio.value = 4;
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : MASTER_VOLUME;
      this.master.connect(comp).connect(this.ctx.destination);
      this.noise = this.makeNoise(this.ctx);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(muted ? 0 : MASTER_VOLUME, this.ctx.currentTime, 0.05);
    }
  }

  /** Bring the running layers in line with the desired scene. */
  apply(scene: SoundScene): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    for (const [name, loop] of this.loops) {
      if (scene.loops[name] === undefined) {
        loop.out.gain.setTargetAtTime(0, now, FADE);
        loop.sources.forEach((s) => s.stop(now + FADE * 6));
        this.loops.delete(name);
      }
    }
    for (const [name, intensity] of Object.entries(scene.loops) as [LoopName, number][]) {
      let loop = this.loops.get(name);
      if (!loop) {
        loop = this.build(ctx, name);
        this.loops.set(name, loop);
      }
      loop.out.gain.setTargetAtTime(LOOP_GAIN[name] * intensity, now, FADE);
      loop.setLevel?.(scene.pourLevel);
    }
  }

  play(cue: OneShot): void {
    const ctx = this.ctx;
    if (!ctx || !this.master || this.muted) return;
    const t = ctx.currentTime + 0.01;
    switch (cue) {
      case 'powerOn':
        this.tone(ctx, 659, t, 0.18);
        this.tone(ctx, 988, t + 0.14, 0.32);
        break;
      case 'ready':
        this.tone(ctx, 1319, t, 0.22, 0.12);
        break;
      case 'done':
        this.tone(ctx, 988, t + 0.25, 0.2, 0.12);
        this.tone(ctx, 1319, t + 0.4, 0.35, 0.12);
        break;
      case 'powerOff':
        this.tone(ctx, 988, t, 0.16);
        this.tone(ctx, 587, t + 0.13, 0.3);
        break;
      case 'clunk':
        this.clunk(ctx, t);
        break;
    }
  }

  dispose(): void {
    this.loops.clear();
    void this.ctx?.close();
    this.ctx = null;
  }

  // ---------- building blocks ----------

  private makeNoise(ctx: AudioContext): AudioBuffer {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  private noiseSource(ctx: AudioContext): AudioBufferSourceNode {
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    src.loopStart = Math.random();
    return src;
  }

  private filter(ctx: AudioContext, type: BiquadFilterType, frequency: number, Q = 1): BiquadFilterNode {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = frequency;
    f.Q.value = Q;
    return f;
  }

  private lfo(ctx: AudioContext, rate: number, depth: number, target: AudioParam): OscillatorNode {
    const osc = ctx.createOscillator();
    osc.frequency.value = rate;
    const g = ctx.createGain();
    g.gain.value = depth;
    osc.connect(g).connect(target);
    return osc;
  }

  private build(ctx: AudioContext, name: LoopName): Loop {
    const out = ctx.createGain();
    out.gain.value = 0;
    out.connect(this.master!);
    const sources: AudioScheduledSourceNode[] = [];
    let setLevel: Loop['setLevel'];

    switch (name) {
      case 'grinder': {
        // Burr grinder: buzzy motor tone with wobble + gritty band of noise.
        const motor = ctx.createOscillator();
        motor.type = 'sawtooth';
        motor.frequency.value = 145;
        sources.push(this.lfo(ctx, 23, 10, motor.frequency));
        motor.connect(this.filter(ctx, 'lowpass', 1400)).connect(out);
        const grit = this.noiseSource(ctx);
        const gritGain = ctx.createGain();
        gritGain.gain.value = 0.9;
        sources.push(this.lfo(ctx, 31, 0.35, gritGain.gain));
        grit.connect(this.filter(ctx, 'bandpass', 2400, 0.9)).connect(gritGain).connect(out);
        sources.push(motor, grit);
        break;
      }
      case 'pump': {
        // Vibration pump: 50 Hz mains buzz with harmonics and a low rattle.
        const buzz = ctx.createOscillator();
        buzz.type = 'square';
        buzz.frequency.value = 50;
        buzz.connect(this.filter(ctx, 'lowpass', 380)).connect(out);
        const rattle = this.noiseSource(ctx);
        const rattleGain = ctx.createGain();
        rattleGain.gain.value = 0.7;
        sources.push(this.lfo(ctx, 50, 0.5, rattleGain.gain));
        rattle.connect(this.filter(ctx, 'bandpass', 220, 2.5)).connect(rattleGain).connect(out);
        sources.push(buzz, rattle);
        break;
      }
      case 'pour': {
        // Liquid stream: resonant noise with a fluttering amplitude. Its pitch rises as the
        // cup fills (shorter air column), which is what makes "filling up" audible.
        const water = this.noiseSource(ctx);
        const body = this.filter(ctx, 'bandpass', 650, 5);
        const sparkle = this.filter(ctx, 'bandpass', 1500, 7);
        const flutter = ctx.createGain();
        flutter.gain.value = 0.75;
        sources.push(this.lfo(ctx, 7.3, 0.25, flutter.gain), this.lfo(ctx, 12.9, 0.15, flutter.gain));
        water.connect(body).connect(flutter);
        water.connect(sparkle).connect(flutter);
        flutter.connect(out);
        sources.push(water);
        setLevel = (level) => {
          const t = ctx.currentTime;
          body.frequency.setTargetAtTime(520 + 900 * level, t, 0.12);
          sparkle.frequency.setTargetAtTime(1300 + 1600 * level, t, 0.12);
        };
        break;
      }
      case 'froth': {
        // LatteCrema: steam hiss plus a low milky gurgle.
        const steam = this.noiseSource(ctx);
        const hiss = ctx.createGain();
        hiss.gain.value = 0.8;
        sources.push(this.lfo(ctx, 9, 0.2, hiss.gain));
        steam.connect(this.filter(ctx, 'highpass', 2800)).connect(hiss).connect(out);
        const milk = this.noiseSource(ctx);
        const gurgle = ctx.createGain();
        gurgle.gain.value = 0.6;
        sources.push(this.lfo(ctx, 5.5, 0.5, gurgle.gain));
        milk.connect(this.filter(ctx, 'bandpass', 420, 4)).connect(gurgle).connect(out);
        sources.push(steam, milk);
        break;
      }
      case 'heater': {
        // Thermoblock heating: a faint low hum.
        const hum = ctx.createOscillator();
        hum.frequency.value = 100;
        const hum2 = ctx.createOscillator();
        hum2.frequency.value = 150;
        const h2 = ctx.createGain();
        h2.gain.value = 0.4;
        hum.connect(out);
        hum2.connect(h2).connect(out);
        sources.push(hum, hum2);
        break;
      }
    }

    sources.forEach((s) => s.start());
    return { out, sources, setLevel };
  }

  /** Soft display chime: sine + quiet octave, quick attack, smooth decay. */
  private tone(ctx: AudioContext, freq: number, t: number, length: number, volume = 0.16): void {
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(volume, t + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length);
    env.connect(this.master!);
    for (const [mult, level] of [
      [1, 1],
      [2, 0.18],
    ] as const) {
      const osc = ctx.createOscillator();
      osc.frequency.value = freq * mult;
      const g = ctx.createGain();
      g.gain.value = level;
      osc.connect(g).connect(env);
      osc.start(t);
      osc.stop(t + length + 0.05);
    }
  }

  /** Brew unit locking / releasing: low thump with a short click of noise. */
  private clunk(ctx: AudioContext, t: number): void {
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(95, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.38, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    osc.connect(g).connect(this.master!);
    osc.start(t);
    osc.stop(t + 0.22);

    const click = this.noiseSource(ctx);
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.25, t);
    cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    click.connect(this.filter(ctx, 'lowpass', 900)).connect(cg).connect(this.master!);
    click.start(t);
    click.stop(t + 0.08);
  }
}
