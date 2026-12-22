import {id,rot,tint,items,paint,hash,turn,plan} from './world.mjs?v=224'
const wood='a86037',honey='e89a4c',cream='fff3c9',snow='fffdf0',dark='593b36',iron='395263',red='e94f43',green='4da653',leaf='91d249',blue='80dce9',gold='ffca36',rose='ff988c'
export const cache=new Map()
export function model(v,variant=0){
 const i=id(v),k=v+variant*65536
 if(cache.has(k))return cache.get(k)
 const boxes=[],C=paint[tint(v)]||items[i].col,R=rot(v)
 // Coordinates in sixteenths, origin at bottom centre of cell.
 const b=(x,y,z,w,h,d,c=C,f=0)=>{
  let [a,l]=turn(x,z,R)
  boxes.push([a/16,(y+h/2)/16,l/16,(R%2?d:w)/16,h/16,(R%2?w:d)/16,c,f])
 }
 const slab=(y,w,h,d,c,f)=>b(0,y,0,w,h,d,c,f)
 const ball=(x,y,z,s,c,f=0)=>{
  b(x,y,z,s,s*.56,s*.72,c,f);b(x,y,z,s*.72,s*.56,s,c,f);b(x,y-s*.16,z,s*.7,s*.88,s*.7,c,f)
 }
 const legs=(h,w=5,d=5,c=wood)=>{for(let a of [-1,1])for(let l of [-1,1])b(a*w,0,l*d,2,h,2,c)}
 const panel=(h,w=15,d=13)=>{slab(0,w,h,d);slab(h,w+1,1.5,d+1,cream)}
 const plant=(x,y,z,c,s=1)=>{
  b(x,y,z,1*s,6*s,s,green,2);b(x-1*s,y+2*s,z,3*s,1.5*s,s,leaf,2)
  b(x,y+6*s,z,4*s,2*s,2*s,c,2);b(x,y+6*s,z,2*s,2*s,4*s,c,2);b(x,y+7*s,z,1.6*s,1.5*s,1.6*s,gold,2)
 }
 const bun=(x,y,z)=>{b(x,y,z,5,3,4,'ca722f');b(x,y+2,z,4,2,3,'fbb444');for(let j of [-1,1])b(x+j,y+3,z,.7,1.3,2,cream)}
 const cup=(x,y,z,c)=>{b(x,y,z,5,5,5,c);b(x,y+5,z,4,.2,4,wood);b(x+3,y+1,z,2,3,2,c)}
 const awning=(y,w=16)=>{for(let j=0;j<5;j++)b((j-2)*w/5,y,0,w/5,3,16,j%2?cream:C)}
 if(i<=36){
  if(i===1){
   slab(0,16,12,16,'b98752');slab(12,16,4,16,paint[tint(v)]||['a5d962','9fd45e','a7da64','a1d762'][variant%4],4)
   if(variant%3)for(let j=0;j<3;j++)b(-5+(variant*5+j*7)%11,16,(j-1)*4,1+j%2,.12,1.5,j?'89c454':'c8e976')
  }else if(i===5)slab(0,16,13,16,C,1)
  else if(i===6||i===7){slab(0,16,16,16,C);for(let j=0;j<3;j++)b((variant*3+j*7)%11-5,16,4*j-4,2+j,.12,2,i===6?j?'f8dca2':'dcb375':'e1d5bb')}
  else if(i>=8&&i<=13){
   slab(0,16,15.5,16,C);for(let z of [-6,-2,2,6])b(0,15.5,z,15.8,.5,3.75,C)
   for(let y of [4,10]){b(0,y,0,16.05,.45,16.05,wood)}
   if(i===8)for(let x of [-6,6])for(let z of [-5,5])b(x,16,z,.8,.2,.8,dark)
  }else if(i===14||i===16){
   slab(0,15.9,16,15.9,i===14?'ffd3a2':'667f64')
   for(let y=0;y<4;y++)for(let a of [-1,1]){
    b(a*4,y*4+.25,0,7.65,3.6,16,(y+a+variant)%3?C:i===14?'c45e46':'70965b')
    b(0,y*4+.25,a*4,16,3.6,7.65,C)
   }
  }else slab(0,16,16,16)
 }else if(i===37)slab(0,16,8,16)
 else if(i===38||i===39||i>=41&&i<=46){
  let n=i===38?2:4
  for(let j=0;j<n;j++){
   let h=i===45?8:16-j*16/n,z=(j+.5)*16/n-8
   b(0,0,z,16,h,16/n)
   if(i>=41){b(0,h-1,z,16.1,1.5,16/n+.3,C);b(-5+(j%2)*6,h+.5,z,5,.12,2.5,C,5)}
  }
  if(i===45)slab(8,16,4,8,C)
 }else if(i===40||i===47){
  slab(0,16,16,i===47?4:15,C,i===47?3:0)
  for(let j of [-7,0,7]){b(j,0,0,1.5,16,5,cream);b(0,j+7,0,16,1.5,5,cream)}
  if(i===47){slab(0,18,2,8,wood);for(let j of [-9,9])b(j,1,0,2,14,5,'479489')}
 }else if(i===48){
  slab(0,14,30,3);for(let j of [-7,7])b(j,0,0,2,32,6,wood)
  b(0,29,0,16,3,6,wood);b(0,16,0,10,10,4,blue,3)
  for(let j of [-2,2]){b(0,16,j,1,10,1,cream);b(0,20,j,10,1,1,cream);b(4,11,j,2,2,2,gold)}
 }else if(i===49){slab(0,10,18,10);slab(17,13,3,13,cream);slab(20,8,.5,8,dark)}
 else if(i===50){awning(7);for(let j=0;j<5;j++)b((j-2)*3.2,4,7,3.2,4,2,j%2?cream:C)}
 else if(i===51){slab(0,8,16,8);slab(0,11,3,11,cream);slab(13,11,3,11,cream)}
 else if([52,95,96].includes(i)){for(let x of [-6,0,6])b(x,0,0,3,12,3);for(let y of [3,8])slab(y,16,2,2)}
 else if([53,57,86,93].includes(i)){
  const w=i===93?24:i===57?18:12
  legs(6,w/2-2,4);slab(6,w,2,12);b(0,8,-5,w,8,2)
  for(let j of [-1,1]){b(j*(w/2-1),7,0,2,4,11,wood);b(j*(w/2-1),7,-5,2,10,2,wood)}
  if(i===57||i===86)b(0,8,1,w-4,2,9,cream)
  else b(0,11,-5,w+.1,.7,2.1,honey)
 }else if([54,84].includes(i)){legs(11);slab(10,16,2,16);if(i===84){slab(0,14,10,14);slab(12,16,1,16,cream)}}
 else if(i===55){legs(5);slab(4,14,3,19,wood);slab(7,14,4,18,snow);b(0,11,-6,11,2,5,cream);b(0,8,3,15,4,12);b(0,11,-2,15,2,2,rose)}
 else if(i===56||i===78){
  slab(0,16,23,8);for(let y of [2,9,16]){
   b(0,y,5,16,1,7,honey)
   if(i===56)for(let j=-3;j<=3;j++)b(j*2,y+1,5,1.8,4+(j+y)%3,4,paint[1+(j+3+y)%7])
   else for(let x of [-4,3])bun(x,y+1,6)
  }
  slab(23,17,2,10,cream)
 }else if(i===58||i===71){panel(22);for(let y of [2,9,16]){b(0,y,7,13,5,2,i===71?C:honey);b(0,y+2,8,4,1,1,cream)}}
 else if([59,60,61,62,87].includes(i)){
  let w=i===59?17:12,h=i===60?8:15
  slab(0,w,2,6,wood);slab(2,w,h,4);b(0,4,2,w-3,h-4,1,i===87?C:i===61?cream:i===60?dark:'8cc9da')
  if(i===61){b(0,8,3,1,5,1,dark);b(2,8,3,4,1,1,dark)}
  if(i===87)for(let j=0;j<3;j++)b(0,6+j*3,3,6-j,1,1,cream)
  if(i===60)for(let x of [-3,3])b(x,5,3,2,2,1,gold)
 }else if(i===63||i===76){slab(0,7,7,7);slab(6,8,2,8);if(i===63){ball(0,10,0,10,green);ball(-2,14,0,7,leaf)}else for(let j=-1;j<=1;j++)plant(j*3,7,j,paint[2+j])}
 else if([64,94,110].includes(i)){
  const h=i===94?27:i===64?17:2
  slab(0,7,3,7,iron);slab(1,2,h,2,iron);slab(h,8,2,8,iron);slab(h+2,6,8,6,'ffda79',3)
  slab(h+10,10,2,10);slab(h+12,6,2,6);slab(h+14,2,2,2,gold)
 }else if(i===65||i===66){slab(0,16,i===65?.6:4,16);slab(i===65?.6:4,12,.2,12,cream)}
 else if(i===67){legs(7);b(0,6,-3,16,14,8);b(0,8,3,16,3,6);for(let x=-7;x<=7;x+=2)b(x,11,3,1.8,1,5,snow)}
 else if([68,69,70,73].includes(i)){panel(i===69?6:10);b(0,i===69?7.5:11.5,1,11,.3,8,blue,1);b(0,8,-5,i===69?12:2,8,3,i===69?snow:iron)}
 else if(i===72||i===77||i===79){
  panel(14);b(0,2,7,11,8,1,iron);b(0,4,8,8,4,1,i===77?'ff9933':dark,3)
  for(let x of [-4,0,4])b(x,12,7,2,2,1,gold)
  if(i===79){b(0,11,-3,14,13,9,iron);b(0,21,1,12,3,7,wood);cup(0,15,3,cream)}
  if(i===77)bun(0,16,0)
  if(i===72)for(let x of [-4,4])b(x,15,0,6,1,6,dark)
 }else if(i===74){ball(0,2,0,9,C);ball(0,9,0,12,C);for(let j of [-1,1]){b(j*5,15,0,4,4,4);b(j*3,12,6,1,2,1,dark)}b(0,10,6,4,2,2,cream)}
 else if(i===75){for(let x of [-4,4])b(x,0,0,7,7,7,x>0?gold:blue);slab(7,7,7,7)}
 else if(i===80)cup(0,0,0,C)
 else if(i===81){slab(0,14,1,14,cream);for(let y=1;y<=6;y+=2){slab(y,11,1,11);slab(y+1,11,1,11,snow)}ball(0,8,0,4,red)}
 else if(i===82){slab(0,4,5,4,honey);slab(5,7,4,7,honey);ball(0,10,0,9,C);ball(0,16,0,6,cream)}
 else if(i===83){slab(0,13,6,12);b(0,6,-3,12,6,5);b(0,7,0,9,3,1,dark);for(let j=-1;j<=1;j++)b(j*3,6,3,2,1,2,cream)}
 else if(i===85||i===89){
  slab(0,2,27,2,wood)
  if(i===85){for(let j=0;j<5;j++){let w=32-5*j;slab(24+j*2,w,2,w,j%2?cream:C)}}
  else{panel(11,22);for(let x of [-10,10])b(x,10,0,2,18,2,wood);awning(27,26);bun(0,13,0)}
 }else if(i===88){slab(0,16,7,14);slab(5,17,2,15,honey);for(let x of [-5,0,5])for(let z of [-3,3])ball(x,7,z,5,x>0?red:gold)}
 else if(i===90){ball(0,2,0,11,C);slab(8,4,15,3,wood);b(0,5,5,4,4,2,dark);slab(21,6,4,4,C)}
 else if(i===91){legs(6);slab(5,14,8,14);slab(12,15,1,15,cream);slab(5,15,1,15,iron)}
 else if(i===92){slab(0,9,1,9,iron);slab(0,1,18,1,iron);ball(0,18,0,5,C)}
 else if(i===97){slab(0,16,10,7);slab(10,16,2,9,cream)}
 else if(i===98||i===99){slab(0,3,14,3,wood);slab(10,14,9,i===98?9:3);if(i===98){slab(19,12,2,8,red);b(0,15,5,9,1,1,dark);b(0,11,5,4,2,1,cream)}else b(0,14,2,8,2,1,cream)}
 else if(i===100||i===108){
  slab(0,22,5,22);slab(5,23,2,23,cream);slab(7,19,.5,19,blue,1)
  if(i===100){slab(5,5,11,5);slab(14,13,3,13,cream);slab(17,3,7,3,blue,1);for(let j of [-5,5])b(j,7,0,2,10,2,blue,1)}
  else{for(let x of [-8,8])b(x,7,0,2,16,2,wood);slab(22,22,3,20,red);slab(25,16,3,14,red)}
 }else if(i===101||i===105){for(let x of [-10,10])b(x,0,0,2,23,3);slab(22,24,2,3,honey);if(i===101){for(let x of [-5,5])b(x,6,0,1,17,1,iron);slab(5,13,2,7,honey)}}
 else if(i===102){for(let j=0;j<8;j++){b(0,j*2,10-j*3,10,2,4);for(let x of [-5,5])b(x,j*2+1,10-j*3,1,3,4,gold)}b(0,0,-11,8,14,3,red)}
 else if(i===103){slab(0,5,6,6,iron);slab(6,28,2,6);for(let x of [-10,10])b(x,8,0,6,2,7,red)}
 else if(i===104){slab(0,23,4,23,wood);slab(4,20,1,20);b(4,5,4,5,6,5,red)}
 else if(i===106){for(let j of [-3,3])b(j,0,0,4,3,14,wood);ball(0,4,0,9,C,3);ball(0,9,0,5,gold,3)}
 else if(i===107){for(let j=0;j<9;j++)for(let d of [-1,1])b((9-j)*d,j*2,0,3,3,17,j%3?C:cream)}
 else if(i===109||i===111||i===112){
  slab(0,1,22,1,wood)
  if(i===109){for(let s of [-1,1]){b(5*s,19+s*2,1,9,4,2);b(2*s,19-s*5,1,4,9,2,gold)}}
  if(i===111)ball(0,21,0,12,C,2)
  if(i===112)b(6,13,0,12,9,1)
 }else if(i>=113&&i<=117){
  slab(0,7,30,7,wood);slab(0,10,5,10,'92512d')
  if(i===116)for(let j=0;j<5;j++)slab(14+j*9,38-7*j,11,38-7*j,j%2?'49a571':C,2)
  else{
   const L=i===115?'ffc0bd':i===117?'8cd453':'adde50'
   ball(0,22,0,34,C,2);ball(-10,24,9,21,L,2);ball(10,23,-9,21,C,2);ball(-8,31,3,29,C,2);ball(8,30,-3,29,L,2);ball(-3,42,-1,25,L,2)
   for(let j=0;j<9;j++){
    const a=j*2.4,t=j%3,fruit=i===113||i===114
    ball(Math.round(Math.cos(a)*(21-t)),27+t*8,Math.round(Math.sin(a)*(21-t)),fruit?6:5,fruit?i===113?red:'ff9f19':i===115?'ffe1cf':leaf,2)
   }
  }
 }else if(i===118){slab(0,11,8,11,wood);slab(8,10,1,10,honey)}
 else if(i===119||i===121){ball(0,2,0,15,C);ball(4,7,1,10,i===119?leaf:'acbcb6')}
 else if(i===120){slab(0,16,14,13);slab(14,16,2,11,leaf)}
 else if(i>=122&&i<=127){for(let j=-1;j<=1;j++)plant(j*4,0,j?2:-3,C,i===127?1.65:j?.8:1.1)}
 else if(i===128){slab(0,4,6,4,cream);slab(5,11,3,11);slab(8,8,2,8);slab(10,3,1,3,cream)}
 else if(i===129){for(let j=-1;j<=1;j++)b(j*3,0,j,2,j?3:5,2,j?green:leaf,2)}
 else if(i===130){slab(0,15,6,7);slab(5,16,2,8,wood);for(let j=-1;j<=1;j++)plant(j*5,6,0,j?red:gold)}
 else if(i===131||i===132){ball(0,2,0,i===131?12:7,C);slab(6,3,7,3,green)}
 else if(i===144){
  b(0,0,-7,14,12,2,wood);b(0,1,-5.9,12,10,.4,'99d9ed');b(-3,7,-5.5,3,3,.5,gold)
  b(1,1,-5.3,10,4,.4,green);b(-2,1,-5,8,2,.5,leaf);b(2,4,-5,4,3,.5);b(2,3,-4.8,1,2,.5,cream)
 }else if(i===145||i===146){
  slab(0,16,.55,16);slab(.55,14,.1,14,cream);slab(.65,12,.1,12)
  if(i===145)for(let z of [-4,0,4])b(0,.75,z,12,.1,2,cream)
  else{for(let x of [-3,3])for(let z of [-3,3])b(x,.75,z,4,.1,4,snow);slab(.8,4,.1,4,gold)}
 }
 else for(let [x,y,z,t] of plan(i,R,tint(v)))for(let [a,l,d,...rest] of model(t))boxes.push([a+x,l+y,d+z,...rest])
 cache.set(k,boxes);return boxes
}
export const folk=[
 ['ミミル','fff4df','f48290','はなの そばで おちゃが したいな','カフェ'],
 ['ポル','c38351','52b7a5','パンの においが するよ！','パンや'],
 ['チップル','df9147','51a5de','いっしょに ブランコで あそぼうよ','こうえん'],
 ['ラテ','ac9da3','b086d7','しずかな ところで ほんを よみたいな','としょかん'],
 ['コロ','f4c87f','f46549','ひろばで おどるの だいすき！','おんがく'],
 ['ルッカ','e97c39','629cd1','おはなが いっぱい さいたら いいな','はなぞの'],
 ['わたし','ffcf96','38af9e']
]
export function actor(n,t,walking,shirt,action='',motion=null){
 const [,fur,coat]=folk[n],c=shirt||coat,human=n===6,ear=n===0?7:n===3||n===5?4:3
 const phase=motion?.stride??t*8,air=motion?.air||0
 const a=[],hop=walking?Math.abs(Math.sin(phase))*.13:Math.sin(t*3)*.022
 const b=(x,y,z,w,h,d,col)=>a.push([x/12,(y+h/2)/12+hop,z/12,w/12,h/12,d/12,col,0])
 for(let s of [-1,1]){
  const swing=air?s:walking?Math.sin(phase)*s:0
  b(2*s,Math.max(0,swing),swing*2+(action==='seat'?3:0),3,3,3,human?wood:fur)
  b(4*s,3+swing+(action==='dance'?4+Math.sin(t*17):air?4:0),-swing*2,2,4,3,fur)
 }
 b(0,2,0,7,6,6,c);b(0,6,0,8,1,6,cream);b(0,3,3,.9,2,.5,gold)
 b(0,8,0,12,8,9,fur);b(0,7,0,10,10,8,fur);b(0,9,0,10,6,10,fur)
 if(human){
  b(0,9,-3,13,8,6,wood);b(0,14,1,12,3,9,wood)
  for(let s of [-1,1])b(s*5,11,3,2,5,4,wood)
  b(-2,13,5,3,3,1,wood);b(0,16,0,16,1.5,14,'ffcd52');b(0,17,0,11,3,10,'ffe18b');b(0,17,0,11.2,1,10.2,c);b(4,17,5,2,2,2,cream)
 }else{
  for(let s of [-1,1]){
   let e=n===4?9:ear
   b(s*4.5,n===4?10:15,0,n===4?4:3.5,e,4,n===4?wood:fur)
   if(n!==4)b(s*4.5,15.6,2,2,e-.6,1,n===5?dark:rose)
  }
  b(0,8,5,6,3,1.5,cream);b(0,10,6,1.7,1,1,dark)
  b(0,3,-4,4,n===2?8:3,n===2?6:3,n===2?wood:fur)
 }
 for(let s of [-1,1]){
  const blink=(t+n*.4)%4<.11
  b(s*2.9,11,5,1.35,blink?.35:2,1,'392934')
  if(!blink)b(s*2.9-.22,12.3,5.6,.45,.45,.15,snow)
  b(s*4.5,10,4.9,1.6,.8,.6,rose)
 }
 b(0,9, human?5:5.9,1.2,.48,.5,dark)
 if(action==='bread'){b(0,3,5,6,3,3,honey);b(0,6,5,4,1,2,gold)}
 if(action==='book')for(let j of [-1,1]){b(j*2,4,5,4,3,1,red);b(j*2,7,5,3,.5,1,cream)}
 if(action==='tea')b(2,5,5,3,3,3,cream)
 if(action==='rain'){b(5,4,2,.5,20,.5,iron);for(let j=0;j<3;j++)b(0,23+j,0,19-j*4,1,19-j*4,c)}
 if(motion)for(let box of a){
  box[0]+=(box[1]-.2)*(motion.lean||0)
  box[2]+=box[1]*(motion.speed||0)*.024
  const scale=1-(motion.squash||0)*.72
  box[1]*=scale;box[4]*=scale
 }
 return a
}
// Edge details and mounting offsets are derived from neighbours, never saved.
export function connected(m,k,v,x,z,far=false){
 const i=id(v),t=rot(v),c=paint[tint(v)]||items[i].col
 const below=id(m.get(k-65536))
 if(far&&i===1)return [[0,.5,0,1,1,1,'a4d961',4]]
 let boxes=model(v,i<=16?Math.floor(hash(x,z)*12):0)
 if(i===48)return boxes
 if(below===54||below===84||below===73){
  const off=below===54?-.25:below===84?-.1875:-.28
  if(i>=53)return boxes.map(([a,b,...rest])=>[a,b+off,...rest])
 }
 if([61,62].includes(i)&&[12,14,15,10,11].includes(id(m.get(k+[ -256,-1,256,1 ][t])))){
  const [a,b]=turn(0,-.32,t);return boxes.map(([u,y,w,...rest])=>[u+a,y,w+b,...rest])
 }
 if(![6,7,40,84,95,96,130].includes(i))return boxes
 const links=[256,1,-256,-1].map((d,j)=>((j!==1||x<255)&&(j!==3||x>0))&&id(m.get(k+d))===i)
 const ext=(j,y,l,w,h,d,col)=>{
  const [a,b]=turn(0,l,j);boxes.push([a,y,b,j%2?d:w,h,j%2?w:d,col,0])
 }
 if(i===95||i===96){
  if(!links.some(Boolean))return boxes
  boxes=[[0,.39,0,.2,.78,.2,c,0]]
  links.forEach((yes,j)=>{if(yes)for(let y of [.23,.56])ext(j,y,.26,.13,.13,.52,c)})
 }else if(i===6||i===7){
  boxes=boxes.slice();links.forEach((yes,j)=>{if(!yes)ext(j,1.007,.46,1,.016,.08,i===6?'d9ad6c':'b6aa98')})
 }else if(i===40){
  boxes=[[0,.5,0,t%2?.15:1,1,t%2?1:.15,c,3]]
  for(let side of [-1,1]){
   if(id(m.get(k+side*65536))!==40)boxes.push([0,.5+.47*side,0,t%2?.19:1,.06,t%2?1:.19,cream,0])
   if(id(m.get(k+side*(t%2?256:1)))!==40)boxes.push([t%2?0:.47*side,.5,t%2?.47*side:0,t%2?.19:.07,1,t%2?.07:.19,cream,0])
  }
 }else{
  boxes=boxes.slice()
  links.forEach((yes,j)=>{if(yes)ext(j,i===84?.78:.34,.3,i===84?.99:.46,.09,.42,i===84?cream:wood)})
 }
 return boxes
}
