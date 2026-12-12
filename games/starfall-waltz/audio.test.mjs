// 一覧や別のページへ移る・画面が裏に回るときに音が残らないことのテスト（node --test で動かす）
// AudioContext は偽物を使う。曲は時計ごと止めて戻ったら続きから鳴らし、効果音は予約ごと切り離す。
import test, { after } from 'node:test';
import assert from 'node:assert/strict';

class Param { constructor(v = 0) { this.value = v; } setValueAtTime(v) { this.value = v; } setTargetAtTime(v) { this.value = v; } exponentialRampToValueAtTime() {} linearRampToValueAtTime() {} cancelScheduledValues() {} }
const PARAMS = ['gain', 'frequency', 'detune', 'Q', 'threshold', 'ratio', 'knee', 'attack', 'release', 'delayTime', 'pan', 'playbackRate'];
class FakeNode {
  constructor(kind) { this.kind = kind; this.outs = new Set(); for (const k of PARAMS) this[k] = new Param(1); this.frequencyBinCount = 128; }
  connect(n) { this.outs.add(n); return n; }
  disconnect() { this.outs.clear(); }
  start() { this.started = true; } stop() {}
  setPeriodicWave() {} getByteFrequencyData() {}
}
class FakeContext {
  constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 4000; this.destination = new FakeNode('dest'); this.sources = []; }
  node(kind) { const n = new FakeNode(kind); if (kind === 'src') this.sources.push(n); return n; }
  createGain() { return this.node('gain'); } createBiquadFilter() { return this.node('fx'); } createDynamicsCompressor() { return this.node('fx'); }
  createConvolver() { return this.node('fx'); } createAnalyser() { return this.node('fx'); } createDelay() { return this.node('fx'); } createStereoPanner() { return this.node('fx'); }
  createOscillator() { return this.node('src'); } createBufferSource() { return this.node('src'); }
  createPeriodicWave() { return {}; }
  createBuffer(ch, len) { return { getChannelData: () => new Float32Array(len) }; }
  resume() { this.state = 'running'; return Promise.resolve(); }
  suspend() { this.state = 'suspended'; return Promise.resolve(); }
}
const reaches = (n, dest, seen = new Set()) => n === dest || (!seen.has(n) && (seen.add(n), [...n.outs].some(o => reaches(o, dest, seen))));
const audible = (ctx, list = ctx.sources) => list.filter(s => s.started && reaches(s, ctx.destination)).length;

const live = new Set();
const realSet = globalThis.setInterval, realClear = globalThis.clearInterval;
globalThis.setInterval = (fn, ms) => { const id = realSet(fn, ms); live.add(id); return id; };
globalThis.clearInterval = id => { live.delete(id); realClear(id); };
after(() => { for (const id of live) realClear(id); live.clear(); });
globalThis.window = globalThis;
globalThis.AudioContext = FakeContext;

const { Sound } = await import('./audio.mjs');
const pump = (s, n = 1) => { for (let i = 0; i < n; i++) { s.ctx.currentTime += 0.3; s.pump(); } };

test('離れると効果音は予約ごと消え、タイマーと AudioContext が止まる', () => {
  const s = new Sound(); s.init(); s.play('title'); pump(s, 4);
  const ctx = s.ctx, from = ctx.sources.length;
  s.sfx('pause');
  const sfx = ctx.sources.slice(from);
  assert.ok(audible(ctx, sfx) > 0, '効果音が予約されている');
  s.sleep();
  assert.equal(ctx.state, 'suspended');
  assert.equal(audible(ctx, sfx), 0, '予約済みの効果音が残っていない');
  assert.equal(live.size, 0, 'タイマーが残っていない');
  s.sleep();
  const n = ctx.sources.length;
  s.sfx('pause'); s.init(); s.unlock(); s.resume();
  assert.equal(ctx.sources.length, n, '離れている間は鳴らさない');
  assert.equal(ctx.state, 'suspended', 'タップの処理などが後から走っても再開しない');
  s.wake(); s.sleep();
});

test('戻ると1回だけ再開し、曲が続きから流れる', () => {
  const s = new Sound(); s.init(); s.play('title'); pump(s, 2);
  const ctx = s.ctx;
  s.sleep(); const before = ctx.sources.length;
  s.wake(); s.wake();
  assert.equal(ctx.state, 'running');
  assert.equal(live.size, 1, 'タイマーは1つだけ');
  pump(s, 6);
  assert.ok(audible(ctx, ctx.sources.slice(before)) > 0, '曲がまた流れる');
  s.sleep();
  assert.equal(live.size, 0);
});

test('一時停止中に離れて戻っても、一時停止のまま', () => {
  const s = new Sound(); s.init(); s.play('title');
  s.pause(); s.sleep(); s.wake();
  assert.equal(s.ctx.state, 'suspended', 'ゲームの一時停止は解除しない');
  s.resume();
  assert.equal(s.ctx.state, 'running');
  s.sleep();
});
