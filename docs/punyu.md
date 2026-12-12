# ぷにゅ / Punyu — 続編制作の参照資料
2026-12-12。パスは ark214th/AI_Game の games/ 基準。新しい依頼を優先。以下は既存実装の観察と制作時の推奨。公開順を物語の時系列と決めつけない。

## 最初に読む
- 主役ID punyu。ほんのり桜色の白い、まるい体に顔が直接つく。短い左右の耳、ピンクの内耳とほっぺ、小さな足。目と口は濃いプラム。変装してもこの輪郭と顔の間隔を残す。種族・年齢・性別・家族構成はここでは未確定。メニューの🐹だけで種族を決めない。
- 学校編の一人称は「ぼく」。初めての場所では緊張もする。ダンスが大好き。友だちの様子を覚えていて、一緒にやろうと誘う。台詞見本（punyu-gakkou/story.mjs）「どきどき… でも わくわく！」「じゃあ やすみじかんに いっしょに れんしゅう しよう！」。台詞をそのまま繰り返す必要はない。
- 続編の推奨：前に会った子の小さな願いを、プレイヤーの手でかなえる。例として、ダンスに自信がなかったちゃぷが今度は新入りを誘う、という展開も考えられる（クリスマス編ではでかもやもやを誘う）。過去を知らなくても目の前の行動で関係が伝わるようにする。
- 子ども向け表示はかな中心、短い分かち書き。学習対象の文字は別。横持ちiPad Safari、指で押せる絵、音なしでも通じる反応。触れた瞬間の伸縮、表情、短い星やハートで手応えを出す。失敗には次の手がかりを。着せ替え・部屋・シール・日記は遊んだ記憶を残す選択肢。全作に全機能を入れる必要はない。

## 描画の選択（既存の関数と呼び出し元を先に読む）
- 標準2D：fushigi-pet-hotel/draw.mjs の drawCreature(ctx,'punyu',x,y,r,{t,mood:'happy',sq:0,acc:'starpin'})。x,y は足元。data.mjs に依存。punyu-gakkou/ui.mjs の drawPunyu は G.T と G.save.outfit に依存するラッパー。通常は mood:'normal'、瞬きは t 秒で自動。sq が正なら横に広く縦に低い。胸元の #ff5d86 の蝶結びは bow:false で外せる。頭のリボンとは別。
- 同描画の座標：足元から r 上が原点（静止時）、下が正、単位 r。胴の中心(0,.04) 半径(1,.94)、輪郭 #f0c3d2 幅.07。耳中心(±.52,-.82) 半径(.22,.36)、内耳 #ffadc3。通常の目の中心(±.33,-.02)。足 #ffd6e2、左上に白い光沢。
- 衣装アクション2D：punyu-game-world/draw.mjs の drawPunyu(c,x,y,r,{costume,eyes,mouth,squash,t,dir,swing,hold}) は体の中心基準。標準2Dの足元座標や sq を直接渡さない。マントやスカートの重ね順も参照。
- 共通の基準色は punyu-game-world/draw.mjs COL と punyu-kirakira/view.mjs COLORS の skin/punyu #fff4f7、cheek #ff9fb8、eye #3a2a3a、star #ffd84a。着せ替えによる色替え可。
- 3D：punyu-hachamecha/view.mjs の buildPunyu と makeFace。移動と向き→弾みとつぶれ→顔の傾き。胴の半径(.90,.86,.86)、耳中心(±.43,.73,-.08)、頬(±.50,-.10,.68)、後ろに小さなしっぽ。衣装は .88/.45 倍のグループ。Three.js は punyu-kirakira/vendor/ 経由。判定は core.mjs。既存作の共有ファイル変更には依存先の確認が必要。

