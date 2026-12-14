import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const source = fs.readFileSync(new URL("battle.js", import.meta.url), "utf8");
function setup() {
  let seed = 12345;
  const math = Object.create(Math);
  math.random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  return new Function(
    "Math",
    "sound",
    source +
      ";return {newRun,tick,upgrade,roll,spawnEnemy,need,dir,at,collect,attack}",
  )(math, () => {});
}
test("導火線は移動した道を古い順に爆破する", () => {
  let { newRun, tick, spawnEnemy } = setup(),
    g = newRun(0, 0, false);
  g.w[0] = 0;
  g.spawn = 100;
  g.sites = [];
  for (let i = 0; i < 76; i++) tick(g, 1 / 30, 1, 0);
  assert.ok(g.trail.length > 15);
  spawnEnemy(g, 0, { x: 10, y: 0 });
  for (let i = 0; i < 6; i++) tick(g, 1 / 30, 1, 0);
  assert.equal(g.kills, 1);
  assert.ok(g.trail[0].x > 10);
});
test("武器全種の進化条件と宝箱", () => {
  let { newRun, roll, upgrade, need } = setup();
  for (let i = 0; i < 10; i++) {
    let g = newRun(0, 0, true);
    g.w[i] = 5;
    assert.ok(!roll(g, true).includes(i));
    g.w[need[i]] = 1;
    assert.ok(!roll(g).includes(i));
    assert.equal(roll(g, true)[0], i);
    upgrade(g, i);
    assert.equal(g.w[i], 6);
  }
});
test("武器５種とお守り４種の上限を守る", () => {
  let { newRun, roll, upgrade } = setup(),
    g = newRun(1, 0, false);
  for (let i = 0; i < 60; i++) {
    let list = roll(g, i % 6 === 0);
    assert.equal(new Set(list).size, 3);
    assert.ok(!list.some((j) => [8, 9, 15].includes(j)));
    upgrade(g, list[0]);
  }
  assert.equal(g.w.slice(0, 10).filter(Boolean).length, 5);
  assert.equal(g.w.slice(10).filter(Boolean).length, 4);
});
test("時間切れ、無限モード、敗北", () => {
  let { newRun, tick } = setup(),
    g = newRun(0, 0, false);
  g.t = 479.99;
  tick(g, 0.02, 0, 0);
  assert.equal(g.result, "win");
  g = newRun(0, 2, true);
  g.t = 479.99;
  tick(g, 0.02, 0, 0);
  assert.ok(!g.result);
  g.hp = -1;
  tick(g, 0.02, 0, 0);
  assert.equal(g.result, "defeat");
});
test("８分間の通しプレイで４体のボスが出現し、通常難度で生還可能", () => {
  let { newRun, tick, roll, upgrade, dir, need } = setup(),
    g = newRun(0, 0, false);
  while (!g.result && g.t < 481) {
    let chest = g.sites.find((p) => p.id === 7);
    let a = chest ? dir(g, chest) : g.t * 0.5;
    tick(g, 1 / 30, Math.cos(a), Math.sin(a));
    if (g.choice) {
      let list = roll(g, g.choice === 7, g.choice === 4);
      upgrade(
        g,
        list.find((i) => g.w[i] === 5) ??
          list.find((i) => i === 0 || i === need[0]) ??
          list[0],
      );
      g.choice = 0;
      g.delay = 1.7;
    }
  }
  assert.equal(g.result, "win");
  assert.equal(g.seen.slice(4).filter(Boolean).length, 4);
  assert.ok(g.level >= 25);
});
test("神輿は輪に入った瞬間から攻撃力を40%上げ、離れた２秒後に解除", () => {
  const { newRun, tick, spawnEnemy } = setup();
  const g = newRun(0, 0, false);
  g.sites = [{ id: 6, x: 70, y: 0 }];
  g.spawn = 50;
  spawnEnemy(g, 4, { x: 150, y: 0 });
  const boss = g.en[0];
  tick(g, 0.02, 0, 0);
  assert.ok(Math.abs(boss.max - boss.h - 22 * 1.4) < 0.001);
  assert.equal(g.inShrine, true);
  g.sites[0].x = 300;
  for (let i = 0; i < 95; i++) tick(g, 0.02, 0, 0);
  assert.equal(g.inShrine, false);
  assert.ok(g.bonus > 0);
  for (let i = 0; i < 6; i++) tick(g, 0.02, 0, 0);
  assert.ok(g.bonus <= 0);
  assert.equal(g.sites[0].id, 6);
});
test("進化花火の追加弾が遠い出現地点を攻撃しない", () => {
  const { newRun, spawnEnemy, attack } = setup();
  const g = newRun(0, 0, true);
  g.w[0] = 6;
  spawnEnemy(g, 0, { x: 190, y: 0 });
  for (let i = 0; i < 30; i++) spawnEnemy(g, 0, { x: 550, y: i * 3 });
  attack(g, 0.02);
  assert.equal(g.kills, 1);
});
