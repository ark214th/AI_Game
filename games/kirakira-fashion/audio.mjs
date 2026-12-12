// こうかおん と BGM（Web Audio で つくる。おとの ファイルは つかわない）
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

// 8ぶおんぷ ひとつ ぶんの ならび。0 は やすみ。
const TRACKS = {
  dress: {
    bpm: 132,
    lead: [72, 0, 76, 79, 77, 76, 74, 0, 72, 0, 76, 79, 84, 0, 81, 79,
      77, 0, 81, 84, 83, 81, 79, 0, 76, 79, 77, 74, 72, 0, 0, 0,
      72, 0, 76, 79, 77, 76, 74, 0, 72, 0, 76, 79, 84, 0, 86, 84,
      81, 0, 84, 81, 79, 76, 77, 79, 76, 74, 72, 74, 72, 0, 0, 0],
    bass: [48, 0, 55, 0, 53, 0, 55, 0, 48, 0, 55, 0, 52, 0, 55, 0,
      53, 0, 57, 0, 55, 0, 59, 0, 48, 0, 55, 0, 48, 0, 52, 0],
    drum: 'h.h.h.h.',
    wave: 'square', vol: 0.07,
  },
  run: {
    bpm: 118,
    lead: [69, 0, 72, 0, 76, 0, 72, 76, 0, 0, 74, 0, 72, 0, 71, 0,
      65, 0, 69, 0, 72, 0, 69, 72, 0, 0, 74, 0, 76, 0, 0, 0,
      72, 0, 76, 0, 79, 0, 76, 79, 0, 0, 81, 0, 79, 0, 76, 0,
      74, 0, 71, 0, 67, 0, 71, 74, 0, 0, 76, 0, 74, 0, 0, 0],
    bass: [45, 45, 57, 45, 45, 57, 45, 57, 41, 41, 53, 41, 41, 53, 41, 53,
      48, 48, 60, 48, 48, 60, 48, 60, 43, 43, 55, 43, 43, 55, 47, 55],
    drum: 'k.hsk.hs',
    wave: 'triangle', vol: 0.11,
  },
};

export class Sound {
  constructor(on = true) { this.on = on; this.ctx = null; this.track = null; this.step = 0; this.next = 0; this.speed = 1; this.last = {}; this.timer = null; }

