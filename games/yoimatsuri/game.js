const $ = (id) => document.getElementById(id),
  world = $("world"),
  hud = $("hud"),
  ctx = hud.getContext("2d"),
  menu = $("menu"),
  cover = $("cover");
let save = {
    gold: 0,
    best: 0,
    clear: 0,
    seen: [],
    book: [],
    bought: [],
    sound: true,
  },
  volatile = false;
try {
  Object.assign(save, JSON.parse(localStorage.getItem("yoimatsuri1") || "{}"));
} catch {
  volatile = true;
}
function persist() {
  try {
    localStorage.setItem("yoimatsuri1", JSON.stringify(save));
  } catch {
    volatile = true;
  }
}
// #214 sold Shura separately. Credit previous purchases once.
if (save.bought[2] && !save.shuraCredit) {
  save.gold += 125;
  save.shuraCredit = true;
  persist();
}
let state = "load",
  hero = 0,
  mode = 0,
  skin = false,
  g,
  pad,
  keys = {},
  prev = 0,
  ac,
  master,
  beat = 0,
  nextBeat = 0,
  lastCoin = 0,
  scale = 1,
  countdown = 0,
  finalStart = 0;
const modes = ["通常", "修羅", "無限"],
  sigils = [
    "花",
    "札",
    "炎",
    "風",
    "雷",
    "魚",
    "雪",
    "狛",
    "月",
    "火",
    "爆",
    "鈴",
    "風",
    "雷",
    "水",
    "命",
    "癒",
    "金",
    "招",
  ],
  boost = [
    "爆発強化",
    "御札が増加",
    "猫火が増加",
    "威力と連射力",
    "連鎖数が増加",
    "威力と連射力",
    "範囲が拡大",
    "威力と連射力",
    "範囲が拡大",
    "威力と連射力",
  ];
function audio() {
  if (!save.sound || document.hidden || !window.AudioContext) return;
  if (!ac) {
    ac = new AudioContext();
    master = ac.createGain();
    master.gain.value = 0.36;
    master.connect(ac.destination);
  }
  if (ac.state !== "running") ac.resume().catch(() => {});
}
function quiet() {
  if (ac) {
    master.disconnect();
    ac.close().catch(() => {});
    ac = null;
  }
  popAt = -1;
  nextBeat = lastCoin = beat = 0;
}
function note(
  freq,
  len = 0.15,
  gain = 0.15,
  wave = "sine",
  delay = 0,
  end = freq,
) {
  if (!ac) return;
  let o = ac.createOscillator(),
    v = ac.createGain(),
    t = ac.currentTime + delay;
  o.type = wave;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(end, t + len);
  v.gain.setValueAtTime(0.001, t);
  v.gain.linearRampToValueAtTime(gain, t + 0.009);
  v.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(v);
  v.connect(master);
  o.start(t);
  o.stop(t + len + 0.02);
}
let chain = 0,
  popAt = -1;
