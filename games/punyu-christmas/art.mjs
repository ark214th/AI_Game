import {measure} from './lifecycle.mjs';
// Coordinates are in picture-book units, with the origin at the top left.
import {drawCreature,rr,star,heartPath,FONT} from '../fushigi-pet-hotel/draw.mjs';
export const W=1200,H=820,pi=Math.PI, S=Math.sin,C=Math.cos,ink='#563345',red='#e93c52',mint='#168e85',gold='#ffd561',ivory='#fff9e8';
export const colors=['#f35771','#ffad47','#ffe26b','#39cba6','#5fb6fa','#a081e7','#ff9ecb','#fff6ec'];
export const canvas=document.querySelector('canvas');
export let c=canvas.getContext('2d'), t=0;
export const time=v=>t=v;
let cache,scale;
export function fit(){
 const el=document.body, b=getComputedStyle(el);
 const safe={left:parseFloat(b.paddingLeft),right:parseFloat(b.paddingRight),
             top:parseFloat(b.paddingTop),bottom:parseFloat(b.paddingBottom)};
 const viewport=window.visualViewport;
 const size=measure(viewport?.width || el.clientWidth,viewport?.height || el.clientHeight,safe,W,H);
 el.classList.toggle('vertical',size.portrait);
 if(size.portrait)return true;
 canvas.style.cssText='left:'+size.left+'px;top:'+size.top+'px;width:'+size.width+'px;height:'+size.height+'px';
 const ratio=Math.max(1,Math.min(1.65,devicePixelRatio*size.width/W));
 if(ratio!==scale){
  scale=ratio;
  canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);init();cache=null
 }
 return false
}
function init(){c.setTransform(scale,0,0,scale,0,0);c.lineCap=c.lineJoin='round'}

export function backdrop(key,draw){
 if(cache?.key!==key){
  const sheet=document.createElement('canvas'),prev=c;
  sheet.width=canvas.width;sheet.height=canvas.height;c=sheet.getContext('2d');init();draw();c=prev;cache={key,sheet}
 }
 c.drawImage(cache.sheet,0,0,W,H)
}
export function at(x,y,k,a,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);fn();c.restore()}
export function paint(f,s,l=3){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}}
export function box(x,y,w,h,r,f,s,l){rr(c,x,y,w,h,r);paint(f,s,l)}
export function oval(x,y,w,h,f,s,l,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,2*pi);paint(f,s,l)}
export function dot(x,y,r,f,s,l){oval(x,y,r,r,f,s,l)}
export function path(d,f,s,l=3){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.lineWidth=l;c.strokeStyle=s;c.stroke(p)}}
export function line(x,y,u,v,f,l){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);paint(null,f,l)}
export function gradient(y,h,...cols){let g=c.createLinearGradient(0,y,0,y+h);cols.forEach((co,i)=>g.addColorStop(i/(cols.length-1),co));return g}
export function glow(x,y,r,col='#ffdb75'){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'ac');g.addColorStop(1,col+'00');dot(x,y,r,g)}
export function txt(a,x,y,n=30,f=ink,sw=0,out=ivory,max=1150){
 c.font='900 '+n+'px '+FONT;c.textAlign='center';c.textBaseline='middle';
 if(sw){c.lineWidth=sw;c.strokeStyle=out;c.strokeText(a,x,y,max)}
 c.fillStyle=f;c.fillText(a,x,y,max)
}
export function spark(x,y,r,f=gold,stroke,rot=0,n=5){star(c,x,y,r,r*(n===4?.28:.55),n,rot-pi/2);paint(f,stroke,r*.09)}
export function heart(x,y,r,col=red){heartPath(c,x,y,r);paint(col)}
export function bow(x,y,k,col=red){at(x,y,k,0,()=>{
 path('M0 0L-19 25L-20 16L-30 15L-7 -5M0 0L20 25L20 16L31 15L7 -5',col,'#6e424535',2);
 path('M0 0Q-39 -36 -33 -2Q-32 20 0 2Q32 20 33 -2Q38 -35 0 0',col,'#60224142',3);
 dot(0,0,9,col,'#61284144',2);dot(-3,-3,3,'#ffffffaa');line(-25,-10,-19,-8,'#ffffff88',4);line(20,-8,26,-10,'#ffffff88',4)
})}
export function parcel(x,y,k,co=red,rib=gold,style=0,pose={}){
 at(x,y,k,0,()=>{
 box(-47,-29,94,74,7,co,'#7e394546',3);
 for(let j=0;j<3;j++)for(let i=-1;i<=1;i++){
 let a=i*30,b=j*17-6;
 if(!style)dot(a,b,4,'#fff6d1b0');else if(style===1)spark(a,b,7,'#fff7cebb');else heart(a,b+3,12,'#fff2dcbb')
 }
 const {lid=0,unwind=0,pull=0}=pose;
 box(-47,-25,94,13,2,'#79254644');
 if(unwind<1)box(-10,-23+68*unwind,20,68*(1-unwind),2,rib);
 if(lid>0)oval(0,-23,45,6,'#924159');
 at(-84*lid,-29-124*lid+47*lid*lid,1,-1.7*lid,()=>{
  box(-52,-11,104,23,6,co,'#76284660',2);
  line(-46,-7,46,-7,'#ffffff63',4);
  if(unwind<1)box(-10,-11,20*(1-unwind),23,2,rib);
  if(pull||unwind){
   const dy=-16-pull*38-unwind*64;
   for(let d of [-1,1]){
    c.beginPath();c.moveTo(0,dy);c.quadraticCurveTo(d*(41+60*unwind),dy-13,d*(17+94*unwind),dy+18+34*unwind);paint(null,rib,7)
   }
  }
  bow(0,-15-pull*38-unwind*64,1+.2*pull,rib)
 });

 })}
