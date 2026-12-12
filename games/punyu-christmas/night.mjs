import {unit,smooth,out,mix,jump,spring,arc} from './motion.mjs';
import {around,twirl,confetti,fade,trailStar,praise} from './effects.mjs';
import {chime} from './engine.mjs';
import {c,pi} from './art.mjs';
import {t,S,C,box,dot,line,spark,oval,path,glow,txt,at,backdrop,ink,red,mint,gold,ivory,colors,heart,pine,house,room,sleigh,parcel,pun,friend,sky,snow,bow} from './art.mjs';
import {save as D,registered as screens,go,persist,v,age,dt,hit,region,button,header,hint,panel,pop,tip,tone,stroke,drag} from './engine.mjs';
import {kids,wrap} from './gifts.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const dist=(x,y)=>Math.hypot(x-v.x,y-v.y);
function cloud(x,y,k,dark=false){
 at(x,y,k,0,()=>{
 for(let [a,b,r] of [[-57,1,37],[53,-3,41],[0,-17,55],[-26,10,36],[19,15,33]])dot(a,b,r,dark?'#7b739a':'#f3f8ff');
 if(dark){oval(-20,-8,6,10,ink);oval(20,-8,6,10,ink);oval(0,11,9,7,ink)}
 })
}
function initFlight(i){
 const length=5900+i*356;
 Object.assign(v,{x:314,y:382,dy:0,score:0,path:[],chain:0,record:0,magic:0,pickups:[],ribbon:[],slow:0,wind:0,pos:0,length});
 const arc=x=>366+145*S(x/(440-i*10)+i*.9)+48*S(x/241+.2*i);
 for(let x=730;x<length-270;x+=151){
 let j=v.path.length;
 let kind=j%13===6?'wind':'star';
 v.path.push({x,y:arc(x),kind})
 }
 for(let j=0;j<4+i;j++){
 let x=1220+j*(length-1910)/(4+i);
 v.path.push({x,y:arc(x)>378?216:525,kind:'smoke'})
 }
}
screens.flight=()=>{
 let i=D.i;
 if(!v.path)initFlight(i);
 backdrop('flight',()=>{sky();box(0,524,1200,310,0,'#435587')});
 if(v.on&&v.pos<v.length){
 v.slow-=dt;v.wind-=dt;v.magic=Math.max(0,v.magic-dt);
 if(!v.magic)v.dy=clamp(v.dy,-320,305);
 v.dy=clamp(v.dy+dt*(drag?-1050:865),-348,318);
 v.y=clamp(v.y+v.dy*dt,148,613);
 if(v.y===148||v.y===613)v.dy=0;
 v.pos=Math.min(v.length,v.pos+dt*(238+i*8)*(v.slow>0?.6:v.wind>0?1.45:v.magic>0?1.21:1))
 }
 for(let j=0;j<9;j++){
 let x=(j*174+3200-v.pos*.25)%1566-174;
 house(x,683+42*S(j*4),.87,j);pine(x+94,709+34*S(j*3),.84,true)
 }
 for(let j=0;j<5;j++)cloud((j*326+4800-v.pos*.49)%1630-128,255+128*S(j*415),.52);
 snow(95,true);
 let goal=314+v.length-v.pos;
 if(goal<1410){house(goal,648,1.55,i);friend(kids[i][0],goal,480,45,'sleep')}
 hit(0,0,1200,820,()=>{if(v.pos<v.length){v.on=true;stroke(()=>{})}});
 for(let o of v.path){
 let x=314+o.x-v.pos,y=o.y;
 if(o.got||x>1330)continue;
 if(x<193){o.got=true;if(o.kind==='star')v.chain=0;continue}
 if(v.magic>0&&o.kind==='star'&&x<520)y=mix(y,v.y,smooth((520-x)/194));

 if(o.kind==='smoke')cloud(x,y,.77,true);
 else if(o.kind==='wind'){
 glow(x,y,67,'#7bffef');dot(x,y,37,mint,'#ceffff',4);txt('»',x,y-6,53,'white')
 }else{glow(x,y,56);spark(x,y,26,gold,ivory,.27*S(t*3+x*.01))}
 if(!v.on||Math.hypot(x-305,y-v.y)>(o.kind==='smoke'?79:94))continue;
 o.got=true;
 if(o.kind==='smoke'){
  if(v.magic){pop(x,y,19);tone(91);continue}
  v.slow=.96;v.wind=0;v.chain=0;tone(50);tip('けむりで くしゅん！',.86)
 }
 else if(o.kind==='wind'){v.wind=1.6;pop(x,y,19);tip('かぜに のったよ！',.85)}
 else{
  v.pickups.push([x,y,age]);v.score++;v.chain++;v.record=Math.max(v.record,v.chain);
  tone([72,74,76,79,81,84][(v.chain-1)%6],.32,.046);
  if(v.chain%6===0){
   v.magic=2.45;v.magicAt=age;v.slow=0;
   chime([76,79,84,88],.063)
  }
 }
 }
 const arrival=age-(v.landed??(age+1)),land=smooth(arrival/.85);
 const boatX=337-55*land,boatY=mix(v.y,286,land)-jump(land)*46+(v.slow>0?S(55*t)*9:0);
 const boost=unit(v.wind*2)+unit(v.magic*2);
 if(dt&&v.on){
  v.ribbon.unshift({x:boatX-134,y:boatY+27,age});
  v.ribbon=v.ribbon.filter(p=>age-p.age<.62);
 }
 if(boost){
  for(let j=0;j<24;j++){
   const x=1260-((j*231+t*900)%1400),y=99+j*29;
   line(x,y,x+42+45*S(j),y,'#fffff955',2)
  }
 }
 for(let j=0;j<v.ribbon.length;j++){
  const p=v.ribbon[j],a=age-p.age,x=p.x-a*415,w=unit(1-a/.59);
  if(v.magic&&j>0){
   const prev=v.ribbon[j-1];
   for(let n=0;n<5;n++)line(x,p.y+n*6,prev.x-(age-prev.age)*415,prev.y+n*6,colors[n],6*w)
  }
  if(j%2===0)spark(x,p.y+17*S(18*p.age),w*(6+boost*4),j%4?gold:ivory,null,t,4)
 }
 if(v.magic)glow(boatX,boatY,172,'#ffe693');
 at(boatX,boatY,.485+.025*boost,(1-land)*v.dy*.00055+.11*land,()=>sleigh(0,0,1,D.wear,true));
 if(v.magic)praise(650,225,'にじの まほう！',age-v.magicAt);
 v.pickups=v.pickups.filter(p=>age-p[2]<.57);
 let pulse=0;
 for(const [x,y,born] of v.pickups){
  const q=unit((age-born)/.48);
  trailStar([x,y],[215,68],q,90,20);
  twirl(x,y,42,unit(q*1.8));
  pulse=Math.max(pulse,jump((q-.67)*3))
 }
 header(kids[i][1]+' の おうちへ');
 box(181,43,145,51,24,'#26375f');spark(215,68,19+pulse*8,gold);txt(v.score,271,66,28+6*pulse,'white');
 box(878,42,199,49,24,'#24336b');
 for(let j=0;j<6;j++)spark(902+j*30,66,13,v.magic||v.chain%6>j?gold:'#516090',ivory);
 box(366,103,468,17,8,'#26375f');box(366,103,Math.max(16,468*v.pos/v.length),17,8,gold);dot(366+468*v.pos/v.length,111,12,ivory);
 if(v.pos>=v.length){
 if(!v.done){
 v.done=true;v.magic=0;v.wind=0;v.slow=0;v.landed=age;chime([60,67,72,76,79,84],.082);D.scores[i]=Math.max(D.scores[i]||0,v.score);D.stars+=v.score;persist();pop(501,368,34)
 }
 if(arrival<.36)return;
 const rise=spring((arrival-.36)/.57);
 confetti(679,363,arrival-.39,.8);
 c.save();c.translate(0,(1-rise)*550);
 panel(360,232,627,326);txt('とうちゃく！',674,298,42);txt('ほし '+v.score+' こ　いちばん '+D.scores[i]+' こ',674,378,28);
 if(rise>.85)button('そっと はいろう',671,477,353,()=>go('stealth',i));
 c.restore();
 }else{
 if(!v.on){
  button('タッチで しゅっぱつ',698,379,426,()=>{},red,85,31);
  hint('ほしを ６こ つなぐと にじの まほう！',666,708);
  hit(0,0,1200,820,()=>{v.on=true;stroke(()=>{});chime([60,67,72])})
 }
 hint('おすと うえへ ↑　はなすと したへ ↓',758,640)
 }
};
const layouts=[
 [[372,588],[664,515],[523,350]],
 [[334,430],[623,552],[844,480],[462,643]],
 [[427,561],[751,449],[564,376],[636,666]],
 [[373,481],[650,543],[550,333],[858,584],[414,678]],
 [[323,591],[596,470],[800,585],[629,325],[468,389]],
 [[392,541],[755,482],[573,638],[502,343],[884,583],[275,353]]
];
function obstacle(o,i){
 at(o.x,o.y+4*S(9*t)*Number(o.bounce>0),1,o.bounce>0?.14*S(30*t):0,()=>{
 oval(0,22,57,15,'#473a603f');
 if(i===0){
 dot(0,-6,39,red,ivory,4);path('M-36 -16 Q0 -36 36 -16Q16 12 0 30Q1 0 -36 -16',gold);dot(-13,-25,7,'#fffeaabb')
 }else if(i===1){
 box(-68,-35,136,70,10,red,ivory,4);
 for(let z=0;z<6;z++){
 box(-58+z*20,-22,18,52,4,ivory);
 if(z!==2&&z!==5)box(-44+z*20,-22,10,29,2,ink)
 }
 }else if(i===2){
 box(-80,-25,160,50,7,'#bd7656','#764143',4);
 for(let d of [-1,1])dot(d*66,0,5,ink);
 path('M-45 0L-10 -12L4 7L37 -8',null,ink,3)
 }else{
 for(let d of [-1,1]){oval(d*25,-32,17,12,o.mute?mint:red,ivory,3);line(d*20,20,d*25,31,ivory,7)}
 dot(0,0,34,ivory,o.mute?mint:'#ed5a43',7);
 if(o.mute)txt('✓',0,0,32,mint);
 else {line(0,0,0,-21,ink,5);line(0,0,17,8,ink,5);txt('！',0,-63,29,red,6)}
 }
 })
}
function bed(i){
 let awake=v.noise>.51;
 box(867,138,266,266,40,'#88425b','#ffe6ca',8);box(881,169,238,213,35,'#ffecce');box(899,176,202,130,41,'white','#dfccdc',4);
 friend(kids[i][0],997,323,72,awake?'normal':'sleep',.036*S(3*t));
 let y=283-29*spring((age-(v.tuckAt??age))/.62);
 box(878,y,243,399-y,22,colors[(i+3)%7],'#fff2df',5);
 for(let z=0;z<5;z++)spark(900+z*48,y+55+13*S(z*2),15,ivory);
 box(869,378,262,37,14,'#9d564d','#fed4a5',5);
 if(!awake)txt('z Z',1088,157+S(t*3)*8,27,'#3e426b',5);
 if(v.delivered){
  const since=age-v.lay,q=smooth(since/.51);
  const [x,y]=arc(v.x+36,v.y-35,871,226,67,q);
  at(x,y,.51+.36*spring(since/.66),-.39*jump(q),()=>wrap(D.gifts[i],0,0,1));
  if(since>.51)twirl(868,224,62,unit((since-.51)/.58));
  if(v.tuck){const a=age-v.tuckAt;fade(1-smooth(a/1.6),()=>heart(975+11*S(a*5),199-59*a,32*spring(a/.36)))}
 }
 else {glow(826,307,69);spark(826,307,36,gold,ivory,t);txt('ここ！',824,251,23,red,6)}
}
screens.stealth=()=>{
 const i=D.i;
 if(!v.obs)Object.assign(v,{obs:layouts[i%6].map(([x,y],j)=>({x:120+(x-120)*(i>5?.96:1),y,type:j%4})),noise:0,route:[],x:157,y:626,hiding:0});
 backdrop('night'+i,()=>room(i,true));
 bed(i);
 for(let o of v.obs){o.bounce-=dt;obstacle(o,o.type)}
 if(!v.delivered&&!v.hiding){
 hit(0,110,1200,710,(x,y)=>{
 if(x>810&&y<430){x=826;y=307}
 v.route=[];
 v.dest={x:clamp(x,81,1121),y:clamp(y,275,694)};
 let last=v.dest;
 stroke((a,b)=>{
  if(v.hiding||v.delivered||v.route.length>=85)return;
  if(a>810&&b<410){a=826;b=307}
  const point={x:clamp(a,81,1121),y:clamp(b,275,694)};
  if(Math.hypot(point.x-last.x,point.y-last.y)<22)return;
  last=point;
  if(!v.dest)v.dest=point;else v.route.push(point)
 })
 });
 for(let o of v.obs)if(o.type===3&&!o.mute)region(o.x,o.y,55,()=>{o.mute=true;pop(o.x,o.y,8);tip('とけいを とめたよ！')});
 if(v.dest){
 let {x,y}=v.dest,d=dist(x,y);
 if(d<=235*dt){v.x=x;v.y=y;v.dest=v.route.shift()||null}
 else{v.x+=dt*235*(x-v.x)/d;v.y+=dt*235*(y-v.y)/d;oval(x,y,21,10,null,ivory,4);
 let ax=v.x,ay=v.y;
 for(const p of [v.dest,...v.route]){
  const count=Math.max(1,Math.floor(Math.hypot(p.x-ax,p.y-ay)/22));
  for(let u=1;u<=count;u++)dot(mix(ax,p.x,u/count),mix(ay,p.y,u/count),4,ivory);
  ax=p.x;ay=p.y
 }
 if(v.route.length)spark(ax,ay,14,gold,ivory)}
 }
 v.noise=Math.max(0,v.noise-dt*.096);
 for(let o of v.obs){
 let step=Math.hypot((o.x-v.x)/[56,84,97,54][o.type],(o.y-v.y)/[52,48,39,53][o.type])<1;
 if(step&&!o.on&&!o.mute){
 o.bounce=.65;v.noise+=.74;tone([57,79,49,88][o.type]);
 if(o.type===1){tone(81,.25,.043,.08);tone(84,.36,.05,.18)}
 tip(['ころころ…！','ポロロン♪','ぎしっ！','りりりん！'][o.type]+'　むにゃ…？',1.16);
 if(o.type===0)o.roll=1;
 if(v.noise>=1){v.hiding=1.85;v.dest=null;v.route=[];v.fail=(v.fail||0)+1}
 }
 o.on=step;if(o.roll>0){o.x+=dt*105;o.roll-=dt}
 }
 if(!v.hiding&&dist(826,307)<60){v.delivered=true;v.lay=age;chime([79,84,88],.14,.038);v.noise=0;v.dest=null;v.route=[]}
 }
 if(v.hiding){
 const h=Math.min(spring((1.85-v.hiding)/.37),out(v.hiding/.33));
 if(h<.98)pun(v.x,v.y,51,'normal',h*.38,D.wear);
 at(v.x,v.y-44*h,h,.09*S(t*18),()=>parcel(0,0,1,colors[(i+3)%7]));
 txt('しーっ…',v.x,v.y-148,28,ink,6);
 v.hiding=Math.max(0,v.hiding-dt);if(!v.hiding)v.noise=0
 }else{
 pun(v.x,v.y-(v.dest?Math.abs(S(t*14))*11:0),51,v.delivered?'happy':'normal',v.dest?.09*S(t*14):0,D.wear);
 if(!v.delivered)wrap(D.gifts[i],v.x+36,v.y-35,.51);
 }
 header(v.delivered?'とどいたよ！ おやすみなさい':'そーっと　ほしの ところへ');
 box(126,35,188,42,21,ivory);box(137,45,Math.max(8,166*Math.min(1,v.noise)),22,11,v.noise>.5?red:mint);txt('おと',219,54,20,ink,3);
 if(v.delivered){
 if(age-v.lay<.58)return;
 region(1004,270,131,()=>{v.tuck=true;v.tuckAt=age;pop(999,224,15,true)});
 if(!v.tuck)button('おふとんを かける',335,756,372,()=>{v.tuck=true;v.tuckAt=age;pop(989,229,12,true)},mint);
 else txt('いい ゆめを…',368,749,30,'white',5,ink);
 button('おそとへ',880,756,295,()=>{
 D.sent[i]=true;
 if(D.clear)go('visit',i);
 else if(i<5)go('flight',i+1);else go('castle')
 })
 }else hint(v.hiding?'はこに かくれて まとう！':v.obs.some(o=>o.type===3&&!o.mute)?'とけいは タッチで とめられるよ':'ゆびで みちを かけるよ。タッチでも あるくよ',762,836)
};
