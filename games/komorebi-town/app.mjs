import {key,pos,id,rot,tint,code,valid,items,categories,group,paint,plan,pass,walkable,hash,turn,nearest} from './world.mjs'
import {Town,places,distance} from './life.mjs'
import {Renderer,clamp} from './render.mjs?v=223'
import {model,actor,folk} from './models.mjs'
import {$,icon,btn,tile,thumbs,thumbnail} from './ui.mjs?v=223'
const view=$('view'),fx=$('fx'),ctx=fx.getContext('2d'),pi=Math.PI
let renderer
try{renderer=new Renderer(view)}catch(e){$('boot').textContent=e.message;throw e}
const cam=renderer.cam,initial={...cam},storage='komorebi.v1.',names=['こもれび','あおぞら','ほしぞら']
let w,h,scale,t=0,last=0,slot=0,town,building=false,cut=31,cat=7,selection=133,swatch=0,angle=0,tool='put',style='line',height=1,follow=false,inside=false
let recent=[133,138,8,11,14,47,93],pending=null,source=null,drag=null,pinch=null,goalMark=null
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
 let i=beat++%32;nextBeat=t+.345
 pluck(a[i%16]-12,1,.029);if(i%2===0&&b[i/2]!==null)pluck(b[i/2],.9,.022)
}
function changed(){dirty=true;saveAt=t+.38}
function save(force=false){
 if(!town||!dirty&&!force)return
 try{
  localStorage.setItem(storage+slot,JSON.stringify(town.save()))
  localStorage.setItem(storage+'slot',slot);dirty=false
 }catch{dirty=false;notify('ほぞん できません。あきようりょうを みてね',5000)}
}
function read(s){try{return JSON.parse(localStorage.getItem(storage+s))}catch{return null}}
function load(s,empty=false){
 if(town)save(true)
 slot=s;town=new Town(read(s),s,empty)
 Object.assign(cam,initial)
 if(read(s)){cam.x=town.player.x;cam.z=town.player.z;cam.y=town.player.y+1.2}
 renderer.dirty=true;building=false;follow=false;cut=31;angle=0;swatch=0;source=pending=drag=goalMark=null
 puffs.length=0;resetTouch();$('bubbles').replaceChildren()
 for(let p of town.people)p.label=label()
 $('town').querySelector('strong').textContent=names[s]+'タウン'
 bar();save(true)
}
function label(){let l=document.createElement('span');l.hidden=true;$('bubbles').append(l);return l}
function resize(){
 w=Math.round(window.visualViewport?.width||innerWidth);h=Math.round(window.visualViewport?.height||innerHeight)
 scale=Math.min(devicePixelRatio||1,1.65,Math.sqrt(2450000/(w*h)))
 for(let c of [fx,view]){c.width=Math.round(w*scale);c.height=Math.round(h*scale)}
 ctx.setTransform(scale,0,0,scale,0,0);renderer.sync(w,h);resetTouch();last=0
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
function task(){
 if(!town.visited.has('talk'))return ['どうぶつと はなそう','どうぶつを タップ']
 if(!town.visited.has('bridge')&&town.map.get(key(35,2,34))===5)return ['かわに はしを かけよう','つくる → せっけいず → はし']
 let j=[2,4,3,5,6,0,1].find(j=>!town.known.has(j))
 if(j!==undefined)return [places[j][0]+'を つくろう','てちょうで つくりかたを みる']
 return ['みんなの まちが できた！','きねんに しゃしんを とろう']
}
function info(){
 $('level').textContent='なかま '+town.guests+' にん　・　しせつ '+town.known.size+' / 7'
 const [title,sub]=task()
 $('goal').innerHTML=icon('mail')+'<span><small>'+title+'</small>'+sub+'</span>'
}
function bar(){
 info();clock()
 document.querySelector('.mark').innerHTML=icon('leaf')
 $('system').innerHTML=circle('journal','book','てちょう')+circle('photo','camera','しゃしん')+circle('sound',sound?'sound':'mute','おと')+circle('menu','menu','メニュー')
 $('left').innerHTML=circle('turnL','left','ひだりに まわす')+circle('turnR','right','みぎに まわす')+circle('focus','target','じぶんの ところへ')
 $('right').innerHTML=circle('zoomIn','plus','ちかく')+circle('zoomOut','minus','とおく')+circle('tilt','layers','うえから みる')
 $('actions').innerHTML=btn('build','build','つくる','accent')
 show('build',building);show('walk',!building)
 if(building)belt()
 prompt()
}
function belt(){
 let i=id(selection)
 $('tools').innerHTML=btn('pan','move','いどう',tool==='pan'?'selected':'')+btn('put','cube',tool==='put'?(i>=133?'たてる':'おく'):'おく',tool==='put'?'selected':'')+btn('erase','erase','けす',tool==='erase'?'selected':'')+btn('options','edit',tool==='copy'?'コピー':tool==='move'?'うつす':tool==='paint'?'ぬる':style==='rect'?'めん ×'+height:style==='replace'?'はりかえ':'せん ×'+height,['copy','move','paint'].includes(tool)?'selected':'')+btn('rotate','right','かいてん')+btn('slice','layers',cut===31?'すべて':(cut+1)+'だん')+btn('undo','undo','もどす')+btn('redo','redo','すすむ')
 $('belt').innerHTML=btn('catalog','bag','カタログ','big accent')+recent.slice(0,w<730?4:7).map(v=>tile(v,selection===v&&tool==='put')).join('')+btn('build','walk','さんぽ','big primary')
 thumbs($('belt'))
}
function prompt(){
 const p=$('prompt');p.hidden=!pending
 if(pending)p.innerHTML='<span>'+pending.title+'</span>'+btn('cancel','close','やめる')+btn('confirm','ok','きめる','primary')
}
function panel(title,glyph,content,head=''){
 resetTouch();$('notice').classList.remove('show')
 $('sheet').innerHTML='<div class="line"><h2>'+icon(glyph)+title+'</h2>'+circle('close','close','とじる','close')+'</div>'+head+'<div class="scroll">'+content+'</div>'
 show('modal',true);thumbs($('sheet'))
}
function close(){show('modal',false);last=0}
function catalog(){
 panel('カタログ','bag','<div id="catalog">'+group(cat).map(i=>tile(i,id(selection)===i)).join('')+'</div>',
 '<div id="tabs">'+categories.map((s,j)=>button('cat:'+j,s,cat===j)).join('')+'</div>')
}
function colors(current,action){
 return '<div class="swatches">'+paint.map((c,i)=>'<button aria-label="いろ '+i+'" data-do="'+action+':'+i+'" class="'+(current===i?'on':'')+'" style="background:#'+(c||'fff9e9')+'">'+(!i?'もと':current===i?icon('ok'):'')+'</button>').join('')+'</div>'
}
function options(){
 panel('どうぐ','edit','<h3>ゆびで なぞる</h3><div class="row">'+['せん','しかく','はりかえ'].map((s,i)=>button('style:'+i,s,style===['line','rect','replace'][i])).join('')+'</div><small>はりかえで じめんや かべの ざいりょうを かえられるよ</small><h3>いちどに つむ たかさ</h3><div class="row">'+[1,2,3,4,5,6,8].map(n=>button('height:'+n,n+'だん',height===n)).join('')+'</div><h3>ひとつ えらんで…</h3><div class="row">'+button('copy','コピーする')+button('move','うつす')+button('paint','いろを ぬる')+'</div><h3>ペンキ</h3>'+colors(swatch,'paintColor')+btn('put','ok','これで つくる','primary'))
}
function journal(){
 const [a,b]=task()
 panel('まちの てちょう','book','<div class="card line"><span>'+a+'<small>'+b+'</small></span>'+button('help','あそびかた')+'</div><h3>しせつの つくりかた</h3><p>ちかくに ならべてね。みちを あけると みんなが あそびに くるよ。</p>'+places.map(([s,i,parts],j)=>{
  const list=town.sites.filter(g=>g.j===j)
  return '<div class="line card"><span>'+(list.length?'● ':town.known.has(j)?'✓ ':'○ ')+s+'　'+(list.length?list.length+'けん':'')+'<small>'+items[i].name+' ＋ '+parts.map(i=>items[i].name).join(' / ')+'</small></span><div class="row">'+(list.length?button('locate:'+j,'みる'):'')+button('draft:'+j,'つくる')+'</div></div>'
 }).join('')+'<h3>なかま　'+town.guests+' / 6</h3><p>おうちや あたらしい しせつを ふやすと なかまが くるよ。</p>'+town.people.slice(1).map(p=>'<div class="card line"><span>'+folk[p.n][0]+'<small>'+folk[p.n][3]+'</small></span>'+button('friend:'+p.n,'さがす')+'</div>').join('')+'<p>あつめた くだもの　'+town.fruit+'こ</p>')
}
function help(){
 panel('あそびかた','help','<h3>まちを あるこう</h3><p>いきたい じめんを タップ。どうぶつを タップで おはなし。ドアを タップすると なかに はいれるよ。ベンチや りんごのきも さわってみてね。</p><h3>つくる</h3><p>カタログで えらんで タップ。かべの よこを おすと よこに のびるよ。なぞると つづけて おけるよ。せん ×1 から めんや たかさ、コピー、いろぬりを えらぼう。</p><h3>かわに はしを かけよう</h3><p>カタログ → せっけいず → はし。かわの まんなかを タップ。むきを かえて きめるよ。いたばしを みずに おいても わたれるよ。</p><h3>みまわす</h3><p>さんぽでは ゆびを すべらせて、つくるときは いどう または ゆび２ほんで うごかそう。ゆび２ほんで ひろげて ズーム、ひねって かいてん。すべて から うえの だんを かくせるよ。</p><p>まちは このブラウザに じどうで ほぞんするよ。</p>'+btn('close','ok','わかった','primary'))
}
function towns(){
 panel('まちを えらぶ','home',names.map((n,i)=>{
  const d=read(i)
  return '<div class="card line"><span>'+n+'タウン<small>'+(i===slot?'いまの まち':d?'なかま '+d.guests+' にん':'あたらしい まち')+'</small></span><div class="row">'+(i===slot?button('close','つづける'):d?button('load:'+i,'あそぶ'):button('load:'+i,'かわの まち')+button('empty:'+i,'さらち'))+'</div></div>'
 }).join('')+'<p>それぞれの まちを このブラウザに じどうで ほぞんするよ。</p>')
}
function choose(v){
 selection=v;cat=items[id(v)].cat;swatch=tint(v);angle=rot(v);tool='put';recent=[v,...recent.filter(t=>id(t)!==id(v))].slice(0,7);source=pending=null
 if(!building){building=true;follow=false}
 if(id(v)>=133){cut=31;cam.y=4.7}
 close();bar()
 if(id(v)>=133)notify('おきたい ばしょを タップしてね')
}
function focus(x,y,z,lock=false){cam.x=x;cam.z=z;cam.y=y+1.15;follow=lock;renderer.dirty=true}
function rotate(){
 angle=(angle+1)%4
 if(pending?.origin)draft(...pending.origin)
 else if(source)notify('むきを かえたよ')
 else if(tool==='put'){
  const v=code(id(selection),angle,swatch);selection=v;recent[0]=v;belt();notify('むき　'+['↓','→','↑','←'][angle],900)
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
  close();cut=31;focus(...pos(p.k));bar();return
 }
 if(op==='draft')return choose([133,134,135,136,137,139,140][j])
 if(op==='build'){
  building=!building;source=pending=null;tool='put';cut=31;follow=false
  if(building){if(inside)cut=Math.min(31,(town.player.k>>12)+1);notify('カタログで えらんで まちに タップ')}
  else{focus(town.player.x,town.player.y,town.player.z);notify('いきたい ところを タップ')}
  return bar()
 }
 if(op==='catalog')return catalog()
 if(op==='cat'){cat=j;return catalog()}
 if(op==='item')return choose(j)
 if(op==='options')return options()
 if(op==='height'){height=j;return options()}
 if(op==='style'){style=['line','rect','replace'][j];return options()}
 if(op==='paintColor'){swatch=j;return options()}
 if(['put','erase','pan','move','copy','paint'].includes(op)){
  tool=op;source=pending=null;close()
  if(op==='put'){selection=code(id(selection),angle,swatch);recent[0]=selection}
  if(['move','copy','paint'].includes(op))notify('ものを タップしてね')
  return bar()
 }
 if(op==='rotate')return rotate()
 if(op==='slice')return panel('みえる たかさ','layers','<p>うえを かくして おへやを つくろう。じめんは 3だんめ。</p><div class="row">'+button('cut:31','すべて',cut===31)+button('cut:3','おへや',cut===3)+Array.from({length:31},(_,i)=>button('cut:'+i,''+(i+1),i===cut)).join('')+'</div>')
 if(op==='cut'){cut=j;cam.y=clamp(j===31?4.7:j+.8,2,31);pending=null;close();return bar()}
 if(op==='confirm'){
  if(pending){
   const focusPoint=pending.origin
   commit(pending.entries,focusPoint);pending=source=null;prompt();chime()
   if(id(selection)!==138)cam.y=clamp(focusPoint[1]+2,2,31)
  }
  return
 }
 if(op==='cancel'){pending=source=null;return prompt()}
 if(op==='undo'||op==='redo'){
  pending=source=null
  if(town.undo(op==='redo')){resetWorld();notify(op==='undo'?'もどしたよ':'やりなおしたよ',900)}
  else notify('これいじょう ないよ',900)
  return bar()
 }
 if(op==='zoomIn'||op==='zoomOut')cam.zoom=clamp(cam.zoom*(op==='zoomIn'?1.25:.8),.36,2.25)
 if(op==='turnL'||op==='turnR')cam.a+=(op==='turnL'?-1:1)*pi/4
 if(op==='tilt')cam.e=cam.e<.7?1.05:cam.e<1.1?1.46:.65
 if(op==='focus'){focus(town.player.x,town.player.y,town.player.z,!building);cam.e=.65;cam.a=.42;cam.zoom=.95;cut=31;bar()}
 renderer.sync(w,h)
}

function resetWorld(){
 renderer.dirty=true;changed();info()
 for(let p of town.people)if(!p.label)p.label=label()
}
function burst(x,y,z,color='fff2ac',n=12){
 for(let i=0;i<n;i++)puffs.push({x,y,z,dx:Math.random()*2-1,dz:Math.random()*2-1,dy:Math.random()*2+2,born:t,color})
}
function commit(entries,origin){
 let bridge=entries.some(([k,v])=>id(v)===8&&id(town.map.get(k))===5)
 if(town.change(entries)){
  const [x,y,z]=origin||pos(entries.at(-1)[0])
  burst(x+.5,y+.7,z+.5,tool==='erase'?'e8c68e':'fff3a0',origin?35:9)
  if(bridge&&!town.visited.has('bridge')){town.visited.add('bridge');town.events.push('かわに はしが できたよ！')}
  resetWorld();pluck(tool==='erase'?-5:4,.16);pluck(11,.13,.03,.05)
  if(y>cam.y+2.2)cam.y=Math.min(31,y+.6)
 }else notify('そこには おけないよ',1000)
}
function draft(x,y,z){
 const entries=[],m=town.map,i=id(selection),cells=plan(i,angle,swatch)
 let overwrite=false
 // Level the footprint at the selected ground. Keep unrelated structures above it.
 const columns=new Map()
 for(let [a,b,c,v] of cells){
  if(!valid(x+a,y+b,z+c)||y+b===0){pending=null;prompt();notify('まちの なかに おいてね');return}
  const k=key(x+a,y+b,z+c)
  if(b===-1)columns.set(k,1)
  else if(m.has(k))overwrite=true
 }
 for(let k of columns)for(let j=1;j<=(i===138?2:7)&&k+j*4096<131072;j++){
  const l=k+j*4096
  if(m.has(l)){entries.push([l,0]);overwrite=true}
 }
 for(let [a,b,c,v] of cells)entries.push([key(x+a,y+b,z+c),v])
 pending={entries,origin:[x,y,z],title:items[i].name+(overwrite?' ・ うわがき':'')}
 prompt()
}
function editTarget(u,v){
 const hit=renderer.pick(u,v)
 if(!hit)return
 let {k,n}=hit,[x,y,z]=pos(k),i=id(selection),o=id(town.map.get(k))
 if(tool==='put'&&i>=133){
  if(o>=47&&!walkable(o))y--
  return [x,y+1,z]
 }
 if(['paint','erase'].includes(tool)||tool==='put'&&style==='replace'||!source&&['copy','move'].includes(tool))return [x,y,z]
 if(o===5||o>=122&&o<=129)return [x,y,z]
 if(!walkable(o)&&o>=47&&n[1])return [x,y+1,z]
 return [x+n[0],y+n[1],z+n[2]]
}
function stroke(d,u,v){
 let [x,y,z]=d.start
 const [a,b]=renderer.plane(u,v,d.plane),dx=Math.round(a-d.first[0]),dz=Math.round(b-d.first[1])
 let coords=[],count=Math.max(Math.abs(dx),Math.abs(dz))
 if(style==='rect'&&tool!=='paint'){
  for(let l=0;l<=Math.min(63,Math.abs(dx));l++)for(let j=0;j<=Math.min(63,Math.abs(dz));j++)coords.push([x+l*Math.sign(dx),z+j*Math.sign(dz)])
 }else for(let j=0;j<=Math.min(100,count);j++)coords.push([x+Math.round(dx*j/(count||1)),z+Math.round(dz*j/(count||1))])
 const entries=[],m=town.map
 for(let [a,b] of coords)for(let j=0;j<(tool==='paint'||id(selection)>46&&tool==='put'?1:height);j++){
  const h=y+(tool==='erase'?-j:j)
  if(!valid(a,h,b)||h===0||h>cut)continue
  let k=key(a,h,b),old=m.get(k),i=id(old)
  if(tool==='erase'){if(old)entries.push([k,0])}
  else if(tool==='paint'){if(old)entries.push([k,code(i,rot(old),swatch)])}
  else if(!old||i===5||i>=122&&i<=129||style==='replace')entries.push([k,selection])
 }
 return entries
}
function buildEnd(d){
 if(!d.start||tool==='pan')return
 const [x,y,z]=d.start,m=town.map,k=key(x,y,z)
 if(tool==='put'&&id(selection)>=133){draft(x,y,z);return}
 if(tool==='move'||tool==='copy'){
  if(!source){
   if(!y)return notify('そこは えらべないよ')
   source={k,v:m.get(k)};angle=rot(source.v);notify(items[id(source.v)].name+' の おきばしょを タップ');return
  }
  if(!valid(x,y,z)||!y||y>cut||m.has(k)&&id(m.get(k))!==5)return notify('あいている ばしょを えらんでね')
  commit([...(tool==='move'?[[source.k,0]]:[]),[k,code(id(source.v),angle,tint(source.v))]])
  if(tool==='move')source=null
  return
 }
 if(d.entries?.length)commit(d.entries)
 else notify(tool==='erase'?'いちばん したは のこそう':'あいている ばしょを タップしてね',1250)
}
function walk(u,v){
 let hit=renderer.pick(u,v),m=town.map,p=town.player,g,near=true
 let friend=town.people.slice(1).find(f=>{
  let [a,b]=renderer.screen(f.x,f.y+1,f.z);return Math.abs(a-u)<renderer.unit*.64&&Math.abs(b-v)<renderer.unit
 })
 if(friend)g={k:friend.k,person:friend}
 else if(hit){
  let k=hit.k,[x,y,z]=pos(k),i=id(m.get(k))
  if(i===5)return notify('ここは かわだよ。はしを かけよう！')
  let site=town.sites.find(s=>s.k===k)
  if(!site&&i>=53)site=town.sites.find(s=>places[s.j][2].includes(i)&&distance(s.k,k)<=5)
  if(i===48){
   let [a,b]=turn(0,1,rot(m.get(k)))
   const d=inside?1:-1
   g={k:key(x+d*a,y,z+d*b)};near=false
  }else if(i===113||i===114)g={k,act:'fruit',msg:i===113?'りんご！':'オレンジ！'}
  else if(site)g=site
  else if([47,49,50,51].includes(i)||i>=41&&i<=46||i<=36&&y>=4){
   let door
   for(let [q,val] of m)if(id(val)===48&&distance(q,k)<=13&&(!door||distance(q,k)<distance(door,k)))door=q
   if(door){
    const [ex,ey,ez]=pos(door),[a,b]=turn(0,1,rot(m.get(door)))
    g={k:key(ex-a,ey,ez-b)};near=false
   }else{g={k:k+4096};near=false}
  }else if(walkable(i)||pass(i)){g={k:walkable(i)?k+4096:k};near=false}
  else g=town.rest.find(s=>s.k===k)||town.fun.find(s=>s.k===k)||{k,act:'dance',msg:items[i].name+'！'}
 }
 if(!g)return
 if(friend){friend.wait=6;friend.path=[];friend.goal=null}
 if(!town.send(p,g,near))return notify('とおれる みちが ないよ')
 goalMark={k:g.k,t};follow=true;changed();pluck(7)
}
function resetTouch(){pointers.clear();pinch=drag=null}
function gesture(){
 const [[x,y],[u,v]]=[...pointers.values()]
 return {dist:Math.max(10,Math.hypot(u-x,v-y)),a:Math.atan2(v-y,u-x),u:(x+u)/2,v:(y+v)/2}
}
function pan(a,b,u,v){
 const [x,z]=renderer.plane(a,b,cam.y),[l,r]=renderer.plane(u,v,cam.y)
 cam.x=clamp(cam.x+x-l,0,64);cam.z=clamp(cam.z+z-r,0,64);follow=false
}
view.addEventListener('pointerdown',e=>{
 if(shared())return
 unlock();view.setPointerCapture(e.pointerId)
 const x=e.clientX,y=e.clientY;pointers.set(e.pointerId,[x,y])
 if(pointers.size>=2){drag=null;pinch=gesture();return}
 drag={x,y,u:x,v:y,moved:false,pan:e.button===2||building&&tool==='pan'}
 if(building&&!drag.pan){
  const a=drag.start=editTarget(x,y)
  if(a){
   drag.plane=a[1]+(tool==='erase'||style==='replace'?1:0);drag.first=renderer.plane(x,y,drag.plane)
   if(tool==='erase'||tool==='paint'||tool==='put'&&id(selection)<133)drag.entries=stroke(drag,x,y)
  }
 }
})
view.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId))return
 const x=e.clientX,y=e.clientY;pointers.set(e.pointerId,[x,y])
 if(pinch&&pointers.size>=2){
  const g=gesture()
  pan(pinch.u,pinch.v,g.u,g.v);cam.zoom=clamp(cam.zoom*g.dist/pinch.dist,.36,2.25)
  cam.a-=g.a-pinch.a;renderer.sync(w,h);pinch=g;return
 }
 if(!drag)return
 if(Math.hypot(x-drag.x,y-drag.y)>6)drag.moved=true
 if(drag.moved){
  if(!building||drag.pan)pan(drag.u,drag.v,x,y)
  else if(drag.entries)drag.entries=stroke(drag,x,y)
  else if(tool==='put'&&id(selection)>=133)drag.start=editTarget(x,y)
 }
 drag.u=x;drag.v=y
})
view.addEventListener('pointerup',e=>{
 pointers.delete(e.pointerId)
 if(!pointers.size)pinch=null
 if(!drag)return
 if(!drag.pan){if(building)buildEnd(drag);else if(!drag.moved)walk(e.clientX,e.clientY)}
 drag=null
})
view.addEventListener('pointercancel',resetTouch)
view.addEventListener('wheel',e=>{e.preventDefault();cam.zoom=clamp(cam.zoom*Math.exp(-e.deltaY*.001),.36,2.25);renderer.sync(w,h)},{passive:false})
document.addEventListener('contextmenu',e=>e.preventDefault())
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(b?.dataset.do)onAction(b.dataset.do)
 else if(e.target===$('modal'))close()
})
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
function renderWorld(env){
 const p=town.player,m=town.map,actors=[],ghost=[]
 const [x,y,z]=pos(p.k)
 inside=false
 if(!building)for(let j=y+2;j<32;j++)if(m.has(key(x,j,z))){inside=true;break}
 const limit=building?cut:inside?y:31
 for(let f of town.people){
  const [a,b]=renderer.screen(f.x,f.y+2.24,f.z)
  const hide=f.k<0||f.y>limit+1
  f.label.hidden=hide||f.timer<=0||building||a<0||a>w||b<65||b>h
  if(!f.label.hidden){
   f.label.textContent=f.speak;f.label.style.left=clamp(a,85,w-85)+'px';f.label.style.top=b+'px'
  }
  if(hide)continue
  let anim=f.snack||f.carry||f.action||((env.rain&&!inside)?'rain':'')
  const hop=anim==='dance'?Math.abs(Math.sin(t*6))*.22:0
  renderer.add(actors,actor(f.n,t,f.path.length,f.n===6?paint[town.shirt]:null,anim),f.x,f.y+hop,f.z,f.angle)
  if(f.action!=='seat')renderer.add(actors,[[0,.012,0,.78,.018,.56,'759453',0]],f.x,f.y,f.z)
 }
 if(building){
  let entries=drag?.entries||pending?.entries||[]
  for(let [k,v] of entries.slice(0,1300)){
   let [a,b,c]=pos(k)
   renderer.add(ghost,v?model(v):[[0,.5,0,1.03,1.03,1.03,'ff5843',0]],a+.5,b+.025,c+.5)
  }
 }
 for(let f of puffs){
  let s=t-f.born
  renderer.add(actors,[[0,0,0,.09,.09,.09,f.color,3]],f.x+f.dx*s,f.y+s*f.dy-4*s*s,f.z+f.dz*s,t*4)
 }
 for(let i=puffs.length-1;i>=0;i--)if(t-puffs[i].born>.8)puffs.splice(i,1)
 for(let i=0;i<8;i++){
  const a=28+8*Math.sin(t*.26+i*5),b=33+5*Math.cos(t*.42+i),f=.09*Math.sin(t*15+i)
  for(let s of [-1,1])renderer.add(actors,[[s*.09,f,0,.1,.09,.15,i%2?'fff7af':'f48caf',3]],a,3.9+Math.sin(t*2+i)*.24,b,t+i)
 }
 renderer.render(m,limit,t,env,actors,ghost,building)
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
function photo(){
 renderWorld(light())
 const c=document.createElement('canvas');c.width=view.width;c.height=view.height
 const g=c.getContext('2d');g.drawImage(view,0,0);g.drawImage(fx,0,0)
 panel('まちの しゃしん','camera','<img alt="まちの しゃしん" style="width:100%;height:52vh;object-fit:contain"><div class="row"><a class="primary" download="komorebi.png">しゃしんを ほぞん</a>'+button('close','とじる')+'</div>')
 const url=c.toDataURL('image/png');$('sheet').querySelector('img').src=url;$('sheet').querySelector('a').href=url
}
function frame(now){
 requestAnimationFrame(frame)
 let dt=last?Math.min(.1,(now-last)/1000):0;last=now
 if(shared())return
 t+=dt
 town.tick(dt)
 if(town.events.length){
  let s=town.events.splice(0);notify(s.at(-1));chime();changed();info()
  const p=town.player;burst(p.x,p.y+1.5,p.z,'fff1a0',18)
 }
 if(town.visited.size!==frame.count){frame.count=town.visited.size;info();changed()}
 if(dirty&&t>=saveAt)save()
 if(follow&&!building){
  const p=town.player,f=1-Math.exp(-5*dt)
  cam.x+=(p.x-cam.x)*f;cam.z+=(p.z-cam.z)*f;cam.y+=(p.y+1.1-cam.y)*f
 }
 clock();tune();renderWorld(light())
}
resize()
try{slot=clamp(Number(localStorage.getItem(storage+'slot'))||0,0,2)}catch{}
load(slot);renderWorld(light());show('boot',false);requestAnimationFrame(frame)
