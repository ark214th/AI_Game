import {bindButtons} from './buttons.mjs?v=226'
import {N,L,isPlan,isRoof,ford,plot,river,route,canStand,key,pos,id,rot,tint,code,valid,items,categories,group,paint,plan,pass,walkable,hash,turn,nearest} from './world.mjs?v=225'
import {Town,places,distance} from './life.mjs?v=225'
import {Renderer,clamp} from './render.mjs?v=229'
import {projected,placePanel} from './layout.mjs?v=228'
import {model,actor,folk,connected} from './models.mjs?v=225'
import {$,icon,btn,tile,thumbs,thumbnail} from './ui.mjs?v=229'
const backdrop=$('sky'),skyCtx=backdrop.getContext('2d')
const view=$('view'),fx=$('fx'),ctx=fx.getContext('2d'),pi=Math.PI
let renderer
try{renderer=new Renderer(view)}catch(e){$('boot').textContent=e.message;throw e}
import {controls,jump} from './motion.mjs?v=225'
import {movable,structural,roofRow,roomAtView,nearSides,room,blueprint,snap,stroke,stretch,repaintRoom,decor,tables,small} from './build.mjs?v=228'
const cam=renderer.cam,storage='komorebi.v2.',names=['こもれび','あおぞら','ほしぞら','こもれび','あおぞら','ほしぞら']
let w,h,scale,t=0,last=0,slot=0,town,building=false,cut=31,cat=3,selection=11,tool='put',style='line',follow=true,inside=null,title=true
let recent=[],pending=null,drag=null,pinch=null,goalMark=null,anchor=null,picked=null,stack=null,zoom=.93
let padTouch=null,lookTouch=null,guide=false,handle=null,nearby=null,autoAngle=true,lastNote=-1,notes=0,roomKey='',quietUntil=0
const keys=new Set(),animations=new Map(),doors=new Map()
const palette=[11,14,47,48,41,45,15,21,24,27,6,95,113,130,138,133]
const furniture=[55,54,53,57,80,56,64,145,74,63,81,76,144,67]
let audio=null,sound=true,beat=0,nextBeat=0,dirty=false,saveAt=0,messageTimer,autopause=false
const pointers=new Map(),puffs=[]
const circle=(act,art,label,cls='')=>btn(act,art,label,cls,true)
const button=(act,label,on=false)=>btn(act,'',label,on?'selected flat':'flat')
const show=(id,yes)=>$(id).hidden=!yes
const pad=n=>String(n).padStart(2,'0')
const shared=()=>!$('modal').hidden||document.hidden||w<h||autopause
function notify(text,duration=2200){
 clearTimeout(messageTimer);$('notice').textContent=text;$('notice').classList.add('show')
 messageTimer=setTimeout(()=>$('notice').classList.remove('show'),duration)
}
function unlock(){
 if(!sound||document.hidden)return
 try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)()
 if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
}
function stopSound(){if(audio){audio.close().catch(()=>{});audio=null}nextBeat=0}
function pluck(n,d=.19,vol=.049,delay=0){
 if(!audio||!sound||document.hidden)return
 const a=audio,o=a.createOscillator(),g=a.createGain(),at=a.currentTime+delay
 o.type='sine';o.frequency.value=261.626*2**(n/12)
 g.gain.setValueAtTime(.001,at);g.gain.linearRampToValueAtTime(vol,at+.012);g.gain.exponentialRampToValueAtTime(.0001,at+d)
 o.connect(g);g.connect(a.destination);o.start(at);o.stop(at+d+.03)
}
function chime(){[4,7,12,16].forEach((n,i)=>pluck(n,.42,.05,i*.08))}
function tune(){
 if(!audio||t<nextBeat)return
 const a=[0,4,7,11,5,9,12,16,2,5,9,12,-5,2,5,9],b=[12,16,19,null,21,19,16,null,14,16,12,9,7,null,9,11]
 let i=beat++%32;nextBeat=t+(town.rain?.52:light().dark>.5?.48:.365)
 pluck(a[i%16]-12,1,.029);if(i%2===0&&b[i/2]!==null)pluck(b[i/2],.9,.022)
}
function knock(i,removing=false){
 const phrase=[0,2,4,7,9,12,14,16,14,12,9,7]
 if(t-lastNote>.6)notes=0
 lastNote=t
 const note=phrase[notes++%phrase.length]
 if(removing){pluck(-12,.087,.06);pluck(-18,.075,.03,.045);return}
 if(i===40||i===47){pluck(19+note,.42);pluck(31+note,.27,.02,.05)}
 else if([4,7,14,16,19].includes(i)){pluck(-18+note,.14,.09);pluck(-10+note,.09,.06,.03)}
 else if(i<=3||i>=113&&i<=132){pluck(-7+note,.09);pluck(9+note,.21,.025,.07)}
 else if(i>=21&&i<=36){pluck(7+note,.25,.065);pluck(12+note,.12,.03,.035)}
 else{pluck(-5+note,.13,.074);pluck(7+note,.16,.026,.028)}
}
function changed(){if(!dirty)saveAt=t+.43;dirty=true}
function save(force=false){
 if(!town||title||!dirty&&!force)return
 try{
  localStorage.setItem(storage+slot,JSON.stringify(town.save()))
  localStorage.setItem(storage+'slot',slot);dirty=false
 }catch{dirty=false;notify('ほぞん できません。あきようりょうを みてね',5000)}
}
function read(s){
 try{return JSON.parse(localStorage.getItem(storage+s))||(s>=3?JSON.parse(localStorage.getItem('komorebi.v1.'+(s-3))):null)}catch{return null}
}
function preview(){
 const saved=read(slot)
 $('start').innerHTML=btn('start','play',saved?'つづきから':'はじめる')+btn('town','home','まちを えらぶ')
 show('title',true);show('hud',false)
 Object.assign(cam,{x:33.5,y:9.1,z:51,zoom:.45,e:.48,a:.41})
}
function load(s,empty=false){
 if(town&&!title)save(true)
 const data=read(s)
 slot=s;title=false;show('title',false);show('hud',true)
 town=new Town(data,s%3,empty)
 const p=town.player
 inside=room(town.map,p.k);roomKey='';zoom=.92;guide=false
 Object.assign(cam,{x:p.x,z:p.z,y:p.y+1,a:inside?.15:.36,e:inside?.78:.56,zoom})
 renderer.dirty=true;building=false;follow=true;cut=31;tool='put';style='line'
 pending=drag=goalMark=anchor=stack=picked=null;puffs.length=0;animations.clear();doors.clear();resetTouch()
 $('bubbles').replaceChildren()
 for(let f of town.people)f.label=label()
 $('town').querySelector('strong').textContent=names[s]+'タウン'
 renderer.sync(w,h);bar();save(true)
 renderWorld(light());if(town.stage===0)story(0)
 else if(!data)notify('ひだりゆびで あるこう！')
}
function label(){let l=document.createElement('span');l.hidden=true;$('bubbles').append(l);return l}
function resize(){
 w=Math.round(window.visualViewport?.width||innerWidth);h=Math.round(window.visualViewport?.height||innerHeight)
 scale=Math.min(devicePixelRatio||1,1.65,Math.sqrt(2450000/(w*h)))
 for(let c of [backdrop,fx,view]){c.width=Math.round(w*scale);c.height=Math.round(h*scale)}
 skyCtx.setTransform(scale,0,0,scale,0,0);ctx.setTransform(scale,0,0,scale,0,0);renderer.sync(w,h);resetTouch();last=0
 if(w<h)stopSound()
}
function light(){
 const hour=town.time
 return {dark:clamp((Math.abs(hour-12)-5.7)/2.3,0,1),sunset:clamp(1-Math.abs(Math.abs(hour-12)-5.65)/1.65,0,1),rain:+town.rain}
}
function clock(){
 const hh=town.time|0,mm=Math.floor(town.time*60)%60
 const c=icon(town.rain?'rain':light().dark>.5?'moon':'sun')+pad(hh)+':'+pad(mm)
 if($('clock').dataset.value!==c){$('clock').innerHTML=c;$('clock').dataset.value=c}
}
const tour=[
 ['おへやを かざろう','すきな かぐを ふたつ おこう'],
 ['おそとに でよう','きいろい しるしの ドアへ'],
 ['ポルに はしを かけよう','かわの しるしへ いこう'],
 ['ポルの おうちを たてよう','ひろい はらっぱを さがそう']
]
function task(){
 if(town.stage<4)return tour[town.stage]
 if(!town.visited.has('talk'))return ['どうぶつと はなそう','そばで はなす を おそう']
 const j=[1,2,4,3,5,6,0].find(j=>!town.known.has(j))
 return j!==undefined?[places[j][0]+'を つくろう','てちょうを みてね']:['みんなの まち！','しゃしんを とろう']
}
function story(stage){
 const lines=[
  ['ミミル','おひっこし おめでとう！','ここが きみの おうちだよ。すきな かぐを ふたつ おいてみよう！','かざってみる'],
  ['ミミル','すてきな おへや！','かわの むこうから こえが するよ。ひだりの まるを うごかして ドアから でてみよう！','おそとへ'],
  ['ポル','そっちへ いきたいな','ここに はしが あったら あそびに いけるのに。','はしを つくる'],
  ['ポル','わたれたよ！','ありがとう！ ぼくも ここに すみたいな。おうちを たててくれる？','おうちを つくる'],
  ['ポル','ただいま！','きょうから ごきんじょさんだね。つぎは どんな まちに しようか？','あそぼう']
 ]
 const [name,heading,line,go]=lines[stage]
 panel(heading,'heart','<div class="story"><canvas id="friend" width="210" height="226"></canvas><div><small>'+name+'</small><p>'+line+'</p><div class="row">'+btn('tour:'+stage,'play',go,'primary')+(stage<4?button('skip','じゆうに あそぶ'):'')+'</div></div></div>')
 thumbnail($('friend'),actor(stage<2?0:1,1,false,null,'dance'))
}
function info(){
 $('level').textContent='なかま '+town.guests+' にん　・　しせつ '+town.known.size+' / 7'
 const [a,b]=task()
 $('goal').innerHTML=icon('mail')+'<span><small>'+a+'</small>'+b+'</span>'
 $('goal').dataset.do=town.stage<4?'guide':'journal'
}
function bar(){
 if(building)$('game').classList.add('construct')
 else $('game').classList.remove('construct')
 info();clock()
 document.querySelector('.mark').innerHTML=icon('leaf')
 $('system').innerHTML=circle('journal','book','てちょう')+circle('photo','camera','しゃしん')+circle('sound',sound?'sound':'mute','おと')+circle('menu','menu','メニュー')
 cameraBar()
 $('actions').innerHTML=btn('build','build','つくる','accent buildBtn')+btn('act','heart','アクション','round primary')+btn('jump','jump','ジャンプ','round jump')
 show('system',!building);show('finish',building);show('brand',!building);show('build',building);show('walk',!building);show('pad',!building)
 if(building)belt()
 prompt();contexts()
}
function cameraBar(){
 show('left',!building)
 show('right',!building||cameraOpen)
 $('left').innerHTML=circle('focus','target','まえを むく')+circle('map','map','ちず')
 $('right').innerHTML=(building?circle('pan','hand','みまわす',tool==='pan'?'selected':'')+circle('focus','target','じぶんの ところへ'):'')+
  circle('zoomIn','plus','ちかく')+circle('zoomOut','minus','とおく')+circle('tilt','layers','うえから みる')
 $('finish').innerHTML=circle('view','camera','みかた',cameraOpen?'selected':'')+btn('build','ok','できた','primary')
}
function belt(){
 const old=$('tray')?.scrollLeft||0,i=id(selection),mode=tool==='put'
 const action=(act,glyph,label,on=false)=>btn(act,glyph,label,'big extra'+(on?' selected':''))
 const shape=mode&&i<=46&&!isRoof(i)?
  (style==='replace'?action('style:0','line','はりかえ',true):
   '<div class="shapes">'+action('style:0','line','せん',style==='line')+action('style:1','rect','しかく',style==='rect')+'</div>'):''
 const spin=mode&&i>=37&&!isPlan(i)?action('rotate','right','まわす',!autoAngle):''
 const end=tool==='paint'||tool==='pan'?action('release','ok',tool==='pan'?'みまわす':'ぬる',true):btn('erase','erase','けす','big eraser '+(tool==='erase'?'selected':''))
 $('belt').innerHTML=btn('catalog','box','おもちゃばこ','big')+'<div id="tray">'+recent.map(v=>tile(v,v===selection&&mode)).join('')+'</div>'+shape+spin+end
 $('tools').innerHTML=circle('undo','undo','もどす')+circle('redo','redo','すすむ')+circle('options','build','どうぐ')+circle('slice','layers','やねと たかさ',inside||cut<31?'selected':'')
 thumbs($('belt'))
 const tray=$('tray'),on=tray.querySelector('.on')
 tray.scrollLeft=old
 if(on){
  const x=on.offsetLeft-tray.offsetLeft-5
  if(x<old||x+on.offsetWidth+10>old+tray.clientWidth)tray.scrollLeft=x<old?x:x+on.offsetWidth+10-tray.clientWidth
 }
}
function prompt(){
 const el=$('prompt');show('prompt',!!pending)
 if(pending)el.innerHTML='<span>'+items[id(selection)].name+(pending.overwrite?' ・ うわがき':'')+'</span>'+circle('rotate','right','まわす')+circle('cancel','close','やめる')+btn('confirm','ok','ここに おく','primary')
}
let dyeing=false,cameraOpen=false
function contexts(){
 const edit=!!picked&&building
 show('context',edit);show('belt',!edit);show('grip',!!anchor&&building)
 if(edit){
  const v=town.map.get(picked),act=(op,glyph,s,cls='')=>btn(op,glyph,s,cls)
  $('context').innerHTML='<span class="sample"><canvas width="144" height="108" data-v="'+v+'"></canvas>'+items[id(v)].name+'</span>'+
   (dyeing?colors(tint(v),'recolor')+act('cancel','ok','きめる','primary'):
   act('rotate','right','まわす')+act('dye','palette','いろ')+act('copy','copy','コピー')+act('discard','box','しまう','discard')+act('cancel','ok','おわり','primary'))
  thumbs($('context'))
 }
 if(anchor){
  const a=anchor.cross===0?[renderer.cos,renderer.sin*renderer.s]:[-renderer.sin,renderer.cos*renderer.s]
  $('grip').innerHTML='<button data-axis="1" aria-label="うえに のばす">'+icon('up')+'</button><button data-axis="'+anchor.cross+'" aria-label="よこに のばす" class="stretch"><span style="transform:rotate('+Math.atan2(a[1],a[0])+'rad)">↔</span></button>'
 }
}
function clearSelection(){
 dyeing=false;pending=anchor=picked=stack=null;prompt();contexts()
}
function panel(title,glyph,content,head=''){
 releasePhoto()
 resetTouch();$('notice').classList.remove('show')
 $('sheet').innerHTML='<div class="line"><h2>'+icon(glyph)+title+'</h2>'+circle('close','close','とじる','close')+'</div>'+head+'<div class="scroll">'+content+'</div>'
 show('modal',true);thumbs($('sheet'))
}
function close(){releasePhoto();buttons.reset();show('modal',false);last=0}
function catalog(){
 panel('おもちゃばこ','box','<div id="catalog">'+[...group(cat),...(cat===3?[80,81]:[])].map(i=>tile(i,id(selection)===i)).join('')+'</div>',
 '<div id="tabs">'+categories.map((s,j)=>button('cat:'+j,s,cat===j)).join('')+'</div>')
}
function colors(current,action){
 return '<div class="swatches">'+paint.map((c,i)=>'<button aria-label="いろ '+i+'" data-do="'+action+':'+i+'" class="'+(current===i?'on':'')+'" style="background:#'+(c||'fff9e9')+'">'+(!i?'もと':current===i?icon('ok'):'')+'</button>').join('')+'</div>'
}
function options(){
 panel('つみきの あそびかた','palette','<p>なぞると つながるよ。きいろの やじるしを ひっぱって かべや ゆかに しよう。ながく おして はなすと いろや むきを かえられるよ。</p><div class="row">'+['せん','しかく','はりかえ'].map((s,i)=>button('style:'+i,s,style===['line','rect','replace'][i])).join('')+'</div><h3>ペンキで なぞる</h3>'+colors(tint(selection),'brush')+(inside?'<h3>おへやを まるごと きせかえ</h3><p>いまの ブロックで もようがえ。かぐを えらんでいるときは ざいりょうを えらべるよ。</p><div class="row">'+button('surface:1','ゆか')+button('surface:0','かべ')+'</div>':'')+'<div class="row">'+button('help','あそびかた')+button('journal','てちょう')+'</div>')
}
function journal(){
 const [a,b]=task()
 panel('まちの てちょう','book','<div class="card line"><span>'+a+'<small>'+b+'</small></span>'+button('help','あそびかた')+'</div><h3>しせつの つくりかた</h3><p>ちかくに ならべてね。みちを あけると みんなが あそびに くるよ。</p>'+places.map(([s,i,parts],j)=>{
  const list=town.sites.filter(g=>g.j===j)
  return '<div class="line card"><span>'+(list.length?'● ':town.known.has(j)?'✓ ':'○ ')+s+'　'+(list.length?list.length+'けん':'')+'<small>'+items[i].name+' ＋ '+parts.map(i=>items[i].name).join(' / ')+'</small></span><div class="row">'+(list.length?button('locate:'+j,'みる'):'')+button('draft:'+j,'つくる')+'</div></div>'
 }).join('')+'<h3>なかま　'+town.guests+' / 6</h3><p>おうちや あたらしい しせつを ふやすと なかまが くるよ。</p>'+town.people.slice(1).map(p=>'<div class="card line"><span>'+folk[p.n][0]+'<small>'+folk[p.n][3]+'</small></span>'+button('friend:'+p.n,'さがす')+'</div>').join('')+'<p>あつめた くだもの　'+town.fruit+'こ</p>')
}
function help(){
 panel('あそびかた','help','<h3>あるく・はしる</h3><p>ひだりの ゆびを すべらせて あるこう。おおきく うごかすと はしるよ。みぎの ゆびで けしきを まわせるよ。ドアには そのまま はいってね。</p><h3>つみき</h3><p>おもちゃばこで えらんで、タップしたり なぞったり しよう。おなじ ところを トントンすると たかく なるよ。きいろい やじるしを ひっぱると かべや ゆかに なるよ。「まわす」で むきを きめて、たなで えらびなおすと また じどうで むきが そろうよ。</p><h3>もようがえ</h3><p>かぐは そのまま ひっぱって うごかそう。たなに もどすと しまえるよ。タップで まわしたり いろを かえたり。つくえに ケーキを のせてみよう。つくえの はしを もつと いっしょに はこべるよ。どうぐから ゆかや かべを かえられるよ。</p><h3>みまわす</h3><p>つくる ときは ゆび２ほんで いどう・かいてん・ズーム。カメラを おして ての ボタンで ゆび１ぽんでも いどう できるよ。ちずから おうちに もどれるよ。</p>'+btn('close','ok','わかった','primary'))
}
function towns(){
 panel('まちを えらぶ','home',names.map((n,i)=>{
  const d=read(i),active=!title&&slot===i
  if(i>=3&&!d)return ''
  return '<div class="card line"><span>'+(i>=3?'まえの ':'')+n+'タウン<small>'+(active?'いまの まち':d?'なかま '+d.guests+' にん':'あたらしい まち')+'</small></span><div class="row">'+(active?button('close','つづける'):d?button('load:'+i,'あそぶ'):button('load:'+i,'かわの まち')+button('empty:'+i,'さらち'))+'</div></div>'
 }).join('')+'<p>このブラウザに じどうで ほぞんするよ。</p>')
}
function mapView(){
 panel('まちの ちず','map','<center><canvas id="map" width="512" height="512" style="width:min(100%,54vh);border-radius:20px"></canvas></center><div class="row">'+btn('return','home','おうちへ もどる','primary')+button('town','まちを えらぶ')+'</div>')
 const g=$('map').getContext('2d')
 g.fillStyle='#a6cf64';g.fillRect(0,0,512,512)
 for(let [k,v] of town.map){
  const i=id(v),[x,y,z]=pos(k)
  if(y<2)continue
  g.fillStyle=i===1?y>3?'#8bb95f':'#b8dd77':i===5?'#69c8de':i===3?'#efd68d':i===6||i===8?'#ce9b60':i>=113?'#739f57':'#af6755'
  g.fillRect(x*2,z*2,2,2)
 }
 for(let p of town.people){g.beginPath();g.arc(2*p.x,2*p.z,p.n===6?6:4,0,pi*2);g.fillStyle=p.n===6?'#e44333':'#fff';g.fill();g.lineWidth=2;g.strokeStyle='#634635';g.stroke()}
}
function remember(v){
 selection=v
 const idx=recent.findIndex(a=>id(v)===id(a))
 if(idx===-1)recent=[v,...recent].slice(0,16)
 else recent[idx]=v
}
function choose(v,manual=false){
 if(!building)enterBuild()
 remember(v);cat=items[id(v)].cat;autoAngle=!manual;tool='put'
 cameraOpen=false;clearSelection();close();bar()
 if(id(v)===45&&autoAngle)notify('やねの あいだを なぞって てっぺんを のせよう',1700)
 if(isPlan(id(v))){inside=null;cut=31;cam.zoom=Math.min(cam.zoom,id(v)===138?.82:.58);cam.y=5;renderer.sync(w,h);notify('おきたい ばしょを タップしてね')}
}
function focus(x,y,z,lock=false){cam.x=x+.5;cam.z=z+.5;cam.y=y+1;follow=lock;renderer.dirty=true}
function enterBuild(){
 resetTouch();cameraOpen=false;autoAngle=true;building=true;follow=false;tool='put';style='line';cut=31
 recent=inside?[...furniture]:[...palette];selection=recent[0];cat=items[selection].cat
 if(inside){cam.x=(inside.left+inside.right+1)/2;cam.z=(inside.back+inside.front+1)/2;cam.y=inside.y+.3;cam.e=.89;cam.a=.12;cam.zoom=.85}
 else{
  cam.e=.75;cam.zoom=.84
  if(town.stage>=4&&!town.visited.has('stack'))notify('おなじ ところを トントン！ なぞると ならぶよ',3500)
 }
 clearSelection();renderer.sync(w,h);bar()
}
function leaveBuild(){
 resetTouch();building=false;follow=true;cut=31
 clearSelection();inside=room(town.map,town.player.k)
 focus(...pos(town.player.k),true);cam.zoom=zoom;cam.e=inside?.78:.56;cam.a=.18
 renderer.sync(w,h);bar()
}
function tourAction(stage){
 close()
 if(stage===4&&building){leaveBuild();notify('つくる で つみきを ならべてみよう！')}
 if(stage===0){enterBuild();notify('かぐを たなから ひっぱってみよう')}
 if(stage===1){if(building)leaveBuild();cam.a=0;renderer.sync(w,h);notify('ひだりの まるを したへ すべらせよう')}
 if(stage===2||stage===3){
  if(!building)enterBuild()
  let dest=stage===2?ford:plot
  focus(...dest);cam.a=.28;choose(stage===2?138:133)
  draft(...dest);$('notice').classList.remove('show')
 }
}
function onAction(act){
 unlock();pluck(12,.12,.036)
 const [op,val]=act.split(':'),j=+val
 if(op==='close')return close()
 if(op==='menu')return panel('メニュー','menu','<div class="row">'+btn('town','home','まちを えらぶ')+btn('journal','book','てちょう')+btn('costume','shirt','きせかえ')+btn('clock','sun','じかん・てんき')+btn('help','help','あそびかた')+btn('save','ok','ほぞんする')+'<a href="../../">'+icon('left')+'ゲームいちらん</a></div><small>まちは このブラウザに じどうで ほぞんされます</small>')
 if(op==='save'){close();notify('ほぞん したよ');return save(true)}
 if(op==='town')return towns()
 if(op==='load'||op==='empty'){close();load(j,op==='empty');return}
 if(op==='journal')return journal()
 if(op==='help')return help()
 if(op==='clock')return panel('じかん と てんき','sun','<div class="row">'+[7,12,17.6,21].map((v,i)=>button('hour:'+v,['あさ','ひる','ゆうがた','よる'][i])).join('')+button('auto',town.auto?'じかんを とめる':'じかんを すすめる')+'</div><div class="row">'+btn('weather:0','sun','はれ',!town.rain?'selected':'')+btn('weather:1','rain','あめ',town.rain?'selected':'')+'</div>')
 if(op==='hour'||op==='auto'||op==='weather'){
  if(op==='hour')town.time=j
  if(op==='auto'){town.auto=!town.auto;notify(town.auto?'じかんが すすむよ':'じかんを とめたよ')}
  if(op==='weather')town.rain=!!j
  close();clock();changed();return
 }
 if(op==='costume'){
  panel('きせかえ','shirt','<center><canvas id="look" width="180" height="165"></canvas></center>'+colors(town.shirt,'shirt')+btn('close','ok','できた','primary'))
  thumbnail($('look'),actor(6,1,false,paint[town.shirt]));return
 }
 if(op==='shirt'){town.shirt=j;changed();return onAction('costume')}
 if(op==='sound'){sound=!sound;if(!sound)stopSound();else{unlock();chime()}bar();return}
 if(op==='photo')return photo()
 if(op==='friend'||op==='locate'){
  let p=op==='friend'?town.people[j+1]:town.sites.find(g=>g.j===j)
  close();cut=31;focus(...pos(p.k));bar();notify('あるくと じぶんに もどるよ');return
 }
 if(op==='draft')return choose([133,134,135,136,137,139,140][j])
 if(op==='start'){load(slot);return}
 if(op==='map')return mapView()
 if(op==='return'){
  const p=town.player
  p.k=nearest(town.map,...(town.legacy?[29,3,34]:[40,3,47]))
  const [x,y,z]=pos(p.k);Object.assign(p,{x:x+.5,y,z:z+.5,action:'',air:0,vx:0,vz:0})
  close();focus(x,y,z,true);changed();return
 }
 if(op==='bridge'){if(!building&&town.stage===2&&!shared()){guide=false;story(2)}return}
 if(op==='guide'){guide=false;return story(town.stage)}
 if(op==='tour')return tourAction(j)
 if(op==='skip'){town.stage=5;close();if(building)leaveBuild();town.people[2].wait=1;info();changed();return}
 if(op==='build'){
  if(building)leaveBuild()
  else if(town.stage===3&&!guide)tourAction(3)
  else if(town.stage===2&&Math.hypot(town.player.x-55,town.player.z-55)<10)tourAction(2)
  else enterBuild()
  return
 }
 if(op==='act'){interact(nearby);return}
 if(op==='jump')return hop()
 if(op==='catalog')return catalog()
 if(op==='cat'){cat=j;return catalog()}
 if(op==='item')return choose(j)
 if(op==='options')return options()
 if(op==='surface'){
  if(id(selection)>36||id(selection)===5){
   return panel(j?'ゆかを えらぶ':'かべを えらぶ','palette','<div id="catalog">'+[10,11,12,13,14,15,16,17,18,21,22,24,27,29,31,34].map(i=>tile(i,false).replace('item:','finishSurface:'+j+',')).join('')+'</div>')
  }
  close();commit(repaintRoom(town.map,inside,selection,!!j));return
 }
 if(op==='finishSurface'){
  let [floor,v]=val.split(',').map(Number);close();commit(repaintRoom(town.map,inside,v,!!floor));return
 }
 if(op==='style'){
  style=['line','rect','replace'][j]
  tool='put';clearSelection();close();bar()
  notify(({line:'なぞって ならべよう',rect:'ななめに なぞって ひろげよう',replace:'なぞって はりかえよう'})[style],1050);return
 }
 if(op==='view'){cameraOpen=!cameraOpen;cameraBar();return}
 if(op==='release'){tool='put';cameraOpen=false;clearSelection();bar();return}
 if(op==='brush'){selection=code(id(selection),rot(selection),j);tool='paint';clearSelection();close();bar();notify('ぬりたい ところを なぞってね');return}
 if(op==='dye'&&picked){dyeing=!dyeing;contexts();return}
 if((op==='recolor'||op==='rotate')&&picked){
  const v=town.map.get(picked),next=op==='rotate'?code(id(v),rot(v)+1,tint(v)):code(id(v),rot(v),j)
  if(v!==next){
   commit([[picked,next]])
   if(op==='recolor')animations.delete(picked)
   if(id(selection)===id(v)||movable(id(v))){
    if(id(selection)!==id(v))autoAngle=true
    remember(next);cat=items[id(v)].cat
    if(op==='rotate')autoAngle=false
   }
   contexts()
  }
  return
 }
 if(op==='discard'&&picked){commit(pack(picked));clearSelection();belt();return}
 if(op==='copy'&&picked){const v=town.map.get(picked);choose(v,true);notify('おきたい ところを タップしてね',1050);return}
 if(op==='rotate'){
  remember(code(id(selection),rot(selection)+1,tint(selection)))
  autoAngle=false
  if(pending)draft(...pending.origin)
  belt();return
 }
 if(op==='pan'||op==='erase'){
  clearSelection();tool=tool===op?'put':op;cameraOpen=false;bar()
  if(tool!=='put')notify(tool==='pan'?'すべらせて みまわすよ':'けしたい ところを なぞってね',1100)
  return
 }
 if(op==='slice')return panel('やねと たかさ','layers','<div class="row">'+button('cut:31','ぜんぶ みる',!inside&&cut===31)+button('room','おへやを みる',!!inside)+button('levels','だんを えらぶ')+'</div>')
 if(op==='levels')return panel('みせたい だん','layers','<div class="row">'+Array.from({length:31},(_,i)=>button('cut:'+i,''+(i+1),i===cut)).join('')+'</div>')
 if(op==='room'){
  const r=roomAtView(town.map,cam)
  close()
  if(!r){notify('おうちを まんなかに うつしてね');return}
  inside=r;cut=31;cam.x=(r.left+r.right+1)/2;cam.z=(r.back+r.front+1)/2;cam.y=r.y+.3;cam.e=.89
  clearSelection();tool='put';cat=3;recent=[...furniture];selection=recent[0];autoAngle=true;bar();return
 }
 if(op==='cut'){cut=j;inside=null;cam.y=j===31?4.7:j+.8;clearSelection();close();bar();return}
 if(op==='confirm'&&pending){
  const {entries,origin}=pending;clearSelection();commit(entries,origin);chime();return
 }
 if(op==='cancel'){clearSelection();belt();return}
 if(op==='undo'||op==='redo'){
  clearSelection();belt();animations.clear()
  if(town.undo(op==='redo')){resetWorld();notify(op==='undo'?'もどしたよ':'やりなおしたよ',700)}
  else notify('これいじょう ないよ',700)
  return
 }
 if(op==='zoomIn'||op==='zoomOut')cam.zoom=clamp(cam.zoom*(op==='zoomIn'?1.23:.81),.38,1.96)
 if(op==='tilt')cam.e=cam.e<.5?.74:cam.e<.9?1.24:.36
 if(op==='focus'){focus(...pos(town.player.k),!building);cam.e=building?.8:.58;cam.a=.18;cam.zoom=.91;cut=31;inside=room(town.map,town.player.k)}
 if(!building)zoom=inside?cam.zoom/1.1:cam.zoom
 if(building&&op==='focus')cameraOpen=false
 if(building&&op==='focus')cameraBar()
 renderer.sync(w,h)
}
function resetWorld(){
 renderer.dirty=true;changed();info()
 for(let p of town.people)if(!p.label)p.label=label()
}
function burst(x,y,z,color='fff2ac',n=12){
 for(let i=0;i<n;i++)puffs.push({x,y,z,dx:Math.random()*2-1,dz:Math.random()*2-1,dy:Math.random()*2+2,born:t,color})
}
function advance(n){
 town.stage=n;info();changed();chime()
}
function progress(entries,origin){
 const m=town.map
 if(town.stage===0){
  for(let [k,v] of entries){
   const [x,y,z]=pos(k)
   if(decor(id(v))&&x>=34&&x<=45&&z>=41&&z<=50)town.decor.add(k)
  }
  for(let k of town.decor)if(!decor(id(m.get(k))))town.decor.delete(k)
  if(town.decor.size>=2){
   advance(1);town.say(town.people[1],'わあ！ すてき！','dance')
   guide={stage:1,at:t+.6}
  }else if(town.decor.size===1)notify('あと ひとつ！ すきな かぐを おこう')
 }
 if(!town.empty&&!town.settled&&entries.some(([k,v])=>(!v||walkable(id(v)))&&Math.abs((k&255)-river(k>>8&255))<=4)){
  const bear=town.people[2],goal=nearest(m,52,3,55)
  if(route(m,bear.k,goal)){
   town.settled=true;town.visited.add('bridge')
   if(town.stage<3)advance(3)
   town.send(bear,{k:goal,act:'dance',msg:'やったあ！ わたれたよ！'},false)
   town.say(town.people[1],'ポル！ こっちだよ！','dance')
   if(town.stage===3){
    if(building)leaveBuild()
    focus(55,3,55);cam.a=.22;cam.zoom=.79
    guide={stage:3,at:t+Math.max(2,bear.path.length*.67+.6)}
   }
  }
 }
 if(town.stage===3){
  const house=town.sites.find(g=>g.j===0&&distance(g.k,key(40,3,46))>14)
  if(house){
   advance(4);town.people[2].home=house.k
   town.send(town.people[2],{...house,act:'dance',msg:'ぼくの おうちだ！'})
   guide={stage:4,at:t+1.65}
  }
 }
}
function commit(entries,origin){
 if(!entries.length)return
 const m=town.map,old=id(m.get(entries[0][0]))
 if(!town.change(entries))return
 const additions=entries.filter(([k,v])=>v)
 const [x,y,z]=origin||pos(entries.at(-1)[0]),i=id(additions[0]?.[1])||old
 const block=entries.length<70&&!origin
 if(block||origin)for(let [k,v] of additions){
  let [a,b,c]=pos(k)
  const delay=origin?Math.max(0,b-y+1)*.087+Math.abs(a-x+c-z)*.008:0
  animations.set(k,{v,start:t+delay})
 }
 burst(x+.5,y+.55,z+.5,additions.length?i===4?'d3c9b6':i===1?'b8f579':'fff0a2':items[old]?.col||'deb884',origin?24:8)
 if(origin){quietUntil=t+1.05;for(let j=0;j<6;j++)pluck([0,4,7,12,16,19][j],.23,.05,j*.127)}
 if(t-lastNote>.07)knock(i,!additions.length)
 if(y>cam.y+2.2){
  const [,sy]=renderer.screen(x+.5,y+1,z+.5)
  if(sy<68)cam.y=Math.min(31,cam.y+(90-sy)/(renderer.unit*renderer.t))
 }
 resetWorld();progress(entries,origin)
}
function draft(x,y,z){
 pending=blueprint(town.map,selection,x,y,z)
 if(!pending)notify('もうすこし ひろい ばしょに おこう')
 prompt()
}
function surfaces(u,v){
 const hit=renderer.pick(u,v);if(!hit)return
 const [x,y,z]=pos(hit.k),i=id(town.map.get(hit.k))
 return [x,y+(i>=47?0:1),z]
}
function strokeAt(d,u,v){
 const [a,b]=renderer.plane(u,v,d.plane)
 const dx=Math.round(a-d.first[0]),dz=Math.round(b-d.first[1])
 const block=id(selection)<=46&&!isRoof(id(selection))&&tool==='put'
 let e=stroke(town.map,d.start,dx,dz,tool==='erase'||tool==='paint',block&&style==='replace',cut,block&&style==='rect')
 if(autoAngle&&tool==='put')e=roofRow(town.map,e,dx,dz,cut)
 if(tool==='paint')e=e.map(([k])=>{const old=town.map.get(k);return [k,code(id(old),rot(old),tint(selection))]})
 if(e.length!==d.entries?.length&&e.length>1&&t-lastNote>.045)knock(id(selection),tool==='erase')
 return e
}
function setHandles(entries){
 if(!entries.length)return
 const a=pos(entries[0][0]),b=pos(entries.at(-1)[0])
 anchor={base:entries,cross:Math.abs(b[0]-a[0])>=Math.abs(b[2]-a[2])?2:0,k:entries[Math.floor(entries.length/2)][0]}
 contexts()
}
function onTop(k){
 const top=town.map.get(k+L)
 return tables(id(town.map.get(k)))&&small(id(top))?top:0
}
function pack(k){return onTop(k)?[[k+L,0],[k,0]]:[[k,0]]}
// Drag on a toy to move it. A stationary hold on a block opens its editor
// only on release, so pausing before a stroke cannot tear up the floor.
function beginBuild(d){
 const {x,y}=d
 if(tool==='pan')return
 $('notice').classList.remove('show')
 const m=town.map,i=id(selection)
 const repeat=tool==='put'&&i<=46&&stack&&t-stack.time<.55&&Math.hypot(x-stack.u,y-stack.v)<16&&m.get(stack.k)===selection
 const hit=d.hit=repeat?{k:stack.k,n:[0,1,0]}:renderer.pick(x,y)
 if(!hit)return
 const k=hit.k,o=id(m.get(k))
 if(picked){
  if(movable(o)||o>=47&&o<=52){d.select=k;d.value=m.get(k)}
  else d.dismiss=true
  return
 }
 if(tool==='put'&&isPlan(i)){d.origin=surfaces(x,y);return}
 const replace=style==='replace'&&i<=46
 if(tool==='put'&&!replace){
  if((movable(o)||o>=47&&o<=52&&!(structural(i)&&(o===47||o===48)))&&!(small(i)&&tables(o)&&!m.has(k+L))){
   d.select=k;d.value=m.get(k);return
  }
  if(o>=37||o>8&&town.changes.has(k)){
   d.timer=setTimeout(()=>{
    if(d===drag&&!d.moved){d.edit=k;d.entries=[];pluck(14,.12)}
   },400)
  }
 }
 let start=tool==='put'?snap(m,hit,selection,replace,autoAngle):[...pos(k),selection]
 if(repeat){
  let [a,b,c]=pos(stack.k)
  if(b<cut&&!m.has(stack.k+L))start=[a,b+1,c,selection]
 }
 if(start){
  d.start=start;d.plane=start[1]+(tool!=='put'||replace?1:0)
  d.first=renderer.plane(x,y,d.plane)
  d.entries=strokeAt(d,x,y)
 }
}
function buildMove(d,x,y){
 if(d.select&&!d.lift){
  d.lift=d.select
  d.carry=onTop(d.lift)
  animations.delete(d.lift)
  clearSelection();renderer.dirty=true;pluck(15,.21)
 }
 if(!d.lift&&!d.tray&&d.start&&tool==='put'&&decor(id(selection))){
  d.follow=true;d.value=selection
 }
 if(d.lift||d.tray||d.follow){
  const value=d.value
  if(isPlan(id(value))){d.origin=surfaces(x,y);if(d.origin)draft(...d.origin);return}
  d.returning=!!d.lift&&y>=$('belt').getBoundingClientRect().top
  $('belt').classList.toggle('returning',d.returning)
  if(d.returning){d.entries=[];return}
  const hit=renderer.pick(x,y)
  d.home=d.lift&&(hit?.k===d.lift||d.carry&&hit?.k===d.lift+L)
  if(d.home){d.entries=[];return}
  const dst=snap(town.map,hit,value,false,d.lift?[53,86].includes(id(value)):autoAngle)
  d.entries=dst?stroke(town.map,dst,0,0,false,false,cut):[]
  if(d.tray&&autoAngle)d.entries=roofRow(town.map,d.entries,0,0,cut)
  if(d.carry&&d.entries.length){
   const k=d.entries[0][0]
   if(pos(k)[1]>=cut||town.map.has(k+L))d.entries=[]
   else d.entries.push([k+L,d.carry])
  }
 }else if(tool==='pan'||d.pan)pan(d.u,d.v,x,y)
 else if(tool==='put'&&isPlan(id(selection))){d.origin=surfaces(x,y);if(d.origin)draft(...d.origin)}
 else if(d.start)d.entries=strokeAt(d,x,y)
}
function buildEnd(d){
 clearTimeout(d.timer)
 if(tool==='pan'||d.pan)return
 $('belt').classList.remove('returning')
 if(d.lift)renderer.dirty=true
 if(d.dismiss){clearSelection();belt();return}
 if((d.edit||d.select)&&!d.moved){
  const k=d.edit||d.select,already=picked===k
  clearSelection()
  belt()
  if(!already){picked=k;contexts()}
  return
 }
 if(tool==='put'&&isPlan(id(selection))){
  if(d.origin)draft(...d.origin)
  return
 }
 const entries=d.entries||[]
 if(d.lift){
  if(d.returning){commit(pack(d.lift));pluck(5,.15);return}
  if(!entries.length){if(!d.home)notify('そこには おけないよ',850);return}
  if(entries[0][0]===d.lift)return
  entries.unshift([d.lift,0])
  if(d.carry)entries.unshift([d.lift+L,0])
 }
 if(!entries.length)return
 const [k,v]=entries.at(-1)
 const editing=!!picked
 clearSelection();commit(entries)
 if(editing)belt()
 if(tool==='put'&&v&&!d.lift){
  if(id(v)<=46){
   stack={u:d.x,v:d.y,k,time:t}
   if(!isRoof(id(v)))setHandles(entries)
   if(!town.visited.has('stack')&&entries.length>1&&anchor){
    town.visited.add('stack');notify('きいろの ↑ を ひっぱって かべに しよう！',1850)
   }
  }else if(!town.visited.has('furnish')&&decor(id(v))&&town.stage!==0){
   town.visited.add('furnish');notify('ひっぱって いどう ・ タップで いろや むき',1700)
  }
 }
}
function interact(g){
 if(!g)return notify('どうぶつや かぐに ちかづこう')
 if(g.k!==undefined&&distance(g.k,town.player.k)>3)return notify('もうすこし ちかくへ いこう')
 const p=town.player;p.goal=g
 town.arrive(p);changed();pluck(12);info()
}
function hop(){
 if(!building&&jump(town.player)){pluck(4,.11);pluck(12,.17,.04,.045)}
}
function near(){
 const p=town.player,m=town.map
 let best=2.25,g=null
 const check=(q,name)=>{
  const [x,y,z]=pos(q.k)
  let d=Math.hypot(x+.5-p.x,z+.5-p.z,y-p.y)
  if(d<best){best=d;g={...q,name}}
 }
 for(let f of town.people.slice(1))check({person:f,k:f.k},'はなす')
 if(g)return g
 for(let [k,v] of m.around(p.x,p.z,3)){
  const i=id(v)
  if(i===113||i===114)check({k,act:'fruit',msg:i===113?'りんご！':'オレンジ！'},'とる')
  else if([53,57,86,93].includes(i))check({k,act:'seat',msg:'ひとやすみ♪'},'すわる')
  else if(i===55)check({k,act:'sleep',msg:'すやすや…'},'ねる')
 }
 for(let q of [...town.sites,...town.fun])check(q,'つかう')
 return g
}
function releasePad(){
 padTouch=null
 Object.assign($('pad').style,{left:'',top:'',bottom:''});$('pad').firstElementChild.style.transform=''
}
function resetTouch(){
 $('belt').classList.remove('returning');backdropTouch=null;buttons.reset()
 if(drag?.lift)renderer.dirty=true
 clearTimeout(drag?.timer);releasePad();keys.clear();pointers.clear();trayDrag=null;drag=pinch=lookTouch=handle=null
}
function gesture(){
 const [[x,y],[u,v]]=[...pointers.values()]
 return {dist:Math.max(10,Math.hypot(u-x,v-y)),a:Math.atan2(v-y,u-x),u:(x+u)/2,v:(y+v)/2}
}
function pan(a,b,u,v){
 const [x,z]=renderer.plane(a,b,cam.y),[l,r]=renderer.plane(u,v,cam.y)
 cam.x=clamp(cam.x+x-l,0,N);cam.z=clamp(cam.z+z-r,0,N);follow=false
}
function padMove(x,y){
 const d=padTouch,u=x-d.x,v=y-d.y,len=Math.max(d.rad,Math.hypot(u,v))
 d.dx=u/len;d.dz=v/len
 $('pad').firstElementChild.style.transform='translate('+d.dx*d.rad+'px,'+d.dz*d.rad+'px)'
}
view.addEventListener('pointerdown',e=>{
 if(shared()||title||trayDrag||handle)return
 unlock()
 const x=e.clientX,y=e.clientY,p=e.pointerId
 view.setPointerCapture(p)
 if(!building&&x<w*.46&&!padTouch){
  const r=$('pad').getBoundingClientRect(),rad=r.width*.5
  const fixed=Math.hypot(x-r.left-rad,y-r.top-rad)<rad
  padTouch={id:p,x:fixed?r.left+rad:x,y:fixed?r.top+rad:y,rad:rad*.57,dx:0,dz:0}
  Object.assign($('pad').style,{left:padTouch.x-rad+'px',top:padTouch.y-rad+'px',bottom:'auto'})
  padMove(x,y);return
 }
 pointers.set(p,[x,y])
 if(pointers.size>=2){
  clearTimeout(drag?.timer);if(drag?.lift)renderer.dirty=true
  $('belt').classList.remove('returning');drag=null;pinch=gesture();return
 }
 drag={x,y,u:x,v:y,moved:false,pan:e.button===2}
 if(building&&!drag.pan)beginBuild(drag)
})
view.addEventListener('pointermove',e=>{
 const x=e.clientX,y=e.clientY,p=e.pointerId
 if(padTouch?.id===p)return padMove(x,y)
 if(!pointers.has(p))return
 pointers.set(p,[x,y])
 if(pinch&&pointers.size>=2){
  const g=gesture()
  if(building)pan(pinch.u,pinch.v,g.u,g.v)
  cam.zoom=clamp(cam.zoom*g.dist/pinch.dist,.38,1.96)
  if(!building)zoom=inside?cam.zoom/1.1:cam.zoom
  cam.a-=g.a-pinch.a;renderer.sync(w,h);pinch=g;return
 }
 if(!drag)return
 if(Math.hypot(x-drag.x,y-drag.y)>7)drag.moved=true
 if(drag.moved){
  drag.edit=null;clearTimeout(drag.timer)
  if(!building){cam.a+=(drag.u-x)*.008;cam.e=clamp(cam.e+(y-drag.v)*.005,.32,1.36);renderer.sync(w,h)}
  else buildMove(drag,x,y)
 }
 drag.u=x;drag.v=y
})
view.addEventListener('pointerup',e=>{
 if(padTouch?.id===e.pointerId)return releasePad()
 if(!pointers.delete(e.pointerId))return
 if(!pointers.size)pinch=null
 if(!drag)return
 if(building)buildEnd(drag)
 else if(!drag.moved){
  const f=town.people.slice(1).find(f=>{const [a,b]=renderer.screen(f.x,f.y+1,f.z);return Math.abs(a-e.clientX)<renderer.unit*.63&&Math.abs(b-e.clientY)<renderer.unit})
  if(f)interact({k:f.k,person:f})
  else if(nearby&&renderer.pick(e.clientX,e.clientY)?.k===nearby.k)interact(nearby)
 }
 drag=null
})
view.addEventListener('pointercancel',e=>{
 if(padTouch?.id===e.pointerId)return releasePad()
 if(!pointers.delete(e.pointerId))return
 if(drag?.lift)renderer.dirty=true
 $('belt').classList.remove('returning');clearTimeout(drag?.timer);drag=null
 if(!pointers.size)pinch=null
})
view.addEventListener('wheel',e=>{e.preventDefault();cam.zoom=clamp(cam.zoom*Math.exp(-e.deltaY*.001),.38,1.96);if(!building)zoom=inside?cam.zoom/1.1:cam.zoom;renderer.sync(w,h)},{passive:false})
$('grip').addEventListener('pointerdown',e=>{
 const b=e.target.closest('button');if(!b||!anchor||handle||drag||trayDrag)return
 $('grip').setPointerCapture(e.pointerId)
 handle={id:e.pointerId,axis:+b.dataset.axis,x:e.clientX,y:e.clientY,steps:0,entries:[]}
})
$('grip').addEventListener('pointermove',e=>{
 if(handle?.id!==e.pointerId||!anchor)return
 const axis=handle.axis,dy=e.clientY-handle.y,dx=e.clientX-handle.x
 const dir=axis===0?[renderer.cos,renderer.sin*renderer.s]:[-renderer.sin,renderer.cos*renderer.s]
 let step=axis===1?-dy/Math.max(.5,renderer.t):(dx*dir[0]+dy*dir[1])/(dir[0]**2+dir[1]**2)
 const steps=clamp(Math.round(step/renderer.unit),-20,20)
 if(steps===handle.steps)return
 handle.steps=steps;handle.entries=stretch(town.map,anchor.base,axis,steps,cut)
 knock(id(selection));notify(Math.abs(steps)+(axis===1?' だん':' マス'),500)
})
$('grip').addEventListener('pointerup',e=>{
 if(handle?.id!==e.pointerId)return
 if(handle?.entries.length){
  const e=handle.entries;commit(e)
  if(e[0][1]){
   const top=e.reduce((max,[k])=>Math.max(max,k>>16),0)
   const next=handle.axis===1?e.filter(([k])=>(k>>16)===top):e
   setHandles(next)
  }else clearSelection()
 }else notify('やじるしを ひっぱってね')
 handle=null
})
$('grip').addEventListener('pointercancel',e=>{if(handle?.id===e.pointerId)handle=null})
let trayDrag
$('belt').addEventListener('pointerdown',e=>{
 const el=e.target.closest('.tile')
 if(!el||trayDrag||drag||handle)return
 const tray=$('tray')
 trayDrag={id:e.pointerId,value:+el.dataset.do.split(':')[1],x:e.clientX,y:e.clientY,scroll:tray.scrollLeft}
})
$('belt').addEventListener('pointermove',e=>{
 if(trayDrag?.id!==e.pointerId)return
 const d=trayDrag,dx=e.clientX-d.x,dy=e.clientY-d.y
 if(!d.mode&&Math.hypot(dx,dy)>12){
  buttons.cancel(e.pointerId)
  d.mode=dy<-6&&-dy>Math.abs(dx)*.65?'drop':'slide'
 }
 if(d.mode==='slide')$('tray').scrollLeft=d.scroll-dx
 if(d.mode==='drop'){
  if(!drag){if(selection!==d.value)autoAngle=true;selection=d.value;cat=items[id(selection)].cat;tool='put';clearSelection();drag={tray:true,value:d.value};pluck(9)}
  buildMove(drag,e.clientX,e.clientY)
 }
})
$('belt').addEventListener('pointerup',e=>{
 if(trayDrag?.id!==e.pointerId)return
 const d=trayDrag;trayDrag=null
 if(d.mode==='drop'){
  if(e.clientY<$('belt').getBoundingClientRect().top)buildEnd(drag)
  drag=null;bar()
 }
})
function cancelTray(e){
 if(trayDrag?.id!==e.pointerId)return
 trayDrag=null
 if(drag?.tray){drag=null;bar()}
}
$('belt').addEventListener('pointercancel',cancelTray)
$('belt').addEventListener('lostpointercapture',cancelTray)
$('belt').addEventListener('wheel',e=>{if($('tray'))$('tray').scrollLeft+=e.deltaX+e.deltaY},{passive:true})
const buttons=bindButtons(document,onAction)
document.addEventListener('contextmenu',e=>{if(e.target.id!=='snapshot')e.preventDefault()})
// A delayed click from the opener must not dismiss the new panel.
let backdropTouch=null
$('modal').addEventListener('pointerdown',e=>{
 backdropTouch=e.target===$('modal')&&e.button===0?e.pointerId:null
})
$('modal').addEventListener('pointerup',e=>{
 if(e.pointerId===backdropTouch&&e.target===$('modal'))close()
 backdropTouch=null
})
$('modal').addEventListener('pointercancel',()=>{backdropTouch=null})
window.addEventListener('keydown',e=>{
 if(e.code==='Space'&&e.target?.closest?.('button,a')&&e.target.matches(':focus-visible'))return
 if(e.key==='Escape'){if(!$('modal').hidden)close();else if(building)leaveBuild();return}
 if(title||shared())return
 unlock();keys.add(e.code)
 if(e.repeat)return
 if(e.code==='Space'){e.preventDefault();hop()}
 if(e.code==='KeyB')onAction('build')
 if(e.code==='KeyE'&&!building)interact(nearby)
 if(e.code==='KeyZ'&&building)onAction('undo')
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',resetTouch)
for(let type of ['touchstart','touchmove'])document.addEventListener(type,e=>{
 if(e.target.closest('.scroll'))return
 if(e.cancelable&&(type==='touchmove'||[...e.touches].some(p=>p.clientX<12||p.clientX>w-12)))e.preventDefault()
},{passive:false})
function pause(){save(true);stopSound();resetTouch();last=0}
document.addEventListener('visibilitychange',()=>document.hidden?pause():resize())
window.addEventListener('pagehide',pause)
window.addEventListener('pageshow',resize)
window.addEventListener('resize',resize)
window.visualViewport?.addEventListener('resize',resize)
view.addEventListener('webglcontextlost',e=>{e.preventDefault();autopause=true;pause()})
view.addEventListener('webglcontextrestored',()=>{renderer=new Renderer(view);Object.assign(renderer.cam,cam);renderer.cam=cam;autopause=false;resize()})
function position(el,target,pointer=false){
 const ids=building?'#tools,#finish,#belt,#prompt':'#brand,#system,#goal,#actions,.buildBtn,#pad,#hint'
 const obstacles=[]
 for(const node of document.querySelectorAll('#left,#right,'+ids)){
  const r=node.getBoundingClientRect()
  if(!r.width||!r.height)continue
  obstacles.push(node.id==='belt'?{left:r.left,right:r.right,top:r.top-14,bottom:r.bottom}:r)
 }
 if(pointer&&town.stage===1){
  const p=town.player
  obstacles.push(projected(renderer,[[0,1,0,1.25,2,1.25]],p.x,p.y+(p.air||0),p.z))
 }
 const inset=Math.max(10,$(building?'tools':'left').getBoundingClientRect().left)
 const height=el.offsetHeight
 const {x,y}=placePanel(target,el.offsetWidth,height,w,h,obstacles,inset,pointer)
 const bottom=y+height/2
 el.style.left=x+'px';el.style.top=(pointer?bottom+Math.sin(t*4)*3:y)+'px'
 return [x,bottom]
}
function highlight(k){
 const [x,y,z]=pos(k)
 ctx.save();ctx.beginPath()
 for(const [dx,dz] of [[0,0],[1,0],[1,1],[0,1]]){
  const [u,v]=renderer.screen(x+dx,y+.035,z+dz)
  if(!dx&&!dz)ctx.moveTo(u,v);else ctx.lineTo(u,v)
 }
 ctx.closePath();ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle='#9a58198c';ctx.stroke()
 ctx.lineWidth=3;ctx.strokeStyle='#ffe454';ctx.stroke();ctx.restore()
}
function itemPanel(el,k){
 const [x,y,z]=pos(k),v=town.map.get(k)
 const boxes=v?connected(town.map,k,v,x,z):[]
 const bounds=projected(renderer,[...boxes,[0,0,0,1,0,1]],x+.5,y,z+.5)
 const [u,bottom]=position(el,bounds)
 const notice=$('notice')
 if(notice.classList.contains('show')){
  const n=notice.getBoundingClientRect()
  const intersects=(l,t,r,b)=>l<n.right&&r>n.left&&t<n.bottom+8&&b>n.top-8
  if(intersects(bounds.left,bounds.top,bounds.right,bounds.bottom)||
     intersects(u-el.offsetWidth/2,bottom-el.offsetHeight,u+el.offsetWidth/2,bottom))notice.classList.remove('show')
 }
}
function marker(){
 const exit=town.stage===1,el=$('pointer'),text=exit?'でぐち':'はし'
 if(el.dataset.label!==text){el.innerHTML='<span>'+text+'</span><b></b>';el.dataset.label=text}
 const [u,v]=renderer.screen(ford[0]+.5,ford[1]+.8,ford[2]+.5)
 const target=exit?projected(renderer,[[0,1,0,2,2,.36]],40,3,51.5):{left:u,right:u,top:v,bottom:v}
 const [x,y]=position(el,target,true)
 if(!exit)return
 const [a,b]=renderer.screen(40,5,51.5)
 if(Math.abs(a-x)>12||Math.abs(b-y)>30){
  ctx.save();ctx.beginPath();ctx.moveTo(x,y-10);ctx.lineTo(a,b)
  ctx.lineCap='round';ctx.strokeStyle='#fff7d1';ctx.lineWidth=6;ctx.stroke()
  ctx.strokeStyle='#f6b928';ctx.lineWidth=3;ctx.stroke();ctx.restore()
 }
 const [l,r]=renderer.screen(40,3.05,51),size=renderer.unit*1.3
 ctx.save();ctx.translate(l,r);ctx.scale(1,renderer.s)
 const glow=ctx.createRadialGradient(0,0,0,0,0,size)
 glow.addColorStop(0,'rgba(255,240,85,'+(.44+.1*Math.sin(t*4))+')')
 glow.addColorStop(1,'rgba(255,218,53,0)')
 ctx.fillStyle=glow;ctx.fillRect(-size,-size,size*2,size*2);ctx.restore()
}
function hints(){
 if(title)return
 const goal=(town.stage===1||town.stage===2)&&!pending&&!building
 show('pointer',goal)
 $('pointer').dataset.stage=town.stage
 if(!building){
  const hint=['「つくる」で かぐを おこう','ひだりの まるで ドアへ あるこう','「はし」の しるしを タップしてね','ポルの おうちを つくろう'][town.stage]
  show('hint',!!hint);if(hint)$('hint').textContent=hint
  if(goal)marker()
  const label=nearby?.name||'しらべる',b=$('actions').querySelector('[data-do=act]')
  if(b.getAttribute('aria-label')!==label){b.innerHTML=icon('heart')+label;b.setAttribute('aria-label',label)}
 }else{
  show('hint',false)
  if(picked)highlight(picked)
  if(drag?.edit)highlight(drag.edit)
  if((drag?.lift||drag?.tray||drag?.follow)&&drag.entries?.length)highlight(drag.entries[0][0])
  if(anchor&&!handle)itemPanel($('grip'),anchor.k)
 }
}
function sky(env){
 const ctx=skyCtx,line=inside||building?0:title ? .22 : clamp((.53-cam.e)*1.3,0,.28)
 if(!line)return 0
 const b=h*line,g=ctx.createLinearGradient(0,0,0,b*1.25)
 const dark=env.dark>.55
 g.addColorStop(0,dark?'#263260':env.sunset>.6?'#ffac8c':env.rain?'#92b3cb':'#70c9ed')
 g.addColorStop(.65,dark?'#455077':'#e2f7e1');g.addColorStop(1,dark?'#39486a':'#caedd4')
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 for(let i=0;i<7;i++){
  let x=((w*(i+.3)/6+t*3-cam.a*180)%(w+220)+w+220)%(w+220)-110
  ctx.fillStyle=dark?'#bbc5ff55':'#ffffffae'
  for(let j=-2;j<=2;j++)ctx.fillRect(x+j*b*.14,b*(.2+hash(i,34)*.27+.03*j*j),b*.18,b*(.21-.03*j*j))
 }
 for(let j=0;j<2;j++){
  ctx.fillStyle=dark?'#39486a90':j?'#83bfa885':'#91c6c3ad'
  for(let i=0;i<w;i+=10){
   let top=b*(.71+.11*j+.09*Math.cos(i*.021+cam.a*3+j)+.08*Math.sin(i*.035+cam.a*6))
   ctx.fillRect(i,top,10,b-top)
  }
 }
 return line
}
function renderWorld(env){
 const p=town.player,m=town.map,actors=[],ghost=[]
 renderer.moving=!building&&p.speed>.1
 const limit=building?cut:31,r=inside
 const sig=r?[r.left,r.right,r.back,r.front,r.y,nearSides(cam.a)].join():''
 if(sig!==roomKey){roomKey=sig;renderer.dirty=true}
 renderer.room=r
 const omit=new Set()
 if(drag?.lift){
  omit.add(drag.lift)
  if(drag.carry)omit.add(drag.lift+L)
 }
 renderer.movingKeys=new Set(omit)
 for(let [k,f] of animations){
  const s=t-f.start
  if(s>.32||m.get(k)!==f.v){animations.delete(k);renderer.dirty=true;continue}
  if(omit.has(k))continue
  omit.add(k);if(s<0)continue
  const [x,y,z]=pos(k),i=id(f.v)
  if(y>limit)continue
  const bounce=Math.sin(s*19)*Math.exp(-s*8)
  const grow=i>=113 ? .1+.9*Math.min(1,s*6)+bounce*.12 : 1+bounce*(i>=21&&i<=36 ? .36 : .19)
  const boxes=model(f.v).map(([a,b,d,e,l,q,c,h])=>[a,b*grow,d,e*(1-bounce*.09),l*grow,q*(1-bounce*.09),c,h])
  renderer.add(actors,boxes,x+.5,y+Math.max(0,.16-s)*(i===4?2:1),z+.5)
 }
 renderer.omit=omit
 if(renderer.dirty||renderer.cut!==limit)renderer.build(m,limit)
 renderer.doorPanels.length=0
 if(town.stage===1&&!building)renderer.add(actors,[[0,0,0,1.96,.04,.32,'ffcf36',3],[0,.025,0,1.7,.015,.09,'fff6be',3]],40,3.03,50.99)
 for(let [x,y,z,v,near] of renderer.doors){
  let k=key(x,y,z),open=town.people.some(f=>Math.hypot(f.x-x-.5,f.z-z-.5)<1.48&&Math.abs(f.y-y)<1.5)
  let f=doors.get(k)||0;f+=(+open-f)*.27;doors.set(k,f)
  let [dx,dz]=turn(x%2 ? -.85 : .85,0,rot(v))
  const u=x+.5+f*dx,w=z+.5+f*dz,boxes=model(v)
  if(near){
   // Only the panel and its glass fade. Keep the frame and handle legible.
   renderer.add(renderer.doorPanels,[boxes[0],boxes[4]],u,y,w)
   renderer.add(actors,boxes.filter((_,i)=>i!==0&&i!==4),u,y,w)
  }else renderer.add(actors,boxes,u,y,w)
 }
 for(let f of town.people){
  const [a,b]=renderer.screen(f.x,f.y+2.24,f.z)
  const hide=f.k<0||f.y>limit+1||title
  f.label.hidden=hide||f.timer<=0||building||a<0||a>w||b<65||b>h
  if(!f.label.hidden){
   f.label.textContent=f.speak;f.label.style.left=clamp(a,110,w-110)+'px';f.label.style.top=b+'px'
  }
  if(hide)continue
  let anim=f.snack||f.carry||f.action||((env.rain&&!inside)?'rain':'')
  if(t<quietUntil&&Math.hypot(f.x-cam.x,f.z-cam.z)<18)anim='dance'
  const hop=anim==='dance'?Math.abs(Math.sin(t*6))*.22:0
  const human=f.n===6,walking=human?f.speed>0:f.path.length
  const yaw=f.angle+(human&&!walking?Math.sin(t*1.4)*.055:0)
  renderer.add(actors,actor(f.n,t,walking,human?paint[town.shirt]:null,anim,human?f:null),f.x,f.y+hop+(f.air||0),f.z,yaw)
  if(f.action!=='seat')renderer.add(actors,[[0,.012,0,.72,.018,.49,inside?'b98857':'759453',0]],f.x,f.y,f.z)
 }
 if(building){
  let entries=handle?.entries||drag?.entries||pending?.entries||[]
  const held=drag&&(drag.lift||drag.tray||drag.follow)&&!pending
  const above=held?.52+.06*Math.sin(t*8):.025
  for(let [k,v] of entries.slice(0,1800)){
   let [a,b,c]=pos(k)
   if(held)renderer.add(actors,[[0,.02,0,.73,.023,.52,'ae895b',0]],a+.5,b,c+.5)
   renderer.add(held?actors:ghost,v?model(v):[[0,.5,0,1.03,1.03,1.03,'ff5843',0]],a+.5,b+above,c+.5)
  }
 }
 for(let f of puffs){
  let s=t-f.born
  renderer.add(actors,[[0,0,0,.09,.09,.09,f.color,3]],f.x+f.dx*s,f.y+s*f.dy-4*s*s,f.z+f.dz*s,t*4)
 }
 for(let i=puffs.length-1;i>=0;i--)if(t-puffs[i].born>.8)puffs.splice(i,1)
 for(let i=0;i<8;i++){
  const a=cam.x+8*Math.sin(t*.26+i*5),b=cam.z+5*Math.cos(t*.42+i),f=.09*Math.sin(t*15+i)
  for(let s of [-1,1])renderer.add(actors,[[s*.09,f,0,.1,.09,.15,i%2?'fff7af':'f48caf',3]],a,3.9+Math.sin(t*2+i)*.24,b,t+i)
 }
 renderer.render(m,limit,t,env,actors,ghost,building,sky(env),title?3:cam.y-1.02)
 ctx.clearRect(0,0,w,h)
 if(limit>5)for(let [a,b,c] of renderer.smoke){
  for(let j=0;j<4;j++){
   const q=(t*.32+j*.25)%1,[l,r]=renderer.screen(a+q*.75,b+q*1.7,c),size=(.22+q*.42)*renderer.unit
   ctx.fillStyle='rgba(255,249,230,'+(.47*(1-q))+')';ctx.fillRect(l-size/2,r-size/2,size,size)
  }
 }
 if(env.dark+env.sunset>.1){
  ctx.globalCompositeOperation='lighter'
  for(let [a,b,c] of renderer.lights){
   if(b>limit+1)continue
   const [l,r]=renderer.screen(a,b,c),size=renderer.unit*1.24,g=ctx.createRadialGradient(l,r,0,l,r,size)
   g.addColorStop(0,'rgba(255,164,50,'+(.38*(env.dark+env.sunset))+')');g.addColorStop(1,'rgba(248,147,40,0)');ctx.fillStyle=g;ctx.fillRect(l-size,r-size,size*2,size*2)
  }
  ctx.globalCompositeOperation='source-over'
 }
 if(goalMark&&t-goalMark.t<.82&&!building){
  const [a,b,c]=pos(goalMark.k),[l,r]=renderer.screen(a+.5,b+.05,c+.5)
  ctx.strokeStyle='rgba(255,255,242,'+(1-(t-goalMark.t)/.82)+')';ctx.lineWidth=3;ctx.beginPath()
  ctx.ellipse(l,r,renderer.unit*(.25+t-goalMark.t),renderer.unit*(.25+t-goalMark.t)*renderer.s,0,0,2*pi);ctx.stroke()
 }
 if(env.rain&&!inside){
  ctx.strokeStyle='#e1f8ff99';ctx.lineWidth=1.4;ctx.beginPath()
  for(let i=0;i<140;i++){
   let a=((hash(i,10)*w-t*94)%w+w)%w,b=(hash(i,20)*h+t*560)%h
   ctx.moveTo(a,b);ctx.lineTo(a-2,b+10)
  }ctx.stroke()
 }
}
let picture=null
function releasePhoto(){
 const url=picture?.url
 picture=null
 // A download may still be starting when the player dismisses the preview.
 if(url)setTimeout(()=>URL.revokeObjectURL(url),30000)
}
async function sharePhoto(){
 const shot=picture
 if(!shot?.file||shot.busy)return
 shot.busy=true
 try{
  // Keep this call in the button gesture. PNG encoding already finished.
  await navigator.share({files:[shot.file]})
 }catch(error){
  if(picture===shot&&error.name!=='AbortError')$('photoTip').textContent='しゃしんを ながおしするか、ダウンロードを ためしてね'
 }finally{shot.busy=false}
}
function photo(){
 renderWorld(light())
 const c=document.createElement('canvas');c.width=view.width;c.height=view.height
 const g=c.getContext('2d');g.drawImage(backdrop,0,0);g.drawImage(view,0,0);g.drawImage(fx,0,0)
 panel('まちの しゃしん','camera','<div class="photo"><img id="snapshot" alt="まちの しゃしん" hidden><p id="photoTip" role="status">しゃしんを つくっているよ…</p><div class="row">'+
  '<button hidden class="primary" id="sharePhoto">しゃしんを ほぞん</button><a hidden id="downloadPhoto" download="komorebi.png">ダウンロード</a>'+button('close','とじる')+'</div></div>')
 const shot=picture={}
 const ready=blob=>{
  if(picture!==shot)return
  const link=$('downloadPhoto'),tip=$('photoTip')
  try{
   const url=blob?(shot.url=URL.createObjectURL(blob)):c.toDataURL('image/png')
   if(!url||url==='data:,')throw Error()
   $('snapshot').src=link.href=url;show('snapshot',true);show('downloadPhoto',true)
  }catch{
   tip.textContent='しゃしんが つくれなかったよ。もういちど とってね';return
  }
  // Some browsers can share text but cannot share files.
  if(blob&&navigator.share&&navigator.canShare)try{
   const file=new File([blob],link.download,{type:blob.type})
   if(navigator.canShare({files:[file]}))shot.file=file
  }catch{}
  if(shot.file){
   $('sharePhoto').onclick=sharePhoto
   show('sharePhoto',true)
   tip.textContent='「しゃしんを ほぞん」を おして、ほぞんさきを えらんでね'
  }else{
   link.classList.add('primary')
   tip.textContent='ダウンロード できないときは しゃしんを ながおししてね'
  }
 }
 try{c.toBlob(ready,'image/png')}catch{ready(null)}
}
function move(dt){
 const p=town.player
 const held=(a,b)=>Number(keys.has(a)||keys.has(b))
 const x=(padTouch?.dx||0)+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
 const z=(padTouch?.dz||0)+held('KeyS','ArrowDown')-held('KeyW','ArrowUp')
 const result=controls(p,town.map,x*renderer.cos+z*renderer.sin,z*renderer.cos-x*renderer.sin,dt)
 if(result.foot||result.land){
  const i=id(town.map.get(p.k-L))
  pluck(i===1?-21:i<=8?-14:-8,.086,.036)
  if(i===1||result.land)burst(p.x,p.y+.06,p.z,i===1?'d4ee85':'f9dda3',result.land?6:2)
  changed()
 }
 if(p.speed)follow=true
 const prev=inside;inside=room(town.map,p.k)
 if(prev&&id(town.map.get(p.k))===48)inside=prev
 if(!inside&&town.stage===1){advance(2);notify('ポルが かわの むこうに いるよ')}
 if(inside&&!prev){cam.e=.79;cam.a=.15}
 if(!inside&&prev)cam.e=.54
 if(follow){
  const f=1-Math.exp(-8*dt)
  cam.x+=(p.x-cam.x)*f;cam.z+=(p.z-cam.z)*f;cam.y+=(p.y+1.02-cam.y)*f
  const targetZoom=inside?zoom*1.1:zoom
  cam.zoom=Math.abs(cam.zoom-targetZoom)<.002?targetZoom:cam.zoom+(targetZoom-cam.zoom)*f
  if(!p.speed&&Math.abs(cam.x-p.x)+Math.abs(cam.z-p.z)<.008){cam.x=p.x;cam.z=p.z;cam.y=p.y+1.02}
 }
 nearby=near()
}
function frame(now){
 requestAnimationFrame(frame)
 let dt=last?Math.min(.16,(now-last)/1000):0;last=now
 if(shared())return
 t+=dt
 if(title){renderWorld(light());return}
 town.tick(dt)
 if(!building)move(dt)
 if(town.events.length){
  let s=town.events.splice(0);notify(s.at(-1));chime();changed();info()
  const p=town.player;burst(p.x,p.y+1.5,p.z,'fff1a0',18)
 }
 if(quietUntil&&t>=quietUntil){
  quietUntil=0;chime()
  for(let i=0;i<6;i++)burst(cam.x+Math.random()*8-4,cam.y+2,cam.z+Math.random()*6-3,paint[i+1],10)
 }
 if(town.visited.size!==frame.count){frame.count=town.visited.size;info();changed()}
 if(dirty&&t>=saveAt)save()
 renderer.sync(w,h);clock();tune();renderWorld(light());hints()
 if(guide&&t>=guide.at&&!drag&&!handle&&!trayDrag){if(town.stage===guide.stage)story(town.stage);guide=false}
}
resize()
try{slot=clamp(Number(localStorage.getItem(storage+'slot'))||0,0,5)}catch{}
town=new Town()
for(let p of town.people)p.label=label()
preview();renderer.sync(w,h);renderWorld(light());show('boot',false);requestAnimationFrame(frame)
