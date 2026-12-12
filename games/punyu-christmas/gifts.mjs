import {unit,out,mix,smooth,jump,spring,arc} from './motion.mjs';
import {around,fade,twirl,confetti,gleam,trailStar,praise} from './effects.mjs';
import {drag,tapped,chime,mode} from './engine.mjs';
import {c,t,S,C,box,dot,line,spark,oval,path,gradient,glow,txt,at,backdrop,ink,red,mint,gold,ivory,colors,heart,room,parcel,pun,friend,bow} from './art.mjs';
import {save as D,registered as screens,go,persist,v,age,hit,region,button,header,hint,panel,pop,tip,tone,stroke,dots} from './engine.mjs';
export const kids=[
 ['fuwari','ふわり','くもの ベッドで おひるね してたらね…','かぜが ぴゅうって。さむくて めが さめちゃった。','この もうふ、くもより ふわふわ〜！','おひるね しても もう さむくないね。',0],
 ['gorota','ごろた','ゆきの おしろを つくってるんだ〜。','でも おててが つめたくて、ちょっと ひとやすみ。','てぶくろだ！ ゆき、ぎゅって できたよ〜！','きょうは おしろに とうを つくるんだ〜。',1],
 ['pokari','ぽかり','せっかく ゆきだるまを つくったのに…','ぼくが ぎゅって すると、とけちゃうんだ。','ぎゅ〜っ！ あれ？ とけないよ！','これなら ずっと いっしょに あそべるね！',2],
 ['chapu','ちゃぷ','うみで きれいな かいがらを みつけたよ。','でもね、おへやが かいがらで いっぱいなんだ。','みて！ かいがらが ぜんぶ はいったよ！','いちばん きれいな かいがら、ぷにゅに あげる！',3],
 ['popuri','ぽぷり','ふゆの おにわ、ちょっぴり さびしいな。','ゆきが ふっても、おはなが さいたら いいのに。','ちいさな おにわに おはなが さいてる！','おへやの なかだけ、はるが きたみたい！',4],
 ['kirara','きらら','こんやも くもが いっぱいだにゃ。','おふとんに はいっても、おほしさまが みたいにゃ。','みてみて！ てんじょうに おほしさま！','あの ほしに なまえを つけるにゃ。ぷにゅぼし！',5],
 ['yukimi','ゆきみ','ゆきの うえで おひるね するのが すき！','おなかだけは ぽかぽかに したいなあ。','ふんわり ぬくぬく、しあわせ〜！','こんどは いっしょに おひるね しようね。',0],
 ['pen','ペンちゃん','こおりの うえで きらきらの いしを ひろったよ。','どこに しまったら なくさないかなあ。','ひみつの たからばこだ！','ここに いしを あつめるんだ！',3],
 ['dora','どらりん','よるの おそらを とぶ れんしゅう してるの。','おへやでも きらきらの そらを とびたいな。','わぁ！ ここも おそらみたい！','おほしさまと おにごっこ しちゃおう！',5]
];
export const names=[['にじの もうふ','ゆめの もうふ'],['なかよし てぶくろ','もこもこ てぶくろ'],['ゆきの おともだち','ゆきの うさぎ'],['うみの たからばこ','おうさまの はこ'],['おはなの おうち','おはなの ドーム'],['ほしの ライト','つきの ライト']];
export const make=(j,a=0)=>({j,a,base:colors[(j+a*3)%7],parts:[],marks:[],card:[],paper:0,ribbon:2,style:0});
export function stamp(x,y,j,f,k=1){
 at(x,y,k,0,()=>{
 if(j===0)spark(0,0,21,f,'#85433a66');
 if(j===1){heart(0,2,43,'#87335155');heart(0,0,38,f)}
 if(j===2){for(let d=0;d<6;d++)dot(12*C(d*1.047),12*S(d*1.047),9,f,'#a54f6433',1);dot(0,0,7,gold)}
 if(j===3)bow(0,-3,.66,f);
 if(j===4){for(let i=0;i<6;i++)at(0,0,1,i*1.047,()=>{path('M0 0V-20M-6 -14L0 -8L6 -14',null,f,4)})}
 if(j===5){path('M0 15Q-31 -2 -18 -10Q-16 -21 -9 -16Q-1 -24 7 -16Q17 -18 18 -11Q33 -4 0 15',f,'#ae6666',2);for(let d=-1;d<=1;d++)line(0,12,d*12,-10,ivory,2)}
 })
}
export function marks(list){
 for(const m of list){
  const [x,y,j,f,k]=m,q=m===v.sticker?unit((age-v.stuck)/.35):1;
  at(x,y,1+.52*(1-spring(q)),(1-q)*.41,()=>stamp(0,0,j,f,k))
 }
}
export function place(list,mark,x,y){
 list.push(mark);v.sticker=mark;v.stuck=age;v.react=age;pop(x,y,7);tone(76+mark[2],.26)
}
export function card(list,x,y,k,invite=false){
 at(x,y,k,0,()=>{
 box(-230,-148,460,296,18,ivory,'#a6514a',5);
 c.setLineDash([15,10]);box(-214,-132,428,264,13,null,red,4);c.setLineDash([]);
 c.save();c.clip();for(let item of list){
 if(item.pts){
 const a=item.pts;dot(a[0],a[1],4,item.f);c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.strokeStyle=item.f;c.lineWidth=8;c.stroke()
 }else marks([item])}c.restore();
 if(invite){txt('パーティーに きてね！',0,-94,29,mint,6);friend('punyu',159,120,35,'happy')}
 })
}
export function gift(g,x,y,k,preview=false,anim=null){
 const {j,a,base:b,parts:p}=g,full=preview||p.length>=6;
 const progress=h=>anim&&anim.index===h?anim.q:1;
 const part=h=>p[h]||colors[(h+(a?4:0))%7];
 at(x,y,k,0,()=>{
 if(j===0){
 box(-164,-119,328,238,26,ivory,b,10);
 for(let i=0;i<6;i++){
 const yy=-99+i*39;
 if(!full&&!p[i])continue;
 const q=progress(i);
 c.save();if(q<1){c.beginPath();c.rect(anim.reverse?156-312*q:-156,yy-18,312*q,39);c.clip()}
 box(-156,yy-17,312,37,10,part(i));
 for(let h=0;h<10;h++){let xx=-141+h*31;if(a)spark(xx,yy,9,'#fff8');else path('M'+(xx-10)+' '+(yy-7)+'l10 14l10 -14',null,'#fff7',5)}c.restore();
 }
 for(let d of [-1,1])for(let i=0;i<13;i++)line(i*24-144,120*d,i*24-148,134*d,b,7)
 }else if(j===1){
 for(let h=0;h<2;h++)at(h?86:-86,0,1,h?.12:-.12,()=>{
 c.scale(h?1:-1,1);
 path('M-46 96Q-85 63 -72 -8Q-63 -37 -42 -7L-43 -62Q-40 -117 9 -117Q64 -117 64 -56L60 45Q60 72 46 96Z',b,ivory,6);
 for(let i=0;i<3;i++)if(full||p[h*3+i]){
 const q=progress(h*3+i);c.save();c.beginPath();c.rect(-37,-64+38*i,96*q,37);c.clip();box(-37,-62+38*i,96,33,9,part(h*3+i));for(let d=0;d<4;d++)dot(-25+d*23,-46+38*i,5,ivory);c.restore()}
 box(-52,74,109,48,13,ivory,b,4);
 if(a)for(let z=0;z<5;z++)dot(z*22-41,96,16,ivory)
 })
 }else if(j===2){
 for(let d of [-1,1]){line(d*59,39,d*121,5,'#814e41',9);line(d*102,16,d*103,-5,'#814e41',7)}
 const count=preview?6:anim?.snow??p.length;
 dot(0,51,34+Math.min(count,3)*17,'#fff','#92bde3',5);
 if(full||p.length>3){
 if(a)for(let d of [-1,1])oval(d*29,-114,17,43,ivory,'#96bde0',4,d*.19);
 dot(0,-55,full?67:37+10*Math.max(0,count-3),'white','#93bdea',4);
 for(let d of [-1,1]){dot(d*23,-61,6,ink);oval(d*38,-43,11,7,'#ffa9b2')}
 path('M-12 -36Q0 -27 12 -36',null,ink,4);dot(0,-48,7,'#fb873b');
 if(!a){box(-40,-142,80,43,7,b);box(-55,-116,110,16,8,b)}else bow(35,-101,.81,b);
 box(-68,-5,136,26,12,b);box(23,0,24,62,9,b);dot(0,48,8,b);dot(0,85,8,b)
 }
 }else if(j===3){
 if(full||p[0])box(-148,-41,296,152,14,b,'#814255',6);
 if(full||p[1])box(-160,-105,320,85,32,b,'#814255',6);
 if(full||p[2])for(let d of [-1,1])box(106*d-13,-100,26,207,8,gold,'#b8672e',4);
 if(full||p[3])box(-159,-36,318,21,6,gold,'#b8672e',3);
 if(full||p[4])box(-32,-45,64,66,12,gold,'#b8672e',4);
 if(full||p[5]){dot(0,-17,10,ink);line(0,-13,0,2,ink,10);if(a)path('M-34 -96L-42 -133L-16 -114L0 -144L17 -114L42 -133L31 -96Z',gold,'#c97839');else stamp(0,-99,5,ivory,1.24)}
 }else if(j===4){
 if(a)path('M-143 91V7A143 143 0 0 1 143 7V91Z','#d3fdffbb',b,10);
 else path('M-139 91V-49L0 -143L139 -49V91Z','#d3fdffbb',b,10);
 for(let i=0;i<3;i++)if(full||p[i]){
 let xx=i*86-86,yy=i===1?-50:-13;
 if(full||p[3+i]){
 const q=progress(3+i),grow=spring((q-.23)/.77),y=mix(86,yy,grow);
 line(xx,87,xx,y,mint,9);oval(xx+15,y+48*grow,19*grow,10*grow,'#67bd74',null,0,-.57);
 if(grow>.001)at(xx,y,grow,(1-grow)*1.2,()=>stamp(0,0,2,part(i),1.64))
 }else oval(xx,70-115*(1-spring(progress(i))),12,19,part(i))
 }
 box(-161,78,322,48,12,b,'#844548',4);line(-141,91,141,91,'#fff8',7)
 }else{
 box(-168,-131,336,244,83,gradient(-131,240,'#172361','#4e6ac6'),b,10);
 for(let i=0;i<48;i++)dot(130*S(i*334),82*C(i*12.4)-15,2,ivory);
 if(a){dot(91,-69,32,gold);dot(79,-80,29,'#253678')}
 let prev;
 for(let i=0;i<(preview?6:p.length);i++){
 let cur=p[i]||[-105+41*i,-33+S(i*4)*48,gold];
 let q=progress(i);
 if(prev)line(prev[0],prev[1],mix(prev[0],cur[0],q),mix(prev[1],cur[1],q),ivory,3);
 glow(cur[0],cur[1],32);spark(cur[0],cur[1],16+12*jump(q),cur[2],null,2*(1-q));prev=cur
 }
 box(-123,94,246,45,17,b,'#753b57',5);dot(0,116,11,gold)
 }
 marks(g.marks)
 })
}
export function wrap(g,x,y,k){parcel(x,y,k,colors[g.paper],colors[g.ribbon],g.style)}
export function palette(x,y,selected,fn,step=77){
 colors.forEach((f,i)=>{
 let a=x+i*step;
 dot(a,y,step*(.36+.075*tapped(a,y)),f,selected===f?ink:'#e4bfb0',selected===f?6:2);dot(a-6,y-9,5,'#ffffff8a');
 region(a,y,step*.495,()=>{fn(f,i);tone(67+i)})
 })
}
export function tools(x,y,f,selected,fn,step=86){
 for(let j=0;j<6;j++){
 const a=x+step*j;
 dot(a,y,33,j===selected?'#bddde0':'#f4dfcc',j===selected?mint:ivory,4);
 stamp(a,y,j,f,1.21+.29*tapped(a,y));
 region(a,y,38,()=>{
  fn(j);v.react=age;tone(69+j*2);
  const move=(u,w)=>{v.float=[u,w]};
  stroke(move,(u,w)=>{
   if(mode==='decorate'&&u>208&&u<612&&w>200&&w<519)stickerOnGift(u,w);
   else if((mode==='card'||mode==='invite')&&u>127&&u<693&&w>194&&w<536)
    stickerOnCard(mode==='card'?D.work.card:D.invite,u,w);
   v.float=null
  })
 })
 }
}
function stickerOnGift(x,y){
 let g=D.work;
 if(g.marks.length>=35)return tip('シールが いっぱい！');
 place(g.marks,[(x-410)/1.23,(y-361)/1.23,v.pen,v.f,.85],x,y)
}
function stickerOnCard(list,x,y){
 if(list.length>=120)return tip('いっぱい！ ひとつ もどしてね');
 place(list,[(x-410)/1.34,(y-365)/1.34,v.pen,v.f,1],x,y)
}
function heldSticker(){
 if(drag&&v.float){
  const [x,y]=v.float;
  glow(x,y,52);stamp(x,y-14,v.pen,v.f,1.52)
 }
}
export function drawOn(list,x,y,k,invite=false){
 hit(x-212*k,y-129*k,424*k,258*k,(u,w)=>{
 if(list.length>=120){tip('いっぱい！ ひとつ もどしてね');return}
 const local=(u,w)=>[Math.round((u-x)/k),Math.round((w-y)/k)];
 if(v.pen>=0){return stickerOnCard(list,u,w)}
 let pts=local(u,w);list.push({pts,f:v.f});
 stroke((a,b)=>{
 let [px,py]=local(a,b);if(pts.length<1400&&Math.hypot(px-pts.at(-2),py-pts.at(-1))>2)pts.push(px,py)
 })
 })
}
function craftBG(){
 backdrop('craft',()=>{room(2);box(0,318,1200,502,0,'#9244294d');panel(40,139,740,556,'#fff3d9');panel(811,139,349,556,'#fff9ee')});
 v.f??=colors[0];v.pen??=0;
}
function helper(s){
 const a=age-(v.react??-9),h=jump(a/.45);
 friend(kids[D.i][0],982,331-26*h,67,a<.67?'happy':'normal',.035*S(t*3)-h*.13);
 if(h)heart(1089,273-23*h,36*h);txt(kids[D.i][1]+' へ',982,370,27);
 txt(s,984,178,27,mint);
}
export function begin(i){
 D.work=make(kids[i][6],D.orders[i]);go('craft',i)
}
const actions=['けいとの いろを えらんで よこに なぞろう','てぶくろを ゆびで ぬってね','ゆきだまを ころころ こすろう','おなじ かたちの ぶひんを えらぼう','たねを ３つ うえてね','すきな ところに ほしを おいてね'];
screens.craft=()=>{
 craftBG();
 let g=D.work,{j,parts:p}=g,n=p.length;
 header(n>=6?'できた！ かざりも つけよう':j===4&&n>=3?'めを タッチして おみずを あげよう':actions[j]);
 helper(names[j][g.a]);
 box(77,207,662,392,35,'#e4ebf5');
 if(j===3&&!n){c.save();c.globalAlpha=.2;gift(g,410,405,1.22,true);c.restore()}
 const seconds=age-(v.made??-4),partFly=j===3&&seconds<.34&&n>0;
 const drawing=drag&&v.trace&&v.trace.index===n&&n<6;
 const anim={index:n-1,q:unit(seconds/(j===4?.61:.27)),reverse:v.reverse,snow:n+unit((v.dist||0)/210)};
 let display=g;
 if(partFly)display={...g,parts:p.slice(0,-1)};
 if(drawing&&j<2){
  anim.index=n;anim.q=v.trace.q;anim.reverse=v.trace.reverse;
  display={...g,parts:p.concat([v.f])}
 }
 const hitAt=seconds-(j===3?.34:0),impact=jump(hitAt/.27);
 if(n===6&&hitAt>=0){
  gleam(410,405,280,.62);
  if(!v.cheered){chime([72,76,79,84,91],.078);v.cheered=true}
 }
 const wobble=j===2&&drag?Math.min(1,(v.dist||0)/74)*S(t*17):0;
 at(410+wobble*6,405-7*impact,1.22+.05*impact,.08*wobble,()=>gift(display,0,0,1,false,anim));
 if(n===6&&hitAt>=0){
  confetti(411,332,hitAt,.54,34);praise(411,222,'できた！',hitAt)
 }
 dots(n,6,410,647);
 if(j===4&&n>3&&seconds<.56){
  const x=410+105*(n-5);
  for(let r=0;r<5;r++){
   const q=unit((seconds-r*.034)/.4);
   fade(jump(q),()=>oval(x+S(r*6.8)*22,263+205*q,6,11,'#34baf4','white',2))
  }
 }
 if(j===2&&n<6){
  const q=unit((v.dist||0)/210);
  box(255,560,310,19,10,'#fff');box(256,562,Math.max(1,q*308),15,7,'#5dbdec');
  if(v.hand&&drag)for(let i=0;i<9;i++)dot(v.hand.x+35*S(t*6+i),v.hand.y+28*C(t*6+i),5,'white')
 }
 if(n>0&&v.last&&seconds<.49)trailStar(v.last,[410+(n-3.5)*38,647],unit(seconds/.49),95,13);
 let add=(x,y,val=v.f)=>{
 if(p.length>=6)return;
 p.push(val);v.made=age;v.react=age+(j===3?.28:0);v.last=[x,y];
 v.reverse=v.trace?.reverse??false;v.trace=null;
 pop(x,y,p.length===6?20:7);tone([65,69,72,76,79,84][p.length-1]);v.f=colors[(colors.indexOf(v.f)+1)%7]
 };
 if(n<6||partFly){
 if(j===3){
 const pieces=['そこ','ふた','おび','よこぼう','かぎ','かざり'];
 const piece=(x,y,i)=>at(x,y,.68,0,()=>{
 if(i<2)box(-66,-28,132,56,i?25:3,g.base,ink,4);
 if(i===2)for(let d of [-1,1])box(24*d-8,-40,16,80,4,gold,ink,3);
 if(i===3)box(-66,-8,132,16,4,gold,ink,3);
 if(i===4)box(-23,-23,46,46,9,gold,ink,4);
 if(i===5)spark(0,0,35,gold,ink)
 });
 if(n<6){txt('つぎは これ！',410,176,25);piece(559,174,n)}
 if(partFly){
  const q=unit(seconds/.34),[x,y]=arc(...v.last,410,405+[32,-80,0,-30,-10,-111][n-1],140,q);
  at(x,y,1+jump(q)*.42,-.55*jump(q),()=>{glow(0,0,57);piece(0,0,n-1)})
 }
 for(let i=0;i<6;i++){let x=914+(i%2)*141,y=450+Math.floor(i/2)*87,a=[3,0,5,1,4,2][i];
 if(a<n)continue;
 if(v.miss===a)x+=S(62*(age-v.missed))*9*(1-unit((age-v.missed)/.35));
 box(x-60,y-34,120,68,20,'#f4dfcd');piece(x,y,a);
 hit(x-61,y-36,122,72,()=>{if(a===n){if(!partFly)add(x,y)}else{v.miss=a;v.missed=age;tone(55);tip('「'+pieces[n]+'」の かたちは どれかな？')}})
 }
 }else{
 compactPalette();
 const target=j===0?[410,405+(-99+n*39)*1.22]:j===1?[410+(n<3?-1:1)*103,340+n%3*46]:j===4?[410+(n%3-1)*105,488]:null;
 if(target){
 const [x,y]=target;oval(x,y,j===0?192:j===1?60:38,j===4?42:24,'#fff6',mint,4);
 if(drawing&&j<2){
   const width=j===0?190:58;
   const u=x+width*(v.trace.reverse?1:-1)*(1-2*v.trace.q);
   line(u,y+16,u+24,y-27,ivory,9);line(u,y+16,u+24,y-27,'#b0783b',5);spark(u,y,17,gold,ivory,t,4)
  }
 txt(j===4?(n<3?'＋':'しずく'):'↔',x,y-3,j===4?20:34,mint,4);
 }
 if(j===2)txt('↔',410,467,49,mint,6);
 if(j===5)txt('ほしを つないで せいざを つくろう',410,173,23);
 hit(92,204,634,397,(x,y)=>{
 if(j===5){
 let a=(x-410)/1.22,b=(y-405)/1.22;
 if(Math.abs(a)>139||b>72||b< -100)return tip('あおい おそらに おいてね');
 if(p.some(([u,w])=>Math.hypot(a-u,b-w)<25))return tip('すこし はなしてね');
 return add(x,y,[a,b,v.f])
 }
 if(target&&(Math.abs(x-target[0])>(j===0?214:87)||Math.abs(y-target[1])>65))return tip('みどりの まるに さわってね');
 if(j===4)return add(x,y);
 let px=x,py=y;
 v.trace={index:n,q:.01,reverse:x>(target?.[0]??410)};
 stroke((u,w)=>{
 v.dist=(v.dist||0)+(j===2?Math.hypot(u-px,w-py):Math.abs(u-px));px=u;py=w;
 const need=[188,73,210][j];
 v.hand={x:u,y:w};
 if(v.trace)v.trace.q=unit(v.dist/need);
 if(v.dist>=need){
  v.dist=0;add(u,w);if(j!==2||p.length===6)stroke(null)
 }
 },()=>{if(n===p.length&&j!==2){v.dist=0;add(x,y)}else if(j===2&&n===p.length)tip('ゆびを おいたまま うごかしてね')})
 })
 }
 }
 button('ひとつ もどす',207,758,265,()=>{p.pop();v.dist=0;v.made=-9;v.cheered=false;v.trace=null},mint);
 if(n===6)button('かざりつけ へ',945,758,365,()=>go('decorate'));
 else txt(n+' / 6',971,752,34,ivory,6,ink);
};
function compactPalette(){
 colors.forEach((f,i)=>{
 let x=876+i%4*71,y=512+Math.floor(i/4)*68;
 dot(x,y,27+6*tapped(x,y,35),f,f===v.f?ink:'#e1baae',f===v.f?6:2);region(x,y,35,()=>{v.f=f;v.react=age;tone(67+i)})
 })
}
screens.decorate=()=>{
 craftBG();let g=D.work;header('いろと シールを えらんで かざろう');
 helper('プレゼント');txt('シールと ほんたいの いろ',982,435,22);
 compactPalette();
 button('この いろに する',982,649,285,()=>{g.base=v.f;pop(410,410,8)},mint,56,23);
 box(73,166,671,395,36,'#dce8ef');gift(g,410,361,1.23);
 tools(129,625,v.f,v.pen,i=>v.pen=i,109);
 hit(208,200,404,319,stickerOnGift);
 heldSticker();
 button('ひとつ もどす',202,758,265,()=>g.marks.pop(),mint);
 button('つくりなおす',506,758,242,()=>begin(D.i),'#956392',68,25);
 button('つつもう！',945,758,350,()=>go('wrap'))
};
screens.wrap=()=>{
 craftBG();let g=D.work;header('つつみがみと リボンを えらぼう');
 helper('ラッピング');
 const bounce=jump((age-(v.react??-1))/.39);
 const folded=spring(age/.59);
 if(age<.39)at(410,397,1.09*(1-smooth(age/.39)),smooth(age/.39)*.63,()=>gift(g,0,0,1));
 at(410,414-21*bounce,Math.max(.001,folded),-.085*bounce,()=>wrap(g,0,0,2.87));
 if(bounce>.01)twirl(410,297,125,unit((age-v.react)/.37));
 for(let i=0;i<3;i++){
 let a=884+i*101;dot(a,495,39,i===g.style?gold:'#f4decb');parcel(a,498,.52,colors[g.paper],ivory,i);
 region(a,495,46,()=>{g.style=i;v.react=age;chime([71,79])})
 }
 txt('もよう',985,423,24);
 txt('かみ',138,174,23);txt('リボン',139,624,23);
 palette(230,177,colors[g.paper],(_,i)=>{g.paper=i;v.react=age},66);
 palette(230,625,colors[g.ribbon],(_,i)=>{g.ribbon=i;v.react=age},66);
 gift(g,985,615,.39);
 button('もどる',178,758,216,()=>go('decorate'),mint);
 button('カードを かく',945,758,350,()=>go('card'))
};
function cardScreen(invite){
 if(v.pen==null)v.pen=-1;
 craftBG();let list=invite?D.invite:D.work.card;
 header(invite?'しょうたいじょうを かざってね':'カードに えや もじを かこう');
 card(list,410,365,1.34,invite);drawOn(list,410,365,1.34,invite);
 tools(126,626,v.f,v.pen,i=>v.pen=i,110);
 if(invite){friend('moya',983,353,89,'happy');txt('でかもやもや へ',984,392,29)}
 else helper('メリークリスマス！');
 button('えんぴつ',982,448,222,()=>v.pen=-1,v.pen<0?red:mint,56,24);
 compactPalette();
 button('ひとつ もどす',982,652,260,()=>list.pop(),mint,55,24);
 heldSticker();
 if(!invite)button('もどる',184,760,221,()=>go('wrap'),mint);
 button(invite?'スタンプを おす':'ふくろに いれる',941,759,373,()=>{
 if(invite){D.invite.push([-150,74,1,red,1.4]);go('welcome')}
 else {D.gifts[D.i]=D.work;delete D.work;go('packed')}
 pop(611,399,28,true)
 })
}
screens.card=()=>cardScreen(false);
screens.invite=()=>cardScreen(true);