function sound(id, tier = 0) {
  if (id === "shrine") {
    note(125, 0.31, 0.42, "sine", 0, 46);
    [587, 880, 1175].forEach((f, i) =>
      note(f, 0.44, 0.18, "triangle", i * 0.055),
    );
    return;
  }
  if (!ac) return;
  let t = ac.currentTime;
  if (id === "coin") {
    if (t - lastCoin < 0.075) return;
    chain = t - lastCoin < 0.4 ? (chain + 1) % 6 : 0;
    lastCoin = t;
    note([660, 784, 880, 988, 1175, 1320][chain], 0.14, 0.095);
    return;
  }
  if (id === "pop") {
    if (t - popAt < 0.085) return;
    popAt = t;
    if (tier === 1 || tier === 2) {
      note(370, 0.08 + 0.025 * tier, 0.06 * tier, "triangle", 0, 112);
      return;
    }
    if (tier >= 4) {
      note(124, 0.2 + 0.04 * tier, 0.32, "sine", 0, 38);
      note(850, 0.18, 0.07, "triangle", 0.06, 275);
    }
    note(187, 0.19, 0.24, "triangle", 0, 42);
    note(1200, 0.055, 0.045, "square", 0, 120);
    return;
  }
  if (id === "spell") {
    note(900, 0.1, 0.02 + 0.007 * tier, "triangle", 0, 225);
    return;
  }
  if (id === "hurt") {
    note(190, 0.32, 0.2, "sawtooth", 0, 42);
    return;
  }
  if (id === "boss") {
    note(123, 0.8, 0.45, "triangle", 0, 39);
    return;
  }
  let tune = {
    pick: [659, 988],
    level: [588, 784, 988, 1175],
    fever: [440, 587, 740, 880, 1175, 1480],
    win: [392, 494, 587, 784, 988, 1175, 1568],
    defeat: [494, 440, 370, 294],
  }[id] || [784];
  tune.forEach((f, i) =>
    note(f, 0.38, 0.18, "triangle", i * (id === "defeat" ? 0.17 : 0.065)),
  );
}
function music() {
  if (!ac) return;
  let t = ac.currentTime;
  if (nextBeat > t + 0.08) return;
  if (nextBeat < t) nextBeat = t;
  let delay = nextBeat - t,
    fast = g.fever > 0 || g.t > 420,
    k = beat % 16,
    section = Math.floor(beat / 16) % 4;
  let tune = [
    [0, 2, 3, 2, 5, 3, 2, 0],
    [2, 3, 5, 6, 7, 6, 5, 3],
    [5, 7, 8, 7, 5, 3, 2, 3],
    [3, 2, 0, 2, 3, 2, 0, -1],
  ][section];
  let f = [294, 330, 370, 440, 494, 588, 660, 740, 880][tune[k >> 1]];
  if (k % 2 === 0 && f) {
    note(f, 0.31, 0.095, "triangle", delay);
    note(f * 2, 0.17, 0.035, "sine", delay);
  }
  if (k % 4 === 0 || k === 11 || (fast && k % 2 === 0))
    note(k % 4 ? 114 : 157, 0.33, 0.38, "sine", delay, 45);
  if (g.t >= 240 && k % 2 === 0)
    note(
      [440, 494, 588, 740, 660, 588, 494, 370][k >> 1],
      0.2,
      0.065,
      "sine",
      delay,
    );
  if (k % 4 === 2 || (fast && k % 2))
    note(1230, 0.085, 0.04, "square", delay, 633);
  if (g.t > 120 && k % 4 === 0)
    note([147, 110, 123, 110][section], 0.52, 0.18, "triangle", delay);
  if (fast && k % 4 === 1) note((f || 294) * 2, 0.27, 0.078, "sine", delay);
  beat++;
  nextBeat += fast ? 0.108 : g.t > 240 ? 0.124 : 0.14;
}
function clearInput() {
  pad = null;
  keys = {};
}
function page(s, html = "", style = "shade") {
  state = s;
  clearInput();
  menu.className = style;
  menu.innerHTML = html;
  cover.hidden = !!g;
}
const btn = (id, label, css = "") =>
    '<button class="' + css + '" data-a="' + id + '">' + label + "</button>",
  row = (...items) => '<div class="row">' + items.join("") + "</div>",
  sprite = (i) =>
    '<span class="sprite ' +
    (skin && i < 3 ? "skin" : "") +
    '" style="background-position:' +
    ((i % 4) * 100) / 3 +
    "% " +
    (Math.floor(i / 4) * 100) / 3 +
    '%"></span>',
  coins = () =>
    '<small class="corner right pill">◉ ' + save.gold + " 枚</small>",
  back = () => btn("home", "‹ 戻る", "corner"),
  volume = () =>
    btn("sound", "音 " + (save.sound ? "あり" : "なし"), "corner right");
