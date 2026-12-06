// ゲームの なかみ（ふく・おだい・ショー・ライバル）。画面に出る字は ひらがな・カタカナ だけ。

export const THEMES = {
  picnic: { name: 'ピクニック', icon: '🌷' },
  school: { name: 'がっこう', icon: '🎒' },
  umi: { name: 'うみ', icon: '🌊' },
  yuki: { name: 'ゆき', icon: '⛄' },
  party: { name: 'パーティー', icon: '🎉' },
  princess: { name: 'おひめさま', icon: '👑' },
  idol: { name: 'アイドル', icon: '🎤' },
};

// その おだいの ときに きると「さむそう」「あつそう」に なる くみあわせ
export const CLASH = { umi: ['yuki'], yuki: ['umi'] };

// ふくの いろ（いろ そろえの てんすうに つかう）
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

// fixed: いろが きまっている ふく。 colors を かくと その いろだけ えらべる。
const I = (id, slot, name, themes, col, extra = {}) => ({ id, slot, name, themes, col, ...extra });

export const ITEMS = [
  // かみがた（おだいには かんけい なし。いろは べつに えらぶ）
  I('long', 'hair', 'ロング', [], null),
  I('bob', 'hair', 'ボブ', [], null),
  I('twin', 'hair', 'ツインテール', [], null),
  I('pony', 'hair', 'ポニーテール', [], null),
  I('braid', 'hair', 'みつあみ', [], null),
  I('bun', 'hair', 'おだんご', [], null),
  I('fluffy', 'hair', 'ふわふわ カール', [], null),

  // うえ
  I('tee', 'top', 'ティーシャツ', [], 'white'),
  I('border', 'top', 'ボーダー シャツ', ['picnic', 'umi'], 'yellow'),
  I('sailor', 'top', 'セーラーふく', ['school'], 'white'),
  I('blouse', 'top', 'ブラウス', ['school'], 'white'),
  I('tank', 'top', 'タンクトップ', ['umi'], 'orange'),
  I('coat', 'top', 'もこもこ コート', ['yuki'], 'red'),
  I('sweater', 'top', 'セーター', ['yuki'], 'green'),
  I('sparkle', 'top', 'キラキラ ブラウス', ['party'], 'pink'),
  I('frilltop', 'top', 'フリル トップス', ['idol'], 'pink'),

  // した
  I('skirt', 'bottom', 'スカート', [], 'blue'),
  I('shorts', 'bottom', 'ショートパンツ', ['picnic', 'umi'], 'blue'),
  I('pleats', 'bottom', 'プリーツ スカート', ['school'], 'navy'),
  I('pants', 'bottom', 'あったか ズボン', ['yuki'], 'brown'),
  I('tutu', 'bottom', 'チュチュ', ['party', 'idol'], 'pink'),

  // ワンピース（うえと したを いっしょに きる）
  I('apron', 'dress', 'エプロン ワンピ', ['picnic'], 'red'),
  I('swimsuit', 'dress', 'みずぎ', ['umi'], 'blue'),
  I('partydress', 'dress', 'パーティー ドレス', ['party'], 'purple'),
  I('princess', 'dress', 'プリンセス ドレス', ['princess'], 'pink'),
  I('idoldress', 'dress', 'アイドル ドレス', ['idol'], 'pink'),

  // くつ
  I('flats', 'shoes', 'ぺたんこ くつ', [], 'pink'),
  I('sneakers', 'shoes', 'スニーカー', ['picnic'], 'white'),
  I('loafers', 'shoes', 'ローファー', ['school'], 'brown', { colors: ['brown', 'navy', 'red', 'pink'] }),
  I('sandals', 'shoes', 'サンダル', ['umi'], 'yellow'),
  I('boots', 'shoes', 'ふわふわ ブーツ', ['yuki'], 'brown'),
  I('pumps', 'shoes', 'リボン パンプス', ['party'], 'red'),
  I('glass', 'shoes', 'ガラスの くつ', ['princess'], 'white', { fixed: true }),
  I('longboots', 'shoes', 'ロング ブーツ', ['idol'], 'white'),

  // あたま
  I('flowercrown', 'head', 'はなかんむり', ['picnic'], 'pink'),
  I('ribbon', 'head', 'リボン', ['school', 'party'], 'red'),
  I('strawhat', 'head', 'むぎわら ぼうし', ['umi', 'picnic'], 'red'),
  I('knithat', 'head', 'ニット ぼうし', ['yuki'], 'blue'),
  I('earmuff', 'head', 'イヤーマフ', ['yuki'], 'pink'),
  I('katyusha', 'head', 'キラキラ カチューシャ', ['party'], 'yellow'),
  I('tiara', 'head', 'ティアラ', ['princess'], 'blue'),
  I('heartband', 'head', 'ハート カチューシャ', ['idol'], 'red'),
  I('nekomimi', 'head', 'ねこみみ', [], 'pink'),
  I('queen', 'head', 'クイーンの かんむり', ['princess', 'party', 'idol'], 'yellow', { fixed: true }),

  // もちもの
  I('basket', 'hand', 'バスケット', ['picnic'], 'red'),
  I('pochette', 'hand', 'ポシェット', ['picnic', 'party'], 'pink'),
  I('randoseru', 'hand', 'ランドセル', ['school'], 'red'),
  I('ukiwa', 'hand', 'うきわ', ['umi'], 'pink'),
  I('snowman', 'hand', 'ゆきだるま', ['yuki'], 'white', { fixed: true }),
  I('present', 'hand', 'プレゼント', ['party'], 'blue'),
  I('wand', 'hand', 'ステッキ', ['princess'], 'yellow'),
  I('mic', 'hand', 'マイク', ['idol'], 'pink'),
  I('parasol', 'hand', 'かさ', [], 'purple'),
  I('bouquet', 'hand', 'はなたば', ['party'], 'pink'),
  I('heartbag', 'hand', 'ハートの バッグ', [], 'red'),
];
export const ITEM = Object.fromEntries(ITEMS.map(it => [it.id, it]));

