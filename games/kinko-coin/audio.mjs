// こうかおん と BGM（Web Audio で つくる。おとの ファイルは つかわない）
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36];
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

export class Sound {
  constructor() { this.on = true; this.musicOn = true; this.ctx = null; this.bgm = false; this.fever = false; this.last = {}; this.step = 0; }

  unlock() {
    if (this.asleep) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.buses();
      const len = this.ctx.sampleRate * 0.6;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const b = this.ctx.createBuffer(1, 1, 22050), s = this.ctx.createBufferSource(); s.buffer = b; s.connect(this.ctx.destination); s.start(0);
    }
    if (this.ctx.state !== 'running') this.ctx.resume();
  }

  setOn(on) { this.on = on; if (this.master) this.master.gain.setTargetAtTime(on ? 0.6 : 0, this.ctx.currentTime, 0.03); }

  buses() {
    this.master = this.ctx.createGain(); this.master.gain.value = this.on ? 0.6 : 0;
    const comp = this.ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
    this.master.connect(comp); comp.connect(this.ctx.destination);
    this.sfx = this.ctx.createGain(); this.sfx.gain.value = 0.8; this.sfx.connect(this.master);
    this.music = this.ctx.createGain(); this.music.gain.value = this.musicOn ? 0.17 : 0; this.music.connect(this.master);
  }

  // ---------- ほかの ページや がめんへ はなれた とき／もどった とき ----------
  // はなれる とき：タイマーを とめ、おとの とおりみちを つくりなおして よやく ずみの おとを きりはなし、AudioContext を やすませる。
  // （やすませる だけだと、もどった とき むかしの おとが まとめて なって しまう）なんかい よんでも だいじょうぶ。
  sleep() {
    if (this.asleep) return;
    this.asleep = true;
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    if (!this.ctx) return;
    this.master.disconnect();
    this.buses();
    if (this.ctx.state !== 'closed') this.ctx.suspend().catch(() => {});
  }
  wake() {
    if (!this.asleep) return;
    this.asleep = false;
    if (!this.ctx) return;
    this.next = this.ctx.currentTime + 0.1;
    if (this.bgm && !this.timer) this.timer = setInterval(() => this.schedule(), 50);
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }

  setMusic(on) { this.musicOn = on; if (this.music) this.music.gain.setTargetAtTime(on ? 0.17 : 0, this.ctx.currentTime, 0.05); }

  tone(freq, dur, { type = 'sine', vol = 0.3, slide = 0, at = 0, dest = this.sfx, attack = 0.004 } = {}) {
    if (!this.ctx || this.asleep) return;
    const t = this.ctx.currentTime + at;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.03);
  }
  toneAt(t, freq, dur, type, vol, dest) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.03);
  }
  hiss(dur, freq, vol, at = 0, q = 1.2, type = 'bandpass', dest = this.sfx) {
    if (!this.ctx || this.asleep) return;
    const t = this.ctx.currentTime + at;
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + 0.03);
  }

  play(type, arg = 0, gap = 0) {
    if (!this.ctx || !this.on || this.asleep) return;
    const now = this.ctx.currentTime;
    if (gap && this.last[type] && now - this.last[type] < gap) return;
    this.last[type] = now;
    switch (type) {
      case 'coin': { // arg = コンボ。だんだん 音が 高くなる
        const n = PENTA[Math.min(PENTA.length - 1, arg % 16)] + 84 + Math.floor(arg / 16) % 2 * 0;
        this.tone(mtof(n), 0.09, { type: 'square', vol: 0.045 });
        this.tone(mtof(n + 7), 0.14, { type: 'triangle', vol: 0.07, at: 0.035 });
        break;
      }
      case 'big': [0, 4, 7, 12].forEach((k, i) => this.tone(mtof(84 + k), 0.16, { type: 'triangle', vol: 0.12, at: i * 0.04 })); break;
      case 'mega': for (let i = 0; i < 14; i++) this.tone(mtof(72 + PENTA[i]), 0.2, { type: 'square', vol: 0.06, at: i * 0.035 }); this.hiss(0.6, 6000, 0.08, 0, 0.7, 'highpass'); break;
      case 'deposit': { // arg = 0〜1 の 大きさ
        const n = 8 + Math.round(arg * 10);
        for (let i = 0; i < n; i++) this.tone(mtof(88 + PENTA[i % 10]), 0.1, { type: 'square', vol: 0.04, at: i * 0.045 });
        this.tone(mtof(72), 0.25, { type: 'triangle', vol: 0.15, at: n * 0.045 });
        this.tone(mtof(84), 0.5, { type: 'triangle', vol: 0.12, at: n * 0.045 + 0.06 });
        this.hiss(0.08, 3000, 0.12, n * 0.045);
        break;
      }
      case 'kaching': this.hiss(0.05, 4000, 0.2); this.tone(2637, 0.3, { type: 'square', vol: 0.05, at: 0.04 }); this.tone(3136, 0.5, { type: 'square', vol: 0.05, at: 0.1 }); break;
      case 'tick': this.tone(1800 + Math.random() * 400, 0.025, { type: 'square', vol: 0.03 }); break;
      case 'buy': [72, 76, 79, 84, 88].forEach((m, i) => this.tone(mtof(m), 0.18, { type: 'triangle', vol: 0.16, at: i * 0.055 })); this.tone(mtof(96), 0.4, { type: 'sine', vol: 0.08, at: 0.28 }); break;
      case 'no': this.tone(330, 0.1, { type: 'triangle', vol: 0.12 }); this.tone(262, 0.16, { type: 'triangle', vol: 0.12, at: 0.09 }); break;
      case 'tap': this.tone(900, 0.05, { type: 'triangle', vol: 0.1 }); break;
      case 'spill': for (let i = 0; i < 6; i++) this.tone(mtof(90 - i * 2), 0.08, { type: 'square', vol: 0.04, at: i * 0.03 }); this.tone(880, 0.12, { type: 'square', vol: 0.05 }); this.tone(660, 0.16, { type: 'square', vol: 0.05, at: 0.12 }); break;
      case 'warp': for (let i = 0; i < 10; i++) this.tone(400 * Math.pow(2, i / 5), 0.15, { vol: 0.07, at: i * 0.03 }); break;
      case 'drum': for (let i = 0; i < 16; i++) this.hiss(0.06, 200, 0.12 + i * 0.012, i * 0.06, 1, 'lowpass'); break;
      case 'reveal': { // arg = レアリティ
        const base = [72, 74, 76, 79, 84][arg] || 72;
        [0, 4, 7, 12, 16].slice(0, 3 + Math.min(2, arg)).forEach((k, i) => this.tone(mtof(base + k), 0.5 + arg * 0.15, { type: 'triangle', vol: 0.14, at: i * 0.07 }));
        if (arg >= 2) this.hiss(0.8, 7000, 0.06, 0.1, 0.5, 'highpass');
        if (arg >= 3) for (let i = 0; i < 10; i++) this.tone(mtof(96 + PENTA[i]), 0.12, { type: 'sine', vol: 0.05, at: 0.3 + i * 0.05 });
        break;
      }
      case 'clunk': this.tone(90, 0.25, { type: 'square', vol: 0.12, slide: 0.6 }); this.hiss(0.12, 800, 0.2); break;
      case 'rumble': this.hiss(arg || 2, 110, 0.35, 0, 0.6, 'lowpass'); this.tone(50, arg || 2, { type: 'sawtooth', vol: 0.06, attack: 0.2 }); break;
      case 'dial': for (let i = 0; i < 12; i++) this.tone(1400 + (i % 3) * 200, 0.02, { type: 'square', vol: 0.04, at: i * 0.07 }); break;
      case 'fanfare': [[72, 0], [76, 0.14], [79, 0.28], [84, 0.46], [83, 0.62], [84, 0.76], [88, 0.94]].forEach(([m, a], i) => {
        this.tone(mtof(m), i === 6 ? 1.1 : 0.2, { type: 'square', vol: 0.06, at: a });
        this.tone(mtof(m), i === 6 ? 1.1 : 0.2, { type: 'triangle', vol: 0.13, at: a });
        this.tone(mtof(m - 24), 0.25, { type: 'triangle', vol: 0.1, at: a });
      }); break;
      case 'fever': for (let i = 0; i < 16; i++) this.tone(mtof(72 + PENTA[i]), 0.12, { type: 'square', vol: 0.05, at: i * 0.03 }); this.tone(mtof(96), 0.8, { type: 'triangle', vol: 0.12, at: 0.5 }); break;
      case 'digit': [0, 7, 12, 19].forEach((k, i) => this.tone(mtof(79 + k), 0.25, { type: 'triangle', vol: 0.13, at: i * 0.06 })); break;
      case 'boom': this.hiss(0.5, 300, 0.25, 0, 0.6, 'lowpass'); this.tone(80, 0.4, { type: 'sine', vol: 0.25, slide: 0.4 }); break;
      case 'pop': this.tone(500 + Math.random() * 300, 0.08, { type: 'sine', vol: 0.12, slide: 2 }); break;
    }
  }

  // ---------- BGM ----------
  startBgm() {
    if (!this.ctx || this.bgm) return;
    this.bgm = true; this.next = this.ctx.currentTime + 0.1; this.step = 0;
    if (!this.timer && !this.asleep) this.timer = setInterval(() => this.schedule(), 50);
  }
  stopBgm() { this.bgm = false; }
  schedule() {
    if (!this.bgm || !this.ctx || this.ctx.state !== 'running') return;
    const spb = 60 / (this.fever ? 150 : 118) / 4; // 16ぶ音符
    while (this.next < this.ctx.currentTime + 0.15) {
      this.note(this.step, this.next);
      this.next += spb; this.step++;
    }
  }
  note(st, t) {
    // C - Am - F - G の くりかえし（フィーバーは 1つ 上の キー）
    const prog = [[48, 0], [45, 1], [41, 0], [43, 2]];
    const bar = Math.floor(st / 16) % 4, s = st % 16;
    const key = this.fever ? 2 : 0;
    const [root, kind] = prog[bar];
    const triad = kind === 1 ? [0, 3, 7] : [0, 4, 7];
    const m = this.music;
    if (s % 4 === 0) this.toneAt(t, mtof(root + key - 12 + (s === 8 ? 7 : 0)), 0.22, 'triangle', 0.5, m);
    if (s % 2 === 0) { const k = triad[(s / 2) % 3] + (s >= 8 ? 12 : 0); this.toneAt(t, mtof(root + key + 12 + k), 0.12, 'square', 0.08, m); }
    // メロディ
    const mel = [[0, 4, 7, 9], [9, 7, 4, 2], [5, 4, 2, 0], [2, 4, 7, 11]][bar];
    if (s % 4 === 2) this.toneAt(t, mtof(root + key + 24 + mel[(s - 2) / 4]), 0.2, 'triangle', 0.22, m);
    // ハイハット
    if (s % 2 === 1 || this.fever) {
      const src = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
      src.buffer = this.noise; f.type = 'highpass'; f.frequency.value = 7000;
      g.gain.setValueAtTime(this.fever ? 0.12 : 0.07, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      src.connect(f); f.connect(g); g.connect(m); src.start(t); src.stop(t + 0.05);
    }
    if (s === 0 || s === 8) { // キック
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
      g.gain.setValueAtTime(0.6, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      o.connect(g); g.connect(m); o.start(t); o.stop(t + 0.16);
    }
  }
}