function home() {
  g = null;
  quiet();
  page(
    "home",
    '<a class="corner pill" href="../../">‹ 一覧</a>' +
      volume() +
      '<div class="col home"><h1>宵祭り<span>サバイバー</span></h1><p>百鬼夜行と最後の花火</p>' +
      btn("select", "祭りへ行く  ›", "main serif") +
      row(
        btn("guide", "遊び方", "sm"),
        btn("book", "図鑑", "sm"),
        btn("shop", "交換所", "sm"),
      ) +
      '</div><div class="foot pill right">' +
      (volatile
        ? "記録を保存できません"
        : "最高 " +
          save.best.toLocaleString() +
          " 体　◆　奉納 " +
          save.clear +
          " 回") +
      "</div>",
    "",
  );
}
function select() {
  g = null;
  quiet();
  page(
    "select",
    back() +
      coins() +
      "<h2>今夜の主役</h2>" +
      row(
        ...heroes.map((name, i) =>
          btn(
            "hero" + i,
            "<small>" +
              roles[i] +
              "</small>" +
              sprite(i) +
              "<h3>" +
              name +
              "</h3><p>" +
              traits[i] +
              "</p><b>" +
              names[i] +
              "で出発</b>",
            "card " + (i === hero ? "sel" : ""),
          ),
        ),
      ) +
      row(
        btn("mode", "難易度　" + modes[mode] + " ›", "sm"),
        btn("start", mode === 2 ? "無限に挑む" : "八分間の祭りへ", "main"),
        btn("skin", skin ? "月光の衣 ›" : "通常の衣 ›", "sm"),
      ) +
      "<small>" +
      [
        "歩いて導火線を引こう。攻撃はすべて自動！",
        "敵の体力 ＋40% ・ 数 ＋22%",
        "夜明けを越えて、倒れるまで耐久",
      ][mode] +
      "</small>",
  );
}
function difficulty() {
  page(
    "difficulty",
    btn("select", "‹ 戻る", "corner") +
      coins() +
      "<h2>難易度を選ぶ</h2>" +
      row(
        ...modes.map((name, i) => {
          const locked = i === 2 && !save.bought[3];
          return btn(
            "difficulty" + i,
            "<small>" +
              (locked
                ? "交換所で解放"
                : i === mode
                  ? "◆ 選択中"
                  : i === 2
                    ? "時間無制限"
                    : "８分間") +
              "</small><h3>" +
              name +
              "</h3><p>" +
              [
                "群れの隙間を抜けて<br>大花火まで生き残る",
                "敵の体力 ＋40%<br>通常出現数 ＋22%",
                "８分を越えても<br>ボスが続々と出現",
              ][i] +
              "</p><b>" +
              (locked ? "◉ 160 枚　交換所へ" : "これで遊ぶ ›") +
              "</b>",
            "card difficulty " + (i === mode ? "sel" : ""),
          );
        }),
      ) +
      "<small>主役と衣装はそのままで、難易度を変更できます</small>",
  );
}
function guide() {
  page(
    "guide",
    back() +
      '<h2>祭りの心得</h2><div class="rules"><b class="gold">一　指一本で８分生き残ろう</b><br>好きな場所をドラッグ。移動の跡が順に爆発！<br>赤い円と帯は敵の攻撃。光る前に外へ逃げよう。<br><b class="gold">二　青い結晶で強化（武器５種・お守り４種）</b><br>結晶は歩いて回収。Lv.4から近くの結晶を自動で吸引。<br>武器 Lv.5 と対応するお守りを揃え、ボスの宝箱で進化！<br><b class="gold">三　金の輪に入って助けを借りよう</b><br>屋台で回復、招で結晶回収、賽で少し待つとお守り。<br>神輿は青い輪の中で攻撃力＋40%。離れても２秒間有効！<br>撃破ゲージが満タンになると８秒間のフィーバー。</div>' +
      btn("select", "主役を選ぶ", "main"),
  );
}
function book(enemy = false) {
  page(
    "book",
    back() +
      "<h2>" +
      (enemy ? "妖怪図鑑" : "武器進化図鑑") +
      '</h2><div class="grid">' +
      (enemy ? monsters : names.slice(0, 10))
        .map(
          (n, i) =>
            '<div class="entry">' +
            (enemy
              ? sprite(4 + i) + (save.seen[i] ? n : "？？？")
              : '<b class="gold">' +
                n +
                " ＋ " +
                names[need[i]] +
                "</b>　" +
                (save.book[i] ? "★" : "") +
                evo[i] +
                "<br>" +
                (i < 8
                  ? "連携　" + names[pair[i]] + " → " + combo[i]
                  : detail[i])) +
            "</div>",
        )
        .join("") +
      "</div>" +
      row(btn("book", "武器進化"), btn("enemy", "妖怪")) +
      "<small>★ は進化済み　／　三日月・線香花火・月守は交換所で解放</small>",
  );
}
const goods = ["秘伝の巻物", "月光の衣", "修羅の夜", "無限の夜"],
  cost = [55, 90, 125, 160];