  unlock() {
    if (this.asleep) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.buses();
      const len = this.ctx.sampleRate * 1.2;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const b = this.ctx.createBuffer(1, 1, 22050), s = this.ctx.createBufferSource(); s.buffer = b; s.connect(this.ctx.destination); s.start(0);
      this.timer = setInterval(() => this.tick(), 40);
    }
    if (this.ctx.state !== 'running') this.ctx.resume();
  }

  setOn(on) { this.on = on; if (this.master) this.master.gain.setTargetAtTime(on ? 0.6 : 0, this.ctx.currentTime, 0.02); }

  buses() {
    this.master = this.ctx.createGain(); this.master.gain.value = this.on ? 0.6 : 0; this.master.connect(this.ctx.destination);
    this.sfx = this.ctx.createGain(); this.sfx.gain.value = 0.9; this.sfx.connect(this.master);
    this.music = this.ctx.createGain(); this.music.gain.value = 0.55; this.music.connect(this.master);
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
    this.next = this.ctx.currentTime + 0.08;
    if (!this.timer) this.timer = setInterval(() => this.tick(), 40);
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }

  tone(freq, dur, { type = 'sine', vol = 0.3, slide = 0, at = 0, dest = this.sfx, attack = 0.005, when } = {}) {
    if (!this.ctx || this.asleep) return;
    const t = when != null ? when : this.ctx.currentTime + at;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
  }

  hiss(dur, freq, vol, { at = 0, when, q = 1.2, type = 'bandpass', dest = this.sfx, attack = 0.01 } = {}) {
    if (!this.ctx || this.asleep) return;
    const t = when != null ? when : this.ctx.currentTime + at;
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }

  // ---------- BGM ----------
  bgm(name) {
    if (this.track === name) return;
    this.track = name; this.step = 0; this.speed = 1;
    if (this.ctx) this.next = this.ctx.currentTime + 0.08;
  }
  hurry(on) { this.speed = on ? 1.22 : 1; }
  tick() {
    if (!this.ctx || !this.track || !TRACKS[this.track]) return;
    const tr = TRACKS[this.track];
    const len = 60 / tr.bpm / 2 / this.speed;
    if (this.next < this.ctx.currentTime - 0.2) this.next = this.ctx.currentTime + 0.05;
    while (this.next < this.ctx.currentTime + 0.15) {
      const i = this.step, when = this.next, m = this.music;
      const n = tr.lead[i % tr.lead.length];
      if (n) { this.tone(mtof(n), len * 1.6, { type: tr.wave, vol: tr.vol, when, dest: m }); this.tone(mtof(n + 12), len * 0.8, { type: 'sine', vol: tr.vol * 0.35, when, dest: m }); }
      const b = tr.bass[i % tr.bass.length];
      if (b) this.tone(mtof(b), len * 1.3, { type: 'triangle', vol: 0.16, when, dest: m });
      const d = tr.drum[i % tr.drum.length];
      if (d === 'h') this.hiss(0.04, 8000, 0.04, { when, type: 'highpass', dest: m });
      if (d === 'k') { this.tone(140, 0.14, { type: 'sine', vol: 0.4, slide: 0.35, when, dest: m }); }
      if (d === 's') this.hiss(0.12, 2200, 0.12, { when, dest: m });
      this.step++; this.next += len;
    }
  }

  // ---------- こうかおん ----------
  play(type, gap = 0) {
    if (!this.ctx || !this.on || this.asleep) return;
    const now = this.ctx.currentTime;
    if (gap && this.last[type] && now - this.last[type] < gap) return;
    this.last[type] = now;
    const R = Math.random;
    switch (type) {
      case 'tap': this.tone(760, 0.07, { vol: 0.14 }); break;
      case 'tab': this.tone(620, 0.06, { type: 'triangle', vol: 0.14 }); this.tone(930, 0.06, { type: 'triangle', vol: 0.1, at: 0.04 }); break;
      case 'wear': this.tone(520 + R() * 80, 0.12, { type: 'triangle', vol: 0.2, slide: 1.9 }); this.hiss(0.1, 3000, 0.04); break;
      case 'color': this.tone(880 + R() * 300, 0.09, { type: 'sine', vol: 0.16, slide: 1.3 }); break;
      case 'match': [1319, 1568, 2093, 2637].forEach((f, i) => this.tone(f, 0.22, { vol: 0.1, at: i * 0.05 })); break;
      case 'clash': this.tone(300, 0.3, { type: 'triangle', vol: 0.16, slide: 0.6 }); this.tone(290, 0.3, { type: 'sine', vol: 0.1, slide: 0.62, at: 0.05 }); break;
      case 'off': this.tone(600, 0.1, { type: 'triangle', vol: 0.12, slide: 0.6 }); break;
      case 'lock': this.tone(330, 0.12, { type: 'square', vol: 0.06 }); break;
      case 'tick': this.tone(1200, 0.05, { type: 'square', vol: 0.06 }); break;
      case 'whistle': this.tone(2000, 0.5, { type: 'sine', vol: 0.18 }); this.tone(2080, 0.5, { type: 'sine', vol: 0.12 }); break;
      case 'go': [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.16, { type: 'square', vol: 0.07, at: i * 0.07 })); break;
      case 'drumroll': for (let i = 0; i < 22; i++) this.hiss(0.06, 1800, 0.06 + i * 0.004, { at: i * 0.065 }); this.tone(130, 0.3, { vol: 0.3, at: 1.45, slide: 0.5 }); this.hiss(0.4, 5000, 0.1, { at: 1.45 }); break;
      case 'card': this.tone(220, 0.08, { type: 'square', vol: 0.08 }); this.tone(660 + R() * 100, 0.18, { type: 'triangle', vol: 0.18, at: 0.05, slide: 1.5 }); break;
      case 'perfect': [1047, 1319, 1568].forEach((f, i) => this.tone(f, 0.2, { type: 'triangle', vol: 0.15, at: i * 0.04 })); this.shutter(); break;
      case 'good': [880, 1109].forEach((f, i) => this.tone(f, 0.16, { type: 'triangle', vol: 0.13, at: i * 0.05 })); break;
      case 'miss': this.tone(500, 0.12, { type: 'sine', vol: 0.08, slide: 0.8 }); break;
      case 'flash': this.shutter(); break;
      case 'cheer': this.hiss(1.4, 1400, 0.14, { q: 0.6, attack: 0.3 }); this.hiss(1.2, 2600, 0.08, { q: 0.8, attack: 0.25, at: 0.1 }); break;
      case 'fanfare': [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.4], [784, 0.62], [1047, 0.74]].forEach(([f, at]) => { this.tone(f, 0.3, { type: 'square', vol: 0.08, at }); this.tone(f / 2, 0.3, { type: 'triangle', vol: 0.12, at }); }); break;
      case 'nice': [659, 784, 988].forEach((f, i) => this.tone(f, 0.22, { type: 'triangle', vol: 0.13, at: i * 0.1 })); break;
      case 'gift': [1568, 1760, 2093, 2349, 2637].forEach((f, i) => this.tone(f, 0.3, { vol: 0.09, at: i * 0.07 })); break;
      case 'step': this.tone(180 + R() * 30, 0.05, { type: 'sine', vol: 0.12 }); break;
      case 'pop': this.tone(900 + R() * 400, 0.06, { type: 'sine', vol: 0.12, slide: 1.6 }); break;
    }
  }
  shutter() { this.hiss(0.03, 4000, 0.2); this.hiss(0.05, 2500, 0.12, { at: 0.05 }); }
}
