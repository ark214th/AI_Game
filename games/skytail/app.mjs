import {Run,level,newSave,need,rank,perks,prices,wardrobe,goals,zones,zone,order,claim,dress,buy,settle} from './core.mjs'
import {View} from './scene.mjs'
import {audio,sound,music} from './audio.mjs'
import {icon} from './icons.mjs'
const $=id=>document.getElementById(id)
const key='skytail:post:v1',s=newSave()
let noSave=false
try{Object.assign(s,JSON.parse(localStorage.getItem(key)||'{}'))}catch{noSave=true}
function save(){
  try{localStorage.setItem(key,JSON.stringify(s))}
  catch{if(!noSave)toast('記録を保存できません。この画面で遊べます');noSave=true}
}
const today=()=>{const d=new Date();return ''+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')}
const fmt=n=>n.toLocaleString('ja-JP')
const percent=(n,d)=>Math.min(100,n*100/d)+'%'
const bar=(n,d)=>'<span class="bar"><i style="width:'+percent(n,d)+'"></i></span>'
const btn=(a,label,yellow=false,disabled=false,cls='')=>'<button data-action="'+a+'" class="'+(yellow?'yellow ':'')+cls+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const actions=(...buttons)=>'<div class="actions">'+buttons.join('')+'</div>'
const price=n=>icon('coin')+fmt(n)
const own=()=>'<span class="wallet">'+price(s.cash)+'</span>'
const row=(k,title,sub='',extra='',cls='')=>'<div class="row '+cls+'">'+(k.startsWith('<')?k:icon(k))+'<div class="txt">'+title+'<small>'+sub+'</small></div>'+extra+'</div>'
const pop=el=>{el.classList.remove('pop');void el.offsetHeight;el.classList.add('pop')}
let state='home',view,r,mode='',returnTo='home',selected=s.look
let prev=0,hold=0,tip=0,toastID=0,slow=0,slowFrames=0
const dummy=new Run(newSave(),2)
for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon)
for(let j=0;j<17;j++){
  const el=document.createElement('span')
  el.style.cssText='width:'+(1.4+j%4*.6)+'vmin;aspect-ratio:.65;left:'+(9+j*37%87)+'%;top:'+(11+j*29%78)+'%;animation-delay:-'+j*.73+'s'
  $('glints').append(el)
}
function toast(t){
  $('toast').textContent=t;$('toast').hidden=false;pop($('toast'))
  clearTimeout(toastID);toastID=setTimeout(()=>$('toast').hidden=true,1850)
}
function refresh(){
  const lv=level(s.xp)
  $('cash').textContent=fmt(s.cash);$('level').textContent='ソラ  Lv.'+lv
  $('xp').style.width=lv===50?'100%':percent(s.xp-need(lv),need(lv+1)-need(lv))
  $('meters').textContent=fmt(s.best)
  document.querySelector('[data-action="sound"]').innerHTML=icon(s.sound?'sound':'mute')
  document.querySelector('#dock [data-action="perks"]').classList.toggle('dot',s.up.some(n=>prices[n]<=s.cash))
  document.querySelector('#dock [data-action="orders"]').classList.toggle('dot',[0,1,2].some(i=>order(s,i).done))
}
function show(page){
  state=page
  $('home').hidden=page!=='home'
  $('hud').hidden=!['run','crash','count','pause'].includes(page)
  $('overlay').hidden=true;$('toast').hidden=true
  $('overlay').className=$('stage').className=''
  hold=0;prev=performance.now();pointer=null
  if(page==='home')refresh()
}
function panel(title,html,cash=false,back='back',keep=false){
  const node=$('panel'),scroll=keep?node.scrollTop:0
  node.innerHTML='<header><b>'+title+'</b><span class="spacer"></span>'+(cash?own():'')+
    (back?'<button class="round" aria-label="閉じる" data-action="'+back+'">'+icon('close')+'</button>':'')+'</header>'+html
  $('overlay').hidden=false;node.scrollTop=scroll
  if(!keep)pop(node)
}
function progress(){
  const lv=level(s.xp),a=need(lv),b=need(lv+1),n=goals.find(([l])=>l>lv)
  return '<b>'+rank(lv)+'　ソラ Lv.'+lv+'</b>'+bar(lv===50?b-a:s.xp-a,b-a)+
   '<small>'+(lv===50?'最高レベル！':'あと '+fmt(b-s.xp)+' XP でレベルアップ')+'</small>'+
   (n?'<p>Lv.'+n[0]+' で '+n[1]+'</p>':'')
}
function summary(){
  panel('配達手帳',progress()+'<div class="pills"><b>'+icon('cup')+fmt(s.best)+' m</b><b>'+icon('mail')+fmt(s.letters)+' 通</b></div>'+
    '<p>'+fmt(s.runs)+' 回走ったよ　合計 '+fmt(s.total)+' m</p>'+
    '<p>ギリギリ回避 '+fmt(s.perfect)+' 回　最高 '+fmt(s.chain)+' 連続</p>'+
    goals.map(([l,t])=>row(l<=level(s.xp)?'bolt':'wing','Lv.'+l+'　'+t,l<=level(s.xp)?'達成！':'')).join(''))
}
function perksPage(keep=false){
  panel('ソラの育成',progress()+perks.map(([title,k,info,desc],i)=>{
    const n=s.up[i],p=prices[n]
    return row(k,title+'　<strong>Lv.'+n+'</strong>',desc+'<br>'+info(n)+(p?' → '+info(n+1):''),btn('buy-'+i,p?price(p):'MAX',true,!p||p>s.cash))
  }).join('')+'<small>強化は通常のランでずっと有効です</small>'+actions(btn('back','もどる'),btn('start','スタート',true)),true,'back',keep)
}
function outfits(keep=false){
  if(!init())return
  view.setLook(selected)
  $('stage').className=$('overlay').className='preview';$('home').hidden=true
  panel('きせかえ',wardrobe.map(([name,l,c,m,j],i)=>{
    const owned=s.owned.includes(i),locked=level(s.xp)<l,wear=s.look===i,chosen=selected===i
    const label=wear&&chosen?'着用中':!chosen?'ためす':owned?'着る':locked?'Lv.'+l:price(c)
    const colors=[m,j].map(v=>'#'+v.toString(16).padStart(6,'0'))
    const mark='<i class="swatch" style="background:linear-gradient(135deg,'+colors[0]+' 50%,'+colors[1]+' 50%)"></i>'
    return row(mark,name,owned?wear?'着用中':'持っている':'Lv.'+l+' ／ '+fmt(c)+' 枚',btn('look-'+i,label,chosen,chosen&&(wear||!owned&&(locked||s.cash<c))),chosen?'focus':'')
  }).join('')+'<small>着たときの見た目だけが変わります</small>',true,'back',keep)
}
function jobs(keep=false){
  panel('おしごと', '<p>何回かに分けて達成してもOK！</p>'+[0,1,2].map(i=>{
    const o=order(s,i)
    return row(['wing','mail','bolt'][i],o.label+'　'+o.number,bar(o.now,o.goal)+fmt(o.now)+' / '+fmt(o.goal)+' '+o.unit,btn('claim-'+i,o.done?'受けとる':price(o.reward),true,!o.done))
  }).join('')+'<small>達成するたびに次のおしごとが届きます</small>'+actions(btn('back','もどる'),btn('start','スタート',true)),true,'back',keep)
}
function daily(){
  const day=today(),prize=s.bonus===day
  panel('今日の挑戦','<h2>'+icon('cup')+' '+Number(day.slice(4,6))+'月'+Number(day.slice(-2))+'日の航路</h2>'+
  '<div class="result">'+fmt(s.daily===day?s.record:0)+' <small>m</small></div><small>今日のベスト</small>'+
  '<p>毎日ちがうコースに、初期の能力で挑戦。<br>今日は何度でも同じ配置で走れます。</p>'+
  row('coin',prize?'今日のボーナス獲得済み！':'500 m で追加の 150 枚！','ボーナスは１日１回。経験値とコインは毎回もらえます')+actions(btn('challenge','挑戦する',true)))
}
function help(){
  panel('あそびかた','<h2>手紙を集めて、空へ飛ぼう！</h2>'+
  row('mail','３通集めると無敵で飛行','左右に動いて金の輪をくぐろう。連続で取るとボーナス！')+
  row('<div class="pic">'+icon('up').replace('ic up','ic up left')+'</div>','左右にスワイプで木箱をよける','１回で１レーン。空中でも移動できます')+
  row('up','上スワイプかタップで赤い柵を飛ぶ','通常ランは Lv.3 から二段ジャンプもできます')+
  row('<div class="pic down">'+icon('up')+'</div>','下スワイプで紫のゲートをくぐる','ジャンプ中は急降下してスライディング')+
  row('bolt','ギリギリ回避でボーナス','当たる直前に飛ぶ・くぐる・木箱をよけると追加で２〜５枚。ぶつかるまで連続ボーナスが続きます')+
  row('shield','青い盾は衝突を１回防ぐ','重ねて取ると８枚。金貨２枚の印は６秒間、地上のコインが２倍。大きな宝石は12枚！')+
  row('wing','緑のジャンプ台に乗ろう','空中の宝石は１個３枚。動く木箱はコインの列へ。長い門は入口の直前で下スワイプ！')+
  row('mag','磁石でコインを引きよせる','コインでソラの能力を強化しよう')+
  '<small>キーボードは矢印キー・WASD、Space でジャンプ、Esc で一時停止。記録はこのブラウザに保存されます。</small>'+
  actions(btn('back','もどる'),btn('lesson','練習から走る',true)))
}
function pause(){
  if(state!=='run'&&state!=='count'&&state!=='pause')return
  show('pause');$('message').hidden=true
  panel('ひと休み','<h2>'+zones[zone(r.d)]+'　'+Math.floor(r.d)+' m</h2><p>左右でよける　↑ ジャンプ　↓ くぐる</p><small>手紙３通で空を飛べます</small>'+
   actions(btn('sound',icon(s.sound?'sound':'mute')+' 音'),btn('resume','つづける',true))+actions(btn('finish','ここまでの報酬を受け取る')),false,'resume')
}
function result(){
  show('result')
  const {old,lv,d,best,cash,xp,bonus,mail}=r.paid
  const advice={X:'木箱は左右にスワイプしてよけよう',S:'紫のゲートは下スワイプでくぐろう',J:'赤い柵の少し手前でタップして飛ぼう'}
  const gained=goals.filter(([l])=>old<l&&l<=lv)
  const prompt=lv>old?'レベルアップ！　Lv.'+old+' → '+lv:best?'ベスト更新！':r.daily?'今日の挑戦':'ランの記録'
  panel(prompt,'<div class="result">'+fmt(d)+' <small>m</small></div>'+
   '<small>'+(r.daily?'今日の':'')+'ベスト '+fmt(r.daily?s.record:s.best)+' m</small>'+
   '<div class="pills"><b>'+icon('mail')+r.letters+' 通</b><b>'+icon('coin')+'+'+fmt(cash)+'</b><b>+'+fmt(xp)+' XP</b></div>'+
   '<small>コース '+r.coins+' 枚　手紙 '+mail+' 枚'+(r.maxChain?'　ギリギリ ×'+r.maxChain:'')+(bonus?'　挑戦 +150 枚！':'')+'</small>'+
   bar(lv===50?1:s.xp-need(lv),lv===50?1:need(lv+1)-need(lv))+
   '<small>ソラ Lv.'+lv+(lv<50?'　次まで '+fmt(need(lv+1)-s.xp)+' XP':'')+'</small>'+
   (gained.length?'<p class="note">'+gained.map(v=>v[1]).join(' ／ ')+' 解放！</p>':'')+
   (d<1350?'<small>次の見どころ　'+[[225,'ジャンプ台'],[450,'動く木箱'],[900,'長い門'],[1350,'３連続アクション']].find(([m])=>d<m).join(' m 〜 ')+'</small>':'')+
   (r.dead?'<p>'+advice[r.cause]+'</p>':'')+
   actions(btn('home','ホーム'),btn('retry','もう一度 '+icon('go'),true))+
   actions(btn('perks','育成',false,false,s.up.some(n=>prices[n]<=s.cash)?'dot':''),btn('orders','おしごと',false,false,[0,1,2].some(i=>order(s,i).done)?'dot':'')),true,'home')
}
function init(){
  if(view)return true
  try{
    view=new View($('game'),$('sky'),$('fx'));view.setLook(s.look)
    setTimeout(()=>view.warm(),1100);return true
  }catch(err){
    console.error(err);toast('3Dを表示できません。WebGL 2 対応のブラウザで開いてください');return false
  }
}
function start(daily='',lesson=false){
  if(!init())return
  view.setLook(s.look);view.sparks=[];view.streaks=[]
  r=new Run(s,daily?Number(daily):Math.random()*4294967296,daily,!daily&&(lesson||!s.taught))
  show('run');mode='';tip=0;slow=slowFrames=0
  $('message').hidden=$('hint').hidden=true
  $('flash').className='';hud();sound('start')
  if(!r.guide)message(daily?'今日の挑戦':'手紙３通で空へ！',1.35)
}
function end(){
  settle(s,r);save();sound(r.paid.lv>r.paid.old||r.paid.best?'win':'done');result()
}
let pointer=null
function respond(a){
  if(a==='sound'){
    s.sound=!s.sound;audio(s.sound);sound('tap');save();refresh()
    if(state==='pause')pause()
    return
  }
  if(s.sound)audio(true)
  sound('tap')
  if(a==='home'){mode='';show('home');return}
  if(a==='back'){mode='';returnTo==='result'?result():show('home');return}
  if(a==='start'||a==='lesson'||a==='challenge'||a==='retry'){
    start(a==='challenge'?today():a==='retry'?r.daily:'',a==='lesson');return
  }
  if(a==='pause'){pause();return}
  if(a==='resume'){
    show('count');hold=1.55;$('hint').hidden=true;message('３',2);return
  }
  if(a==='finish'){end();return}
  if(a.includes('-')){
    const [action,id]=a.split('-'),n=Number(id)
    if(action==='buy'&&buy(s,n)){save();perksPage(true);sound('win');toast(perks[n][0]+' Lv.'+s.up[n]+'！')}
    if(action==='claim'&&claim(s,n)){save();jobs(true);sound('win');toast('コイン +'+(order(s,n).reward-15)+' 枚！')}
    if(action==='look'){
      if(selected===n&&dress(s,n)){save();sound('win');toast(wardrobe[n][0]+' を着たよ！')}
      selected=n;outfits(true)
    }
    return
  }
  returnTo=state;mode=a;selected=s.look;
  ({perks:perksPage,orders:jobs,profile:summary,daily,help,style:outfits})[a]?.()
}
document.addEventListener('click',e=>{
  const a=e.target.closest('button')?.dataset.action
  if(a)respond(a)
})
function message(str,n=1){
  $('message').textContent=str;$('message').hidden=false;pop($('message'));tip=n
}
function flash(){
  const el=$('flash');el.className='';void el.offsetHeight;el.className='hit'
}
function events(){
  for(const {k,o} of r.events){
    if(k==='trained'){s.taught=true;save();message('手紙を３通集めよう！',1.4);continue}
    if(k==='clear')continue
    sound(k)
    if(['hurt','land','double','coin','ring','star','letter','launch','mag'].includes(k))view.burst(k,o,r)
    if(k==='hurt'){
      flash()
      if(!r.dead)message('あと '+r.hp+' ハート',.76)
    }
    if(k==='perfect')message('ギリギリ！ ×'+r.chain+'　+'+Math.min(5,r.chain+1),.62)
    if(k==='letter'&&r.charge)message('手紙 '+r.charge+' / 3',.78)
    if(k==='launch')message('空へ！　金の輪をねらおう',1.08)
    if(k==='ring')message(r.combo+' 連続　+'+Math.min(10,r.combo+2),.55)
    const notes={guard:'盾を装備！',saved:'盾でガード！',rich:'コイン２倍！',gem:'宝石 ＋12',pad:'大ジャンプ！'}
    if(notes[k]){message(k==='guard'&&o?.duplicate?'盾のボーナス ＋8':notes[k],.79);sound(k==='pad'?'jump':'letter')}
    if(k==='ruby')sound('star')
    if(k==='mag')message('コイン磁石！',.84)
  }
  r.events.length=0
}
function set(id,html){if($(id).data!==html){$(id).innerHTML=html;$(id).data=html}}
function hud(){
  const d=Math.floor(r.d)
  set('distanceN',fmt(d));set('money',fmt(r.coins));set('zone',(r.daily?'挑戦・':'')+zones[zone(d)])
  set('hearts',icon('heart').repeat(r.hp)+(r.inv||r.guard?icon('shield'):''))
  set('post',icon('mail').repeat(r.charge)+icon('mail').replace('ic mail','ic mail empty').repeat(3-r.charge))
  set('power',(r.rich&&!r.flight?'<span>×2 '+Math.ceil(r.rich)+'秒</span>':'')+(r.flight?'<span>'+icon('wing')+Math.ceil(r.flight)+' 秒</span>':r.mag?'<span>'+icon('mag')+Math.ceil(r.mag)+' 秒</span>':''))
  const hint=r.hint
  $('hint').hidden=!hint
  if(hint)set('hint','<i class="'+hint+'">'+icon('up')+'</i>'+({up:'上スワイプかタップでジャンプ',down:'下スワイプでくぐろう',left:'左スワイプでよけよう'})[hint])
}
function act(a){
  if(state==='run')r.act(a)
}
$('stage').addEventListener('pointerdown',e=>{
  if(!e.isPrimary||state!=='run')return
  pointer={x:e.clientX,y:e.clientY,id:e.pointerId,t:performance.now()}
  $('stage').setPointerCapture(e.pointerId)
})
function swipe(e){
  if(!pointer||pointer.id!==e.pointerId)return
  const x=e.clientX-pointer.x,y=e.clientY-pointer.y
  if(Math.max(Math.abs(x),Math.abs(y))>Math.min(31,Math.max(15,innerWidth*.029))){
    act(Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down'));pointer=null
  }
}
window.addEventListener('pointermove',swipe)
window.addEventListener('pointerup',e=>{
  swipe(e)
  if(pointer?.id===e.pointerId){
    if(performance.now()-pointer.t<370)act('up')
    pointer=null
  }
})
window.addEventListener('pointercancel',()=>pointer=null)
window.addEventListener('keydown',e=>{
  if(e.repeat)return
  if(e.key==='Escape'||e.key==='p'){
    if(state==='pause')respond('resume')
    else if(state==='run'||state==='count')pause()
    else if(mode)respond('back')
    else if(state==='result')respond('home')
    return
  }
  const a={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right',' ':'up'}[e.key]
  if(a&&state==='run'){e.preventDefault();act(a)}
  else if((e.key==='Enter'||e.key===' ')&&!mode&&e.target===document.body&&['home','result'].includes(state)){
    e.preventDefault();respond(state==='home'?'start':'retry')
  }
})
window.addEventListener('resize',()=>{view?.resize();if(view&&r&&['result','pause'].includes(state))view.draw(r,0)})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(state==='run'||state==='count')pause();audio(false)}
 else {prev=performance.now();if(s.sound)audio(true)}
})
window.addEventListener('pagehide',()=>{if(state==='run'||state==='count')pause()})
document.addEventListener('contextmenu',e=>e.preventDefault())
for(const k of ['gesturestart','gesturechange','gestureend'])document.addEventListener(k,e=>e.preventDefault(),{passive:false})