function shop(msg = "祭りコインは戦いのあとに獲得") {
  page(
    "shop",
    back() +
      coins() +
      '<h2>祭りの交換所</h2><div class="col">' +
      goods
        .map((n, i) =>
          i === 2
            ? ""
            : btn(
                "buy" + i,
                n +
                  "　<small>" +
                  [
                    "武器２種と月守",
                    "３人の色替え衣装",
                    "高難易度",
                    "時間無制限",
                  ][i] +
                  "</small>　" +
                  (save.bought[i] ? "交換済み" : "◉ " + cost[i]),
              ),
        )
        .join("") +
      "</div><small>" +
      msg +
      "</small>" +
      btn("select", "主役を選ぶ", "main"),
  );
}
function start() {
  g = newRun(hero, mode, save.bought[0]);
  beat = 0;
  nextBeat = 0;
  countdown = 0;
  openingWave(g);
  play();
}
function play() {
  page("play");
  prev = performance.now();
  audio();
}
function gear() {
  return (
    '<div class="rules sm">' +
    [0, 10]
      .map(
        (start, j) =>
          (j ? "守　" : "技　") +
          g.w
            .map((n, i) =>
              n && i >= start && i < (j ? 16 : 10)
                ? n === 6
                  ? evo[i]
                  : names[i] + " " + n
                : "",
            )
            .filter(Boolean)
            .join("　"),
      )
      .join("<br>") +
    "</div>"
  );
}
function pause() {
  quiet();
  page(
    "pause",
    volume() +
      "<h2>ひと休み</h2><small>宵宮神社　" +
      clock(g.t) +
      "　／　" +
      g.kills +
      " 体撃破</small>" +
      gear() +
      '<div class="sm">' +
      g.w
        .slice(0, 10)
        .map((n, i) =>
          n && n < 6
            ? names[i] + " ＋ " + names[need[i]] + (g.w[need[i]] ? " ✓" : "")
            : "",
        )
        .filter(Boolean)
        .join("　") +
      "</div>" +
      row(btn("leave", "戦いを終える", "sm"), btn("play", "つづける", "main")),
    "dim",
  );
}
function choose() {
  let list = roll(g, g.choice === 7, g.choice === 4);
  page(
    "choose",
    "<small>レベル " +
      g.level +
      "　◆　" +
      g.kills +
      " 体撃破</small><h2>" +
      { 1: "レベルアップ", 4: "お守りを授かる", 7: "妖怪の宝箱" }[g.choice] +
      "</h2>" +
      row(
        ...list.map((i) => {
          let n = g.w[i] || 0,
            ev = n === 5;
          return btn(
            "take" + i,
            "<b>" +
              (ev
                ? "✦ 奥義進化 ✦"
                : i > 15
                  ? "ごほうび"
                  : (i < 10 ? "武器" : "お守り") +
                    (n ? "　Lv." + n + " → " + (n + 1) : "　新登場")) +
              '</b><div class="icon ' +
              (i >= 10 ? "c " : "") +
              (i < 16 ? "item" : "") +
              '" style="background-position:' +
              ((i % 4) * 100) / 3 +
              "% " +
              (Math.floor(i / 4) * 100) / 3 +
              '%">' +
              (i < 16 ? "" : sigils[i]) +
              "</div><h3>" +
              (ev
                ? evo[i]
                : names[i] || ["たこ焼き", "祭りコイン", "招き猫"][i - 16]) +
              "</h3><p>" +
              (detail[i] ||
                ["体力 ＋35", "コイン ＋12", "結晶を一括回収"][i - 16]) +
              "</p><small>" +
              (ev
                ? "最大強化"
                : i < 10
                  ? (n
                      ? (i === 1 && n === 1 ? "威力と射程が上昇" : boost[i]) +
                        "<br>"
                      : "") +
                    (g.w[pair[i]]
                      ? "連携・" + combo[i]
                      : "進化 ＋ " + names[need[i]])
                  : need
                      .map((v, k) => (v === i && g.w[k] ? names[k] : ""))
                      .filter(Boolean)
                      .join("・")) +
              "</small>",
            "card " + (ev ? "sel" : ""),
          );
        }),
      ) +
      (g.reroll
        ? btn("roll", "引き直し　残り " + g.reroll + " 回", "sm")
        : "<small>ひとつ選んで強化</small>"),
    "dim",
  );
}
function end() {
  ctx.clearRect(0, 0, W, H);
  clearInput();
  let win = g.result === "win",
    income =
      Math.floor(g.kills / 18) + g.gold + (win ? 70 : 0) + (g.yasha ? 50 : 0);
  save.gold += income;
  save.best = Math.max(save.best, g.kills);
  if (win) save.clear++;
  g.seen.forEach((v, i) => {
    if (v) save.seen[i] = true;
  });
  g.w.forEach((n, i) => {
    if (n === 6) save.book[i] = true;
  });
  persist();
  page(
    "end",
    "<small>宵宮神社　◆　" +
      modes[mode] +
      "　◆　" +
      heroes[hero] +
      "</small><h2>" +
      (win
        ? "奉納大花火"
        : g.result === "retire"
          ? "祭りの記録"
          : "今夜の記録") +
      "</h2>" +
      row(
        sprite(hero),
        "<h3>" +
          clock(g.t) +
          "　" +
          g.kills +
          " 体撃破　Lv." +
          g.level +
          "</h3>",
      ) +
      gear() +
      '<p class="gold">' +
      (g.yasha ? "夜叉討伐！　" : "") +
      "祭りコイン ＋" +
      income +
      " 枚</p>" +
      row(
        btn("home", "タイトル", "sm"),
        btn("select", "主役変更", "sm"),
        btn("start", "もう一度", "main"),
      ),
    "dim",
  );
}
menu.onclick = (e) => {
  let a = e.target.closest("button")?.dataset.a;
  if (!a) return;
  audio();
  sound("pick");
  let i = Number(a.match(/\d+/)?.[0]);
  if (a.startsWith("hero")) {
    hero = i;
    select();
  } else if (a.startsWith("buy")) {
    if (i === 2 || save.bought[i]) return;
    if (save.gold < cost[i])
      return shop("あと " + (cost[i] - save.gold) + " 枚必要です");
    save.gold -= cost[i];
    save.bought[i] = true;
    persist();
    if (i === 3) {
      mode = 2;
      select();
    } else shop(goods[i] + " を解放！");
  } else if (a.startsWith("take")) {
    upgrade(g, i);
    g.delay = 1.7;
    const gainedPull = g.choice === 1 && g.level === 4;
    g.choice = 0;
    if (gainedPull)
      tell(g, "結晶の吸引を習得", "近くの結晶が集まるようになった", 1.8);
    else if (g.w[i] === 6) {
      sound("fever");
      tell(g, evo[i], "奥義進化！");
      g.mag = 2.2;
      g.hurt = Math.max(g.hurt, 1.2);
    } else if (i < 16 && !g.w[pair[i]])
      tell(g, names[i] + "  Lv." + g.w[i], detail[i], 1.1);
    else if (g.w[pair[i]]) tell(g, combo[i], "連携発動", 1.35);
    play();
  } else if (a === "roll") {
    g.reroll--;
    choose();
  } else if (a === "mode") {
    difficulty();
  } else if (a.startsWith("difficulty")) {
    if (i === 2 && !save.bought[3])
      return shop("無限の夜は160枚で解放できます");
    mode = i;
    select();
  } else if (a === "skin") {
    if (!save.bought[1]) return shop("月光の衣を解放できます");
    skin = !skin;
    select();
  } else if (a === "sound") {
    save.sound = !save.sound;
    quiet();
    persist();
    e.target.textContent = save.sound ? "音 あり" : "音 なし";
    audio();
    sound("pick");
  } else if (a === "leave")
    page(
      "confirm",
      "<h2>戦いを終えますか？</h2><p>ここまでのコインを受け取ります</p>" +
        row(btn("pause", "戻る"), btn("retire", "終了する", "main")),
      "dim",
    );
  else if (a === "retire") {
    g.result = "retire";
    end();
  } else
    ({
      home,
      select,
      start,
      guide,
      book,
      enemy: () => book(true),
      shop,
      play,
      pause,
    })[a]();
};
function resize() {
  clearInput();
  let w = innerWidth,
    h = innerHeight;
  scale = Math.min(w / 980, h / 524);
  W = w / scale;
  H = h / scale;
  for (let el of [world, hud]) {
    el.width = Math.round(w * Math.min(devicePixelRatio, el === hud ? 2 : 1.5));
    el.height = Math.round(
      h * Math.min(devicePixelRatio, el === hud ? 2 : 1.5),
    );
  }
  ctx.setTransform(hud.width / W, 0, 0, hud.height / H, 0, 0);
  if (w < h && state === "play") pause();
  if (g && art.road) {
    scene(g);
    overlay();
  }
}
window.addEventListener("resize", resize);
window.visualViewport?.addEventListener("resize", resize);
for (let type of ["touchstart", "touchmove"])
  document.addEventListener(
    type,
    (e) => {
      if ((state === "play" || !e.target.closest("button,a")) && e.cancelable)
        e.preventDefault();
    },
    { passive: false },
  );
