import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const source = fs.readFileSync(new URL("battle.js", import.meta.url), "utf8");
function setup(seed = 12345) {
  const math = Object.create(Math);
  math.random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  return new Function(
    "Math",
    "sound",
    source +
      ";return {newRun,tick,upgrade,roll,spawnEnemy,need,dir,at,collect,attack,dist,pickupRange,spawnRate,openingWave}",
  )(math, () => {});
}
test("導火線は移動した道を古い順に爆破する", () => {
  let { newRun, tick, spawnEnemy } = setup(),
    g = newRun(0, 0, false);
  g.w[0] = 0;
  g.spawn = 100;
  g.sites = [];
  for (let i = 0; i < 58; i++) tick(g, 1 / 30, 1, 0);
  assert.ok(g.trail.length > 12);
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
  // Use the same initial formation as the game and double back for drops before auto pickup.
  const { newRun, tick, roll, upgrade, dir, need, dist, openingWave } =
    setup(427);
  const g = newRun(0, 0, false);
  openingWave(g);
  for (let frame = 0; !g.result && frame < 14430; frame++) {
    let a = g.t * (g.t < 60 ? 1.35 : 0.5);
    if (frame > 90 && frame % 170 < 90 && g.level < 7 && g.drops.length) {
      const nearest = g.drops.reduce((p, q) =>
        dist(g, q) < dist(g, p) ? q : p,
      );
      if (dist(g, nearest) < 270) a = dir(g, nearest);
    }
    const chest = g.sites.find((p) => p.id === 7);
    if (chest) a = dir(g, chest);
    tick(g, 1 / 30, Math.cos(a), Math.sin(a));
    if (g.choice) {
      const list = roll(g, g.choice === 7, g.choice === 4);
      upgrade(
        g,
        list.find((i) => g.w[i] === 5) ??
          list.find((i) => i === 0) ??
          list.find((i) => i === need[0]) ??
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
  assert.ok(Math.abs(boss.max - boss.h - 6 * 1.4) < 0.001);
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
test("Lv.3までは接触回収のみ、Lv.4から段階的に吸引。招き猫は例外", () => {
  const { newRun, collect, pickupRange } = setup();
  const g = newRun(0, 0, false);
  g.sites = [];
  g.drops = [
    { x: 24, y: 0, value: 1 },
    { x: 36, y: 0, value: 1 },
    { x: 320, y: 0, value: 2 },
  ];
  for (let lv = 1; lv <= 3; lv++) {
    g.level = lv;
    collect(g, 0.02);
    assert.equal(g.xp, 1);
    assert.equal(g.drops[0].x, 36);
  }
  g.mag = 3;
  for (let i = 0; i < 60; i++) collect(g, 1 / 60);
  assert.equal(g.xp, 4);
  for (const [lv, r] of [
    [4, 40],
    [7, 65],
    [10, 90],
    [15, 112],
  ]) {
    g.level = lv;
    assert.equal(pickupRange(g), r);
  }
  g.hero = 1;
  g.w[11] = 1;
  g.level = 3;
  assert.equal(pickupRange(g), 0);
  g.level = 4;
  assert.equal(pickupRange(g), 82);
});
test("初期武器では一撃で倒せず、導火線なら倒せる", () => {
  const { newRun, spawnEnemy, attack, tick } = setup();
  for (let hero = 0; hero < 3; hero++) {
    const g = newRun(hero, 0, false);
    g.spawn = 50;
    g.sites = [];
    spawnEnemy(g, 0, { x: 74, y: 0 });
    for (let i = 0; i < 15; i++) attack(g, 1 / 60);
    assert.equal(g.en[0].h, 3);
    g.trail = [{ x: 74, y: 0 }];
    g.ignite = 0;
    tick(g, 0.01, 0, 0);
    assert.equal(g.kills, 1);
  }
});
test("通常湧きは90秒で従来ペースに合流", () => {
  const { spawnRate } = setup();
  for (const [t, n] of [
    [0, 1.6],
    [15, 2.2],
    [30, 3],
    [60, 5],
    [90, 7.18],
    [300, 14.95],
  ])
    assert.ok(Math.abs(spawnRate(t) - n) < 0.001);
});
