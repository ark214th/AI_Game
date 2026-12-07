// ゲームの なかみ（ふく・おだい・ステージ・ライバル）。画面に出る字は ひらがな・カタカナ だけ。

// ふくの「ふんいき」。おだいは この くみあわせで てんを つける（ふくと おだいを ちょくせつ むすばない）。
// word は しんさいんの ことばに つかう（「もっと ○○ ふくが いいな」）。
export const TAGS = {
  cute: { word: 'かわいい' },
  cool: { word: 'かっこいい' },
  sparkle: { word: 'キラキラの' },
  fluffy: { word: 'ふわふわの' },
  active: { word: 'げんきな' },
  elegant: { word: 'おじょうさまの' },
  warm: { word: 'あったかい' },
  summer: { word: 'すずしい' },
  nature: { word: 'おはなの' },
  fantasy: { word: 'ふしぎな' },
};

// おだい：まいかい ランダムに でる。likes が すきな ふんいき（マイナスは にがて）、colors が すきな いろ。
export const THEMES = {
  yume: { name: 'ゆめの なか', icon: '☁️', likes: { fluffy: 2, fantasy: 2, cute: 1 }, colors: ['pink', 'purple', 'white', 'blue'], venue: 'castle', hint: 'ふわふわ ふしぎな きぶん…' },
  genki: { name: 'げんき いっぱい', icon: '☀️', likes: { active: 2, cute: 1, elegant: -1 }, colors: ['yellow', 'orange', 'red', 'green'], venue: 'park', hint: 'はしって とんで あそびたい！' },
  hoshi: { name: 'ほしの よる', icon: '🌙', likes: { sparkle: 2, fantasy: 1, cool: 1 }, colors: ['navy', 'purple', 'yellow', 'white'], venue: 'star', hint: 'よぞらに キラッと ひかる…' },
  hana: { name: 'おはなばたけ', icon: '🌷', likes: { nature: 2, cute: 1, fluffy: 1 }, colors: ['pink', 'yellow', 'green', 'white'], venue: 'park', hint: 'おはなの なかで ピクニック' },
  cool: { name: 'クールに きめて', icon: '😎', likes: { cool: 2, elegant: 1, cute: -1, fluffy: -1 }, colors: ['navy', 'white', 'brown', 'purple'], venue: 'city', hint: 'きょうは かっこよく いきたいな' },
  okashi: { name: 'あまい おかし', icon: '🍰', likes: { cute: 2, fluffy: 1, sparkle: 1 }, colors: ['pink', 'white', 'brown', 'yellow'], venue: 'sweets', hint: 'あまくて かわいい ものが すき' },
  natsu: { name: 'なつの ひ', icon: '🌻', likes: { summer: 2, active: 1, warm: -2 }, colors: ['blue', 'yellow', 'orange', 'white'], venue: 'beach', hint: 'あつい あつい なつ！' },
  fuyu: { name: 'ゆきの ひ', icon: '⛄', likes: { warm: 2, fluffy: 1, summer: -2 }, colors: ['red', 'white', 'green', 'navy'], venue: 'snow', hint: 'さむい さむい ゆきの ひ' },
  party: { name: 'パーティー', icon: '🎉', likes: { sparkle: 2, elegant: 1, cute: 1 }, colors: ['red', 'purple', 'yellow', 'pink'], venue: 'party', hint: 'みんなで おいわい しよう！' },
  hime: { name: 'おひめさま', icon: '👑', likes: { elegant: 2, sparkle: 1, cute: 1, active: -1 }, colors: ['pink', 'purple', 'blue', 'white'], venue: 'castle', hint: 'おしろの ぶとうかいへ' },
  dekake: { name: 'まちへ おでかけ', icon: '🛍️', likes: { cute: 1, cool: 1, active: 1, warm: 0 }, colors: ['brown', 'white', 'navy', 'pink'], venue: 'city', hint: 'おともだちと おかいもの' },
  mori: { name: 'ふしぎな もり', icon: '🍄', likes: { nature: 2, fantasy: 2 }, colors: ['green', 'purple', 'brown', 'yellow'], venue: 'forest', hint: 'もりの おくに なにか いる…？' },
  stage: { name: 'ステージで うたおう', icon: '🎤', likes: { sparkle: 2, cute: 1, active: 1 }, colors: ['pink', 'yellow', 'white', 'purple'], venue: 'star', hint: 'ライトを あびて うたって おどる' },
  xmas: { name: 'クリスマス', icon: '🎄', likes: { warm: 1, sparkle: 2, cute: 1, summer: -1 }, colors: ['red', 'green', 'white', 'yellow'], venue: 'snow', hint: 'サンタさん くるかな？' },
};
export const THEME_KEYS = Object.keys(THEMES);