for (let type of ["pagehide", "blur", "visibilitychange"])
  window.addEventListener(type, () => {
    if (type === "visibilitychange" && !document.hidden) {
      resize();
      return;
    }
    quiet();
    clearInput();
    if (state === "play") pause();
  });
window.addEventListener("pageshow", resize);
hud.onpointerdown = (e) => {
  if (state !== "play" || pad) return;
  audio();
  let x = e.clientX / scale,
    y = e.clientY / scale;
  if (x > W - 113 && y < 96) {
    pause();
    return;
  }
  hud.setPointerCapture(e.pointerId);
  pad = { id: e.pointerId, x, y, u: x, v: y };
};
hud.onpointermove = (e) => {
  if (e.pointerId !== pad?.id) return;
  pad.u = e.clientX / scale;
  pad.v = e.clientY / scale;
  let dx = pad.u - pad.x,
    dy = pad.v - pad.y,
    d = Math.hypot(dx, dy);
  if (d > 55) {
    pad.x = pad.u - (55 * dx) / d;
    pad.y = pad.v - (55 * dy) / d;
  }
};
hud.onpointercancel =
  hud.onlostpointercapture =
  hud.onpointerup =
    (e) => {
      if (pad?.id === e.pointerId) pad = null;
    };
window.onkeydown = (e) => {
  if (e.key === "Escape" && !e.repeat) {
    if (state === "play") pause();
    else if (state === "pause") play();
  } else keys[e.key.toLowerCase()] = 1;
};
window.onkeyup = (e) => delete keys[e.key.toLowerCase()];
function text(s, x, y, size = 18, c = "#fff9df", align = "center") {
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.font = "bold " + size + 'px "Hiragino Kaku Gothic ProN", sans-serif';
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#0c0e26df";
  ctx.lineWidth = 4;
  ctx.strokeText(s, x, y);
  ctx.fillStyle = c;
  ctx.fillText(s, x, y);
}
function box(x, y, w, h, color = "#080c26cc", r = 10) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}
function bar(x, y, w, h, k, c) {
  box(x - 2, y - 2, w + 4, h + 4, "#0c0b20", h / 2);
  if (k > 0) box(x, y, w * Math.min(1, k), h, c, h / 2);
}
function overlay() {
  ctx.clearRect(0, 0, W, H);
  let t = g.t,
    z = W / 2,
    l = H / 2,
    fever = g.fever > 0;
  if (g.hurt > 0.71 || fever) {
    let grad = ctx.createRadialGradient(z, l, l * 0.7, z, l, z * 1.08);
    grad.addColorStop(0, "#00000000");
    grad.addColorStop(1, g.hurt > 0.71 ? "#ff1c49cc" : "#ff77077a");
    box(0, 0, W, H, grad, 0);
  }
  for (let p of g.sites)
    if (!(p.cool > t)) {
      let dx = p.x - g.x,
        dy = p.y - g.y,
        k = Math.max(1, Math.abs(dx) / (z - 73), Math.abs(dy) / (l - 96));
      if (p.id === 6) {
        const fade = save.shrineSeen
          ? limit((t - (g.hintFadeAt ?? -1)) / 0.65, 0, 1)
          : 0;
        if (fade < 1 && Math.abs(dx) < z + 50 && Math.abs(dy) < l + 50) {
          const px = limit(z + dx, 123, W - 123),
            py = limit(l + dy + (dy < 0 ? -76 : 67), 98, H - 80) - fade * 12;
          ctx.save();
          ctx.globalAlpha = 1 - fade * fade * (3 - 2 * fade);
          box(px - 113, py - 16, 226, 32, "#061e34e8", 14);
          text("神輿  輪に入ると攻撃力＋40%", px, py, 16, "#93ffff");
          ctx.restore();
        }
        continue;
      }
      if (k > 1 && p.id !== 7 && p.id !== 0) continue;
      let x = z + dx / k,
        y = l + dy / k;
      if (k === 1)
        text(p.wait ? "お祈り中…" : shops[p.id], x, y + 42, 15, "#ffdf89");
      else {
        text(
          p.id === 7 ? "◆ 宝箱" : "♥ 屋台",
          x,
          y,
          16,
          p.id === 7 ? "#ffe77e" : "#ffab9d",
        );
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(dir(g, p));
        text("▶", 40, 0, 14, "#ffdf89");
        ctx.restore();
      }
    }
  let boss = g.en.find((e) => e.boss);
  if (boss) {
    let dx = boss.x - g.x,
      dy = boss.y - g.y,
      k = Math.max(Math.abs(dx) / (z - 91), Math.abs(dy) / (l - 103));
    if (k > 1) {
      ctx.save();
      ctx.translate(z + dx / k, l + dy / k);
      ctx.rotate(dir(g, boss));
      text("▶", 0, 0, 27, "#ff6c68");
      ctx.restore();
    }
    text(monsters[boss.i], z, H - 52, 20, "#ffb2a3");
    bar(z - 158, H - 34, 316, 9, boss.h / boss.max, "#fa4b69");
  }
  if (pad) {
    for (let [x, y, r] of [
      [pad.x, pad.y, 53],
      [pad.u, pad.v, 24],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, tau);
      ctx.fillStyle = "#ffffff35";
      ctx.fill();
      ctx.strokeStyle = "#ffffff99";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  bar(0, 0, W, 6, g.xp / g.next, "#44dfff");
  box(46, 17, 238, 65);
  ctx.drawImage(atlas, ...art[hero], 51, 21, 55, 55);
  text("Lv." + g.level, 112, 36, 18, "#ffda79", "left");
  text(
    Math.ceil(Math.max(g.hp, 0)) + " / " + g.max,
    270,
    36,
    16,
    "#ffffff",
    "right",
  );
  bar(113, 55, 156, 13, g.hp / g.max, g.hp < 30 ? "#ff5267" : "#4ddb99");
  box(z - 74, 13, 148, 55);
  text(clock(mode === 2 ? t : Math.max(0, Math.ceil(480 - t))), z, 41, 32);
  box(W - 275, 17, 153, 65);
  text(g.kills + " 撃破", W - 198, 37, 20);
  bar(
    W - 262,
    57,
    126,
    9,
    fever ? g.fever / 8 : g.gauge / feverGoal(g),
    fever ? "#fff693" : "#ff9636",
  );
  box(W - 105, 17, 58, 58);
  box(W - 85, 34, 6, 24, "white", 1);
  box(W - 73, 34, 6, 24, "white", 1);
  if (fever) text("祭  " + Math.ceil(g.fever), W - 199, 98, 21, "#ffdb56");
  if (g.t > 6 && g.t < 16 && g.level === 1)
    text("爆発のあとに戻って、青い結晶を拾おう", z, H - 52, 18);
  if (g.until > t) {
    ctx.globalAlpha = Math.min(1, (g.until - t) * 3);
    text(g.notice, z, 107, 29, "#ffdf8e");
    text(g.sub, z, 139, 17);
    ctx.globalAlpha = 1;
  }
  if (t > 470 && mode !== 2)
    text(Math.ceil(480 - t), z, l - 112, 45, "#ffdc82");
  if (g.trail.length && g.fever <= 0) {
    let p = g.trail[0],
      X = z + p.x - g.x,
      Y = l + p.y - g.y;
    ctx.beginPath();
    ctx.arc(
      X,
      Y,
      12,
      -Math.PI / 2,
      -Math.PI / 2 + tau * (1 - g.ignite / g.fusePeriod),
    );
    ctx.strokeStyle = "#ffcb44";
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  if (t < 6) text("敵を引きつけて、導火線でまとめて倒そう", z, H - 52, 18);
  if (g.w[0] || g.w[1] || g.w[2]) {
    let j = 0;
    g.w.slice(0, 10).forEach((n, i) => {
      if (n) {
        let x = 47 + j++ * 48;
        box(x, H - 62, 43, 40, n === 6 ? "#c74326" : "#0d1132c9");
        text(sigils[i], x + 15, H - 43, 20, "#ffde80");
        text(n === 6 ? "★" : n, x + 33, H - 37, 14);
      }
    });
  }
}
function finale(t) {
  ctx.clearRect(0, 0, W, H);
  box(0, 0, W, H, "#070723b8", 0);
  for (let j = 0; j < 12; j++) {
    let age = t - 0.16 * j;
    if (age < 0 || age > 1.6) continue;
    let x = W * (0.12 + ((j * 37) % 76) / 100),
      y = H * (0.15 + ((j * 19) % 50) / 100),
      r = 150 * (1 - Math.exp(-age * 3));
    ctx.globalAlpha = Math.min(1, 1.6 - age);
    ctx.fillStyle = ["#ffde74", "#fd698e", "#74eafa"][j % 3];
    for (let i = 0; i < 68; i++) {
      let a = i * 2.4,
        R = r * (0.56 + (0.44 * (i % 5)) / 4);
      ctx.beginPath();
      ctx.arc(x + cos(a) * R, y + sin(a) * R + age * age * 36, 3, 0, tau);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  text("奉 納 大 花 火", W / 2, H / 2, 58, "#ffde89");
}
function frame(now) {
  let dt = Math.min(0.065, (now - prev) / 1000);
  prev = now;
  if (state === "play") {
    let x = pad
        ? pad.u - pad.x
        : (keys.arrowright || keys.d || 0) - (keys.arrowleft || keys.a || 0),
      y = pad
        ? pad.v - pad.y
        : (keys.arrowdown || keys.s || 0) - (keys.arrowup || keys.w || 0),
      d = Math.max(pad ? 27 : 1, Math.hypot(x, y));
    let n = Math.ceil(dt * 48);
    for (let i = 0; i < n; i++) {
      tick(g, dt / n, x / d, y / d);
      if (g.result || g.choice) break;
    }
    if (!save.shrineSeen && g.inShrine) {
      save.shrineSeen = true;
      g.hintFadeAt = g.t;
      persist();
    }
    quality = dt < 0.038 ? 1 : 0;
    scene(g);
    overlay();
    music();
    if (g.result) {
      quiet();
      audio();
      sound(g.result);
      if (g.result === "win") {
        state = "final";
        finalStart = now;
        countdown = 0;
      } else end();
    } else if (g.choice) {
      sound("level");
      choose();
    }
  } else if (state === "final") {
    if (now - finalStart >= countdown) {
      sound("pop");
      countdown += 235;
    }
    finale((now - finalStart) / 1000);
    if (now - finalStart > 2950) end();
  }
  requestAnimationFrame(frame);
}
world.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  if (state === "play") pause();
});
world.addEventListener("webglcontextrestored", () => {
  initRenderer();
  resize();
});
Promise.all(
  ["actors", "scenery"].map(async (name) => {
    let img = new Image();
    img.src = name + ".webp";
    await img.decode();
    return img;
  }),
)
  .then((images) => {
    paintAssets(...images);
    initRenderer();
    resize();
    home();
    requestAnimationFrame(frame);
  })
  .catch((e) => {
    console.error(e);
    menu.innerHTML =
      '<h3>読み込みに失敗しました</h3><a href="./">再読み込み</a>';
  });
