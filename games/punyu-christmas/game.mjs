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
 sleigh(668,482+10*S(t*2.3),1.13,D.wear,true);
 const y=691+4*S(t*2);
 button(started?'つづきから':'はじめる',600,y,408,resume,red,99,43);
 for(let d of [-1,1])spark(600+d*158,y,15,gold);
 soundButton();
 if(started)txt(D.clear?'クリスマスの あそびば':'おはなしの つづきが あるよ',600,780,23,ink,6,'white');
 hit(250,291,732,311,(x,y)=>pop(x,y,20,true))
};
import {kids,make,begin,card,gift,wrap,names,stamp,marks,tools,palette} from './gifts.mjs';
const me=(x,y,r,m='normal',s=.025*S(t*3))=>pun(x,y,r,m,s,D.wear);
const all=(a)=>a.slice(0,6).filter(z=>z!=null).length;
const home=()=>go('hub');
function tell(lines,end,label='つぎへ'){
 v.page??=0;
 const [name,a,b]=lines[v.page];
 panel(91,557,1018,211,'#fff8e8',36);
 box(135,522,286,68,33,mint,'white',5);txt(name,278,554,30,'white');
 txt(a,600,630,32,ink,0,null,910);
 if(b)txt(b,600,686,30,ink,0,null,905);
 const next=()=>{if(v.page<lines.length-1){v.page++;tone(77)}else end()};
 hit(0,0,1200,820,next);
 button(v.page===lines.length-1?label:'つぎへ  ▶',934,757,296,next,red,68,26);
 dots(v.page+1,lines.length,315,732)
}
screens.intro=()=>{
 backdrop('intro',()=>village(true));snow();
 let p=v.page||0;
 deer(945,413,.86);santa(728,p?510:594,1.13,!!p);
 if(!p)oval(731,536,185,73,'#fcfcff');
 pun(407,496,97,p>=3?'happy':'normal',.035*S(5*t),p>=3?0:-1);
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
 v.dest={x,y,fn};tone(75)
}
function walker(){
 v.x??=600;v.y??=468;
 if(v.dest){
 const {x,y,fn}=v.dest,dx=x-v.x,dy=y-v.y,d=Math.hypot(dx,dy);
 if(d<=dt*725+1){v.x=x;v.y=y;v.dest=null;fn?.()}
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
 friend(kids[i][0],x+66,y+16,48,done?'happy':'normal',.03*S(i+t*3));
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
 header(name+' に なにを おくろう？');
 panel(77,115,1046,172);
 friend(id,191,257,61);txt(a,684,172,29,ink,0,null,770);txt(b,684,225,28,ink,0,null,770);
 for(let option=0;option<2;option++){
 let x=359+option*480,on=v.a===option;
 panel(x-211,318,422,320,on?'#fff1a4':ivory);
 if(on)box(x-211,318,422,320,28,null,mint,7);
 gift(make(j,option),x,458,.78,true);
 txt(names[j][option],x,594,29);
 hit(x-211,318,422,320,()=>{v.a=option;pop(x,440,10)})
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
 me(342,493,91);
 friend(id,821,475,103,'normal',.045*S(t*3));
 for(let n=0;n<5;n++)stamp(590+173*C(n*1.27),269+111*S(n*1.27),[4,4,4,5,2,0][j],j===3?colors[n]:j===4?'#ad7970':j===5?gold:'#86b6e4',1.25);
 tell([[name,a,b],['ぷにゅ',['かぜが ふいても ぽかぽかに したいな。','ゆきを さわっても つめたくない もの…','とけない ゆきの まほうを かけよう！','だいじな ものを しまえると いいね。','おへやに はるを とどけよう！','おへやが よぞらに なったら すてき！'][j]]],()=>v.page=2,'えらぼう')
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
 let d=Math.min(1,age/1.25);
 santa(267,530,1.28,true);
 me(541,543-62*S(d*pi),84,'happy');
 oval(860,482,210,168,'#b71843','#842142',6);oval(861,365,159,69,'#832541');
 D.gifts.forEach((g,i)=>{if(g&&i!==D.i)wrap(g,762+i%3*92,365-Math.floor(i/3)*70,.84)});
 wrap(D.gifts[D.i],536+342*d,285-142*S(d*pi)+65*d,1.41-.36*d);
 oval(860,526,209,130,gradient(390,225,'#f24452','#bb1540'));
 bow(860,427,2,gold);spark(860,543,61,ivory);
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
screens.visit=()=>{
 const i=D.i,g=D.gifts[i],kid=kids[i];
 backdrop('visit'+i,()=>room(i,g.j===5));
 const q=Math.max(0,S(Math.PI*Math.min(1,Math.max(0,age-(v.playAt??-4))*.7)));
 if(g.j===5){
 let prev;
 for(let [a,b,f] of g.parts){
 let x=580+a*3,y=179+b*1.13;
 if(prev)line(prev[0],prev[1],x,y,'#fffac8',3);
 glow(x,y,70+q*75);spark(x,y,21+5*S(a+t*4)+q*10,f,ivory);prev=[x,y]
 }
 }
 marks(D.decor[i]||[]);
 let p=v.page||0;
 me(238,471,90,p>1?'happy':'normal');
 if(p===0){
 friend(kid[0],771,470,96);
 wrap(g,539,416,1.65);card(g.card,985,354,.58)
 }else{
 useGift(i,748,338,1.03,q);
 if(p===2){
 oval(268,381,18,14,'#fff4f7');path('M257 381Q267 374 277 381',null,'#3a2a3a',6);
 heart(331,284+S(t*4)*6,49)
 }
 }
 tell([[kid[1],'ぷにゅ、みて！ サンタさんが きてくれたよ！','いっしょに あけてみよう！'],[kid[1],kid[4],kid[5]],['ぷにゅ','よかったね！','（ふふっ。サンタさんと ぼくの ひみつだよ）']],()=>{
 D.seen[i]=true;go(D.clear?'hub':'morning');pop(595,368,18,true)
 },D.clear?'あそびばへ':'まちへ');
 if(!p){
 hit(836,242,292,221,()=>{v.zoom=true});
 if(v.zoom){
 box(0,0,1200,820,0,'#1e1948bd');card(g.card,600,372,1.89);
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
 dot(x,y,37,v.pen===j?'#d4f2e9':'#f1decc',v.pen===j?mint:ivory,4);stamp(x,y,j,v.f,1.25);
 region(x,y,45,()=>v.pen=j)
 }
 for(let j=0;j<8;j++){
 let x=886+j%4*71,y=444+Math.floor(j/4)*72;
 dot(x,y,27,colors[j],v.f===colors[j]?ink:'#efcbbe',4);region(x,y,35,()=>v.f=colors[j])
 }
 hit(65,119,737,547,(x,y)=>{
 if(list.length>=55)return tip('いっぱい！ ひとつ もどしてね');
 list.push([x,y,v.pen,v.f,1.08]);pop(x,y,5)
 });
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
function danceMove(actor,x,y,r,j,act){
 let q=act===null?0:Math.max(0,Math.min(1,(age-act)*1.6)),bounce=S(pi*q);
 let spin=j===2?2*pi*q:0,sq=j===1?.31*bounce:.035*S(t*6),up=j===0?92*bounce:j===3?29*bounce:0;
 at(x,y-r-up,1,spin,()=>{
 if(actor==='punyu')me(0,r,r,'happy',sq);else friend(actor,0,r,r,'happy',sq);
 if(j===3&&bounce>.12)for(let d of [-1,1])heart(r*d,-r*bounce,45*bounce)
 })
}
screens.dance=()=>{
 backdrop('party',()=>{village();pine(589,559,2.03,true);garland()});
 snow(65,true);
 at(590,558,.81,0,()=>{c.translate(-447,-651);marks(D.tree)});
 at(973,577,.41,0,()=>{c.translate(-450,-580);cake();marks(D.cake)});
 if(!v.begin){
 friend('chapu',423,496,95,'happy');friend('moya',803,499,112,'normal');
 tell([['でかもやもや','ぼく、ダンスは はじめてで…','みんなと おどれるかなあ。'],['ちゃぷ','ぼくも まえは どきどき したんだ。','だいじょうぶ！ ぼくと いっしょに おどろう！']],()=>v.begin=true,'おどろう！');return
 }
 v.seq??=[];v.current??=0;
 if(v.play&&age>=v.beat){
 let j=v.seq[v.index++];v.current=j;v.act=age;v.beat=age+.69;
 tone(69+[3,7,10,12][j]);if(v.index===v.seq.length){v.play=false;v.done=true;pop(600,453,31,true)}
 }
 header(v.play?'みんなで ぷにゅぷにゅ ダンス！':v.done?'だいせいこう！':'すきな おどりを ８こ えらぼう');
 ['fuwari','gorota','pokari','kirara','popuri','chapu','moya','punyu'].forEach((id,i)=>{
 let x=[141,365,762,1066,210,395,891,602][i],y=i<4?418:639;
 danceMove(id,x,y,i===7?93:69,v.current,v.act??null)
 });
 for(let j=0;j<8;j++){
 let x=321+j*80;dot(x,145,27,v.seq[j]==null?'#eff9ff80':ivory,v.play&&j===v.index-1?gold:ivory,4);
 if(v.seq[j]!=null)stamp(x,145,v.seq[j],colors[v.seq[j]],.89)
 }
 if(v.done){button('もういちど',320,745,265,()=>go('dance'),mint);button(D.clear?'あそびばへ':'おうちへ かえる',837,745,344,()=>go(D.clear?'hub':'end'))}
 else if(!v.play)moves.forEach((s,j)=>button(s,195+j*268,746,236,()=>{
 if(v.play)return;v.seq.push(j);v.current=j;v.act=age;tone(72+3*j);pop(618,500,6);
 if(v.seq.length===8){v.play=true;v.index=0;v.beat=age+.7}
 },[red,mint,'#845cba','#d36a34'][j]))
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
 let a=215*S(236*i)+force*23*S(i+6*t),b=((123.3*i+t*29+force*217)%440+440)%440-220;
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
 if(!v.page)parcel(750,396,2.21,red,gold,1);
 else globe(725,302+7*S(t*3),.92);
 tell([['ぷにゅ','ぼくの まくらもとにも プレゼントが ある！','あっ、サンタさんから おてがみだ。'],
 ['サンタさん','せかいで いちばん やさしい ちいさな サンタさんへ。','きみの だいすきな みんなを ここに あつめたよ。'],
 ['サンタさん','ありがとう、ぷにゅ。','そして いっしょに とどけてくれた きみも！'],
 ['ぷにゅ','わあ… みんな わらってる！','メリークリスマス！']],()=>{
 D.clear=true;go('globe');pop(575,314,52,true)
 },'ゆらして みる');
 if(!D.globe.length)initialGlobe()
};
screens.globe=()=>{
 backdrop('globe',()=>village());snow(52,true);
 header('まほうの スノードーム');
 let edit=v.edit,x=edit?399:600,y=389,k=1.22;
 let a=Math.max(0,(v.shake||0)-age);
 at(x,y,k,.065*S(age*17)*a,()=>globe(0,0,1));
 hit(x-266,y-266,532,532,(u,b)=>{
 if(!edit){v.shake=age+1.6;pop(u,b,19);return}
 if(Math.hypot(u-x,b-y)>238||b>565)return;
 if(D.globe.length>=34)return tip('いっぱい！ ひとつ もどしてね');
 D.globe.push([(u-x)/k,(b-y)/k,v.item]);pop(u,b,5)
 });
 if(edit){
 panel(727,143,399,489);
 let options=[9,10,11,12,...kids.map((_,i)=>i).filter(i=>D.gifts[i]),13,14,15,16,17,18];
 options.forEach((j,i)=>{
 let u=783+i%4*95,b=206+Math.floor(i/4)*90;
 dot(u,b,38,v.item===j?'#ffc553':'#d5eef6');
 if(j===9)me(u,b+24,22);else if(j===10)pine(u,b+32,.28,true);else if(j===11)house(u,b+27,.29);
 else if(j===12)friend('moya',u,b+27,25);else if(j>=13)stamp(u,b,j-13,colors[(j+3)%7]);else friend(kids[j][0],u,b+26,25);
 region(u,b,43,()=>v.item=j)
 });
 button('ひとつ もどす',587,747,273,()=>D.globe.pop(),mint);
 button('さいしょの かざり',228,747,325,initialGlobe,'#80569a',68,26);
 button('できた！',969,747,273,()=>v.edit=false)
 }else{
 button('ゆらす ♪',598,740,278,()=>{v.shake=age+1.8;pop(573,370,25)},mint);
 button('かざる',234,740,242,()=>{v.edit=true;v.item=9},gold);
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
 let x=245+i%3*355,y=259+Math.floor(i/3)*281;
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
 panel(x-117,231,234,321,D.wear===i?'#ffeba8':ivory);pun(x,441,83,'happy',.03*S(3*t),i);
 txt(a,x,494,27);
 hit(x-117,231,234,321,()=>{D.wear=i;pop(x,390,15,true)})
 });
 button('これに する',600,721,323,home)
};
run();
