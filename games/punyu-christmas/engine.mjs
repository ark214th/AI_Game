import {around,paintTurn,turn,turning,ripple} from './effects.mjs';
import {unit,out,jump,spring,smooth} from './motion.mjs';
import {atEdge,protectEdges,preventGameScroll,soundBus} from './lifecycle.mjs';
import {fit,W,H,c,canvas,box,oval,txt,ink,red,mint,gold,ivory,S,C,time,t,spark,dot,line,heart,colors,path} from './art.mjs';
const key='punyu-christmas-v1';
export const fresh=()=>({scene:'intro',i:0,wear:0,orders:[],gifts:[],sent:[],seen:[],scores:[],sound:true,invite:[],tree:[],cake:[],globe:[],decor:{},bonus:[],stars:0});
export let save=fresh(), mode='title', v={},dt=0, age=0, modal='',registered={},started=false;
let press=null,tap=null,modalAt=0,uiTime=0,wasDrawing=false,pendingTurn=null;
export const tapped=(x,y,r=38)=>tap&&Math.hypot(tap.x-x,tap.y-y)<r?jump((t-tap.time)/.32):0;
export function chime(notes,spacing=.09,amp=.04){
 notes.forEach((m,i)=>tone(m,.43,amp,i*spacing))
}
let hits=[],pointer=null,fx=[],warning=false,message='',until=0,dirty=true;
try{let raw=localStorage.getItem(key);if(raw){Object.assign(save,JSON.parse(raw));started=true}}catch{warning=true}
export function persist(){
 if(!started)return;
 try{localStorage.setItem(key,JSON.stringify(save));warning=false}catch{warning=true}
}
export function go(name,i=save.i){
 const origin=mode==='title'?[600,433]:mode==='town'||mode==='morning'||mode==='workshop'?[v.x??600,(v.y??477)-64]:[600,408];
 if(wasDrawing)pendingTurn=[mode,name,...origin];else turn(mode,name,...origin);
 const from=mode;
 fx=[];until=0;tap=null;press=null;
 mode=name;v={from};age=0;modal='';drag=null;hits=[];dirty=true;
 if(name!=='title'){started=true;save.scene=name;save.i=i;persist()}
}
export function resume(){go(save.scene)}
export function pause(name='pause'){modal=name;modalAt=uiTime;press=null;drag=null;hits=[];dirty=true}
export function restart(){const sound=save.sound;save=fresh();save.sound=sound;go('intro')}
export function tip(s,n=1.7){message=s;until=t+n;tip.start=t}
export function hit(x,y,w,h,fn){hits.push({x,y,w,h,fn})}
export function region(x,y,r,fn){hit(x-r,y-r,2*r,2*r,fn)}
export function panel(x,y,w,h,f=ivory,r=28){
 box(x,y+8,w,h,r,'#35214940');box(x,y,w,h,r,f,'white',5)
}
export function button(a,x,y,w,fn,co=red,h=71,n=29){
 const id=a+Math.round(x);
 const down=press?.id===id&&press.inside;
 const tapAge=t-(tap?.time??-5);
 const bounce=tap?.id===id?jump(tapAge/.23):0;
 const k=down?.938:1+.038*bounce;
 c.save();c.translate(x,y+(down?5:-2*bounce));c.scale(k,k);c.translate(-x,-y);
 box(x-w/2,y-h/2+7,w,h,h*.46,'#57314a74');
 box(x-w/2,y-h/2,w,h,h*.46,co,'#fff9ea',5);
 box(x-w/2+9,y-h/2+6,w-18,h*.41,h*.24,'#ffffff1b');
 txt(a,x,y-1,n,co===gold||co===ivory?ink:'white',1.1,co===gold||co===ivory?ink:'white',w-22);
 c.restore();
 hits.push({x:x-w/2,y:y-h/2-3,w,h:h+9,fn,id})
}
export function header(s,tag=''){
 const w=Math.min(805,Math.max(394,s.length*32+88));
 panel(600-w/2,22,w,64,'#fff6df',31);txt(s,600,52,31,ink,0,null,w-33);
 if(tag){box(600-137,93,274,44,22,mint,'white',3);txt(tag,600,114,23,'white',0,null,250)}
}
export function hint(s,y=759,w=720){
 box(600-w/2,y-30,w,60,30,'#263053e8','white',3);txt(s,600,y-1,26,'white',0,null,w-24)
}
export function dots(n,max,x,y){
 for(let j=0;j<max;j++){let a=x+(j-(max-1)/2)*38;if(j<n)spark(a,y,17,gold,'#ad6124');else dot(a,y,10,'#cabac3')}
}
export let drag=null;
export function stroke(move,up){drag={move,up}}
const bus=soundBus(()=>new (window.AudioContext||window.webkitAudioContext)());
let step=0,next=0,portrait=false,away=false;
const blocked=()=>portrait||away||document.hidden;
function silence(){
 bus.stop();next=0
}
const song=[76,0,76,79,81,0,79,76,74,0,71,74,76,0,0,0,72,0,72,76,79,0,76,72,71,0,69,71,72,0,0,0,77,0,77,81,84,83,81,79,76,0,79,76,74,0,0,0,72,74,76,79,81,79,76,74,72,0,67,0,72,0,0,0];
export function tone(m,d=.36,a=.06,delay=0){
 const audio=bus.active;
 if(blocked()||!audio||!save.sound||!m)return;
 const st=audio.currentTime+delay;
 for(let j=1;j<=2;j++){
 const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=j*440*2**((m-69)/12);
 g.gain.setValueAtTime(.0001,st);g.gain.exponentialRampToValueAtTime(a/(j*j),st+.015);g.gain.exponentialRampToValueAtTime(.0001,st+d);
 bus.note(o,g,st,st+d+.02)
 }
}
function music(){
 const audio=bus.active;
 if(blocked()||!audio||!save.sound||modal||audio.currentTime<next||mode==='dance'&&v.play)return;
 let night=['stealth','globe','end'].includes(mode);
 let pulse=night?.39:mode==='dance'?.18:.255;
 next=audio.currentTime+pulse;
 tone(song[step],pulse*3,night?.009:.019);
 if(step%4===0)tone([48,48,55,48,53,53,55,48,53,53,48,55,48,55,48,48][step/4],pulse*4,.022);
 step=(step+1)%64
}
export function pop(x,y,n=13,h=false){
 for(let i=0;i<n;i++)fx.push({x,y,dx:(Math.random()-.5)*340,dy:-Math.random()*254-32,k:Math.random()*.42+.53,f:colors[i%7],h});
 if(fx.length>170)fx.splice(0,fx.length-170);
 tone(h?84:79);if(n>16){tone(83,.45,.055,.09);tone(88,.6,.056,.19)}
}
function pos(e){
 const b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]
}
// Cover the margins around the playfield as well, without modifying history.
document.body.addEventListener('touchstart',event=>protectEdges(event,window.innerWidth),{passive:false});
// Stop iOS page bounce while Pointer Events continue to drive holds and drags.
document.body.addEventListener('touchmove',preventGameScroll,{passive:false});
canvas.ondragstart=()=>false;
canvas.onpointerdown=e=>{
 e.preventDefault();
 if(blocked()||(turning()&&!modal)||pointer!==null||dirty||e.isPrimary===false||e.button!==0)return;
 if(e.pointerType==='touch'&&atEdge(e.clientX,window.innerWidth))return;
 pointer=e.pointerId;canvas.setPointerCapture(pointer);
 if(save.sound)bus.start();
 const [x,y]=pos(e);
 for(let j=hits.length-1;j>=0;j--){const o=hits[j];if(x>=o.x&&y>=o.y&&x<=o.x+o.w&&y<=o.y+o.h){
 tap={x,y,time:t,id:o.id};
 if(o.id){press={...o,inside:true};tone(65,.11,.024)}
 else {o.fn(x,y);if(!drag)tone(74,.13,.017)}
 break}}
};
function inside(o,x,y){
 return x>=o.x-12&&x<=o.x+o.w+12&&y>=o.y-12&&y<=o.y+o.h+12
}
canvas.onpointermove=e=>{
 if(pointer!==e.pointerId)return;
 const [x,y]=pos(e);
 if(press)press.inside=inside(press,x,y);
 else drag?.move?.(x,y)
};
function release(e){
 if(pointer!==e.pointerId)return;
 pointer=null;
 const d=drag,o=press,[x,y]=pos(e);
 press=null;drag=null;
 if(o&&inside(o,x,y)&&!blocked()){
  tap={x,y,time:t,id:o.id};
  tone(79,.21,.03);
  o.fn(x,y)
 }else if(d)d.up?.(x,y);
 persist()
}
function cancelPointer(e){
 if(e && pointer!==e.pointerId)return;
 const id=pointer;
 pointer=null;drag=null;press=null;
 if(mode==='craft')v.dist=0;
 v.float=null;v.floating=null;v.pull=0;v.tilt=0;
 if(id!==null&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
 if(id!==null)persist()
}
canvas.onpointerup=release;
canvas.onpointercancel=canvas.onlostpointercapture=cancelPointer;
canvas.oncontextmenu=e=>e.preventDefault();
// Treat cancellation as interruption, never as a completed tap or brush stroke.
function freeze(){
 cancelPointer();silence();persist();
 if(!modal&&(mode==='flight'||mode==='stealth'))pause()
}
function layout(){
 const wasPortrait=portrait;
 portrait=fit();
 if(portrait&&!wasPortrait)freeze()
}
let settle=0;
function resize(){
 cancelPointer();dirty=true;
 layout();
 // Safari can report the previous safe area during the first rotation event.
 clearTimeout(settle);
 settle=setTimeout(layout,250)
}
function leave(){
 away=true;
 clearTimeout(settle);
 freeze()
}
function restore(){
 if(document.hidden)return;
 away=false;last=0;resize();
 // The next deliberate tap resumes audio, subject to the saved mute setting.
}
window.addEventListener('resize',resize);
window.visualViewport?.addEventListener('resize',resize);
window.addEventListener('orientationchange',resize);
window.addEventListener('pagehide',leave);
window.addEventListener('pageshow',restore);
document.addEventListener('visibilitychange',()=>document.hidden?leave():restore());
function returnToLibrary(){
 leave();location.assign('../../')
}
export function soundButton(){
 const x=1140,y=56;dot(x,y,34,ivory,'white',4);txt('♫',x,y-2,36,mint);
 if(!save.sound)line(x-19,y-21,x+19,y+21,red,5);
 region(x,y,42,()=>{save.sound=!save.sound;if(save.sound)bus.start();else silence();persist()})
}
function menu(){
 const x=60,y=55;
 dot(x,y,34,ivory,'white',4);
 for(let i=-1;i<=1;i++)line(x-14,y+i*10,x+14,y+i*10,ink,5);
 region(x,y,43,()=>pause());soundButton();
 if(!modal)return;
 const q=spring((uiTime-modalAt)/.29);
 c.save();c.globalAlpha=unit(q);
 hits=[];box(0,0,W,H,0,'#151b46a6');
 c.translate(0,(1-q)*75);
 panel(270,190,660,modal==='reset'?445:480);
 if(modal==='reset'){
 txt('はじめから あそぶ？',600,273,38);txt('いまの おはなしと さくひんは きえるよ',600,354,26);
 button('やめる',449,505,220,()=>pause(),mint);button('けして はじめる',734,505,284,restart)
 }else{
 txt('ひとやすみ',600,252,37);
 txt(warning?'ほぞんが できないよ':'ここまでの おはなしを ほぞんしたよ',600,313,23);
 button('つづける',600,395,330,()=>pause(''),mint);
 button('タイトルへ',445,509,253,()=>go('title'),gold);
 button('ゲームいちらんへ',600,606,337,returnToLibrary,'#455781',62,26);
 button(save.clear?'あそびばへ':'はじめから',750,509,253,()=>save.clear?go('hub'):pause('reset'),save.clear?mint:'#986784');
 }
 c.restore()
}
let last=0;
function render(now){
 if(blocked()){last=0;requestAnimationFrame(render);return}
 dt=last?Math.min(.05,(now-last)/1000):0;last=now;
 uiTime+=dt;
 if(modal)dt=0;time(t+dt);age+=dt;music();hits=[];dirty=false;

 wasDrawing=true;c.save();registered[mode]();c.restore();wasDrawing=false;
 if(pendingTurn){turn(...pendingTurn);pendingTurn=null;hits=[];return requestAnimationFrame(render)}

 for(let f of fx){f.x+=f.dx*dt;f.y+=f.dy*dt;f.dy+=530*dt;f.k-=dt;
 if(f.k>0){if(f.h)heart(f.x,f.y,f.k*36,red);else spark(f.x,f.y,f.k*18,f.f,'white',f.k*4)}}
 fx=fx.filter(f=>f.k>0);
 if(t<until){
  c.save();c.globalAlpha=smooth((until-t)/.21);
  around(600,157,.82+.18*spring((t-tip.start)/.21),0,()=>hint(message,157,Math.min(850,message.length*29+94)));c.restore()
 }
 if(tap&&t-tap.time<.3&&!modal)ripple(tap.x,tap.y,(t-tap.time)/.3);
 paintTurn();
 if(mode!=='title')menu();
 if(warning&&!modal)txt('ほぞん できません',1022,790,21,red,4);
 requestAnimationFrame(render)
}
export function run(){layout();requestAnimationFrame(render)}
