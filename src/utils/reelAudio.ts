import type { ReelItem } from '../game/types';
import { hashSeed } from '../game/content/archive';
import { sound } from './sound';

/**
 * Every reel gets a soundtrack made in the browser: a short looping bed whose key, tempo and pattern
 * come from the post itself, plus a system voice reading the on-screen lines. Nothing is downloaded.
 */
type Mood = 'lofi' | 'piano' | 'hype' | 'dark' | 'soft' | 'kitchen' | 'pop';

const MOOD_BY_TAG: Array<[Mood, string[]]> = [
  ['kitchen', ['asmr']], ['dark', ['news', 'world', 'conspiracy', 'truecrime', 'outrage', 'dread']], ['hype', ['fitness', 'finance', 'ai', 'gaming', 'sports', 'glowup']],
  ['soft', ['luxury', 'travel', 'beauty', 'fashion', 'home']], ['piano', ['meta', 'inspiration', 'nostalgia', 'health', 'anxiety']], ['pop', ['dating', 'cute', 'relationship', 'storytime', 'food']],
];

const moodOf = (item: ReelItem): Mood => MOOD_BY_TAG.find(([, tags]) => tags.some((t) => (item.tags as string[]).includes(t)))?.[0] || 'lofi';

interface Style { bpm: number; chords: number[][]; wave: OscillatorType; pluck: boolean; kick: string; hat: string; snare: string; bass: boolean; gain: number; cutoff: number }

/** Drum strings are sixteen steps to the bar. */
const STYLE: Record<Mood, Style> = {
  lofi: { bpm: 74, chords: [[0, 3, 7, 10], [5, 8, 12, 15], [3, 7, 10, 14], [-2, 2, 5, 9]], wave: 'triangle', pluck: false, kick: 'x.....x...x.....', hat: 'x.x.x.x.x.x.x.x.', snare: '....x.......x...', bass: true, gain: 0.05, cutoff: 1100 },
  piano: { bpm: 66, chords: [[0, 7, 12, 16], [-3, 4, 12, 16], [-7, 5, 9, 12], [-5, 2, 7, 11]], wave: 'sine', pluck: true, kick: '', hat: '', snare: '', bass: true, gain: 0.075, cutoff: 1800 },
  hype: { bpm: 142, chords: [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-2, 2, 5]], wave: 'sawtooth', pluck: true, kick: 'x.....x...x..x..', hat: 'xxx.xxxxx.x.xxxx', snare: '........x.......', bass: true, gain: 0.035, cutoff: 1500 },
  dark: { bpm: 60, chords: [[0, 1, 7], [0, 3, 6], [-1, 1, 7], [0, 1, 6]], wave: 'sawtooth', pluck: false, kick: 'x...............', hat: '', snare: '', bass: true, gain: 0.03, cutoff: 420 },
  soft: { bpm: 92, chords: [[0, 4, 7, 11], [-3, 4, 7, 12], [5, 9, 12, 16], [-5, 2, 7, 11]], wave: 'triangle', pluck: true, kick: 'x.......x.......', hat: '..x...x...x...x.', snare: '', bass: true, gain: 0.05, cutoff: 1900 },
  kitchen: { bpm: 80, chords: [], wave: 'sine', pluck: false, kick: '', hat: '', snare: '', bass: false, gain: 0, cutoff: 900 },
  pop: { bpm: 112, chords: [[0, 4, 7], [-5, 2, 7], [-3, 0, 4], [-7, 0, 5]], wave: 'square', pluck: true, kick: 'x...x...x...x...', hat: '..x...x...x...x.', snare: '....x.......x...', bass: true, gain: 0.024, cutoff: 1400 },
};

const hz = (semi: number) => 440 * 2 ** ((semi - 69) / 12);

class ReelAudio {
  private out: GainNode | null = null;
  private timer = 0;
  private lines: number[] = [];
  private current = '';

  start(item: ReelItem) {
    if (this.current === item.id && this.out) return;
    this.stop();
    const bus = sound.bus();
    if (!bus) return;
    this.current = item.id;
    const { ctx, master } = bus;
    const seed = hashSeed(item.id);
    const mood = moodOf(item);
    const style = STYLE[mood];
    const root = 48 + (seed % 9);
    const step = 60 / (style.bpm * (0.94 + ((seed >>> 4) % 12) / 100)) / 4;
    const out = ctx.createGain();
    out.gain.value = 0;
    out.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.35);
    out.connect(master);
    this.out = out;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = style.cutoff;
    lp.connect(out);
    const spoken = (item.overlays || []).some((o) => o.style === 'autocap');
    const level = spoken ? 0.6 : 1;

