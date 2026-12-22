import {N,L,key,pos,id,step,pass,canStand} from './world.mjs?v=224'
const approach=(v,target,rate)=>v+(target-v)*rate
export function jump(p){
 if(p.air||p.action==='sleep'||p.action==='seat')return false
 p.air=.01;p.vy=7.8;p.squash=.15
 return true
}
export function controls(p,m,dx,dz,dt){
 const mag=Math.min(1,Math.hypot(dx,dz)),speed=mag<.1?0:mag<.65?mag*4.1:2.65+(mag-.65)*8.4
 const ease=1-Math.exp(-dt*(speed?13:21))
 p.vx=approach(p.vx||0,mag?dx*speed/mag:0,ease)
 p.vz=approach(p.vz||0,mag?dz*speed/mag:0,ease)
 p.speed=Math.hypot(p.vx,p.vz)
 if(p.speed<.05)p.speed=p.vx=p.vz=0
 if(p.speed&&['sleep','seat'].includes(p.action)){
  let [x,y,z]=pos(p.k);p.x=x+.5;p.z=z+.5;p.y=y
 }
 if(p.speed){
  p.action='';p.timer=0;p.wait=0
  let delta=Math.atan2(p.vx,p.vz)-p.angle
  delta=Math.atan2(Math.sin(delta),Math.cos(delta))
  p.angle+=delta*(1-Math.exp(-dt*17))
  p.lean=approach(p.lean||0,Math.max(-1,Math.min(1,delta))*.1,ease)
 }else p.lean=(p.lean||0)*(1-ease)
 const prevAir=p.air||0
 p.squash=Math.max(0,(p.squash||0)-dt)
 if(prevAir){
  p.vy-=dt*22;p.air=Math.max(0,p.air+dt*p.vy)
  const [x,y,z]=pos(p.k)
  if(!pass(id(m.get(key(x,y+2,z))))&&p.air>.14){p.air=.14;p.vy=0}
  if(!p.air)p.squash=.16
 }
 if(!p.speed)return {land:prevAir&&!p.air}
 function move(axis,by){
  if(!by)return
  const a=axis==='x'?p.x+by:p.x,b=axis==='z'?p.z+by:p.z
  if(a<.25||b<.25||a>N-.25||b>N-.25)return
  const y=p.k>>16
  // Probe the leading edge, sliding along walls instead of stopping diagonally.
  const probe=(x,z)=>{
   x=Math.floor(x);z=Math.floor(z)
   for(let h of [y,y+1,y-1]){
    if(!canStand(m,x,h,z))continue
    if(h>y&&!pass(id(m.get(key(p.x|0,y+2,p.z|0)))))continue
    if(h<y&&!pass(id(m.get(key(x,y+1,z)))))continue
    return h
   }
   return -1
  }
  const edge=Math.sign(by)*.23
  for(let j of [-.19,.19])if(probe(a+(axis==='x'?edge:j),b+(axis==='z'?edge:j))<0)return
  let h=probe(a,b);if(h<0)return
  p[axis]+=by;p.k=key(a|0,h,b|0)
 }
 const x0=p.x,z0=p.z
 for(let n=Math.ceil(dt*40);n>0;n--){
  const slice=Math.min(.025,dt);move('x',p.vx*slice);move('z',p.vz*slice);dt-=slice
 }
 const dist=Math.hypot(p.x-x0,p.z-z0)
 if(dist<.0001)p.speed=0
 p.y=approach(p.y,(p.k>>16)-1+step(id(m.get(p.k-L))),ease)
 const before=p.stride||0;p.stride=before+dist*3.7
 return {land:prevAir&&!p.air,foot:!p.air&&Math.floor(before/Math.PI)!==Math.floor(p.stride/Math.PI)}
}
