// A cell contains a material, a quarter turn and an optional paint swatch.
export const N=64,H=32, key=(x,y,z)=>x+64*z+4096*y,
 pos=k=>[k%64,k>>12,(k>>6)%64], valid=(x,y,z)=>x>=0&&x<N&&y>=0&&y<H&&z>=0&&z<N,
 id=v=>v&255, rot=v=>(v>>8)&3, tint=v=>v>>10, code=(i,r=0,c=0)=>i+(r&3)*256+c*1024,
 turn=(x,z,r)=>[[x,z],[z,-x],[-x,-z],[-z,x]][r&3],
 hash=(x,z,s=0)=>{let n=Math.imul(x+71,374761393)+Math.imul(z+13,668265263)+s*821; n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}
export const paint=['','ff8778','f7b4d1','ffd164','94cf61','5bcdb6','73bce5','af98e4','fff6dc','ab7354','49586b']
export const items=[null], categories=['ブロック','いろ','たてもの','おへや','おみせ','おそと','しぜん','せっけいず']
function add(cat,names,colors=''){
 const cs=colors.split(' ')
 names.split(' ').forEach((name,j)=>items.push({name,cat,col:cs[j]||'e1aa6c'}))
}
add(0,'しばふ つち すな いし みず こみち いしだたみ いたばし まるた ひのき オーク くるみ しらかば レンガ しろかべ こけいし タイル すなかべ くろいし こおり','97cf61 b27b4a f6d88a 9babb5 43cdda eeca88 cbc4ae c99158 996044 f2c78a d39151 966141 ffecc1 d97854 fff0c6 86a56a fbf0dc eeb379 53657b b6efff')
add(1,'いちご さくら みかん レモン ライム みどり みずいろ あお すみれ ぶどう ミルク チョコ すみ ミント さんご はちみつ','ee6059 ffacc8 ff9651 ffe06d c1e474 46b479 7fd7ec 4787d1 b8a1ea 935bab fffff2 965747 40465b 74dbb4 ff8276 e5ac4e')
add(2,'はんぶん かいだん さか ガラス あかやね あおやね みどりやね むらさきやね やねのてっぺん かわら まど ドア えんとつ ひさし きのはしら てすり','dda060 d59658 d8ac69 9ddfea ed6346 5684c9 399b85 9676c8 e86144 505377 8dd6dc 49a4a1 ab6549 e95045 b27347 eeb378')
add(3,'いす テーブル ベッド ほんだな ソファ たんす テレビ ラジオ とけい かがみ かんようしょくぶつ フロアライト ラグ クッション ピアノ おふろ トイレ せんめんだい れいぞうこ コンロ キッチン ぬいぐるみ つみき はなびん','62b895 c58a56 f78881 a96f4b e97e73 d48958 48505c f3915a e0a35c 91cfe2 eb945f ffa960 f0a7a6 86c4dc 414859 94d7d0 fff9e7 98d5e0 a2d9d7 555864 d3a26d bd825a f08268 7ccadf')
add(4,'オーブン パンだな コーヒー マグカップ ケーキ アイスクリーム レジ カウンター パラソル カフェのいす メニュー くだものばこ やたい ギター ドラム マイク','cb6143 c7834d 657477 e7795f f3b99e f5afcc 83cad2 c6824f f37565 60bfba 417c69 b87b46 e87d4b d58737 e55353 555466')
add(5,'ベンチ がいとう しろいさく きのさく いしがき ポスト かんばん ふんすい ブランコ すべりだい シーソー すなば てつぼう たきび テント いど かざぐるま ランタン ふうせん はた','bf7642 406369 fff4d5 af7645 889697 e35847 c78041 b4cccf e97452 4bbace e6994d e7b380 6499bc ef7950 f6b054 9a9ca8 eb7574 d4873f ff8295 6bbdbf')
add(6,'りんごのき オレンジのき さくらのき もみのき おおきなき きりかぶ しげみ いけがき いわ あかいはな きいろいはな しろいはな あおいはな ピンクのはな ひまわり きのこ くさ はなばこ かぼちゃ にんじん','6abb55 88c74b f798af 328765 5cba64 b27842 78be50 64b660 93a3a6 ff5246 ffd13c fffdec 7e9cf4 ff83b3 fbc735 ee5648 65ab52 d0824c f99c31 f27a3e')
add(7,'おうち パンや カフェ としょかん こうえん はし おんがくひろば はなぞの そらいろのいえ','e6604d f09b48 56b294 709ed5 f57858 d09555 9a73ce e788af 578bd4')
export const group=c=>items.flatMap((m,i)=>m?.cat===c?[i]:[])
export const isRoof=i=>i>=41&&i<=46, walkable=i=>i>0&&i!==5&&i<=46,
 pass=i=>!i||[48,65,66,122,123,124,125,126,127,128,129].includes(i),
 step=i=>[37,38,39].includes(i)?.5:1