// ふくの いろ（いろの てんすうに つかう）
export const COLORS = {
  pink: { name: 'ピンク', c: '#ff8fc0', d: '#de5f97', l: '#ffd3e6' },
  red: { name: 'あか', c: '#ff5f6e', d: '#cf3a4d', l: '#ffc2c8' },
  orange: { name: 'オレンジ', c: '#ffa14f', d: '#dc7a2a', l: '#ffd8b4' },
  yellow: { name: 'きいろ', c: '#ffd84f', d: '#d9ac1f', l: '#fff2b4' },
  green: { name: 'みどり', c: '#72d290', d: '#3da463', l: '#ccf3d7' },
  blue: { name: 'みずいろ', c: '#68b8ff', d: '#3d88d6', l: '#c8e5ff' },
  navy: { name: 'あお', c: '#4a5fae', d: '#2f3f80', l: '#a4b2e6' },
  purple: { name: 'むらさき', c: '#b791ff', d: '#875fe0', l: '#e4d7ff' },
  white: { name: 'しろ', c: '#fdfbff', d: '#cbbfdc', l: '#ffffff' },
  brown: { name: 'ちゃいろ', c: '#b88358', d: '#875a36', l: '#e6cdb4' },
};
export const COLOR_KEYS = Object.keys(COLORS);

export const HAIR_COLORS = {
  brown: { c: '#9b6542', d: '#6d4229' },
  black: { c: '#453a4c', d: '#2a2230' },
  blonde: { c: '#f3c75c', d: '#c99a2c' },
  pink: { c: '#ff9fca', d: '#d86c9c' },
  aqua: { c: '#80d2ea', d: '#4ea3c0' },
  purple: { c: '#b590e6', d: '#8664bb' },
  orange: { c: '#f2904e', d: '#c46628' },
};
export const HAIR_KEYS = Object.keys(HAIR_COLORS);

export const SKINS = [
  { c: '#ffe2cf', d: '#efb99d' },
  { c: '#f2c69f', d: '#d69c72' },
  { c: '#c98f67', d: '#a26a45' },
];

export const SLOTS = ['hair', 'top', 'bottom', 'dress', 'shoes', 'head', 'hand'];
export const SLOT_INFO = {
  hair: { name: 'かみ', icon: '💇‍♀️' },
  top: { name: 'うえ', icon: '👚' },
  bottom: { name: 'した', icon: '🩳' },
  dress: { name: 'ワンピース', icon: '👗' },
  shoes: { name: 'くつ', icon: '👟' },
  head: { name: 'あたま', icon: '🎀' },
  hand: { name: 'もちもの', icon: '👜' },
};
// はずせる ばしょ（なにも つけない を えらべる）
export const OPTIONAL = ['head', 'hand'];

// price：おみせの ねだん（0 は さいしょから もっている）。
// たかい ふくほど「ふんいき」が つよく、あう おだいでは ぐんと のび、あわない おだいでは しっかり さがる。
// fixed：いろが きまっている。colors：えらべる いろ。shop: false は おみせに ならばない（ごほうび）。
const I = (id, slot, name, price, vibe, col, extra = {}) => ({ id, slot, name, price, vibe, col, ...extra });

