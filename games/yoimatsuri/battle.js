const tau = Math.PI * 2,
  sin = Math.sin,
  cos = Math.cos,
  rand = (n) => Math.random() * n,
  pick = (a) => a[Math.floor(rand(a.length))],
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  at = (a, r, t) => ({ x: a.x + r * cos(t), y: a.y + r * sin(t) }),
  dir = (a, b) => Math.atan2(b.y - a.y, b.x - a.x),
  limit = (n, l, h) => Math.max(l, Math.min(n, h)),
  clock = (t) =>
    Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
const heroes = ["こはく", "すずね", "こまち"],
  roles = ["花火師", "巫女", "猫又"],
  traits = [
    "爆発範囲 ＋25%",
    "Lv.4から吸引 ＋60%",
    "移動速度 ＋15%・長い導火線",
  ];
const names = [
  "牡丹花火",
  "御札",
  "猫火",
  "風車",
  "雷太鼓",
  "金魚",
  "雪結晶",
  "狛犬",
  "三日月",
  "線香花火",
  "火薬袋",
  "鈴守",
  "風守",
  "雷守",
  "水守",
  "月守",
];
const detail = [
  "敵の群れで大爆発",
  "近い敵を追う霊符",
  "炎が周囲を旋回",
  "往復して敵を貫く",
  "敵を伝う連鎖雷",
  "水流を残して泳ぐ",
  "周囲の敵を凍結",
  "敵に飛びかかる相棒",
  "周囲を斬り払う",
  "近くの敵に連射",
  "威力 ＋15%",
  "Lv.4から吸引 ＋45%",
  "移動速度 ＋10%",
  "攻撃速度 ＋12%",
  "毎秒 0.35 回復",
  "最大体力 ＋25",
];
const evo = [
    "千輪大花火",
    "百八封印",
    "九尾炎舞",
    "大旋風",
    "雷神降臨",
    "龍神昇華",
    "雪女の吐息",
    "阿吽の守護神",
    "満月乱舞",
    "不知火",
  ],
  need = [10, 11, 12, 12, 13, 14, 14, 11, 15, 10],
  pair = [6, 7, 3, 2, 5, 4, 0, 1],
  combo = [
    "氷砕の破片",
    "御札を追う狛犬",
    "火炎旋風",
    "火炎旋風",
    "水流に感電",
    "水流に感電",
    "氷砕の破片",
    "御札を追う狛犬",
  ];
const monsters = [
    "煤ぼうず",
    "化け提灯",
    "一反木綿",
    "青鬼",
    "大狸",
    "雷獣",
    "大天狗",
    "夜叉",
  ],
  shops = [
    "たこ焼き",
    "招き猫",
    "祭り太鼓",
    "おみくじ",
    "賽銭箱",
    "花火筒",
    "神輿",
    "宝箱",
  ];