## 関係と出来事
- きらきらランドのボスたちはペットホテルではお客さんにもなる。でかもやもやはぷにゅランドの王様。おたすけ編で霧を出した理由は自分も仲間に入りたかったから。悪役に固定しない。
- おたすけ編の対応（punyu-hachamecha/data.mjs FRIENDS）：ちゃぷ＝貝探し、おおきなカニ＝じゃんけん、ぷるるんゼリー＝頭をデコ、くもくもさん＝星を空に返す、いたずらかぜ＝追いかけっこ、でかもやもや＝応援。ゼリーのIDはこの作品では jelly、ホテルと学校では pururun。
- 学校編はホテルで出会った仲間と同じ学校に通う。先生は「ぷるるん せんせい」。同級生は下表の先頭6名のみ。月曜はふわりと初登校、火曜はきららの誕生日、ぽかりにははさみを貸すと申し出る。木曜にちゃぷの不安を聞き、金曜はみんなでダンス。誕生日の暦日は未設定として扱う。話者別の例は punyu-gakkou/story.mjs の who を検索。

## ホテルの登場キャラ
fushigi-pet-hotel/data.mjs の SPECIES から抽出。好物等はホテル内のID。個別の話し方は同じIDの say、好きな部屋は likes を見る。学校に全員が登場するわけではない。

ID | 名前 | 種類・役割 | ホテルでの反応・装備
---|---|---|---
fuwari | ふわり | くもの ひつじ | fav: 'ame', dislike: 'cookie', spot: 'hoppe', bath: 'nigate', toy: 'bubble', acc: 'ribbon'
gorota | ごろた | こけの かめ | fav: 'cookie', dislike: 'ame', spot: 'atama', bath: 'daisuki', toy: 'ball', acc: 'leafhat'
pokari | ぽかり | ほのおの きつね | fav: 'honey', dislike: 'fish', spot: 'atama', bath: 'nigate', toy: 'ball', acc: 'scarf'
chapu | ちゃぷ | うみの ラッコ | fav: 'fish', dislike: 'honey', spot: 'onaka', bath: 'daisuki', toy: 'bubble', acc: 'shellpin'
popuri | ぽぷり | はなの はりねずみ | fav: 'berry', dislike: 'cookie', spot: 'hoppe', bath: 'daisuki', toy: 'bubble', acc: 'crown'
kirara | きらら | ほしの ねこ | fav: 'milk', dislike: 'apple', spot: 'onaka', bath: 'nigate', toy: 'ball', acc: 'starpin'
yukimi | ゆきみ | ゆきの うさぎ | fav: 'kakigori', dislike: 'donut', spot: 'atama', bath: 'nigate', toy: 'bubble', acc: 'ribbon'
ponta | ぽんた | はっぱの たぬき | fav: 'banana', dislike: 'ame', spot: 'onaka', bath: 'daisuki', toy: 'ball', acc: 'leafhat'
piyo | ぴよこ | たまごの ひよこ | fav: 'apple', dislike: 'fish', spot: 'hoppe', bath: 'nigate', toy: 'bubble', acc: 'crown'
pen | ペンちゃん | こおりの ペンギン | fav: 'fish', dislike: 'banana', spot: 'onaka', bath: 'daisuki', toy: 'ball', acc: 'scarf'
mitsuba | みつば | はちみつの くま | fav: 'honey', dislike: 'carrot', spot: 'hoppe', bath: 'daisuki', toy: 'ball', acc: 'ribbon'
koron | ころん | どんぐりの りす | fav: 'acorn', dislike: 'milk', spot: 'hoppe', bath: 'nigate', toy: 'ball', acc: 'leafhat'
pururun | ぷるるんゼリー | ぷにゅランドの ともだち | fav: 'purin', dislike: 'fish', spot: 'onaka', bath: 'daisuki', toy: 'bubble', acc: 'ribbon'
kumokumo | くもくもさん | ぷにゅランドの ともだち | fav: 'milk', dislike: 'onigiri', spot: 'hoppe', bath: 'nigate', toy: 'bubble', acc: 'starpin'
kani | おおきなカニ | ぷにゅランドの ともだち | fav: 'onigiri', dislike: 'ame', spot: 'atama', bath: 'daisuki', toy: 'ball', acc: 'shellpin'
kaze | いたずらかぜ | ぷにゅランドの ともだち | fav: 'donut', dislike: 'apple', spot: 'hoppe', bath: 'nigate', toy: 'ball', acc: 'scarf'
dora | どらりん | ドラゴンの あかちゃん | fav: 'honey', dislike: 'milk', spot: 'onaka', bath: 'daisuki', toy: 'ball', acc: 'crown'
moya | でかもやもや | ぷにゅランドの おうさま | fav: 'donut', dislike: 'onigiri', spot: 'atama', bath: 'daisuki', toy: 'ball', acc: 'ribbon'
ku | くーちゃん | くじらの こ | fav: 'fish', dislike: 'cookie', spot: 'atama', bath: 'daisuki', toy: 'bubble', acc: 'ribbon'

