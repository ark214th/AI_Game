import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from './core.mjs';

test('大きな 数の よみかた', () => {
  assert.equal(C.fmt(0), '0');
  assert.equal(C.fmt(9999), '9999');
  assert.equal(C.fmt(10000), '1万');
  assert.equal(C.fmt(12345678), '1234万5678');
  assert.equal(C.fmt(123456789), '1億2345万');
  assert.equal(C.fmt(1e12), '1兆');
  assert.equal(C.fmt(1e68), '1無量大数');
  assert.equal(C.fmt(5e70), '500無量大数');
  assert.match(C.fmt(1e80), /無量大数$/);
  assert.equal(C.fmt(Infinity), C.fmt(C.MAX_MONEY));
  assert.equal(C.fmtShort(123456), '12.3万');
  assert.equal(C.fmtShort(999), '999');
  assert.equal(C.digits(0), 1);
  assert.equal(C.digits(9), 1);
  assert.equal(C.digits(10), 2);
  assert.equal(C.digits(1e8), 9);
  assert.equal(C.unitIndex(9999), 0);
  assert.equal(C.unitIndex(1e4), 1);
  assert.equal(C.unitIndex(1e8), 2);
});

test('へやと ねだんは すすむほど 大きくなる', () => {
  for (let i = 0; i < 40; i++) {
    assert.ok(C.coinBase(i + 1) > C.coinBase(i));
    assert.ok(C.doorCost(i + 1) > C.doorCost(i));
    assert.ok(C.roomInfo(i).title.length > 0);
  }
  assert.equal(C.roomInfo(C.LAST_ROOM + 1).deep, 1);
});

test('強化の ねだんと こうか', () => {
  for (const u of C.UPGRADES) {
    assert.ok(C.upgradeCost(u.id, 1) >= C.upgradeCost(u.id, 0));
    assert.ok(C.upgradeText(u.id, 0).length > 0);
    if (u.max) assert.ok(C.isMax(u.id, u.max));
  }
  assert.ok(C.stats.magnet(5) > C.stats.magnet(0));
  assert.ok(C.machineRate(1, 0, 0) > 0);
  assert.equal(C.machineRate(0, 3, 3), 0);
});

test('ガチャ：出る わりあい と レベルアップ', () => {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const cnt = [0, 0, 0, 0, 0];
  for (let i = 0; i < 20000; i++) cnt[C.ROBO[C.rollRobot(rnd)].r]++;
  assert.ok(cnt[0] > cnt[1] && cnt[1] > cnt[2] && cnt[2] > cnt[3] && cnt[3] > cnt[4]);
  assert.ok(cnt[4] > 0);
  const s = C.newSave();
  assert.deepEqual(C.addRobot(s, 'koro'), { isNew: true, lv: 1, maxed: false });
  assert.equal(C.addRobot(s, 'koro').lv, 2);
  s.robots.koro = C.ROBO_MAX_LV;
  assert.equal(C.addRobot(s, 'koro').maxed, true);
  s.robots.king = 1;
  assert.equal(C.team(s)[0], 'king');
  assert.equal(C.team(s).length, 1);
});

test('ほぞんデータを なおす', () => {
  const s = C.normalize({ money: 'x', room: -3, lv: { magnet: 999, value: 3 }, robots: { koro: 3, nazo: 1 } });
  assert.equal(s.money, 0);
  assert.equal(s.room, 0);
  assert.equal(s.lv.magnet, C.UPG.magnet.max);
  assert.equal(s.lv.value, 3);
  assert.deepEqual(s.robots, { koro: 3 });
  assert.deepEqual(C.normalize(null), C.newSave());
});

test('るすの あいだの お金', () => {
  const s = C.newSave();
  s.lv.machine = 3; s.seen = 1000;
  const o = C.offlineEarnings(s, 1000 + 3600 * 1000);
  assert.ok(o.money > 0);
  const o2 = C.offlineEarnings(s, 1000 + 100 * 3600 * 1000);
  assert.ok(Math.abs(o2.sec - 8 * 3600) < 1);
});

test('バランス：エンディングまで 10〜60分くらい、その先も すすめる', () => {
  let seed = 3;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const s = C.newSave();
  let t = 0, endT = 0;
  while (t < 3600 * 3 && s.room < 12) {
    C.addMoney(s, C.estimateIncome(s)); t++;
    const dc = C.doorCost(s.room);
    if (s.money >= dc) { s.money -= dc; if (s.room === C.LAST_ROOM) endT = t; s.room++; continue; }
    for (let k = 0; k < 5; k++) {
      let best = null, bc = Infinity;
      for (const u of C.UPGRADES) { if (C.isMax(u.id, s.lv[u.id])) continue; const c = C.upgradeCost(u.id, s.lv[u.id], s.room); if (c < bc) { bc = c; best = u.id; } }
      const cc = C.capsuleCost(s.room);
      if (cc * 1.5 < bc && s.pulls < C.stats.slots(s.lv.slots) * 3) { bc = cc; best = 'cap'; }
      if (bc > dc * 0.6 || s.money < bc) break;
      s.money -= bc;
      if (best === 'cap') { C.addRobot(s, C.rollRobot(rnd)); s.pulls++; } else s.lv[best]++;
    }
  }
  assert.ok(endT > 600 && endT < 3600, `エンディング ${endT}秒`);
  assert.ok(s.room >= 10, `3時間で へや ${s.room}`);
});

test('ロボは さいしょは よわく、ロボパワーで だんだん つよくなる', () => {
  const s = C.newSave();
  s.lv.magnet = 3; s.lv.bag = 3; s.lv.rain = 2;
  const human = C.estimateIncome(s);
  s.robots.koro = 1;
  const withRobo = C.estimateIncome(s);
  assert.ok((withRobo - human) / withRobo < 0.15, `さいしょの ロボの わりあい ${((withRobo - human) / withRobo).toFixed(2)}`);
  s.lv.robo = 6; s.robots.koro = 8;
  assert.ok(C.estimateIncome(s) > withRobo * 1.3);
  const a = C.roboStats('koro', 1), b = C.roboStats('koro', 5, 3);
  assert.ok(b.carry > a.carry && b.spd > a.spd && b.mul > a.mul);
  assert.ok(C.capsuleCost(0) > C.upgradeCost('magnet', 0, 0) * 10);
});