const waves = [
  [0, "宵宮神社", "指で移動  •  歩いた跡が爆発！"],
  [30, "提灯行列", "赤い提灯が集まってくる"],
  [60, "一反木綿", "横切る隊列の隙間へ"],
  [90, "大狸", "倒すと宝箱を落とす"],
  [120, "百鬼夜行", "導火線で群れを囲もう"],
  [180, "夕立", "赤い円に落雷！"],
  [210, "雷獣", "突進の予兆に注意"],
  [240, "千客万来", "経験値が２倍！"],
  [270, "宵の追跡者", "左右から妖怪が迫る"],
  [300, "鬼の軍勢", "青鬼の壁を突き破れ"],
  [360, "大天狗", "吹き飛ばしに注意"],
  [390, "祭り囃子", "最後の進化を狙おう"],
  [420, "夜叉降臨", "生き残れば勝利！"],
  [450, "最後の百鬼夜行", "あと30秒！"],
];
function newRun(hero, mode, unlocked) {
  let g = {
    hero,
    mode,
    unlocked,
    x: 0,
    y: 0,
    t: 0,
    level: 1,
    xp: 0,
    next: 5,
    hp: 100,
    max: 100,
    kills: 0,
    gold: 0,
    fever: 0,
    gauge: 0,
    hurt: 0,
    w: Array(16).fill(0),
    cd: Array(10).fill(0),
    en: [],
    drops: [],
    trail: [],
    shots: [],
    fx: [],
    danger: [],
    sites: [],
    wave: 0,
    spawn: 0,
    line: 60,
    rain: 180,
    cord: 0,
    ignite: 2,
    fusePeriod: 2,
    burst: 0,
    step: 0,
    facing: 1,
    shake: 0,
    seen: [],
    notice: "",
    until: 0,
    delay: 0,
    mag: 0,
    wind: 0,
    reroll: 3,
    bonus: 0,
  };
  g.w[hero] = 1;
  for (let i = 0; i < 7; i++)
    g.sites.push({ ...at(g, i === 0 ? 305 : 390 + i * 57, i * 2.4), id: i });
  return g;
}
function openingWave(g) {
  for (let i = 0; i < 11; i++)
    spawnEnemy(g, 0, at(g, 152 + rand(196), (i * tau) / 11));
}
function tell(g, title, sub = "", time = 2.4) {
  g.notice = title;
  g.sub = sub;
  g.until = g.t + time;
}
function effect(g, id, p, r, color, life = 0.35, extra = {}) {
  g.fx.push({ id, x: p.x, y: p.y, r, color, life, left: life, ...extra });
}
function upgrade(g, i) {
  if (i === 16) {
    g.hp = Math.min(g.max, g.hp + 35);
    return;
  }
  if (i === 17) {
    g.gold += 12;
    return;
  }
  if (i === 18) {
    g.mag = 3;
    return;
  }
  if (i === 15) {
    g.max += 25;
    g.hp += 25;
  }
  g.w[i]++;
  if (g.w[i] === 6) {
    g.shake = 7;
    effect(g, "boom", g, 260, "#ffc65a", 0.9);
  }
}
function roll(g, chest = false, shrine = false) {
  let usable = [],
    fav = [],
    a = g.w.slice(0, 10).filter(Boolean).length,
    b = g.w.slice(10).filter(Boolean).length;
  for (let i = 0; i < 16; i++) {
    let n = g.w[i];
    if (chest && n === 5 && i < 10 && g.w[need[i]]) fav.push(i);
    if (shrine && i < 10) continue;
    if (
      n >= (i < 10 ? 5 : 3) ||
      (!n && (i < 10 ? a >= 5 : b >= 4)) ||
      (!g.unlocked && [8, 9, 15].includes(i))
    )
      continue;
    let weight = n ? 4 : 2;
    if (!n && need.some((v, k) => v === i && g.w[k] >= 3)) weight += 7;
    usable.push({ i, k: Math.random() ** (1 / weight) });
  }
  return [
    ...fav,
    ...usable.sort((a, b) => b.k - a.k).map((v) => v.i),
    16,
    17,
    18,
  ].slice(0, 3);
}
function spawnEnemy(g, i, p = at(g, 610, rand(tau)), vx = 0) {
  let boss = i >= 4,
    h =
      (boss
        ? [970, 2400, 4900, 8400][i - 4]
        : [9, 15, 14, 42][i] * (1 + g.t / 112 + Math.max(0, g.t - 290) / 120)) *
      (g.mode === 1 ? 1.4 : 1);
  let e = {
    ...p,
    i,
    h,
    max: h,
    boss,
    r: boss ? 32 : i === 3 ? 19 : 12,
    v: (boss ? 49 : [36, 57, 124, 34][i] + g.t * 0.084) * (1 + rand(0.25)),
    vx,
    phase: rand(tau),
    hit: 0,
    ice: 0,
    wet: 0,
    mark: 0,
    act: g.t + 2,
    dash: 0,
    kx: 0,
    ky: 0,
  };
  g.en.push(e);
  g.seen[i] = true;
}
function hit(g, e, d, k = 0) {
  if (e.h <= 0) return;
  e.h -= d * (1 + 0.15 * g.w[10]) * (g.bonus > 0 ? 1.4 : 1);
  e.hit = 0.105;
  if (k && !e.boss) {
    let a = dir(g, e);
    e.kx = k * cos(a);
    e.ky = k * sin(a);
  }
  if (e.h > 0) return;
  g.kills++;
  g.gauge += g.fever > 0 ? 0 : e.boss ? 30 : 1;
  if (g.fx.length < 160 || e.boss)
    effect(
      g,
      "spark",
      e,
      e.boss ? 100 : 26,
      e.boss ? "#ffc756" : "#f2bdff",
      0.26,
    );
  let value =
    (e.boss ? 32 : e.i === 3 ? 3 : 1) * (g.t >= 240 && g.t < 270 ? 2 : 1);
  if (g.drops.length >= 300) {
    let old = g.drops.shift();
    if (old.pull) g.xp += old.value;
    else value += old.value;
  }
  g.drops.push({ x: e.x, y: e.y, value });
  if (e.boss) {
    g.sites.push({ x: e.x, y: e.y, id: 7 });
    g.gold += 20;
    g.shake = 6;
    sound("boss");
    if (e.i === 7) g.yasha = true;
    tell(g, "宝箱 出現", "金色の宝箱を拾おう");
  }
}
function area(g, p, r, d, k = 50, ice = false) {
  for (let e of g.en)
    if (Math.abs(e.x - p.x) < r + e.r && dist(e, p) < r + e.r) {
      if (ice) e.ice = g.t + (e.boss ? 0.38 : 1.55);
      hit(g, e, d, k);
    }
}
function boom(g, p, r, d, c = "#ff964d", tier = 0) {
  r *= g.hero === 0 ? 1.25 : 1;
  effect(g, "boom", p, r, c, tier ? 0.22 + 0.045 * tier : 0.43, { tier });
  if (g.w[6] && g.w[0])
    for (let e of g.en)
      if (e.h > 0 && e.ice > g.t && dist(e, p) < r + e.r) {
        e.ice = 0;
        effect(g, "spark", e, 78, "#aefaff");
        area(g, e, 78, 18, 75);
      }
  area(g, p, r, d, 92);
  sound("pop", tier);
}
function shoot(g, i, p, a, v, life, r, d) {
  g.shots.push({
    x: p.x,
    y: p.y,
    i,
    a,
    v,
    life,
    r,
    d,
    age: 0,
    last: new Map(),
  });
}
// Weapon level determines the range even when a second weapon is already strong.
const starterRange = [0, 150, 180, 210, 255, 280, 280];
const fireworkDamage = [0, 6, 8, 12, 30, 50, 57];
const fireworkRadius = [0, 32, 36, 43, 60, 73, 94];
const charmCount = [0, 1, 1, 2, 5, 6, 12];
function attack(g, dt) {
  let near = null,
    min = 280;
  for (let e of g.en) {
    let d = dist(g, e);
    if (d < min && e.h > 0) {
      near = e;
      min = d;
    }
  }
  for (let i = 0; i < 10; i++) {
    let n = g.w[i];
    if (!n) continue;
    let max = n === 6,
      a = near ? dir(g, near) : 0;
    g.cd[i] -= dt * (1 + g.w[13] * 0.12) * (g.fever > 0 ? 2 : 1);
    if (g.cd[i] > 0 || !near || (i === 9 && min > 200)) continue;
    if (i < 3 && min > starterRange[n]) continue;
    g.cd[i] =
      [1.05, 0.64, 0.24, 1.42, 1.56, 1.5, 3.5, 1.05, 1.35, 0.14][i] *
      (1 - 0.055 * n);
    if (i === 0 && n < 4) g.cd[i] = [0, 1.3, 1.14, 1][n];
    if (i === 1 && g.hero === 1) sound("spell", n);
    switch (i) {
      case 0: {
        const targets = g.en.filter(
          (e) => e.h > 0 && dist(g, e) <= (n >= 5 ? 295 : starterRange[n]),
        );
        if (!targets.length) break;
        for (let j = 0; j < (max ? 4 : n >= 4 ? 2 : 1); j++) {
          // Keep fireworks in the fight instead of clearing the spawning ring.
          let target = j ? pick(targets) : near;
          effect(g, "line", g, Math.min(3, n), "#ffcc62", 0.16, {
            to: { x: target.x, y: target.y },
          });
          boom(
            g,
            target,
            fireworkRadius[n],
            fireworkDamage[n],
            n < 3 ? "#ff825c" : ["#ffc154", "#ff7197", "#68ecff", "#db8aff"][j],
            n,
          );
        }
        break;
      }
      case 1:
        for (let j = 0; j < charmCount[n]; j++)
          shoot(
            g,
            i,
            g,
            a + j * 2.4,
            410,
            1.02,
            10,
            n <= 3 ? fireworkDamage[n] : 10 + 4 * n,
          );
        break;
      case 2: {
        // Sample spinning flames every step so an enemy cannot slip through between hits.
        const interval =
          g.cd[i] / ((1 + g.w[13] * 0.12) * (g.fever > 0 ? 2 : 1));
        g.cd[i] = 0;
        const flames = orbs(g);
        for (const e of g.en) {
          if (
            e.orbUntil > g.t ||
            Math.abs(e.x - g.x) > 145 ||
            Math.abs(e.y - g.y) > 145
          )
            continue;
          if (flames.some((p) => dist(e, p) < e.r + (max ? 34 : 20))) {
            hit(g, e, n <= 3 ? fireworkDamage[n] : 11 + 5 * n, 35);
            e.orbUntil = g.t + interval;
          }
        }
        break;
      }
      case 3:
        for (let j = 0; j < (max ? 8 : Math.ceil(n / 2)); j++)
          shoot(g, i, g, a + j * 2.4, 350, 1.45, g.w[2] ? 44 : 25, 13 + 6 * n);
        break;
      case 4: {
        let p = g;
        for (let j = 0; j < (max ? 18 : 2 + n); j++) {
          let t = null,
            b = 164;
          for (let e of g.en)
            if (e.h > 0 && e.zap !== g.t && dist(e, p) < b) {
              t = e;
              b = dist(e, p);
            }
          if (!t) break;
          t.zap = g.t;
          effect(g, "bolt", p, 4, "#a5efff", 0.26, { to: { x: t.x, y: t.y } });
          hit(g, t, 19 + 9 * n);
          if (t.wet > g.t) {
            area(g, t, 105, 24);
            effect(g, "ring", t, 105, "#7cfaff");
          }
          p = t;
        }
        break;
      }
      case 5:
        for (let j = 0; j < (n >= 3 ? 3 : 1); j++)
          shoot(g, i, g, a + j * 2.1, 260, 1.38, max ? 54 : 23, 10 + n * 6);
        break;
      case 6: {
        let r = max ? 330 : 125 + 27 * n;
        area(g, g, r, n * 6, 0, true);
        effect(g, "snow", g, r, "#99efff", 0.7);
        break;
      }
      case 7:
        for (let j = 0; j < (max ? 2 : 1); j++) {
          let t =
            g.en.find((e) => e.h > 0 && e.mark > g.t) ||
            (j ? pick(g.en) : near);
          shoot(
            g,
            i,
            g,
            dir(g, t),
            410,
            1.75,
            28,
            21 + n * 8 + (t.mark > g.t ? 30 : 0),
          );
        }
        break;
      case 8: {
        let r = max ? 270 : 86 + 14 * n;
        effect(g, "slash", g, r, "#fff1b5");
        area(g, g, r, 21 + n * 8, 135);
        break;
      }
      case 9:
        for (let j = 0; j < (max ? 8 : 1); j++)
          shoot(g, i, g, a + (j * tau) / 8, 510, 0.41, 8, 4 + 3 * n);
        break;
    }
  }
  for (let s of g.shots) {
    s.age += dt;
    if (s.i === 1 && near) {
      let t = s.target;
      if (!t || t.h <= 0) s.target = t = near;
      let a = dir(s, t);
      s.a += Math.atan2(sin(a - s.a), cos(a - s.a)) * Math.min(1, dt * 12);
    }
    if ((s.i === 3 || s.i === 7) && s.age > s.life * 0.46) s.a = dir(s, g);
    if (s.i === 5) s.a += sin(s.age * 8) * dt * 2;
    s.x += cos(s.a) * s.v * dt;
    s.y += sin(s.a) * s.v * dt;
    if (s.i === 5 && Math.floor(s.age * 8) !== s.tail) {
      s.tail = Math.floor(s.age * 8);
      effect(g, "water", s, 37, "#41bfff", 1.3);
    }
    for (let e of g.en)
      if (
        e.h > 0 &&
        Math.abs(e.x - s.x) < s.r + e.r &&
        dist(s, e) < s.r + e.r &&
        (s.last.get(e) || 0) <= g.t
      ) {
        s.last.set(e, g.t + 0.45);
        if (s.i === 1) e.mark = g.t + 2;
        if (s.i === 5) e.wet = g.t + 2;
        hit(g, e, s.d, 40);
        if ((s.i === 1 && g.w[1] < 6) || s.i === 9) {
          s.age = s.life;
          break;
        }
      }
  }
  g.shots = g.shots.filter((s) => s.age < s.life);
}
function orbs(g) {
  let n = g.w[2],
    count = n === 6 ? 9 : n + 1;
  return Array.from({ length: count }, (_, i) =>
    at(g, 74 + 8 * sin(g.t * 4), (i * tau) / count + g.t * 3.8),
  );
}
function hurt(g, d) {
  if (g.hurt > 0) return;
  g.hp -= d;
  g.hurt = 0.95;
  g.shake = 7;
  sound("hurt");
}
function spawnRate(t) {
  if (t < 15) return 1.6 + t * 0.04;
  if (t < 30) return 2.2 + ((t - 15) * 0.8) / 15;
  if (t < 60) return 3 + (t - 30) / 15;
  if (t < 90) return 5 + ((t - 60) * 2.18) / 30;
  return 3.85 + t * 0.037 + Math.max(0, t - 300) * 0.04;
}
function horde(g, dt) {
  let t = g.t;
  if (t >= 46 && t >= (g.wall || 0) && g.en.length < 320) {
    // Concentric waves leave an opening the player can steer through.
    let gap = rand(tau),
      count = t >= 450 ? 88 : t >= 300 ? 64 : t >= 120 ? 42 : 25;
    for (let j = 0; j < count; j++)
      if (j > count * 0.09)
        spawnEnemy(
          g,
          t >= 300 && j % 3 === 0 ? 3 : j % 2,
          at(g, 560, gap + (j * tau) / count),
        );
    g.wall = t + (t >= 420 ? 9 : t >= 300 ? 15 : 20);
  }
  if (t >= 480 && g.mode === 2 && t >= (g.extra || 0)) {
    spawnEnemy(g, 4 + Math.floor(rand(4)));
    g.extra = t + 24;
  }
  if (g.wave < waves.length && t >= waves[g.wave][0]) {
    let [sec, title, sub] = waves[g.wave++];
    tell(g, title, sub, sec ? 2.6 : 4);
    let id = [90, 210, 360, 420].indexOf(sec);
    if (id >= 0) {
      spawnEnemy(g, 4 + id, at(g, 330, rand(tau)));
      sound("boss");
    }
  }
  if (t >= g.line) {
    let side = pick([1, -1]),
      gap = Math.floor(rand(9)) - 4;
    for (let j = -6; j <= 6; j++)
      if (Math.abs(j - gap) > 1)
        spawnEnemy(
          g,
          2,
          { x: g.x - side * 680, y: g.y + j * 54 },
          side * (140 + t * 0.18),
        );
    if (t >= 270) {
      for (let j = -5; j <= 5; j++)
        if (Math.abs(j + gap) > 1)
          spawnEnemy(
            g,
            2,
            { x: g.x + side * 730, y: g.y + j * 54 },
            -side * (140 + t * 0.18),
          );
    }
    g.line += t < 120 ? 15 : t < 300 ? 22 : 10;
  }
  if (t >= g.rain && (t < 240 || t > 390)) {
    for (let j = 0; j < (t < 240 ? 3 : 5); j++)
      g.danger.push({
        ...at(g, j ? rand(260) : 0, rand(tau)),
        r: 54,
        end: t + 1.45,
      });
    g.rain = t + (t < 240 ? 4.3 : 2.9);
  }
  g.spawn -= dt;
  let party = t >= 240 && t < 270;
  if (g.spawn <= 0) {
    g.spawn = 1 / ((party ? 25 : spawnRate(t)) * (g.mode === 1 ? 1.22 : 1));
    if (g.en.length < 340)
      spawnEnemy(
        g,
        party || t < 30
          ? 0
          : t >= 90 && rand(1) < (t >= 300 ? 0.34 : 0.105)
            ? 3
            : rand(1) < 0.48
              ? 1
              : 0,
        at(g, t < 5 ? rand(180) + 300 : 545, rand(tau)),
      );
  }
  let bins = new Map();
  for (let e of g.en) {
    if (e.h <= 0) continue;
    let a = dir(e, g),
      d = dist(e, g);
    if (d > 880 && !e.vx)
      Object.assign(e, at(g, e.boss ? 455 : 610, a + rand(2) - 1));
    if (e.vx && (g.x - e.x) * Math.sign(e.vx) < -750) {
      e.h = 0;
      continue;
    }
    e.hit -= dt;
    if (e.boss && t > e.act) {
      let charge = e.i === 5 || (e.i === 7 && Math.random() < 0.5);
      if (charge) {
        e.aim = a;
        e.dash = t + 1.65;
        g.danger.push({ x: e.x, y: e.y, a, r: 420, end: t + 1 });
      } else {
        if (e.i === 6) g.wind = 1.5;
        for (let j = 0; j < (e.i === 7 ? 9 : 4); j++)
          g.danger.push({
            ...at(g, j ? rand(200) + 48 : 0, rand(tau)),
            r: 63,
            end: t + 1.55,
          });
      }
      e.act = t + (e.i === 7 ? 2.85 : 4.5);
    }
    let v = e.v * (e.ice > t ? 0 : e.wet > t ? 0.54 : 1);
    if (e.dash > t) {
      v = e.dash - t > 0.65 ? 0 : 645;
      a = e.aim;
    }
    e.x += ((e.vx ? (e.ice > t ? 0 : e.vx) : v * cos(a)) + e.kx) * dt;
    e.y += ((e.vx ? 0 : v * sin(a)) + e.ky) * dt;
    e.kx *= 1 - dt * 9;
    e.ky *= 1 - dt * 9;
    if (!e.vx && !e.boss) {
      let key = Math.floor(e.x / 40) + 65536 * Math.floor(e.y / 40);
      for (let k of [key, key - 1, key + 1, key - 65536, key + 65536]) {
        let other = bins.get(k);
        if (!other) continue;
        let dx = e.x - other.x,
          dy = e.y - other.y,
          l = Math.sqrt(dx * dx + dy * dy) || 0.1,
          f = (Math.max(0, e.r + other.r - l) * dt * 6) / l;
        e.x += dx * f;
        e.y += dy * f;
        other.x -= dx * f;
        other.y -= dy * f;
      }
      bins.set(key, e);
    }
    if (dist(e, g) < e.r + 10 && e.ice <= t)
      hurt(
        g,
        e.boss
          ? 22
          : e.i === 3
            ? 16
            : g.mode === 1
              ? 10
              : Math.round(6 + 4 * limit((t - 30) / 60, 0, 1)),
      );
  }
  g.danger = g.danger.filter((p) => {
    if (p.end > t) return true;
    if (p.a === undefined) {
      effect(g, "bolt", { x: p.x - 40, y: p.y - 520 }, 7, "#ff91cc", 0.33, {
        to: p,
      });
      effect(g, "ring", p, p.r, "#ff4964");
      if (dist(p, g) < p.r + 8) hurt(g, 17);
    }
    return false;
  });
}
const shrineRadius = 135;
function moveShrine(g, dt) {
  const p = g.sites.find((p) => p.id === 6);
  if (!p) return;
  p.x += dt * 62;
  p.y += sin(g.t) * dt * 27;
  const inside = dist(g, p) <= shrineRadius;
  if (inside) {
    if (!g.inShrine) {
      g.shrineEntry = g.t;
      if (g.bonus <= 0) {
        sound("shrine");
        effect(g, "ring", g, 103, "#ffdf74", 0.42);
      }
    }
    g.bonus = 2;
  }
  g.inShrine = inside;
}
function pickupRange(g) {
  const base =
    g.level < 4
      ? 0
      : g.level < 7
        ? 40
        : g.level < 10
          ? 65
          : g.level < 15
            ? 90
            : 112;
  return base * (1 + 0.45 * g.w[11] + (g.hero === 1 ? 0.6 : 0));
}
function collect(g, dt) {
  const reach = pickupRange(g);
  g.drops = g.drops.filter((p) => {
    let d = dist(g, p);
    if (d <= 26) {
      g.xp += p.value;
      sound("coin");
      return false;
    }
    if (g.mag > 0 || d < reach) p.pull = true;
    if (p.pull) {
      let speed = Math.max(470, d * 4);
      if (d < speed * dt + 12) {
        g.xp += p.value;
        sound("coin");
        return false;
      }
      Object.assign(p, at(p, speed * dt, dir(p, g)));
    }
    return true;
  });
  for (let p of g.sites) {
    if (p.cool > g.t) continue;
    let d = dist(g, p);
    if (d > 1150 && p.id !== 7) {
      Object.assign(p, at(g, 550 + rand(260), rand(tau)));
      continue;
    }
    if (p.id === 6) continue;
    if (d > 48) {
      p.wait = 0;
      continue;
    }
    if (p.id === 4 && (p.wait = (p.wait || 0) + dt) < 1.3) continue;
    let msg = [
      "体力 ＋35",
      "経験値を一括回収",
      "周囲を吹き飛ばした",
      "大吉！ 祭りゲージ満タン",
      "お守りを選択",
      "特大花火！",
      "",
      "",
    ][p.id];
    switch (p.id) {
      case 0:
        upgrade(g, 16);
        break;
      case 1:
        g.mag = 3;
        break;
      case 2:
        area(g, g, 340, 50, 650);
        effect(g, "ring", g, 340, "#ffd39b", 0.6);
        break;
      case 3:
        if (rand(1) < 0.55) g.gauge = 999;
        else {
          g.gold += 15;
          msg = "吉！ 祭りコイン ＋15";
        }
        break;
      case 4:
      case 7:
        g.choice = p.id;
        break;
      case 5:
        boom(g, g, 374, 220);
        break;
    }
    sound("pick");
    tell(g, shops[p.id], msg, 1.5);
    if (p.id === 7) p.used = true;
    else {
      p.cool = g.t + 18;
      Object.assign(p, at(g, 500 + rand(300), rand(tau)));
    }
    if (g.choice) break;
  }
  g.sites = g.sites.filter((p) => !p.used);
}
function tick(g, dt, x, y) {
  g.t += dt;
  g.hurt -= dt;
  g.shake = Math.max(0, g.shake - dt * 28);
  g.wind -= dt;
  g.bonus -= dt;
  g.mag -= dt;
  g.fever -= dt;
  g.delay -= dt;
  g.hp = Math.min(g.max, g.hp + dt * g.w[14] * 0.35);
  let speed = (177 + g.w[12] * 17.7) * (g.hero === 2 ? 1.15 : 1);
  if (x || y) {
    g.step += dt * 15;
    if (x) g.facing = Math.sign(x);
  }
  g.x += (x * speed + (g.wind > 0 ? 110 : 0)) * dt;
  g.y += y * speed * dt;
  g.fx = g.fx.filter((f) => (f.left -= dt) > 0);
  for (let f of g.fx)
    if (f.id === "water")
      for (let e of g.en)
        if (Math.abs(e.x - f.x) < 48 && dist(e, f) < 48) e.wet = g.t + 1;
  moveShrine(g, dt);
  horde(g, dt);
  g.en = g.en.filter((e) => e.h > 0);
  let last = g.trail.at(-1);
  if (!last || dist(last, g) > 18) g.trail.push({ x: g.x, y: g.y });
  g.ignite -= dt;
  g.cord -= dt;
  if (g.ignite <= 0) {
    g.burst = g.trail.length;
    g.fusePeriod =
      2.2 + 0.4 * limit((g.t - 60) / 30, 0, 1) + (g.hero === 2 ? 0.6 : 0);
    g.ignite = g.fusePeriod;
  }
  if ((g.burst > 0 || g.fever > 0) && g.cord <= 0 && g.trail.length) {
    let p = g.trail.shift();
    g.burst = Math.max(0, g.burst - 1);
    g.cord = 0.04;
    boom(
      g,
      p,
      g.fever > 0 ? 70 : 60 - 12 * limit((g.t - 60) / 30, 0, 1),
      15 + g.level * 0.84,
      "#ff8448",
    );
  }
  attack(g, dt);
  g.en = g.en.filter((e) => e.h > 0);
  if (g.gauge >= feverGoal(g) && g.fever <= 0) {
    g.gauge = 0;
    g.fever = 8;
    sound("fever");
    tell(g, "祭りフィーバー", "連射２倍  •  導火線に即着火", 1.6);
    g.mag = 8;
  }
  if (g.hp <= 0) {
    g.result = "defeat";
    return;
  }
  if (g.t >= 480 && g.mode !== 2) {
    g.result = "win";
    return;
  }
  collect(g, dt);
  if (!g.choice && g.delay <= 0 && g.xp >= g.next) {
    g.level++;
    g.xp -= g.next;
    g.next = Math.round(
      4 +
        g.level * 2.65 +
        g.level * g.level * 0.53 +
        Math.max(0, g.level - 32) * 110,
    );
    g.choice = 1;
  }
}
function feverGoal(g) {
  return Math.floor(87 + g.t * 0.56);
}
