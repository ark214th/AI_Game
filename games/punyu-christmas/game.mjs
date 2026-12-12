import {jump,unit,spring,smooth,mix,out,arc,opening,pullDistance} from './motion.mjs';
import {around,fade,gleam,twirl,confetti,praise,trailStar} from './effects.mjs';
import {chime,tapped,drag} from './engine.mjs';
import './night.mjs';
import {c,t,pi,S,C,box,dot,line,spark,oval,path,gradient,glow,txt,at,backdrop,ink,red,mint,gold,ivory,colors,heart,pine,house,room,santa,deer,sleigh,parcel,pun,friend,sky,snow,village,garland,bow} from './art.mjs';
import {save as D,registered as screens,go,resume,pause,persist,started,mode,v,age,dt,hit,region,button,header,hint,panel,pop,tip,tone,run,stroke,soundButton,dots} from './engine.mjs';
screens.title=()=>{
 backdrop('title',()=>{
 village();garland(-21);
 for(let j=0;j<2;j++){
 const s=j?'ひみつのクリスマス':'ぷにゅと サンタの',r=j?91:65;
 for(let [sw,out,off] of [[24,'#263464',10],[21,'#fff5d6',2],[4,'',0]]){
 [...s].forEach((a,i)=>{
 const d=i-(s.length-1)/2,x=d*r*1.03,y=(j?212:111)+d*d*1.68;
 let co=j?(i<4?'#178775':'#e0364a'):(i<3?'#e54468':i===3||i===8?'#795033':'#da342e');
 at(600+x,y+off,1,d*.037+.047*S(i*9),()=>txt(a,0,0,r,co,sw,out||co))
 })
 }
 }
 for(let d of [-1,1]){spark(600+d*331,132,27,gold,'#ffffdc',d*.28);spark(600+d*482,235,15,ivory,null,.1,4)}
 parcel(204,742,1.3,mint,gold,2);parcel(97,756,.92,red,ivory);parcel(1017,756,1.1,red,gold,1);parcel(1105,743,.8,gold,mint)
 });
 snow(91,true);
 for(let j=0;j<42;j++){let q=(t*.5+j/42)%1;spark(328-q*360,485+q*123+24*S(j*22),11*(1-q),j%3?gold:ivory,null,q,4)}
 const entry=out(age/.97),kick=jump((age-(v.cheer??-4))/.62);
 at(668-(1-entry)*870,482+10*S(t*2.3)-43*kick+85*(1-entry),1.13,-.12*kick+.035*S(t*2),()=>sleigh(0,0,1,D.wear,true));
 const y=691+4*S(t*2);
 button(started?'つづきから':'はじめる',600,y,408,resume,red,99,43);
 for(let d of [-1,1])spark(600+d*158,y,15,gold);
 soundButton();
 if(started)txt(D.clear?'クリスマスの あそびば':'おはなしの つづきが あるよ',600,780,23,ink,6,'white');
 hit(250,291,732,311,(x,y)=>{v.cheer=age;pop(x,y,20,true)})
};
import {place,kids,make,begin,card,gift,wrap,names,stamp,marks,tools,palette} from './gifts.mjs';
const me=(x,y,r,m='normal',s=.025*S(t*3))=>pun(x,y,r,m,s,D.wear);
const all=(a)=>a.slice(0,6).filter(z=>z!=null).length;
const home=()=>go('hub');
function tell(lines,end,label='つぎへ'){
 v.page??=0;
 const [name,a,b]=lines[v.page];
 const elapsed=age-(v.spoke??0),enter=spring(elapsed/.34);
 c.save();
 c.translate(0,(1-spring(age/.54))*95+(v.page===1&&v.setDown!=null?(1-spring((age-v.setDown)/.44))*272:0));


 panel(91,557,1018,211,'#fff8e8',36);
 c.save();c.setLineDash([7,10]);box(105,571,990,182,26,null,'#e6ac87',2);c.restore();
 around(278,554,.87+.13*enter,0,()=>{
  box(135,522,286,68,33,name==='ぷにゅ'?'#df4461':mint,'white',5);
  txt(name,278,554,30,'white');spark(164,554,12,gold)
 });
 c.save();c.globalAlpha=out(elapsed/.17);c.translate(0,15*(1-enter));
 txt(a,600,630,32,ink,0,null,910);
 if(b)txt(b,600,686,30,ink,0,null,905);
 c.restore();c.restore();
 const openingPage=!v.page&&(mode==='visit'||mode==='end');
 const next=()=>{
  if(elapsed<.13)return;
  if(openingPage){untie();return}
  if(v.page<lines.length-1){
   v.page++;v.spoke=age;
   if(mode==='intro'&&v.page===1){pop(711,368,25);chime([53,65,72],.065)}
   else if(mode==='intro'&&v.page===3)chime([72,76,79,84,88]);
   else chime(v.page%2?[74,79]:[77,81],.065,.024)
  }else end()
 };
 hit(0,0,1200,820,next);
 button(v.page===lines.length-1?label:(openingPage?'あけてみる！':mode==='intro'&&!v.page?'ひっぱる！':'つぎへ  ▶'),934,757,296,next,red,68,26);
 dots(v.page+1,lines.length,315,732)
}
screens.intro=()=>{
 backdrop('intro',()=>village(true));snow();
 let p=v.page||0;
 const q=age-(v.spoke??0);
 const leap=p===1?jump(q/.63):0;
 deer(964,414+6*S(t*4)-18*leap,.86);

 around(728,468,1-.05*leap,!p?.07*S(t*6):.08*leap,()=>{
  santa(728,p===1?594-84*out(q/.5)-111*leap:p?510:594+9*S(t*6),1.13,!!p)
 });
 if(p===1)fade(1-unit(q/.62),()=>{
  for(let i=0;i<31;i++)dot(719+(141+290*q)*S(i*3.84),494-q*(201+300*S(i*11)**2)+715*q*q,8+i%8,'white')
 });
 if(!p){
  oval(731,536,185,73,'#fcfcff');
  txt('！',756,247+10*S(t*5),54,red,7);
 }
 const hop=jump(q/.53);
 if(p===3)gleam(407,371,232,1-smooth((q-.3)/.65));
 at(407,496-(p===2||p===3?57*hop:0),1,p===3?2*pi*smooth(q/.51):-.04*S(t*3),()=>{
  pun(0,0,97,p===3||p===1?'happy':'normal',.035*S(5*t)+.075*hop,p===3&&q>.24?0:-1)
 });
 if(p===3){for(let i=0;i<10;i++)spark(400+134*C(i*2.51+t),391+127*S(i*2.51+t),14,gold,'#eb9143')}
 header('クリスマスイブの あさ');
 tell([
 ['ぷにゅ','あれ？ ゆきの なかから…','あかい ぼうしが うごいてる！'],
 ['サンタさん','ふぅ、たすかった！ じつは こまっていてね。','みんなが なにを ほしいか わからないんじゃ。'],
 ['ぷにゅ','ぼく、みんなの ことなら しってるよ！','サンタさん、ぼくも おてつだい していい？'],
 ['サンタさん','もちろん！ この ぼうしと ケープを どうぞ。','みんなの おねがいを きいてきて おくれ。']
 ],()=>{go('town');pop(607,400,22)},'まちへ いこう')
};
const houses=[[206,318],[583,303],[968,316],[164,648],[599,667],[1025,648]];
function walk(x,y,fn){
 v.dest={x,y,fn,start:age};tone(75)
}
function walker(){
 v.x??=600;v.y??=468;
 v.steps??=[];
 if(v.dest&&(age-(v.track??-1))>.12){
  v.steps.push([v.x,v.y,age]);v.track=age;
 }
 v.steps=v.steps.filter(([x,y,b])=>age-b<.58);
 v.steps.forEach(([x,y,b])=>fade(1-smooth((age-b)/.58),()=>{
  for(let d of [-1,1])oval(x+10*d,y+4*d,6,10,'#79abc966',null,0,d*.17)
 }));
 if(v.dest){
 const {x,y,fn}=v.dest,dx=x-v.x,dy=y-v.y,d=Math.hypot(dx,dy);
 if(d<=dt*725+1){v.x=x;v.y=y;v.dest=null;if(fn){fn();return}}
 else{v.x+=dx/d*dt*725;v.y+=dy/d*dt*725}
 }
 me(v.x,v.y-(v.dest?14*Math.abs(S(t*16)):0),47,'normal',v.dest?.1*S(t*19):.02*S(t*4))
}
function town(){
 const morning=mode==='morning',work=mode==='workshop',arr=morning?D.seen:work?D.gifts:D.orders,n=all(arr);
 backdrop('map'+work,()=>{
 sky(!work);oval(598,701,1310,538,work?'#e4e3ff':'#ecfaff');
 for(let [x,y] of houses){
 line(586,459,x,y+12,'#d3def2',65);line(586,459,x,y+12,'#fff8e9',53)
 }
 for(let [x,y,k] of [[54,294,.94],[377,268,.66],[781,258,.87],[1170,345,1.2],[344,661,.92],[820,663,1.08],[22,718,1.12],[1183,732,1.4]])pine(x,y,k,true,!work);
 houses.forEach(([x,y],i)=>house(x-13,y,.92,i,!work));
 });
 hit(0,96,1200,725,(x,y)=>walk(x,Math.max(190,y)));
 houses.forEach(([x,y],i)=>{
 const done=arr[i]!=null;
 const picked=v.dest?.x===x-47;
 const homecoming=done&&i===D.i&&['ask','visit','packed'].includes(v.from);
 const hop=picked?jump((age-v.dest.start)/.46):homecoming?jump((age-.28)/.52):0;
 if(picked)twirl(x,y-65,125,unit((age-v.dest.start)/.7));
 if(homecoming)twirl(x+86,y-116,64,unit((age-.32)/.56));
 friend(kids[i][0],x+66,y+16-43*hop,48,picked||done?'happy':'normal',.03*S(i+t*3)-.08*hop);
 if(!done){let b=y-144+6*S(t*4+i);dot(x+95,b,29,gold,'white',4);txt(morning?'♥':work?'＋':'！',x+95,b-2,30,red)}
 else {dot(x+86,y-121,25,mint,'white',4);txt('✓',x+86,y-121,31,'white')}
 if(D.gifts[i]&&work)wrap(D.gifts[i],x-70,y,.54);
 box(x-88,y+18,180,49,22,done?mint:'#fff5df','white',3);txt(kids[i][1],x+2,y+40,25,done?'white':ink);
 hit(x-132,y-192,270,268,()=>walk(x-47,y+18,()=>go(morning?'visit':work?'plan':'ask',i)))
 });
 walker();snow(56);
 header(morning?'あさだ！ みんなに あいに いこう':work?'おもちゃこうじょう　だれのを つくる？':'おうちに いって おはなしを きこう');
 box(966,25,106,61,25,mint,'white',3);txt(n+' / 6',1019,54,25,'white');
 if(n===6)button(morning?'パーティーへ！':work?'そりに のる！':'こうじょうへ！',600,438,363,()=>go(morning?'tree':work?'launch':'workshop'),red,80,33);
 else if(!morning&&!work)button('おねがいの ほん',600,769,314,()=>go('book'),mint,62,25);
 else if(work)hint('つくった プレゼント　'+n+' こ',769,438)
}
screens.town=screens.workshop=screens.morning=town;
screens.book=()=>{
 backdrop('book',()=>village(true));header('おねがいの ほん');
 panel(87,116,1026,578);line(600,127,600,684,'#f4d0b0',7);
 for(let i=0;i<6;i++){
 let x=i<3?197:707,y=223+i%3*180;
 friend(kids[i][0],x,y+46,49);txt(kids[i][1],x,y+81,22);
 if(D.orders[i]!=null){gift(make(i,D.orders[i]),x+210,y-12,.38,true);txt(names[i][D.orders[i]],x+210,y+70,23)}
 else txt('？',x+210,y,41);
 hit(x-95,y-82,460,179,()=>go('ask',i))
 }
 button('まちへ',600,755,271,()=>go('town'))
};
function choice(i){
 const [id,name,a,b,,,j]=kids[i];v.a??=D.orders[i]??-1;
 const since=age-(v.pick??-4),q=jump(since/.49),inTime=age-(v.openChoice??0);
 fade(.25*out(inTime/.23),()=>box(0,0,1200,820,0,'#552441'));
 header(name+' に なにを おくろう？');
 panel(77,115,1046,172);
 friend(id,191,257-24*q,61,q>.04?'happy':'normal',-.08*q);
 if(q)heart(265,169-26*q,35*q);txt(a,684,172,29,ink,0,null,770);txt(b,684,225,28,ink,0,null,770);
 for(let option=0;option<2;option++){
 let x=359+option*480,on=v.a===option;
 const enter=spring((inTime-.075*option)/.48);
 c.save();c.translate(0,108*(1-enter));c.globalAlpha=unit(enter);
 const selected=on?jump(since/.4):0;
 around(x,478,1+.045*selected,0,()=>{
 panel(x-211,318,422,320,on?'#fff1c8':ivory);
 if(on)box(x-211,318,422,320,28,null,mint,7);
 if(on){
  gleam(x,459,178,.8);dot(x+181,344,30,mint,'white',5);txt('✓',x+181,342,32,ivory)
 }
 at(x,458-(on?16*selected+5*S(t*3):0),.78+.14*selected,on?.05*S(t*3.5):0,()=>gift(make(j,option),0,0,1,true));
 txt(names[j][option],x,594,29);
 });c.restore();
 hit(x-211,318,422,320,()=>{v.a=option;v.pick=age;pop(x,440,10);chime(option?[74,81,86]:[72,76,84],.078)})
 }
 if(v.a>=0)button('これに する！',792,739,357,()=>{
 D.orders[i]=v.a;
 if(i>=6||D.clear)begin(i);
 else{go('town');pop(...houses[i],22,true);if(all(D.orders)===6)tip('みんなの おねがいが そろったよ！')}
 });
 else txt('どっちが いいかな？',801,733,28,ink,5);
 button('もどる',334,738,255,()=>go(D.clear?'hub':'town'),mint)
}
screens.ask=()=>{
 const i=D.i,[id,name,a,b,,,j]=kids[i];
 backdrop('ask'+i,()=>room(i));
 if(v.page>=2)return choice(i);
 const speaking=jump((age-(v.spoke??0))/.45);
 me(342,493-(v.page?29*speaking:0),91,v.page?'happy':'normal');
 if(v.page)at(422,264,1+.12*speaking,.09*S(t*4),()=>{glow(0,0,57);spark(0,0,26,gold,ivory)});
 friend(id,821,475-(!v.page?22*speaking:0),103,'normal',.045*S(t*3));
 for(let n=0;n<5;n++)stamp(590+173*C(n*1.27+.12*S(t)),269+111*S(n*1.27)+13*S(t*2+n),[4,4,4,5,2,0][j],j===3?colors[n]:j===4?'#ad7970':j===5?gold:'#86b6e4',1.25);
 tell([[name,a,b],['ぷにゅ',['かぜが ふいても ぽかぽかに したいな。','ゆきを さわっても つめたくない もの…','とけない ゆきの まほうを かけよう！','だいじな ものを しまえると いいね。','おへやに はるを とどけよう！','おへやが よぞらに なったら すてき！'][j]]],()=>{v.openChoice=age;v.page=2;chime([72,79,84])},'えらぼう')
};
screens.plan=()=>{
 const i=D.i,g=D.gifts[i]||make(i,D.orders[i]);
 backdrop('plan',()=>room(2));header('サンタさんの おもちゃこうじょう');
 panel(167,123,866,536);
 txt(kids[i][1]+' に おくるもの',600,193,31);
 friend(kids[i][0],366,457,101,'happy');
 gift(g,756,377,1.03,!D.gifts[i]);txt(names[i][g.a],756,576,32);
 button('もどる',320,740,285,()=>go('workshop'),mint);
 button(D.gifts[i]?'もういちど つくる':'つくる！',844,740,351,()=>begin(i))
};
screens.packed=()=>{
 backdrop('packed',()=>room(3));header('サンタさんの ふくろ');
 let d=smooth((age-.28)/.82);
 if(d===1&&!v.landed){v.landed=true;pop(864,360,25,true);chime([67,72,76,79,84],.073)}
 const impact=jump((age-1.09)/.27);
 santa(267,530,1.28,true);
 me(526,546-72*jump((age-.24)/.66),84,'happy',.15*jump((age-.11)/.19)+.1*jump((age-.87)/.23));
 oval(860,482,210,168,'#b71843','#842142',6);oval(861,365,159,69,'#832541');
 D.gifts.forEach((g,i)=>{if(g&&i!==D.i)wrap(g,762+i%3*92,365-Math.floor(i/3)*70,.84)});
 at(515+345*d,323-159*S(d*pi)+27*d,1.39-.33*d,.5*S(d*2*pi),()=>wrap(D.gifts[D.i],0,0,1));
 c.save();c.translate(860,650);c.scale(1+.045*impact,1-.12*impact);c.translate(-860,-650);
 oval(860,526,209,130,gradient(390,225,'#f24452','#bb1540'));
 bow(860,427,2,gold);spark(860,543,61,ivory);c.restore();
 txt(kids[D.i][1]+' へ　こころを こめて！',600,691,31,ink,6);
 if(d===1&&D.clear){
 button('あそびばへ',324,761,279,home,mint);
 button('いま とどける！',843,761,351,()=>go('flight'));
 }else if(d===1)button(D.clear?'あそびばへ':all(D.gifts)===6?'よぞらへ！':'つぎを つくる',600,763,347,()=>go(D.clear?'hub':all(D.gifts)===6?'launch':'workshop'))
};
screens.launch=()=>{
 backdrop('eve',()=>village());snow(112,true);sleigh(666,365+9*S(t*3),1.1,D.wear,true);
 tell([['サンタさん','さあ、しゅっぱつじゃ！','そらを とんで、みんなの おうちへ いこう。'],['ぷにゅ','おへやでは おこさないように そーっとね。','ぼくが まくらもとに おいてくるよ！']],()=>go('flight',0),'しゅっぱつ！')
};
function castleScene(){
 backdrop('castle',()=>{
 village();
 for(let j=-1;j<=1;j++){
 const x=659+j*172,y=115+Math.abs(j)*73;
 box(x-82,y+67,164,363,17,'#9b8dc9','#f8e5cd',6);
 path('M'+(x-95)+' '+(y+77)+'l95 -132l95 132Z','#96517c',ivory,9);
 spark(x,y-53,23,gold,ivory);
 for(let h=0;h<2;h++)box(x-31,y+115+h*108,62,86,30,'#ffda7c','#fce6d8',6)
 }
 oval(626,610,440,206,'#edeaff')
 });
 snow(103,true);friend('moya',851,492,122,mode==='welcome'?'happy':'normal',.045*S(3*t));
 me(360,486,88,'happy');
 if(mode==='welcome'){
 card(D.invite,569,377,.56,true);
 for(let j=0;j<45;j++){let x=(j*468+t*47)%1200,y=(j*119+t*96)%823;glow(x,y,45,'#ff99e3');stamp(x,y,4,'#ffe8fc',.46)}
 }
}
screens.castle=()=>{
 castleScene();tell([
 ['ぷにゅ','あれ？ ふくろの そこに もう ひとつ。','でかもやもやの おしろに とどけるんだって。'],
 ['でかもやもや','あしたは みんなで パーティー かあ。','ぼくも いきたいなあ… もやもや…'],
 ['ぷにゅ','はこの なかは まっしろな カード！','そうだ！ ぼくたちで しょうたいじょうを つくろう！']
 ],()=>go('invite'),'カードを かく')
};
screens.welcome=()=>{
 castleScene();tell([
 ['ぷにゅ','でかもやもやも いっしょに パーティー しようよ！'],
 ['でかもやもや','ぼくも？ …やったあ！','うれしくて もやが どんどん でちゃうよ！'],
 ['ぷにゅ','わあ！ もやが ピンクの ゆきに なった！','まちの みんなに とどくと いいな。']
 ],()=>go('morning'),'あさに なったよ')
};
function useGift(i,x,y,k,q=0){
 let g=D.gifts[i],j=g.j,id=kids[i][0],bob=8*S(t*3);
 at(x,y,k,0,()=>{
 oval(12,119,213,29,'#65355e20');
 if(j===0){
 friend(id,0,27+23*q,116,q>.5?'sleep':'bliss',.07*q);gift(g,0,96-q*55,.83+.12*q)
 }else if(j===1){
 friend(id,0,114,122,'happy');gift(g,0,72-bob-75*q,.63);
 if(q>0)for(let j=0;j<5;j++)dot(148*C(j*3.15+q)*q,30-195*q+S(j*12)*48,13*q,'#fff','#95c1fb');
 }else if(j===2){
 friend(id,-85+q*53,110,91,'happy');gift(g,78-14*S(t*2)-q*31,0,.91)
 if(q>0)heart(13,-136-23*q,69*q)
 }else if(j===3){
 friend(id,0,18,111,'happy');gift(g,0,90,.87);
 for(let n=0;n<4;n++)stamp(111+n*19-q*(85+n*67),124+27*S(n*5+t*.4)-270*q,5,colors[n],.83+.4*q)
 }else if(j===4){
 friend(id,-106,108,86,'happy');gift(g,85,8,.88);
 for(let n=0;n<6;n++)stamp(88+112*S(n*22+q*3),-139+bob+38*C(n)-q*33,2,g.parts[n%3],.62+q*.6)
 }else{
 friend(id,-103,128-bob-82*q,88,'happy');gift(g,79,41,.71)
 }
 })
}
// The knot follows the finger. Tapping the box or the large button also works.
function untie(){
 if(v.openAt!=null)return;
 v.openAt=age;v.pulled=v.pull||0;chime([69,76,81],.074)
}
function boxInput(x,y,size){
 hit(x-62*size,y-92*size,124*size,145*size,(u,w)=>{
  const start=[u,w];v.pull=.08;
  stroke((a,b)=>{
   if(v.openAt!=null)return;
   v.pull=pullDistance(a-start[0],b-start[1]);
   if(v.pull>=1)untie()
  },untie)
 })
}
function surprise(g,x,y,k,draw,recipient){
 const elapsed=age-(v.openAt??(age+1)),pull=drag?(v.pull||0):0;
 const shown=v.openAt!=null;
 const {lid,unwind,show,settle,flash,dimmer}=opening(elapsed);
 const scaled=shown?(v.pulled||0)*(1-unwind):pull;
 const paper=g?colors[g.paper]:red,rib=g?colors[g.ribbon]:gold;
 const shake=shown?0:.039*S(t*9)*Math.max(0,S(t*2.4));
 const leap=jump((elapsed-.18)/.61);
 if(recipient)friend(recipient,771+91*show-110*settle,470-68*leap,96,shown&&elapsed>.23?'happy':'normal',.04*S(t*4)-.12*leap);
 if(!shown&&!pull){
  txt('リボンを ひいてね',x,y-k*89-9*S(t*4),24,ink,6);
  txt('↑',x,y-k*68-9*S(t*4),34,red,6)
 }
 box(0,0,1200,820,0,'rgba(35,23,70,'+.52*dimmer+')');
 if(dimmer>0)gleam(600,379,418,dimmer);
 fade(1-smooth((elapsed-.51)/.37),()=>{
  at(x,y+150*lid*lid,k*(1-.05*scaled),shake,()=>parcel(0,0,1,paper,rib,g?.style??1,{lid,unwind,pull:scaled}))
 });
 if(flash)fade(.8*flash,()=>glow(x,y-56,264,'#fffdeb'));
 if(show>0){
  const xx=mix(x,600,show)+settle*(g?113:125),yy=mix(y-54,346,show)-46*leap-35*settle;
  if(!v.popped){v.popped=true;chime([60,67,72,76,79,84,91],.055,.057)}
  at(xx,yy,show,-.24*(1-show),draw);
  confetti(xx,yy,elapsed-.31,.88,62);
  fade(smooth((elapsed-.46)/.22)*(1-settle),()=>{
   txt(g?names[g.j][g.a]:'まほうの スノードーム',600,607,42,'#fff5c9',10,'#ab3854');
  })
 }
 if(settle>0){
  // Blend in the room at the peak of the reveal, with the gift in use.
  fade(settle,()=>glow(600,365,570,'#fff9db'))
 }
 if(shown&&elapsed>=1.7){v.page=1;v.spoke=age;v.setDown=age;pop(764,304,17,true)}
}
screens.visit=()=>{
 const i=D.i,g=D.gifts[i],kid=kids[i];
 backdrop('visit'+i,()=>room(i,g.j===5));
 const q=Math.max(0,S(Math.PI*Math.min(1,Math.max(0,age-(v.playAt??-4))*.7)));
 if(g.j===5&&v.page){
 let prev;
 for(let [a,b,f] of g.parts){
 let x=580+a*3,y=179+b*1.13;
 if(prev)line(prev[0],prev[1],x,y,'#fffac8',3);
 glow(x,y,70+q*75);spark(x,y,21+5*S(a+t*4)+q*10,f,ivory);prev=[x,y]
 }
 }
 marks(D.decor[i]||[]);
 let p=v.page||0;
 const openingNow=v.openAt!=null&&!p;
 me(238,471-(openingNow?jump((age-v.openAt-.28)/.52)*65:0),90,p>1||openingNow?'happy':'normal');
 if(openingNow){
  c.save();c.translate(0,320*out((age-v.openAt)/.31));
  tell([[kid[1],'ぷにゅ、みて！ サンタさんが きてくれたよ！','いっしょに あけてみよう！'],[]],()=>{});
  c.restore();
  fade(1-smooth((age-v.openAt)/.28),()=>card(g.card,997,354,.58));
  surprise(g,539,416,1.65,()=>gift(g,0,0,1.36),kid[0]);return
 }
 if(p===0){
 surprise(g,539,416,1.65,()=>gift(g,0,0,1.36),kid[0]);
 at(997,354+5*S(t*3),.58,.09,()=>card(g.card,0,0,1))
 }else{
 const arrival=age-v.setDown;
 useGift(i,748-91*(1-out(arrival/.38)),338-29*jump(arrival/.54),1.03+.1*(1-spring(arrival/.51)),q);
 if(arrival<.9)confetti(655,357,arrival+.53,.87,32);
 if(p===2){
 oval(268,381,18,14,'#fff4f7');path('M257 381Q267 374 277 381',null,'#3a2a3a',6);
 heart(331,284+S(t*4)*6,49)
 }
 }
 tell([[kid[1],'ぷにゅ、みて！ サンタさんが きてくれたよ！','いっしょに あけてみよう！'],[kid[1],kid[4],kid[5]],['ぷにゅ','よかったね！','（ふふっ。サンタさんと ぼくの ひみつだよ）']],()=>{
 D.seen[i]=true;go(D.clear?'hub':'morning');pop(595,368,18,true)
 },D.clear?'あそびばへ':'まちへ');
 if(!p){
 boxInput(539,416,1.65);
 hit(836,242,292,221,()=>{v.zoom=true;v.zoomAt=age});
 if(v.zoom){
 box(0,0,1200,820,0,'#1e1948bd');card(g.card,600,372,1.89*spring((age-v.zoomAt)/.4));
 txt('タッチで もどる',600,733,28,'white');hit(0,0,1200,820,()=>v.zoom=false)
 }
 }else if(p===1){
 const play=['くるまる','ゆきあそび','ぎゅっ！','かいがら','さかせる','きらきら'];
 function touchGift(){v.playAt=age;pop(761,327,17,true);tone(81,.55,.045,.19)}
 hit(421,168,647,347,touchGift);
 button(play[g.j]+' ♪',903,505,236,touchGift,mint,61,25)
 }
};
function cake(){
 oval(450,584,328,53,'#dce4f3','#fff',8);
 box(157,401,586,185,56,'#e79c59','#aa5750',6);
 box(159,464,582,69,22,'#f2828b');
 for(let i=0;i<13;i++)oval(190+i*43,487,23,27,ivory);
 box(150,355,600,125,39,ivory,'#f5c9be',3);
 box(251,231,401,152,31,'#ffe2a6','#b96844',4);
 box(248,209,408,100,32,ivory);
 for(let i=0;i<9;i++)oval(276+44*i,306,23,22,ivory);
 for(let i=0;i<5;i++){
 let x=314+i*70;box(x-8,159,16,60,6,colors[i]);glow(x,145,29);oval(x,146,8,14+S(t*10+i)*2,gold)
 }
}
function paintScene(){
 let tree=mode==='tree',cakeDay=mode==='cake',townDay=mode==='decor',list=townDay?(D.decor[D.i]??=[]):D[mode];
 v.pen??=0;v.f??=colors[0];
 backdrop('paint'+mode+D.i,()=>{
 if(tree)village();
 else room(D.i);
 if(tree)pine(447,651,2.21,false);
 });
 if(cakeDay)cake();
 if(townDay){useGift(D.i,534,426,1);me(180,530,79,'happy')}
 if(tree){snow(53,true);spark(447,159,51,gold,ivory);me(137,636,75,'happy');parcel(662,604,1.36,mint,gold)}
 marks(list);header(tree?'みんなの ツリーを かざろう':cakeDay?'クリスマスケーキを つくろう':kids[D.i][1]+' の おへやを かざろう');
 panel(836,138,313,517);txt('かざり',992,188,27);
 for(let j=0;j<6;j++){
 let x=897+j%3*95,y=258+Math.floor(j/3)*85;
 dot(x,y,37,v.pen===j?'#d4f2e9':'#f1decc',v.pen===j?mint:ivory,4);stamp(x,y,j,v.f,1.25+tapped(x,y)*.33);
 region(x,y,45,()=>{
  v.pen=j;tone(70+j*2);
  stroke((a,b)=>v.floating=[a,b],(a,b)=>{
   v.floating=null;
   if(a>=65&&a<802&&b>119&&b<666&&list.length<55)place(list,[a,b,v.pen,v.f,1.08],a,b)
  })
 })
 }
 for(let j=0;j<8;j++){
 let x=886+j%4*71,y=444+Math.floor(j/4)*72;
 dot(x,y,27+tapped(x,y)*6,colors[j],v.f===colors[j]?ink:'#efcbbe',4);region(x,y,35,()=>v.f=colors[j])
 }
 hit(65,119,737,547,(x,y)=>{
 if(list.length>=55)return tip('いっぱい！ ひとつ もどしてね');
 place(list,[x,y,v.pen,v.f,1.08],x,y)
 });
 if(v.floating&&drag)stamp(v.floating[0],v.floating[1]-15,v.pen,v.f,1.5);
 button('ひとつ もどす',990,599,254,()=>list.pop(),mint,58,24);
 if(list.length||townDay)button('できた！',938,743,322,()=>{
 if(townDay)home();else go(tree?'cake':'dance');pop(567,461,22)
 });
 else txt('かざりを おいてね',950,738,26,ink,5);
 if(townDay||tree){
 if(townDay)button('ちがう おへや',264,746,320,()=>go('decor',(D.i+1)%6),mint)
 else txt('すきな ところを タッチ！',370,741,29,ink,5)
 }
}
screens.tree=screens.cake=screens.decor=paintScene;
const moves=['ぴょん','ぷにゅっ','くるり','ばんざい'];
const beatLength=.67;
const troupe=['fuwari','gorota','pokari','kirara','popuri','chapu','moya','punyu'];
const positions=[[132,403],[353,403],[842,403],[1065,403],[158,616],[369,616],[956,616],[627,628]];
function danceMove(actor,x,y,r,j,act,index){
 const delay=index===7?0:.045+(index%4)*.031;
 const q=act==null?1:unit((age-act-delay)/.51);
 const prep=jump(q/.2),float=jump((q-.13)/.7),land=jump((q-.78)/.22);
 const sway=S((age-(v.start??0))*pi/beatLength+index*.27);
 const spin=j===2?2*pi*smooth(q):0;
 const sq=.023*S(t*6)+.14*prep+.12*land+(j===1?.31:-.067)*float;
 const up=[72,8,42,36][j]*float*(index<4?.72:1);
 const side=sway*(index===7?19:9)*(j===2?1+float:1);
 oval(x+side,y+3,r*(.94-.29*float),13,'#4b164747');
 if(j===2&&float>.05){
  for(let i=1;i<11;i++){
   const a=spin-.2*i;
   spark(x+side+(r+15)*C(a),y-r-up+r*S(a),16*float*(1-i*.08),i%2?gold:ivory,null,q,4)
  }
 }
 at(x+side,y-r-up,1,spin+.095*sway,()=>{
  if(actor==='punyu')me(0,r,r,'happy',sq);else friend(actor,0,r,r,'happy',sq);
  if(j===3&&float>.01)for(let d of [-1,1])heart(r*d,-r*float,49*float)
 });
 if(j===0&&land>.02)for(let d of [-1,1])spark(x+side+.87*r*d,y-10,17*land,ivory,null,t,4)
}
function platform(x,y,w,ry,col){
 oval(x,y+31,w,ry,'#6d2957','#ffd880',5);
 oval(x,y+17,w,ry,col,'#ffb797',4);
 oval(x,y,w,ry,gradient(y-ry,2*ry,'#fffbe9','#ffdaea','#ccadea'),ivory,6);
 oval(x,y,w-17,ry-10,null,'#fc80b0',3);
 for(let i=0;i<27;i++){
  const a=i/26*pi;
  dot(x+(w-5)*C(a),y+23+ry*S(a),7,'#fff3bb','#df763f',2)
 }
}
function theatre(){
 village();
 box(0,0,1200,820,0,gradient(0,750,'#200c46ae','#65337791','#3d1846d1'));
 pine(603,488,1.65,true);
 for(const d of [-1,1]){
  c.save();if(d<0){c.translate(1200,0);c.scale(-1,1)}
  for(let j=0;j<4;j++){
   const a=j*28;
   path('M'+a+' 0h138Q'+(a+111)+' 194 '+a+' 286Q'+(a+23)+' 349 '+(a+25)+' 495H0V0Z',
    gradient(0,495,j%2?'#db345f':'#ae2251','#951846','#ec5076'),'#922250',3)
  }
  bow(65,268,1.3,gold);
  c.restore()
 }
 garland(-18);
 platform(600,402,594,69,'#9d4689');
 platform(600,588,605,97,'#d84372')
}
function lights(seconds){
 const pulse=jump((age-(v.act??-5))/.52);
 const co=['#ffd15d','#ff72b9','#72e8ff','#ab8bff'][v.current||0];
 for(let d of [-1,1]){
  const x=600+d*415,u=600+d*(174+207*S(seconds*2.1));
  const g=c.createLinearGradient(x,28,u,673);g.addColorStop(0,co+'a0');g.addColorStop(1,co+'0c');
  c.beginPath();c.moveTo(x-13,12);c.lineTo(x+13,12);c.lineTo(u+202,652);c.lineTo(u-202,652);c.closePath();
  c.fillStyle=g;c.fill();
  oval(u,604,172,41,co+'48');
  glow(x,35,73,co);dot(x,35,13,ivory);
 }
 for(let i=0;i<8;i++){
  const [x,y]=positions[i];
  oval(x,y,102+14*pulse,24,co+'85');
  oval(x,y,89+14*pulse,18,'#fff8');
 }
}
function musicStep(index,j){
 const root=[48,53,55,48,57,53,55,48][index];
 const pitch=[72,76,79,84][j];
 tone(root,.55,.066);tone(root+12,.32,.035,.33);
 tone(pitch,.44,.059);tone(pitch+7,.27,.023,.18);tone(pitch+12,.25,.03,.335);
}
function cue(j){
 v.current=j;v.act=age;tone([72,76,79,84][j],.37,.047);
}
function beginDance(){
 v.begin=true;v.start=age;v.seq=[];v.current=0;v.play=false;v.done=false;v.finish=null;
 v.act=null;v.index=0;v.edit=null;v.beat=null;chime([60,67,72,79])
}
screens.dance=()=>{
 if(!v.begin){
  backdrop('party',()=>{village();pine(589,559,2.03,true);garland()});
  snow(65,true);
  at(590,558,.81,0,()=>{c.translate(-447,-651);marks(D.tree)});
  at(973,577,.41,0,()=>{c.translate(-450,-580);cake();marks(D.cake)});
  const j=jump((age-(v.spoke??0))/.53);
  friend('chapu',423,496-38*j,95,'happy',.055*S(5*t));friend('moya',803,499,112,v.page?'happy':'normal',.06*S(t*4));
  tell([['でかもやもや','ぼく、ダンスは はじめてで…','みんなと おどれるかなあ。'],['ちゃぷ','ぼくも まえは どきどき したんだ。','だいじょうぶ！ ぼくと いっしょに おどろう！']],beginDance,'おどろう！');return
 }
 if(v.play&&age>=v.beat){
  if(v.index===v.seq.length){
   v.done=true;v.play=false;v.finish=age;
   chime([60,67,72,76,79,84,88,91],.075,.053)
  }else{
   const j=v.seq[v.index];cue(j);musicStep(v.index,j);v.index++;v.beat+=beatLength
  }
 }
 const a=age-v.start,finale=v.done?age-v.finish:-1;
 backdrop('theatre',theatre);
 at(603,488,.74,0,()=>{c.translate(-447,-651);marks(D.tree)});
 lights(a);snow(24,true);
 header(v.done?'みんな さいこう！':v.play?'ぷにゅぷにゅ クリスマスライブ！':v.edit!=null?'いれかえる おどりを えらんでね':'すきな おどりを ８こ えらぼう');
 for(let j=0;j<8;j++){
  const x=321+j*80,active=v.play&&j===v.index-1||v.edit===j;
  const q=j===v.last?jump((age-v.act)/.41):0;
  if(active)glow(x,145,54);
  dot(x,145,28+(active?6:0)+4*q,v.seq[j]==null?'#555081':ivory,active?gold:ivory,4);
  if(v.seq[j]!=null){
   stamp(x,145,v.seq[j],colors[v.seq[j]],1+.26*q);
   if(!v.play&&!v.done)region(x,145,36,()=>{v.edit=v.edit===j?null:j;cue(v.seq[j])})
  }else txt(j+1,x,144,21,ivory)
 }
 troupe.forEach((id,i)=>{
  const [x,y]=positions[i],p=spring((a-i*.035)/.64);
  if(p>0)around(x,y,p,0,()=>danceMove(id,x,y,i===7?92:i<4?60:78,v.current,v.act,i))
 });
 if(v.play){
  const q=unit((age-v.act)/beatLength);
  for(let d of [-1,1])for(let j=0;j<3;j++){
   let x=600+d*(236+j*84);
   spark(x,737,12+10*jump(q),colors[j+1],ivory,d*q*2)
  }
  txt(v.index?moves[v.current]+' ♪':'いくよ！',600,740-7*jump(q),41,ivory,9,'#9c3767')
 }
 if(v.done){
  for(let d of [-1,1])confetti(600+d*293,314,finale,.98,74);
  for(let j=0;j<8;j++){
   const [x,y]=positions[j];
   heart(x+56,y-154+9*S(t*4+j),32*spring((finale-j*.045)/.38))
  }
  button('もういちど',320,745,265,beginDance,mint);
  button(D.clear?'あそびばへ':'おうちへ かえる',837,745,344,()=>go(D.clear?'hub':'end'))
 }else if(!v.play)moves.forEach((s,j)=>button(s,195+j*268,746,236,()=>{
  const n=v.edit??v.seq.length;
  v.seq[n]=j;v.edit=null;v.last=n;cue(j);pop(321+n*80,145,7);
  if(v.seq.length===8){v.play=true;v.index=0;v.beat=age+.76}
 },[red,mint,'#845cba','#d36a34'][j]));
 fade(1-smooth(a/.45),()=>box(0,0,1200,820,0,'#241340'))
};
// Snow globe placements are relative to the glass, including bonus visitors.
function initialGlobe(){
 D.globe=[[0,-47,10],[-108,-49,11],[118,-48,12],[-134,43,0],[-44,46,3],[52,42,2],[140,46,4],[-87,128,1],[82,127,5],[0,136,9]]
}
function globe(x,y,k){
 at(x,y,k,0,()=>{
 dot(0,0,218,gradient(-195,367,'#2c4587','#769add','#ffe9fa'),ivory,9);
 c.save();c.clip();
 oval(0,192,296,249,'#e2f1ff');pine(-171,19,.59,true);pine(171,19,.67,true);
 for(let [a,b,j] of D.globe){
 if(j===9)me(a,b,42,'happy');
 else if(j===10)pine(a,b,.56,true);
 else if(j===11)house(a,b,.48,0,true);
 else if(j===12)friend('moya',a,b,39,'happy');
 else if(j>=13)stamp(a,b,j-13,colors[(j+3)%7],1);
 else {friend(kids[j][0],a,b,30,'happy');if(D.gifts[j])gift(D.gifts[j],a+22,b-4,.119)}
 }
 const force=Math.max(0,(v.shake||0)-age);
 for(let i=0;i<96;i++){
 let a=190*S(236*i)+force*23*S(i+6*t),b=((123.3*i+t*29+(v.flurry||0))%440+440)%440-220;
 dot(a,b,1.5+i%3,'#ffffffbd')
 }
 path('M-179 -62Q-144 -165 -49 -182',null,'#ffffff91',17);dot(-182,-34,9,'#fff9');
 c.restore();box(-169,153,338,61,26,'#c82947',gold,6);
 box(-184,197,368,28,14,'#9d1f43',gold,5);bow(0,175,1.6,gold);
 for(let d of [-1,1])spark(104*d,177,17,ivory)
 })
}
screens.end=()=>{
 backdrop('end',()=>room(5,true));
 me(277,504,93,'happy');
 if(!v.page){
  const anim=v.openAt!=null;
  surprise(null,750,396,2.21,()=>globe(0,0,.91));
  if(anim)return;
 }
 else globe(725,302+7*S(t*3),.92);
 tell([['ぷにゅ','ぼくの まくらもとにも プレゼントが ある！','あっ、サンタさんから おてがみだ。'],
 ['サンタさん','せかいで いちばん やさしい ちいさな サンタさんへ。','きみの だいすきな みんなを ここに あつめたよ。'],
 ['サンタさん','ありがとう、ぷにゅ。','そして いっしょに とどけてくれた きみも！'],
 ['ぷにゅ','わあ… みんな わらってる！','メリークリスマス！']],()=>{
 D.clear=true;go('globe');pop(575,314,52,true)
 },'ゆらして みる');
 if(!v.page)boxInput(750,396,2.21);
 if(!D.globe.length)initialGlobe()
};
screens.globe=()=>{
 backdrop('globe',()=>village());snow(52,true);
 header('まほうの スノードーム');
 let edit=v.edit,y=389,k=1.22;
 const shift=spring((age-(v.switched??-1))/.41);
 const x=edit?mix(600,399,shift):mix(399,600,shift);
 let a=Math.max(0,(v.shake||0)-age);
 v.flurry=(v.flurry||0)-dt*a*208;
 v.tilt??=0;
 if(!drag)v.tilt*=Math.exp(-dt*8);
 at(x,y,k,.065*S(age*17)*a+v.tilt,()=>globe(0,0,1));
 hit(x-266,y-266,532,532,(u,b)=>{
 if(!edit){
  v.shake=age+1.6;pop(u,b,19);chime([72,76,79,84,88]);
  stroke((a,b)=>{v.tilt=Math.max(-.31,Math.min(.31,(a-u)/590));v.shake=age+1.45});
  return
 }
 if(Math.hypot(u-x,b-y)>238||b>565)return;
 if(D.globe.length>=34)return tip('いっぱい！ ひとつ もどしてね');
 D.globe.push([(u-x)/k,(b-y)/k,v.item]);pop(u,b,5)
 });
 if(edit){
 c.save();c.translate(480*(1-shift),0);panel(727,143,399,489);
 let options=[9,10,11,12,...kids.map((_,i)=>i).filter(i=>D.gifts[i]),13,14,15,16,17,18];
 options.forEach((j,i)=>{
 let u=783+i%4*95,b=206+Math.floor(i/4)*90;
 dot(u,b,38+6*tapped(u,b),v.item===j?'#ffc553':'#d5eef6');
 if(j===9)me(u,b+24,22);else if(j===10)pine(u,b+32,.28,true);else if(j===11)house(u,b+27,.29);
 else if(j===12)friend('moya',u,b+27,25);else if(j>=13)stamp(u,b,j-13,colors[(j+3)%7]);else friend(kids[j][0],u,b+26,25);
 region(u,b,43,()=>v.item=j)
 });
 c.restore();button('ひとつ もどす',587,747,273,()=>D.globe.pop(),mint);
 button('さいしょの かざり',228,747,325,initialGlobe,'#80569a',68,26);
 button('できた！',969,747,273,()=>{v.edit=false;v.switched=age})
 }else{
 button('ゆらす ♪',598,740,278,()=>{v.shake=age+1.8;pop(573,370,25);chime([76,79,83,86,91])},mint);
 button('かざる',234,740,242,()=>{v.edit=true;v.item=9;v.switched=age;v.shake=0},gold);
 button('あそびばへ',961,740,301,home)
 }
};
screens.hub=()=>{
 backdrop('hub',()=>village(true));snow(63);header('クリスマスの あそびば');
 const entries=[
 ['おもちゃこうじょう','friends'],['よぞらの おとどけ','routes'],['おへやを かざる','decor'],
 ['きせかえ','dress'],['スノードーム','globe'],['パーティー','tree']
 ];
 entries.forEach(([name,to],i)=>{
 let x=245+i%3*355,y=259+Math.floor(i/3)*281+68*(1-spring((age-.026*i)/.54));
 panel(x-155,y-125,310,241,i%2?'#fff7df':'#fff4f6');
 if(i===0)parcel(x,y-26,1.17,mint,gold,1);
 if(i===1)sleigh(x+16,y-20,.39,D.wear,true);
 if(i===2)house(x,y+35,.66,4,true);
 if(i===3)me(x,y+42,58,'happy');
 if(i===4)globe(x,y-30,.33);
 if(i===5)pine(x,y+46,.57,true);
 txt(name,x,y+74,25);hit(x-155,y-125,310,241,()=>go(to,0))
 });
 button('おはなしを もういちど',600,748,398,()=>pause('reset'),mint,66,25);
};
screens.friends=screens.routes=()=>{
 const route=mode==='routes';backdrop('friends',()=>village(true));
 header(route?'だれの おうちに とどける？':'だれの プレゼントを つくる？');
 kids.forEach(([id,name],i)=>{
 let x=253+i%3*348,y=210+Math.floor(i/3)*182;
 panel(x-156,y-76,312,149);
 friend(id,x-82,y+46,47,'happy');
 txt(name,x+54,y-32,26);
 if(D.gifts[i]){
 gift(D.gifts[i],x+15,y+25,.22);txt(route?'★ '+(D.scores[i]||0):'つくる',x+95,y+24,20,mint)
 }else txt('おねがい',x+54,y+23,22,red);
 hit(x-156,y-76,312,149,()=>go(route&&D.gifts[i]?'flight':'ask',i))
 });
 button('あそびばへ',267,751,257,home,mint);txt('あつめた ほし　'+D.stars+' こ',812,746,29,ink,6);
};
screens.dress=()=>{
 backdrop('dress',()=>village());header('どれを きて いこう？');
 ['サンタ','トナカイ','ゆきだるま','ほしの こ'].forEach((a,i)=>{
 let x=190+i*273;
 panel(x-117,231,234,321,D.wear===i?'#ffeba8':ivory);const k=D.wear===i?jump((age-(v.wore??-1))/.5):0;
 if(D.wear===i)gleam(x,360,135,.8);
 pun(x,441-33*k,83,'happy',.03*S(3*t)-.08*k,i);
 txt(a,x,494,27);
 hit(x-117,231,234,321,()=>{D.wear=i;v.wore=age;chime([69,72,79+i]);pop(x,390,15,true)})
 });
 button('これに する',600,721,323,home)
};
run();