## 作品別に必要なところだけ読む
- punyu-kirakira/『ぷにゅの きらきらランド』5世界15面の横スクロール、星のかけらと怖くないボス。stages.mjs、rewards.mjs（衣装・シール）。保存 punyu-kirakira-v1。
- fushigi-pet-hotel/『ふしぎな ペットホテル』お世話、家具、仲間の原典。学校の描画とデータが直接依存。
- punyu-hachamecha/『ぷにゅと はちゃめちゃ おたすけ大冒険』6島の3D探索、解決後の生活と島の飾り。data.mjs、core.mjs、view.mjs。保存 punyu-hachamecha-v2。
- punyu-game-world/『ぷにゅ、ゲームに はいっちゃった！』ゲーム機に吸い込まれ、衣装を替えて弾よけ・剣・アイドル・レース・草原。cutscene.mjs、data.mjs、クリア後はまぜこぜと友だち集め。保存 punyu-game-world-v1。
- punyu-gakkou/『ぷにゅの がっこう』学校生活の一週間。story.mjs が日程と会話、data.mjs が持ち物・衣装等、core.mjs が日記・進行。保存 punyu-gakkou-v1。
- 関連作（別リポジトリ）ark214th/1stGradeMath の kanji_mahou/island.mjs『ゆめかわ かんじの しま』。書いた字が島に現れたり、ぷにゅに魔法がかかったりする。きらきらランド由来の体と applyOutfit を参照。

## クリスマス編『ぷにゅと サンタの ひみつのクリスマス』
- `punyu-christmas/`。学校のダンス発表会のあと。ぷにゅはサンタ帽と赤いケープをもらい、同級生6人に内緒でプレゼントを作って夜に届ける。翌朝、贈り主を明かさずウインク。でかもやもやにはパーティーの招待状。うれしくて出したもやがピンクの雪になる。ちゃぷが今度はでかもやもやをダンスに誘う。ぷにゅはサンタさんからスノードームをもらう。
- `gifts.mjs` の kids が会話と工作の対応。ふわり＝毛布、ごろた＝手袋、ぽかり＝溶けない雪だるま、ちゃぷ＝宝箱、ぽぷり＝小さな温室、きらら＝星空のライト。制作物の意匠はプレイヤーが決める。クリア後の追加のお客さんはゆきみ、ペンちゃん、どらりん。
- `game.mjs` の tell、useGift、dance、globe 各場面と、`night.mjs` の飛行・配達を参照。`art.mjs` の pun はホテルの drawCreature 基準で帽子・ケープを追加。`engine.mjs` の保存キーは punyu-christmas-v1。同じ端末で工作、手描きカード、かざり、進行を復元。

## 継続時の確認
新作は固有の保存キーを使う。改修では対象作の保存キーと読み込み互換性を維持。別作品の役割や装備IDを無条件に移植しない。続編が確定したら参照先・新しい出来事・作品固有の差分をここに追記し、採用前の案を既成事実にしない。
