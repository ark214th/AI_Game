// はなれた とき（ほかの ページ・ゲーム いちらん・ホーム・タブきりかえ）に おとが のこらない ことの テスト
// node --test で うごかす。AudioContext は にせものを つかう。
import test, { after } from 'node:test';
import assert from 'node:assert/strict';

class Param { constructor(v = 0) { this.value = v; } setValueAtTime(v) { this.value = v; } setTargetAtTime(v) { this.value = v; } exponentialRampToValueAtTime() {} linearRampToValueAtTime() {} cancelScheduledValues() {} }
class FakeNode {
  constructor(ctx, kind) { this.ctx = ctx; this.kind = kind; this.outs = new Set(); this.gain = new Param(1); this.frequency = new Param(440); this.detune = new Param(0); this.Q = new Param(1); }
  connect(n) { this.outs.add(n); return n; }
  disconnect() { this.outs.clear(); }
  start() { this.started = true; } stop() {}
}
class FakeContext {
  constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 8000; this.destination = new FakeNode(this, 'dest'); this.sources = []; }
  node(kind) { const n = new FakeNode(this, kind); if (kind !== 'gain' && kind !== 'filter') this.sources.push(n); return n; }
  createGain() { return this.node('gain'); }
  createBiquadFilter() { return this.node('filter'); }
  createDynamicsCompressor() { const n = this.node('filter'); for (const k of ['threshold', 'ratio', 'knee', 'attack', 'release']) n[k] = new Param(0); return n; }
  createOscillator() { return this.node('osc'); }
  createBufferSource() { return this.node('buffer'); }
  createBuffer(ch, len) { return { getChannelData: () => new Float32Array(len) }; }
  resume() { this.state = 'running'; return Promise.resolve(); }
  suspend() { this.state = 'suspended'; return Promise.resolve(); }
}
const reaches = (n, dest, seen = new Set()) => n === dest || (!seen.has(n) && (seen.add(n), [...n.outs].some(o => reaches(o, dest, seen))));
// iOS の ロックを とく ための むおんの 1おん（unlock で ならす）は かぞえない
const audible = ctx => ctx.sources.slice(1).filter(s => s.started && reaches(s, ctx.destination)).length;

// うごいて いる タイマーの かずを かぞえる
const live = new Set();
const realSet = globalThis.setInterval, realClear = globalThis.clearInterval;
globalThis.setInterval = (fn, ms) => { const id = realSet(fn, ms); live.add(id); return id; };
globalThis.clearInterval = id => { live.delete(id); realClear(id); };
globalThis.window = { AudioContext: FakeContext };
globalThis.AudioContext = FakeContext;

after(() => { for (const id of live) realClear(id); live.clear(); }); // しっぱい しても タイマーを のこさない

const { Sound } = await import('./audio.mjs');
const startMusic = s => s.startBgm();
const pump = s => { s.ctx.currentTime += 0.5; s.schedule(); };

test('はなれると BGM も よやく ずみの おとも きえて、タイマーも とまる', () => {
  const s = new Sound(true); s.on = true; s.unlock(); startMusic(s); pump(s);
  const ctx = s.ctx;
  assert.ok(audible(ctx) > 0, 'BGM が よやく されて いる');
  s.sleep();
  assert.equal(ctx.state, 'suspended');
  assert.equal(audible(ctx), 0, 'よやく ずみの おとが のこって いない');
  assert.equal(live.size, 0, 'タイマーが のこって いない');
  s.sleep(); // なんかい よんでも だいじょうぶ
  assert.equal(ctx.state, 'suspended');
  s.play('tap'); pump(s); s.unlock();
  assert.equal(audible(ctx), 0, 'はなれて いる あいだは ならない');
  assert.equal(ctx.state, 'suspended', 'タップの しょりが あとから はしっても さいかい しない');
  s.wake(); s.sleep();
});

test('もどると 1かい だけ さいかい して、ミュートの せってい も まもる', () => {
  const s = new Sound(true); s.on = true; s.unlock(); startMusic(s); pump(s);
  const ctx = s.ctx;
  s.sleep(); const before = audible(ctx);
  s.wake(); s.wake();
  assert.equal(ctx.state, 'running');
  assert.ok(live.size <= 1, 'タイマーは 1つ だけ');
  if (s.bgmTimer === undefined) for (let i = 0; i < 8; i++) pump(s); // やすみの おんぷ だけで おわらない よう すこし すすめる
  assert.ok(audible(ctx) > before, 'BGM が また ながれる');
  s.sleep();
  assert.equal(live.size, 0);

  const m = Object.assign(new Sound(), { on: false }); m.unlock(); m.sleep(); m.wake();
  assert.equal(m.master.gain.value, 0, 'ミュートの まま');
  m.sleep();
});