export const ITEMS = [
  // かみがた（いろは べつに えらぶ）
  I('long', 'hair', 'ロング', 0, { elegant: 1 }, null),
  I('bob', 'hair', 'ボブ', 0, { cute: 1 }, null),
  I('twin', 'hair', 'ツインテール', 0, { cute: 1, active: 1 }, null),
  I('pony', 'hair', 'ポニーテール', 0, { active: 1, cool: 1 }, null),
  I('braid', 'hair', 'みつあみ', 100, { nature: 1, cute: 1 }, null),
  I('bun', 'hair', 'おだんご', 150, { elegant: 2, cute: 1 }, null),
  I('fluffy', 'hair', 'ふわふわ カール', 200, { fluffy: 2, fantasy: 1 }, null),

  // うえ
  I('tee', 'top', 'ティーシャツ', 0, { cute: 1, active: 1, summer: 1 }, 'white'),
  I('border', 'top', 'ボーダー シャツ', 0, { active: 1, summer: 1, cool: 1 }, 'yellow'),
  I('hoodie', 'top', 'パーカー', 0, { active: 1, cute: 1, warm: 1 }, 'pink'),
  I('tank', 'top', 'タンクトップ', 80, { summer: 2, active: 2, warm: -1 }, 'orange'),
  I('blouse', 'top', 'ブラウス', 120, { elegant: 2, cute: 1 }, 'white'),
  I('sweater', 'top', 'セーター', 150, { warm: 2, nature: 1, summer: -2 }, 'green'),
  I('sailor', 'top', 'セーラーふく', 200, { cute: 2, cool: 1, elegant: 1 }, 'white'),
  I('jacket', 'top', 'ジャケット', 220, { cool: 3, active: 1, cute: -1 }, 'navy'),
  I('frilltop', 'top', 'フリル トップス', 250, { cute: 2, sparkle: 1, fluffy: 1 }, 'pink'),
  I('sparkle', 'top', 'キラキラ ブラウス', 300, { sparkle: 3, cute: 1, elegant: 1, nature: -1 }, 'pink'),
  I('coat', 'top', 'もこもこ コート', 350, { warm: 3, fluffy: 2, cute: 1, summer: -3 }, 'red'),

  // した
  I('skirt', 'bottom', 'スカート', 0, { cute: 1, elegant: 1 }, 'blue'),
  I('shorts', 'bottom', 'ショートパンツ', 0, { active: 2, summer: 1 }, 'blue'),
  I('jeans', 'bottom', 'ジーンズ', 100, { cool: 2, active: 1 }, 'navy'),
  I('pants', 'bottom', 'あったか ズボン', 120, { warm: 2, cool: 1, summer: -2 }, 'brown'),
  I('pleats', 'bottom', 'プリーツ スカート', 150, { cute: 1, elegant: 1, cool: 1 }, 'navy'),
  I('tutu', 'bottom', 'チュチュ', 280, { fluffy: 3, cute: 2, sparkle: 1, active: -1 }, 'pink'),

  // ワンピース（うえと したを いっしょに きる。そのぶん ふんいきも おおきい）
  I('simple', 'dress', 'シンプル ワンピ', 0, { cute: 1, elegant: 1, nature: 1, summer: 1 }, 'yellow'),
  I('apron', 'dress', 'エプロン ワンピ', 150, { nature: 3, cute: 2, active: 1 }, 'red'),
  I('swimsuit', 'dress', 'みずぎ', 200, { summer: 4, active: 2, warm: -4, elegant: -2 }, 'blue'),
  I('yukata', 'dress', 'ゆかた', 300, { summer: 3, nature: 2, elegant: 2, cute: 1, warm: -2 }, 'navy'),
  I('santa', 'dress', 'サンタ ワンピ', 400, { warm: 3, cute: 3, sparkle: 2, summer: -3 }, 'red'),
  I('partydress', 'dress', 'パーティー ドレス', 450, { sparkle: 4, elegant: 3, cute: 1, nature: -1, active: -1 }, 'purple'),
  I('idoldress', 'dress', 'アイドル ドレス', 600, { sparkle: 4, cute: 4, active: 1, nature: -1 }, 'pink'),
  I('witch', 'dress', 'まじょの ドレス', 650, { fantasy: 5, cool: 3, sparkle: 2, cute: -1, summer: -1 }, 'purple'),
  I('kigurumi', 'dress', 'くまの きぐるみ', 700, { fluffy: 5, cute: 4, warm: 3, elegant: -3, cool: -3 }, 'brown'),
  I('princess', 'dress', 'プリンセス ドレス', 800, { elegant: 5, sparkle: 4, cute: 2, active: -3, summer: -1, cool: -2, nature: -2 }, 'pink'),
  I('rainbow', 'dress', 'にじいろ ドレス', 900, { fantasy: 5, sparkle: 4, fluffy: 2, cool: -3, nature: -2, active: -2, warm: -1 }, 'white', { fixed: true }),

  // くつ
  I('flats', 'shoes', 'ぺたんこ くつ', 0, { cute: 1, elegant: 1 }, 'pink'),
  I('sneakers', 'shoes', 'スニーカー', 0, { active: 2, cool: 1 }, 'white'),
  I('sandals', 'shoes', 'サンダル', 80, { summer: 2, active: 1, warm: -2 }, 'yellow'),
  I('loafers', 'shoes', 'ローファー', 120, { elegant: 1, cool: 1, cute: 1 }, 'brown', { colors: ['brown', 'navy', 'red', 'pink'] }),
  I('pumps', 'shoes', 'リボン パンプス', 220, { elegant: 2, cute: 2, sparkle: 1, active: -1 }, 'red'),
  I('boots', 'shoes', 'ふわふわ ブーツ', 250, { warm: 3, fluffy: 2, summer: -3 }, 'brown'),
  I('slippers', 'shoes', 'うさぎ スリッパ', 280, { fluffy: 3, cute: 3, warm: 1, active: -2, cool: -2 }, 'white'),
  I('longboots', 'shoes', 'ロング ブーツ', 300, { cool: 2, sparkle: 2 }, 'white'),
  I('heels', 'shoes', 'キラキラ ヒール', 400, { sparkle: 3, elegant: 2, cool: 1, active: -2 }, 'purple'),
  I('skates', 'shoes', 'ローラー スケート', 450, { active: 4, cool: 2, elegant: -2 }, 'blue'),
  I('glass', 'shoes', 'ガラスの くつ', 600, { elegant: 3, sparkle: 3, fantasy: 2, active: -2 }, 'white', { fixed: true }),

  // あたま
  I('ribbon', 'head', 'リボン', 0, { cute: 2 }, 'red'),
  I('cap', 'head', 'キャップ', 60, { active: 2, cool: 1 }, 'red'),
  I('flowercrown', 'head', 'はなかんむり', 100, { nature: 3, cute: 1, fantasy: 1 }, 'pink'),
  I('knithat', 'head', 'ニット ぼうし', 120, { warm: 2, cute: 1, summer: -2 }, 'blue'),
  I('strawhat', 'head', 'むぎわら ぼうし', 150, { summer: 3, nature: 1, warm: -2 }, 'red'),
  I('nekomimi', 'head', 'ねこみみ', 150, { cute: 2, fantasy: 1 }, 'pink'),
  I('earmuff', 'head', 'イヤーマフ', 180, { warm: 2, fluffy: 2, summer: -2 }, 'pink'),
  I('heartband', 'head', 'ハート カチューシャ', 200, { cute: 3, sparkle: 1 }, 'red'),
  I('usamimi', 'head', 'うさみみ', 200, { cute: 3, fluffy: 2 }, 'white'),
  I('santahat', 'head', 'サンタ ぼうし', 220, { warm: 2, cute: 2, sparkle: 1, summer: -2 }, 'red', { fixed: true }),
  I('katyusha', 'head', 'キラキラ カチューシャ', 250, { sparkle: 2, cute: 1, elegant: 1 }, 'yellow'),
  I('sunglasses', 'head', 'サングラス', 250, { cool: 4, summer: 2, cute: -2, elegant: -1 }, 'navy'),
  I('witchhat', 'head', 'まじょの ぼうし', 300, { fantasy: 4, cool: 2, cute: -1 }, 'purple'),
  I('tiara', 'head', 'ティアラ', 550, { elegant: 3, sparkle: 3, fantasy: 1, active: -2 }, 'blue'),
  I('queen', 'head', 'クイーンの かんむり', 0, { elegant: 4, sparkle: 4 }, 'yellow', { fixed: true, shop: false }),

  // もちもの
  I('pochette', 'hand', 'ポシェット', 0, { cute: 1, elegant: 1 }, 'pink'),
  I('basket', 'hand', 'バスケット', 100, { nature: 3, cute: 1 }, 'red'),
  I('randoseru', 'hand', 'ランドセル', 120, { cute: 1, active: 1 }, 'red'),
  I('ukiwa', 'hand', 'うきわ', 150, { summer: 4, active: 1, warm: -3 }, 'pink'),
  I('heartbag', 'hand', 'ハートの バッグ', 150, { cute: 3, sparkle: 1 }, 'red'),
  I('parasol', 'hand', 'かさ', 180, { elegant: 2, summer: 2, cute: 1 }, 'purple'),
  I('wataame', 'hand', 'わたあめ', 180, { cute: 2, fluffy: 3, fantasy: 1 }, 'pink'),
  I('snowman', 'hand', 'ゆきだるま', 200, { warm: 2, cute: 2, fantasy: 1, summer: -3 }, 'white', { fixed: true }),
  I('bouquet', 'hand', 'はなたば', 200, { nature: 2, elegant: 2, cute: 1 }, 'pink'),
  I('present', 'hand', 'プレゼント', 220, { sparkle: 2, cute: 2 }, 'blue'),
  I('plush', 'hand', 'くまの ぬいぐるみ', 220, { cute: 3, fluffy: 2, warm: 1 }, 'brown'),
  I('mic', 'hand', 'マイク', 350, { sparkle: 3, cute: 1, active: 2 }, 'pink'),
  I('lantern', 'hand', 'ほしの ランタン', 380, { fantasy: 3, sparkle: 2, nature: 1 }, 'yellow'),
  I('guitar', 'hand', 'ギター', 400, { cool: 4, active: 2, elegant: -1 }, 'red'),
  I('wand', 'hand', 'ステッキ', 500, { fantasy: 4, sparkle: 3, cute: 1, cool: -1 }, 'yellow'),
];
export const ITEM = Object.fromEntries(ITEMS.map(it => [it.id, it]));
export const START_ITEMS = ITEMS.filter(it => it.price === 0 && it.shop !== false).map(it => it.id);