function hat(x,y,k,a=0,col=red){
 at(x,y,k,a,()=>{
 path('M-43 1Q-18 -76 27 -46Q55 -35 54 -8Q38 -20 33 2Z',col,'#aa3746',3);
 path('M-35 -10Q-13 -48 8 -44',null,'#ffffff5a',5);
 dot(53,-7,14,ivory,'#ebc7bf',2);
 box(-48,-9,91,21,10,ivory,'#f8cfc7',2);
 for(let i=0;i<6;i++)oval(-38+i*14,0,9,11,ivory)
 })}
export function pun(x,y,r,mood='normal',sq=0,wear=0){
 const a=r/100;
 at(x,y-r*(1-sq),a,0,()=>{
 if(wear<0)return;
 path('M-70 39 Q-130 75 -143 55 Q-129 109 -61 79L56 76L88 43Z',wear===3?'#18a18f':red,ivory,6);
 });
 drawCreature(c,'punyu',x,y,r,{mood,sq,t,bow:wear<0});
 if(wear<0)return;
 at(x,y-r*(1-sq),a*(1-sq),0,()=>{
 if(wear===1){antlers(0,-70,1);bow(39,-80,.85)}
 else if(wear===2){at(0,-83,1,-.1,()=>{box(-39,-50,74,54,9,'#294968');box(-56,-4,112,13,6,'#152f51');box(-39,-18,74,13,2,red);spark(20,-12,12)})}
 else if(wear===3){spark(37,-81,28,gold,'#ff9534');spark(72,-61,14,ivory,'#e19b36')}
 else hat(-17,-78,1.26,-.24);
 bow(0,60,1.16,wear===3?mint:red);dot(0,65,13,gold,'#c27928',3);dot(-4,62,4,ivory);dot(0,73,4,ink)
 })
}
export function friend(id,x,y,r,mood='normal',sq=0){drawCreature(c,id,x,y,r,{t,mood,sq})}
export function santa(x,y,k,wave=false){
 at(x,y,k,0,()=>{
 for(let d of [-1,1]){oval(38*d,-10,30,15,'#573447');at(61*d,-80,1,d*(wave?1.96+.27*S(t*6):.62),()=>{
 box(-17,-12,34,53,17,red);box(-20,22,40,17,8,ivory);oval(0,47,17,20,'#0c806e');dot(-11*d,42,9,'#149988')})}
 box(-67,-124,134,116,42,red);box(-68,-35,136,17,6,ink);box(-17,-38,34,24,5,ink,gold,6);
 for(let i=0;i<12;i++)dot(67*C(i*pi/6),-118+59*S(i*pi/6),24,'#fff9e8','#efc6be',3);
 oval(0,-116,77,68,'#fff9e8');oval(0,-139,61,41,'#ffbd98');
 for(let d of [-1,1]){oval(39*d,-122,16,9,'#fa8284');oval(d*27,-139,5.4,8,'#502b32');oval(d*29,-155,15,6,'#fffcec',null,0,d*.21)}
 oval(0,-97,14,12,'#932e40');oval(0,-90,10,6,'#f7767a');
 for(let d of [-1,1])oval(d*22,-111,27,12,'#fffdf6','#f3d7cb',2,d*.27);
 oval(0,-123,16,12,'#ee705f');dot(-4,-127,4,'#ffb09c');hat(0,-179,1.68,.06)
 })
}
function antlers(x,y,k){at(x,y,k,0,()=>{
 for(let d of [-1,1]){c.save();c.scale(d,1);path('M26 9Q52 -17 38 -52M42 -34Q68 -34 66 -59M44 -16Q76 -12 82 -30',null,'#712f3d',15);path('M26 9Q52 -17 38 -52M42 -34Q68 -34 66 -59M44 -16Q76 -12 82 -30',null,'#b25b39',9);c.restore()}
})}
export function deer(x,y,k){
 at(x,y,k,-.04,()=>{
 oval(-72,6,25,14,ivory,null,0,.42);
 for(let j=0;j<4;j++)at(j<2?-42:16,44,1,(j<2?.84:-.82)+.36*S(t*8+j*3),()=>{
 box(-11,-8,22,58,10,'#ba6d45');box(-11,30,22,22,7,'#683239')});
 oval(-15,27,65,43,'#c47741','#85403c',4);oval(-5,48,42,20,'#ffddad');
 for(let j=0;j<3;j++)dot(-57+j*13,18-j%2*11,4,ivory);
 at(43,-28,1,.13*S(t*4),()=>{
 antlers(0,-43,.94);
 for(let d of [-1,1]){oval(d*58,-30,28,15,'#be7140','#84433c',4,-.58*d);oval(d*58,-28,17,8,'#ffb292',null,0,-.55*d)}
 oval(0,2,60,55,'#d98b50','#93493c',4);
 for(let d of [-1,1]){oval(d*26+6,0,6,10,'#422638');dot(d*26+8,-4,2,ivory);oval(d*40+4,17,12,7,'#ff8b7b')}
 oval(7,26,32,23,'#ffe4b7');path('M-3 28Q8 43 18 28',null,ink,3);oval(8,14,16,12,red,'#bc3647');dot(4,10,4,ivory);
 path('M-43 40Q0 68 32 47',null,red,14);dot(-3,62,12,gold,'#b86739');dot(-6,58,3,ivory)
 })
 })
}
export function sleigh(x,y,k,wear=0,big=false){
 at(x,y,k,-.12,()=>{
 path('M-102 6Q20 108 130 14M-102 14Q20 122 130 27',null,'#fff1ae',4);
 deer(164,0+6*S(t*5),.94);
 parcel(-294,-35,.94,'#14b995');parcel(-232,-82,.86,'#ffa33f',red,1);
 if(big)santa(-207,39,.78,true);
 pun(-95,39,big?83:88,'normal',.022*S(t*7),wear);
 path('M-288 39L-265 98M-78 52L-92 98M-339 98H-20Q31 94 13 68Q3 55 -11 68',null,'#be6839',13);
 path('M-288 39L-265 98M-78 52L-92 98M-339 98H-20Q31 94 13 68Q3 55 -11 68',null,'#ffcf63',8);
 path('M-359 -10Q-317 -28 -282 2Q-144 44 -65 -7Q-17 -42 -21 -11Q-25 4 -41 0Q-34 73 -105 73H-265Q-325 67 -336 8Q-361 15 -359 -10Z',gradient(-10,85,'#ff5461','#be133e'),'#962947',6);
 path('M-346 -3Q-321 -17 -287 7Q-144 55 -59 -3Q-27 -25 -29 -7M-293 57Q-220 81 -77 61',null,'#ffdb70',8);
 for(let i=0;i<6;i++)spark(-285+i*39,31+10*S(i*.62),10,'#fff2b1',null,0,4);
 dot(-45,0,12,gold);dot(-341,0,12,gold)
 })
}
export function pine(x,y,k,lit=false,day=false){
 at(x,y,k,0,()=>{
 box(-12,-50,24,51,4,'#754355');
 for(let j=0;j<4;j++)at(0,-19-j*47,1-j*.158,0,()=>{
 path('M0 -127Q-26 -60 -92 -16Q-111 9 -43 -3Q0 24 46 -4Q109 10 91 -13Q27 -59 0 -127',day?'#3f9992':j%2?'#156475':'#174e68','#15365d55',4);
 path('M0 -127Q-23 -69 -84 -27Q-95 -4 -41 -20Q-7 4 34 -19Q104 1 83 -24Q29 -70 0 -127',day?'#fcfcff':'#bad9f6');
 path('M0 -127Q-21 -72 -74 -35Q-59 -26 -29 -39Q-9 -25 27 -42Q62 -29 68 -39Q21 -86 0 -127',day?'#ffffff':'#eaf5ff');
 if(lit){
 path('M-74 -35Q0 14 74 -35',null,'#e4a652',3);
 for(let i=-2;i<=2;i++){let a=i*32,b=-11-i*i*5;glow(a,b,22);dot(a,b,8,colors[(i+2+j)%7],'#ffd97d',1.5);dot(a-2,b-3,3,ivory)}
 }
 });
 if(lit){glow(0,-224,62);spark(0,-224,31,gold,'#fff7b1');spark(0,-224,17,'#fff6d7')}
 })
}
export function house(x,y,k,i=0,day=false){
 at(x,y,k,0,()=>{
 const wall=['#e98277','#d79051','#50afa7','#7e85c4','#e786a0','#6d99ca'][i%6];
 oval(0,3,123,13,'#5769ae38');box(-92,-109,184,112,9,wall,'#754759',4);
 box(41,-173,29,70,3,'#a54d53');box(35,-182,42,16,7,ivory);
 path('M-113 -104L-4 -186L109 -104Z',wall,'#744555',5);
 path('M-108 -95L-2 -173L106 -95',null,'#773b58',23);
 path('M-113 -108L-3 -187L113 -105',null,'#c2d5f6',28);
 path('M-113 -115L-3 -193L113 -113',null,'#fffaff',22);
 dot(0,-123,19,'#fff1a1','#813c50',6);line(0,-140,0,-106,'#ad6150',4);line(-18,-122,18,-122,'#ad6150',4);
 box(-21,-66,42,70,19,'#743956',ivory,5);dot(11,-23,4,gold);
 for(let d of [-1,1]){
 let a=55*d;
 box(a-20,-76,40,48,6,day?'#a6edff':'#ffca58','#964754',6);
 if(!day)glow(a,-49,67);
 line(a,-74,a,-29,'#aa624a',4);line(a-19,-54,a+19,-54,'#aa624a',4);box(a-27,-31,54,10,5,ivory);
 }
 for(let j=-5;j<=5;j++){let a=j*18,b=-91-Math.abs(j)*1.8;dot(a,b,5,colors[(j+5)%5]);dot(a,b-1,2,ivory)}
 dot(0,-65,14,null,'#146354',8);bow(0,-77,.39);
 for(let d of [-1,1])oval(66*d,0,45,9,day?'#fff':'#cbe1fd')
 })
}
export function sky(day=false,moon=true){
 box(0,0,W,H,0,day?gradient(0,625,'#5fbeeb','#cfedff','#ffefd6'):gradient(0,690,'#142457','#285499','#738ed1','#fda8b3'));
 if(!day){
 for(let i=0;i<175;i++)dot((i*417.93)%W,((i+3)*79.95)%533,1+1.3*S(i)**2,'#fffaeaaa');
 if(moon){glow(970,192,220);dot(970,192,86,'#fff7c5');dot(954,174,67,'#fffbdc');}
 }
 for(let j=0;j<2;j++){
 c.beginPath();c.moveTo(0,H);
 for(let i=-1;i<12;i++)c.lineTo(i*130,440+j*76+S(i*4.33+j*7)*74);
 c.lineTo(W,H);paint(day?['#b0d5f0','#99bfdf'][j]:['#717cc0','#535fa3'][j]);
 }
 for(let i=0;i<44;i++){
 let x=i*29,y=503+S(i*.24)*28;
 c.beginPath();c.moveTo(x-44,y+60);c.lineTo(x,y-55-57*S(i*13));c.lineTo(x+44,y+60);paint(day?'#76adc6':'#3c5990')
 }
 oval(610,687,1080,194,day?'#e3f4ff':'#99bbec');
 box(0,598,W,242,0,day?'#f4fdff':'#c3d8fa')
}
export function snow(n=96,night=false){
 for(let i=0;i<n;i++){
 let x=((i*522.143+62*S(i+t*.56)+110)%1360)-76,y=(i*119.8+(24+13*(i%5))*t)%875-20;
 dot(x,y,1.3+(i%5)*.76,'#ffffffbc');
 if(night&&i%6===1)spark(i*391.274%W,78+(i*733.44)%410,6+5*S(i*88+t*3),ivory,null,.1,4)
 }
}
export function village(day=false){
 sky(day);
 for(let i=0;i<11;i++){let x=i*130-40,y=538+28*S(i*1.8);
 pine(x-70,y,.5+S(i)*.14,false,day);house(x,y,.53,i,day)}
 oval(610,807,980,262,day?'#d2ebfc':'#abc6f5');
 for(let i=0;i<7;i++){let x=143+i*149,y=638+49*S(i*1.48);
 house(x,y,.86,i+4,day);pine(x-70,y+16,.6+.29*S(i*2),true,day)}
 oval(590,936,1090,309,day?'#f4fbff':'#e3eeff');
 for(let d of [-1,1]){
 pine(600+d*444,720,1.25,true,day);pine(600+d*578,810,2.2,true,day);
 oval(600+d*532,841,304,83,day?'#fff':'#f3f7ff');
 }
}
export function garland(y=0){
 for(let j=0;j<4;j++){
 at(j*300,y,1,0,()=>{
 path('M0 -12 Q150 96 300 -12',null,'#104f56',17);
 for(let i=0;i<=20;i++){let x=i*15,b=-12+216*(i/20)*(1-i/20);
 oval(x,b-2,20,10,i%2?'#1d8470':'#12605b',null,0,(i%2-.5)*1.5);
 if(i%2){line(x,b,x,b+16,'#784038',3);glow(x,b+18,18);dot(x,b+18,7,colors[(i+j)%7]);dot(x-2,b+16,2,'white')}
 }
 bow(0,8,1.1)
 })
 }
}
export function room(i,night=false){
 const light=['#ffe0dc','#d4f1df','#ffe4bc','#d2eff9','#ffd9ed','#dedaef'][i%6];
 box(0,0,W,H,0,light);
 for(let x=0;x<W;x+=50){box(x,0,18,340,0,'#ffffff4b');for(let y=50;y<300;y+=92)spark(x+34,y,7,'#ffffff99',null,0,4)}
 box(0,304,W,530,0,gradient(300,500,'#cc8060','#f7c18c'));
 for(let j=0;j<10;j++){
 let y=310+j*58;
 line(0,y,W,y,'#9e565642',5);line(0,y+5,W,y+5,'#ffedb652',3);
 for(let a=0;a<4;a++)line(370*a+j%2*183,y,370*a+j%2*183,y+56,'#99504b37',4)
 }
 box(0,284,W,28,3,'#ab5b56');box(0,279,W,10,4,ivory);
 for(let x of [289,911]){
 box(x-106,67,212,185,28,'#9d5554',ivory,9);
 box(x-92,81,184,151,18,night?'#284783':'#7acbf3');
 for(let a=0;a<10;a++)dot(x-70+a*16,101+(a*53)%94,3,'#fff');
 oval(x,214,89,19,'#e9fbff');pine(x+31,220,.48,false,!night);
 line(x,82,x,234,ivory,11);line(x-95,159,x+95,159,ivory,10);box(x-124,239,248,18,7,ivory,'#bd735c',3)
 }
 oval(600,559,515,222,night?'#a397cc':light,ivory,14);oval(600,559,492,205,null,'#bb6a7149',4);
 for(let j=0;j<30;j++)spark(600+462*C(j*.21),559+183*S(j*.21),11,'#ffffff88',null,0,4);
 pine(83,347,1,true,true);garland();
 if(night)box(0,0,W,H,0,'#17275a6b')
}