function frame(now){
  requestAnimationFrame(frame)
  const delta=(now-prev)/1000;prev=now;const dt=Math.min(.069,Math.max(0,delta))
  if(mode==='style'&&view){
    dummy.d+=dt*1.55;view.draw(dummy,dt,true);return
  }
  if(state==='crash'){
    hold-=dt;view.draw(r,dt)
    if(hold<=0)end()
    return
  }
  if(state==='count'){
    hold-=dt;$('message').textContent=Math.max(1,Math.ceil(hold/.52))
    if(hold<=0){state='run';message('GO!',.38)}return
  }
  if(state!=='run')return
  if(document.hidden){pause();return}
  if(++slowFrames<100)slow+=delta>.03?1:0
  else{
    if(slow>46&&view.quality>.72){view.quality*=.82;view.resize()}
    slow=slowFrames=0
  }
  const old=zone(r.d)
  for(let left=dt;left>.000001;left-=1/100)r.tick(Math.min(.01,left))
  if(tip>0){tip-=dt;if(tip<=0)$('message').hidden=true}
  const upcoming=r.objects.find(o=>o.feature&&o.d-r.d>0&&o.d-r.d<r.v*1.48)
  if(upcoming&&!r.flight&&r.warned!==upcoming.d){
    const note={spring:'緑の台で大ジャンプ！',cart:'動く木箱！ コインの道へ',tunnel:'長い門！ 直前で下へ',relay:'飛ぶ → くぐる → 飛ぶ'}[upcoming.feature]
    if(note)message(note,1.04)
    r.warned=upcoming.d
  }
  if(zone(r.d)!==old)message(zones[zone(r.d)]+' へ！')
  music(r,zone(r.d));events();hud();view.draw(r,dt)
  if(r.dead){state='crash';hold=.52}
}
refresh();requestAnimationFrame(frame)
if(noSave)toast('記録を読み込めませんでした')