    const note = (t: number, midi: number, len: number, gain: number, wave: OscillatorType) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = wave;
      o.frequency.value = hz(midi);
      o.detune.value = ((seed >>> 3) % 9) - 4;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain * level, t + (style.pluck ? 0.008 : 0.09));
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(lp);
      o.start(t);
      o.stop(t + len + 0.03);
    };
    const burst = (t: number, freq: number, len: number, gain: number, type: BiquadFilterType, q = 0.8) => {
      const s = ctx.createBufferSource();
      s.buffer = this.noise(ctx);
      const f = ctx.createBiquadFilter();
      f.type = type; f.frequency.value = freq; f.Q.value = q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(gain * level, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      s.connect(f).connect(g).connect(out);
      s.start(t, ((seed + t * 1000) % 700) / 1000, len + 0.02);
    };
    const kick = (t: number) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.setValueAtTime(120, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      g.gain.setValueAtTime(0.2 * level, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g).connect(out);
      o.start(t); o.stop(t + 0.25);
    };

    // Room tone under every clip: quiet video never sounds perfectly silent.
    const room = ctx.createBufferSource();
    room.buffer = this.noise(ctx);
    room.loop = true;
    const rf = ctx.createBiquadFilter();
    rf.type = mood === 'kitchen' ? 'highpass' : 'bandpass';
    rf.frequency.value = mood === 'kitchen' ? 2600 : 500 + (seed % 500);
    const rg = ctx.createGain();
    rg.gain.value = mood === 'kitchen' ? 0.016 : 0.007;
    room.connect(rf).connect(rg).connect(out);
    room.start();

    let n = 0;
    let at = ctx.currentTime + 0.08;
    const tick = () => {
      if (at < ctx.currentTime - 0.5) at = ctx.currentTime + 0.05;
      while (at < ctx.currentTime + 0.35) {
        const s16 = n % 16;
        const bar = Math.floor(n / 16);
        if (mood === 'kitchen') {
          // Knife, pan and spoon, never quite on a grid.
          const r = hashSeed(`${seed}-${n}`) % 100;
          if (n % 32 < 14 && n % 2 === 0) { burst(at + r / 4000, 1500 + r * 6, 0.035, 0.13, 'bandpass', 1.6); note(at + r / 4000, 38, 0.05, 0.05, 'sine'); }
          else if (r > 92) note(at, 88 + (r % 7), 0.5, 0.012, 'sine');
          else if (r > 78) burst(at, 5200, 0.09, 0.035, 'highpass');
        } else {
          const chord = style.chords[bar % style.chords.length];
          if (style.pluck) {
            const gate = mood === 'piano' ? s16 % 4 === 0 : mood === 'hype' ? 'x..x..x.x..x..x.'[s16] === 'x' : s16 % 3 === 0 || s16 === 14;
            if (gate) note(at, root + 12 + chord[(s16 + bar + (seed >>> 6)) % chord.length] + (s16 === 8 && bar % 2 ? 12 : 0), mood === 'piano' ? 1.7 : 0.34, style.gain, style.wave);
          } else if (s16 === 0) chord.forEach((c, i) => note(at + i * 0.018, root + 12 + c, step * 15, style.gain * 0.72, style.wave));
          if (style.bass && (s16 === 0 || (s16 === 10 && mood !== 'piano' && mood !== 'dark'))) note(at, root - 12 + chord[0], step * 6, 0.085, 'sine');
          if (style.kick[s16] === 'x') kick(at);
          if (style.hat[s16] === 'x') burst(at, 7600, 0.035, 0.022, 'highpass');
          if (style.snare[s16] === 'x') burst(at, 1700, 0.13, 0.07, 'bandpass', 0.7);
        }
        n += 1;
        at += step * (n % 2 && mood === 'lofi' ? 1.14 : mood === 'lofi' ? 0.86 : 1);
      }
    };
    tick();
    this.timer = window.setInterval(tick, 110);

    const script = (item.overlays || []).filter((o) => o.style === 'autocap' || o.style === 'breaking' || (o.style === 'sticker' && !spoken && item.tags.some((t) => ['storytime', 'health', 'finance', 'conspiracy', 'news'].includes(t))));
    const dur = item.duration || 13;
    for (const line of script) this.lines.push(window.setTimeout(() => speak(line.sub ? `${line.sub} ${line.text}` : line.text, item.creator, true), 350 + (line.at || 0) * dur * 1000));
  }

  stop() {
    window.clearInterval(this.timer);
    this.lines.forEach((t) => window.clearTimeout(t));
    this.lines = [];
    this.current = '';
    stopSpeaking();
    const out = this.out;
    this.out = null;
    if (!out) return;
    const t = out.context.currentTime;
    out.gain.cancelScheduledValues(t);
    out.gain.setTargetAtTime(0, t, 0.05);
    window.setTimeout(() => out.disconnect(), 320);
  }

  private noiseBuf: AudioBuffer | null = null;
  private noise(ctx: AudioContext) {
    if (this.noiseBuf) return this.noiseBuf;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
    return buf;
  }
}

export const reelAudio = new ReelAudio();

const synth = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);

/** One consistent voice per person, picked from whatever English voices this computer has. */
export function speak(text: string, who: string, queue = false) {
  const s = synth();
  if (!s || !sound.enabled) return;
  const clean = text.replace(/[\p{Extended_Pictographic}“”#*]/gu, ' ').replace(/…/g, '...').trim();
  if (!clean) return;
  const seed = hashSeed(who);
  const voices = s.getVoices().filter((v) => v.lang.startsWith('en') && v.localService);
  const u = new SpeechSynthesisUtterance(clean);
  if (voices.length) u.voice = voices[seed % voices.length];
  u.pitch = 0.82 + (seed % 45) / 100;
  u.rate = 1.06 + ((seed >>> 5) % 20) / 100;
  u.volume = 0.75;
  if (!queue) s.cancel();
  s.speak(u);
}

export function stopSpeaking() {
  const s = synth();
  if (s && (s.speaking || s.pending)) s.cancel();
}