// ステージ：うえに いくほど ライバルが つよく、コインも たくさん もらえる。
// rival は ライバル3にんの てんの めやす（まいかい すこし ばらつく）。
export const STAGES = [
  { id: 's1', name: 'はじめての ショー', icon: '🌱', rival: [14, 11, 8], mult: 1 },
  { id: 's2', name: 'まちの ショー', icon: '🏙️', rival: [17, 14, 11], mult: 1.4 },
  { id: 's3', name: 'おおきな ショー', icon: '🎪', rival: [20, 17, 13], mult: 1.8 },
  { id: 's4', name: 'テレビの ショー', icon: '📺', rival: [23, 20, 16], mult: 2.2 },
  { id: 's5', name: 'せかいの ショー', icon: '🌍', rival: [25, 23, 19], mult: 2.6 },
  { id: 's6', name: 'ゆめの グランプリ', icon: '🌟', rival: [27, 25, 22], mult: 3 },
];
// じゅんいで もらえる コイン（1い〜4い）と、コーデの てん 1てんごとの コイン
export const RANK_COINS = [100, 60, 40, 25];
export const SCORE_COIN = 2;

export const RIVALS = [
  { name: 'ミラ', hair: 'pony', hairColor: 'blonde', skin: 0 },
  { name: 'ルナ', hair: 'long', hairColor: 'purple', skin: 1 },
  { name: 'ココ', hair: 'twin', hairColor: 'orange', skin: 2 },
];

export const JUDGES = [
  { id: 'cat', name: 'ねこ せんせい', what: 'おだい' },
  { id: 'rabbit', name: 'うさぎ せんせい', what: 'いろ' },
  { id: 'bear', name: 'くま せんせい', what: 'ポーズ' },
];

export const TIME_CHOICES = [60, 90, 120];
export const DEFAULT_OUTFIT = {
  hair: 'long', hairColor: 'brown',
  top: { id: 'tee', c: 'white' }, bottom: { id: 'skirt', c: 'blue' }, dress: null,
  shoes: { id: 'flats', c: 'pink' }, head: null, hand: null,
};
