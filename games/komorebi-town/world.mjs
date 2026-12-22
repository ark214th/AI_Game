// A cell contains a material, a quarter turn and an optional paint swatch.
export const N=256,H=32, L=N*N, key=(x,y,z)=>x+N*z+L*y,
 pos=k=>[k&255,k>>16,(k>>8)&255], valid=(x,y,z)=>x>=0&&x<N&&y>=0&&y<H&&z>=0&&z<N,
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
add(7,'おうち パンや カフェ としょかん こうえん はし おんがくひろば はなぞの そらいろのいえ おやしき にかいだて','e6604d f09b48 56b294 709ed5 f57858 d09555 9a73ce e788af 578bd4 ab76c7 3ea68c')
add(3,'かざりえ しましまラグ はなもようのラグ','e99a3b 7bcfc6 f99d9d')
export const isPlan=i=>i>=133&&i<=143
export const group=c=>items.flatMap((m,i)=>m?.cat===c?[i]:[])
export const isRoof=i=>i>=41&&i<=46, walkable=i=>i>0&&i!==5&&i<=46,
 pass=i=>!i||[48,65,66,144,145,146,122,123,124,125,126,127,128,129].includes(i),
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
  const [width,depth]=houseSize(type),left=-width/2,right=width/2-1,back=-depth/2,front=depth/2-1
  const roof=({133:41,134:41,135:43,136:44,141:42,142:44,143:43,0:41})[type]
  const top=type===143?8:4,shop=type===134||type===135
  for(let x=left;x<=right;x++)for(let z=back;z<=front;z++){
   put(x,-1,z,10)
   if(top===8&&!(x===left+1&&z>=back+2&&z<=back+5))put(x,3,z,11)
   if(x!==left&&x!==right&&z!==front&&z!==back)continue
   const corner=(x===left||x===right)&&(z===front||z===back)
   const door=z===front&&(x===0||x===-1)
   const side=x===left||x===right
   const window=side?(z===-2||z===1||z===2):[2,3].includes(Math.abs(x+.5)-.5)
   for(let y=0;y<top;y++){
    if(door&&y<2){if(!y)put(x,y,z,48,0,swatch);continue}
    if(window&&!corner&&y%4===1)put(x,y,z,47,side?x===left?3:1:z===front?0:2)
    else put(x,y,z,corner||y%4===3?12:y%4===0?14:15)
   }
  }
  if(top===8)for(let j=0;j<4;j++)put(left+1,j,back+5-j,38)
  for(let x=left-1;x<=right+1;x++)for(let z=back-1;z<=front+1;z++){
   const level=width/2-Math.floor(Math.abs(x+.5)),y=top+Math.floor(level/2)
   put(x,y,z,level%2?roof:46,x<0?3:1,swatch||[0,1,6,5,7][roof-40])
   if(z===front||z===back){
    for(let h=top;h<y;h++)put(x,h,z,x===0||x===-1?12:15)
    if(x===0&&y>top+1)put(x,top,z,47,z===front?0:2)
   }
  }
  put(left+2,top+2,back+2,49)
  for(let x of [-4,-3,2,3])put(x,0,front+1,130)
  if(shop)for(let x=-2;x<=1;x++)put(x,2,front+1,50,0,type===135?5:1)
  if(type===134){put(2,0,front-1,77);put(3,0,front+1,78);put(-2,0,front-2,83);put(1,0,1,84);put(-2,0,0,78)}
  else if(type===135){put(2,0,-2,79);put(1,0,-2,84);for(let z of [-1,2])for(let x of [-2,2]){put(x,0,z,54);put(x-1,0,z,86,1);put(x+1,0,z,86,3)}put(0,0,-3,56)}
  else if(type===136){for(let x=-3;x<=3;x++)put(x,0,back+1,56);for(let x of [-2,1]){put(x,0,-1,54);put(x,0,0,53,2);put(x,1,-1,76)}}
  else if(!type){put(left+1,0,back+1,63);put(right-1,0,back+1,58);put(right-1,0,back+2,64);put(-2,1,back+1,144,0,3)}
  else{put(-2,0,-2,55);put(-1,0,-2,58);put(2,0,1,54);put(1,0,1,53,1);put(2,1,1,76);put(2,0,-2,63);put(-2,0,1,145)}
 }
 return [...out.values()]
}
export function houseSize(type){
 return type===142?[20,16]:[0,141,143].includes(type)?[14,12]:[10,10]
}
// Indexed by 16×16 columns. Rendering walks only the chunks near the camera.
export class Landscape extends Map{
 constructor(){super();this.chunks=new Map();this.props=new Set()}
 set(k,v){
  const chunk=(k>>4&15)+(k>>12&15)*16
  if(!this.chunks.has(chunk))this.chunks.set(chunk,new Set())
  this.chunks.get(chunk).add(k)
  if(id(v)>=53&&id(v)<=127)this.props.add(k);else this.props.delete(k)
  return super.set(k,v)
 }
 delete(k){
  this.chunks.get((k>>4&15)+(k>>12&15)*16)?.delete(k);this.props.delete(k)
  return super.delete(k)
 }
 *around(x,z,r){
  for(let a=Math.max(0,Math.floor((x-r)/16));a<=Math.min(15,(x+r)>>4);a++)
   for(let b=Math.max(0,Math.floor((z-r)/16));b<=Math.min(15,(z+r)>>4);b++)
    for(let k of this.chunks.get(a+b*16)||[])yield [k,this.get(k)]
 }
}
export const home=[40,3,46],ford=[55,3,55],plot=[69,3,48]
export function river(z){
 const d=Math.max(0,Math.abs(z-55)-13)
 return 55+Math.round(8*Math.sin(d/14)+3*Math.sin(d/8))
}
export function terrain(x,z,empty=false){
 if(empty)return [2,1]
 const delta=Math.abs(x-river(z)),coast=223+Math.floor(5*Math.sin(x/11))
 const lake=((x-133)/23)**2+((z-114)/17)**2,arm=z>124&&z<175&&Math.abs(x-river(z)-Math.round(14*Math.sin((z-124)/51*Math.PI)))<2
 if(delta<2||lake<1||z>coast||arm)return [2,5]
 if(z>coast-6||lake<1.17)return [2,3]
 if(x<86&&z<83&&x>22&&z>24)return [2,1]
 const height=Math.max(0,Math.floor(Math.min(1,(delta-2)/10)*Math.min(1,Math.max(0,(coast-z-6)/14))*Math.min(1,Math.max(0,(lake-1.17)*2))*Math.min(1,Math.max(0,Math.max(22-x,24-z,x-86,z-83)/14))*(2+3*Math.sin(x*.072)*Math.sin(z*.079)+1.5*Math.cos(x*.156+z*.04))))
 return [2+height,1]
}
export function generate(seed=0,empty=false){
 const m=new Landscape(),set=(x,y,z,v)=>m.set(key(x,y,z),v)
 for(let z=0;z<N;z++)for(let x=0;x<N;x++){
  let [h,mat]=terrain(x,z,empty)
  for(let y=0;y<h;y++)set(x,y,z,y?2:4)
  const start=x>=29&&x<80&&z>=35&&z<=65
  if(!empty&&start&&mat===1&&((x===39||x===40)&&z>=50&&z<=55||x>=39&&x<=53&&z===55))mat=6
  set(x,h,z,mat)
  if(empty||mat!==1||start)continue
  let n=hash(x,z,seed+31),woods=(z<23||x>175&&z<75||x<28&&z>85)
  if(n<(woods?.056:.0034))set(x,h+1,z,113+Math.floor(hash(z,x,11)*5))
  else if(n>.961)set(x,h+1,z,n>.995?119:n>.99?129:122+Math.floor(hash(z,x)*7))
 }
 if(!empty){
  for(let [x,y,z,v] of plan(0))set(40+x,3+y,46+z,v)
  for(let [x,z,i] of [[31,49,115],[49,43,113],[45,58,114],[60,62,117],[32,60,116],[79,40,115],[52,61,113],[35,54,93],[37,53,98],[43,53,94],[46,54,119],[48,56,124],[47,56,122],[52,54,127],[58,53,123],[61,55,126],[31,52,119],[34,56,123],[36,56,126],[38,53,125],[41,53,124],[38,56,129],[43,56,122],[50,57,129],[37,58,123],[46,56,125],[50,53,124],[50,55,6],[59,59,129],[32,54,122],[31,55,123],[59,52,99],[53,52,119],[51,51,126],[33,57,124],[34,57,125],[35,57,122]]){
   if(i!==6)set(x,3,z,i)
  }
  for(let x of [33,34,35,36,43,44,45,46])set(x,3,53,95)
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
 // Prefer an adjacent free tile on the same floor over the roof above a chair.
 for(let d=0;d<5;d++)for(let a=-d;a<=d;a++)for(let b of [d-Math.abs(a),Math.abs(a)-d])
  if(canStand(m,x+a,y,z+b))return key(x+a,y,z+b)
 for(let d=0;d<N;d++)for(let a=-d;a<=d;a++)for(let b of new Set([d-Math.abs(a),Math.abs(a)-d])){
  if(!valid(x+a,1,z+b))continue
  for(let j=0;j<=H;j++)for(let h of [y-j,y+j])if(canStand(m,x+a,h,z+b))return key(x+a,h,z+b)
 }
 return -1
}
export function route(m,start,end,near=false){
 if(start<0||end<0)return null
 const [tx,ty,tz]=pos(end),prev=new Map([[start,-1]]),q=[start]
 for(let p=0;p<q.length&&p<9000;p++){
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