// さいしょから もっている ふく
export const START_ITEMS = [
  'long', 'bob', 'twin', 'pony',
  'tee', 'skirt', 'flats',
  'border', 'shorts', 'apron', 'sneakers', 'flowercrown', 'basket', 'pochette',
];

// まえの ショーで 1いに なると とどく ふく（つぎの ショーの おだいの ふく）
export const GIFTS = [
  ['sailor', 'blouse', 'pleats', 'loafers', 'ribbon', 'randoseru', 'braid'],
  ['swimsuit', 'tank', 'sandals', 'strawhat', 'ukiwa'],
  ['coat', 'sweater', 'pants', 'boots', 'knithat', 'earmuff', 'snowman'],
  ['partydress', 'sparkle', 'tutu', 'pumps', 'katyusha', 'present'],
  ['princess', 'glass', 'tiara', 'wand', 'bun'],
  ['idoldress', 'frilltop', 'longboots', 'heartband', 'mic', 'fluffy'],
  ['queen'],
];
// 1いに なれなかった ときの おまけ
export const BONUS_ITEMS = ['nekomimi', 'heartbag', 'parasol', 'bouquet'];

// ぜんぶ そろうと セット ボーナス
export const SETS = [
  { theme: 'picnic', items: ['apron', 'sneakers', 'flowercrown', 'basket'] },
  { theme: 'school', items: ['sailor', 'pleats', 'loafers', 'ribbon', 'randoseru'] },
  { theme: 'umi', items: ['swimsuit', 'sandals', 'strawhat', 'ukiwa'] },
  { theme: 'yuki', items: ['coat', 'pants', 'boots', 'knithat', 'snowman'] },
  { theme: 'party', items: ['partydress', 'pumps', 'katyusha', 'present'] },
  { theme: 'princess', items: ['princess', 'glass', 'tiara', 'wand'] },
  { theme: 'idol', items: ['idoldress', 'longboots', 'heartband', 'mic'] },
];
export const SET_BONUS = 2;

export const SHOWS = [
  { id: 'park', name: 'こうえんの ショー', icon: '🌳', theme: 'picnic', venue: 'park', rivals: [16, 12, 9] },
  { id: 'school', name: 'がっこうの ショー', icon: '🏫', theme: 'school', venue: 'school', rivals: [18, 14, 10] },
  { id: 'beach', name: 'うみべの ショー', icon: '🏖️', theme: 'umi', venue: 'beach', rivals: [20, 16, 12] },
  { id: 'snow', name: 'ゆきやまの ショー', icon: '🏔️', theme: 'yuki', venue: 'snow', rivals: [21, 17, 13] },
  { id: 'party', name: 'パーティーの ショー', icon: '🎈', theme: 'party', venue: 'party', rivals: [23, 19, 14] },
  { id: 'castle', name: 'おしろの ショー', icon: '🏰', theme: 'princess', venue: 'castle', rivals: [25, 21, 16] },
  { id: 'star', name: 'グランド フィナーレ', icon: '🌟', theme: 'idol', venue: 'star', rivals: [27, 23, 18] },
];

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
