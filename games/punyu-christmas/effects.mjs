import {c,t,canvas,W,H,pi,S,C,box,glow,oval,dot,line,at,ink,ivory,gold,mint,red,spark,heart,colors,txt,bow} from './art.mjs';
import {unit,mix,smooth,out,spring,jump,arc} from './motion.mjs';

export function around(x,y,k,a,draw){
 at(x,y,k,a,()=>{c.translate(-x,-y);draw()})
}
export function fade(alpha,draw){
 if(alpha<=0)return;
 c.save();c.globalAlpha*=unit(alpha);draw();c.restore()
}
export function gleam(x,y,r,strength=1){
 if(strength<=.01)return;
 fade(strength,()=>{
  glow(x,y,r*1.29,'#ffdd7c');
  at(x,y,r,.28*t,()=>{
   for(let i=0;i<20;i++){
    c.rotate(pi/10);
    c.beginPath();c.moveTo(0,0);c.lineTo(-.109,-1);c.lineTo(.109,-1);
    c.fillStyle=i%2?'#fff5ac3e':'#ffd56238';c.fill()
   }
  });
  for(let i=0;i<14;i++){
   let a=i*2.4+t*.4,d=r*(.54+.17*S(i*7.27+t));
   spark(x+C(a)*d,y+S(a)*d,9+7*S(t*5+i*5),ivory,null,a,4)
  }
 })
}
export function twirl(x,y,r,q,col=gold){
 fade(1-unit(q),()=>{
  dot(x,y,r*out(q),null,col,5*(1-q)+1);
  for(let n=0;n<7;n++){
   let a=n*2*pi/7+q*.7,d=r*out(q);
   spark(x+d*C(a),y+d*S(a),6+8*jump(q),n%2?col:ivory,null,a,4)
  }
 })
}
export function ripple(x,y,q){
 fade(1-q,()=>{
  dot(x,y,12+26*out(q),null,'#fffcdb',5*(1-q)+1);
  for(let d of [-1,1])spark(x+d*(18+17*q),y-23*q,8*jump(q),gold,ivory,q,4)
 })
}
export function praise(x,y,text,seconds){
 const q=unit(seconds/.93),k=spring(seconds/.26);
 if(q>=1||q<0||k<=0)return;
 fade(1-smooth((q-.61)/.39),()=>at(x,y-27*out(q),k,-.055,()=>{
  const w=text.length*31+83;
  box(-w/2,-25,w,60,27,'#98304b54');
  box(-w/2,-31,w,60,27,'#de3b60',ivory,4);
  txt(text,0,-3,29,'white');for(let d of [-1,1])spark(d*(w/2-21),-1,11,gold)
 }))
}
export function confetti(x,y,seconds,spread=1,count=54){
 if(seconds<0||seconds>=1.65)return;
 for(let i=0;i<count;i++){
  const q=seconds-(i%6)*.033;
  if(q<=0)continue;
  let a=i*2.4,v=110+190*(.5+.5*C(43*i)),d=v*spread;
  const u=x+S(a)*d*2.3*q,w=y-(v+150+130*C(a))*q+350*q*q;
  fade(1-smooth((q-.94)/.5),()=>at(u,w,.65+.36*S(i*12),a+q*6,()=>{
   if(i%5===0)spark(0,0,18,gold,ivory);
   else if(i%7===0)heart(0,0,24,red);
   else box(-6,-11,12,22,3,colors[i%7])
  }))
 }
}
export function trailStar(a,b,q,h=108,r=18){
 for(let j=6;j>=0;j--){
  let v=q-j*.033;if(v<0||v>1)continue;
  const [x,y]=arc(...a,...b,h,v);
  if(j===0){glow(x,y,r*2);spark(x,y,r,gold,ivory,v*4)}
  else spark(x,y,(7-j)*r*.094,j%2?ivory:gold,null,q,4)
 }
}

// Keep one reusable, logical-resolution copy, never a chain of canvas snapshots.
let sheet,change;
export function turn(from,to,x=600,y=410){
 sheet??=document.createElement('canvas');
 if(!change){sheet.width=W;sheet.height=H}
 const b=sheet.getContext('2d');
 b.drawImage(canvas,0,0,W,H);
 const small=['craft','decorate','wrap','card','plan','invite','cake','tree'];
 const direction=['town','hub','workshop','morning','title'].includes(to)?-1:1;
 const local=small.includes(from)&&small.includes(to);
 change={start:t,local,direction,x,y,duration:local?.28:.46};
}
export function turning(){
 return change&&t-change.start<(change.local?.1:.19)
}
export function paintTurn(){
 if(!change)return;
 const {start,local,direction,x,y,duration}=change,q=unit((t-start)/duration);
 if(q===1){change=null;return}
 c.save();
 if(local){
  c.globalAlpha=1-smooth(q);
  c.drawImage(sheet,-direction*67*smooth(q),0,W,H);
 }else{
  const k=smooth(q),r=Math.hypot(Math.max(W-x,x),Math.max(H-y,y))*k+1;
  c.beginPath();c.rect(-5,-5,W+10,H+10);c.moveTo(x+r,y);c.arc(x,y,r,0,2*pi);
  c.clip('evenodd');
  around(x,y,1+.06*k,0,()=>c.drawImage(sheet,0,0,W,H));
  c.restore();c.save();
  fade(jump(q),()=>{
   dot(x,y,r,null,'#fff4c25c',44);dot(x,y,r,null,ivory,13);dot(x,y,r+7,null,gold,4);
   for(let j=0;j<34;j++){
    let a=j*.1848+q*.21,u=x+r*C(a),v=y+r*S(a);
    spark(u,v,9+10*(.5+.5*S(j*43)),j%3?ivory:gold,null,q*2,4)
   }
  })
 }
 c.restore()
}
