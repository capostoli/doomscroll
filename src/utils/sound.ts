class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientStarted = false;
  enabled = true;
  private lastTap = 0;

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? 0.7 : 0;
      this.master.connect(this.ctx.destination);
      this.startAmbient();
    } catch {
      this.ctx = null;
    }
  }

  /** Shared context for the reel soundtracks, once the first tap has unlocked audio. */
  bus() {
    return this.ctx && this.master && this.enabled ? { ctx: this.ctx, master: this.master } : null;
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    if (!this.ctx || !this.master) return;
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    this.master.gain.setTargetAtTime(on ? 0.7 : 0, this.ctx.currentTime, 0.08);
  }

  private startAmbient() {
    if (!this.ctx || !this.master || this.ambientStarted) return;
    this.ambientStarted = true;
    // Very quiet brown-noise “room tone” so the silence feels like a real bedroom at night.
    const bufferSize = 2 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 2.4;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.055;
    src.connect(filter).connect(gain).connect(this.master);
    src.start();
    this.ambientGain = gain;
  }

  private tone(freq: number, dur: number, type: OscillatorType, gain: number, delay = 0, slideTo?: number) {
    if (!this.ctx || !this.master || !this.enabled) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  }

  private noise(dur: number, freq: number, gain: number, q = 0.8, type: BiquadFilterType = 'bandpass', delay = 0) {
    if (!this.ctx || !this.master || !this.enabled) return;
    const t = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + dur * 0.18);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(t);
  }

  tap() {
    const now = performance.now();
    if (now - this.lastTap < 25) return;
    this.lastTap = now;
    this.tone(1650, 0.035, 'triangle', 0.07, 0, 900);
    this.noise(0.025, 2600, 0.025, 1.5, 'highpass');
  }

  like() {
    this.tone(640, 0.08, 'sine', 0.12, 0, 980);
    this.tone(980, 0.13, 'sine', 0.11, 0.06, 1420);
    this.noise(0.09, 4200, 0.02, 2, 'bandpass', 0.03);
  }

  unliked() {
    this.tone(520, 0.08, 'sine', 0.07, 0, 320);
  }

  swipe() {
    this.noise(0.22, 950, 0.075, 0.7, 'bandpass');
    this.noise(0.15, 2400, 0.035, 0.9, 'highpass', 0.05);
  }

  pop() {
    this.tone(420, 0.09, 'sine', 0.1, 0, 860);
  }

  messageOut() {
    this.tone(720, 0.11, 'sine', 0.08, 0, 1180);
    this.tone(1280, 0.16, 'sine', 0.07, 0.08, 1600);
  }

  messageIn() {
    this.tone(1180, 0.1, 'sine', 0.09, 0, 900);
    this.tone(880, 0.16, 'sine', 0.08, 0.1, 1100);
  }

  chime() {
    // iOS-style two-tone notification
    this.tone(1318.5, 0.34, 'sine', 0.085, 0);
    this.tone(1760, 0.5, 'sine', 0.075, 0.11);
    this.tone(2637, 0.24, 'sine', 0.02, 0.02);
  }

  unlock() {
    this.tone(520, 0.06, 'triangle', 0.05, 0, 700);
    this.noise(0.07, 1800, 0.035, 1.0, 'bandpass');
  }

  lock() {
    this.tone(760, 0.07, 'triangle', 0.06, 0, 300);
    this.noise(0.05, 900, 0.04, 1.0, 'bandpass', 0.02);
  }

  camera() {
    this.noise(0.05, 3200, 0.12, 1.2, 'bandpass');
    this.noise(0.09, 1400, 0.08, 1.0, 'bandpass', 0.05);
  }

  error() {
    this.tone(220, 0.12, 'square', 0.035, 0, 180);
  }

  whooshEnd() {
    this.noise(1.3, 1400, 0.05, 0.6, 'lowpass');
    this.noise(0.7, 300, 0.06, 0.7, 'lowpass', 0.15);
    this.tone(196, 1.6, 'sine', 0.04, 0.05, 110);
  }
}

export const sound = new SoundEngine();

export function haptic(ms = 8) {
  try {
    if ('vibrate' in navigator) navigator.vibrate(ms);
  } catch {
    /* noop */
  }
}