export function plan(type,r=0,swatch=0){
 const out=new Map(),put=(x,y,z,i,d=0,c=0)=>{
  const [a,b]=turn(x,z,r);out.set([a,y,b].join(),[a,y,b,code(i,d+r,c)])
 }
 if(type===138){
  for(let x=-2;x<=2;x++)for(let z=-1;z<=1;z++){
   put(x,-1,z,8);if(z&&Math.abs(x)!==2)put(x,0,z,52)
  }
 }else if(type===137||type===139||type===140){
  for(let x=-3;x<=3;x++)for(let z=-2;z<=2;z++){
   put(x,-1,z,type===139?10:type===137?3:1)
   if(type===140&&(x||z)&&x*z!==0)put(x,0,z,122+(x+z+5)%5)
   if(z===-2||Math.abs(x)===3&&z<2)put(x,0,z,95,Math.abs(x)===3?1:0)
  }
  if(type===137){put(-1,0,0,101);put(1,0,0,102);put(0,0,2,103)}
  if(type===139){put(-2,0,0,67);put(0,0,0,92);put(2,0,0,91);put(-2,0,2,53,2);put(2,0,2,53,2)}
  if(type===140){put(0,0,0,100);put(0,0,2,93,2)}
 }else{
  const roof=({133:41,134:41,135:43,136:44,141:42})[type],shop=type===134||type===135
  for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){
   put(x,-1,z,10)
   if(Math.abs(z)===2||Math.abs(x)===2){
    for(let y=0;y<3;y++){
     const front=z===2,corner=Math.abs(x*z)===4
     if(front&&!x&&y<2){if(!y)put(x,y,z,48,0,swatch);continue}
     if(y===1&&!corner&&(Math.abs(x)===1||!z))put(x,y,z,47,z===2?0:z===-2?2:x>0?1:3)
     else put(x,y,z,corner||y===2?12:y===0?14:15)
    }
   }
  }
  for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){
   const y=6-Math.abs(x)
   put(x,y,z,x?roof:45,x<0?3:1,swatch||(!x?[0,1,6,5,7][roof-40]:0))
   if(Math.abs(z)===2)for(let h=3;h<y;h++)put(x,h,z,x?15:12)
   if(!x&&Math.abs(z)===2)put(x,4,z,47,z===2?0:2)
  }
  put(-2,5,-1,49)
  for(let x of [-1,1])put(x,0,3,130)
  if(shop)for(let x=-1;x<=1;x++)put(x,2,3,50,0,type===135?5:1)
  if(type===134){put(1,0,0,77);put(-1,0,-1,84);put(-2,0,3,83);put(2,0,3,78)}
  else if(type===135){put(1,0,-1,79);put(-1,0,0,54);put(-1,0,1,86,2);put(2,0,3,87);put(-2,0,3,79)}
  else if(type===136){for(let x=-1;x<=1;x++)put(x,0,-1,56);put(-1,0,1,53);put(1,0,1,54)}
  else{put(-1,0,-1,55);put(1,0,-1,58);put(1,0,1,54);put(-1,0,1,65)}
 }
 return [...out.values()]
}
export function generate(seed=0,empty=false){
 const m=new Map(), set=(x,y,z,v)=>m.set(key(x,y,z),v)
 for(let z=0;z<N;z++)for(let x=0;x<N;x++){
  const river=Math.abs(x-35-Math.round(1.75*Math.sin((z-32)/6)))<=1,pond=(x-13)**2+(z-43)**2<21
  const wild=x<17||x>46||z<21||z>43, water=!empty&&(river||pond)
  let h=2
  if(!empty&&wild&&!water)h+=Math.floor(Math.max(0,1.4*Math.sin(x*.27)+1.25*Math.cos(z*.32)+.3))
  for(let y=0;y<h;y++)set(x,y,z,y?2:4)
  const trail=!empty&&!water&&(z===34&&x>17&&x<48||x===25&&z>=29&&z<=39||x===40&&z>30&&z<=36||z===38&&x>24&&x<=40)
  set(x,h,z,water?5:trail?6:1)
  if(!empty&&!trail&&!water&&wild){
   const t=hash(x,z,seed)
   if(t<.055&&x%2===0||t>.985)set(x,h+1,z,113+Math.floor(hash(z,x,seed)*5))
   else if(t<.22)set(x,h+1,z,t<.09?119:t<.1?121:t<.18?129:122+Math.floor(hash(z,x)*7))
  }
 }
 if(!empty){
  for(let [x,z,t] of [[25,28,133],[40,28,134],[36,38,138]])
   for(let [a,b,c,i] of plan(t))set(x+a,3+b,z+c,i)
  for(let [x,z,i,r=0] of [[20,31,115],[21,36,113],[24,36,99],[22,29,117],[29,29,113],[31,27,116],[32,31,119],[27,32,98],[22,32,94],[29,36,93],[27,36,94],[31,36,119],[33,39,114],[39,36,94],[44,32,115],[43,35,85],[42,35,86,1],[44,35,86,3],[44,27,116],[28,24,117],[23,24,116],[32,41,115],[26,39,119],[20,39,114],[38,25,113],[37,31,94],[24,32,122],[28,32,126],[31,32,123],[38,33,125],[29,37,124],[31,30,121],[31,33,129],[26,33,129],[23,35,129],[27,36,124],[32,35,127],[32,32,126],[22,36,123],[41,33,123],[43,33,126],[37,35,127],[21,33,124],[38,35,122],[28,37,122],[33,36,129]]){
   if(id(m.get(key(x,2,z)))===1&&!m.has(key(x,3,z)))set(x,3,z,code(i,r))
  }
  for(let x of [21,22,23,27,28,29])set(x,3,33,95)
 }
 return m
}
// Walk on any layer with headroom. Doorways and low flowers can be crossed.
export function canStand(m,x,y,z){
 if(!valid(x,y-1,z))return false
 let below=id(m.get(key(x,y-1,z)))
 return walkable(below)&&pass(id(m.get(key(x,y,z))))&&pass(id(m.get(key(x,y+1,z))))
}
export function nearest(m,x,y,z){
 for(let d=0;d<=64;d++)for(let a=-d;a<=d;a++)for(let b of new Set([d-Math.abs(a),Math.abs(a)-d])){
  if(!valid(x+a,1,z+b))continue
  for(let j=0;j<=H;j++)for(let h of [y-j,y+j])if(canStand(m,x+a,h,z+b))return key(x+a,h,z+b)
 }
 return -1
}
export function route(m,start,end,near=false){
 if(start<0||end<0)return null
 const [tx,ty,tz]=pos(end),prev=new Map([[start,-1]]),q=[start]
 for(let p=0;p<q.length;p++){
  const k=q[p],[x,y,z]=pos(k)
  if(k===end||near&&Math.abs(x-tx)+Math.abs(z-tz)<=1&&Math.abs(y-ty)<=1){
   const path=[];for(let j=k;j!==start;j=prev.get(j))path.push(j)
   return path.reverse()
  }
  for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])for(let dy of [0,1,-1]){
   let a=x+dx,b=z+dz,h=y+dy,l=key(a,h,b)
   if(prev.has(l)||!canStand(m,a,h,b))continue
   if(dy===1&&!pass(id(m.get(key(x,y+2,z))))||dy===-1&&!pass(id(m.get(key(a,y+1,b)))))continue
   prev.set(l,k);q.push(l)
  }
 }
 return null
}
