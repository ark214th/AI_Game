import {N,L,key,pos,id,rot,tint,code,valid,plan,turn,isRoof,walkable} from './world.mjs?v=225'
export const small=i=>[60,61,63,74,75,76,80,81,82,83,88,110].includes(i)
export const tables=i=>[54,84,73].includes(i)
export const decor=i=>i>=53&&i<=92||i>=144
const natural=i=>i>=122&&i<=129
const floorTool=i=>[5,6,7,8].includes(i)
export const walls=i=>i>0&&i<=36&&i!==5||i===40||i===47||i===48||i===51
export function room(m,k){
 let [x,y,z]=pos(k)
 if(y<1||id(m.get(k))===48)return null
 // A projecting eave outside a door should not open the roof.
 if([1,-1,N,-N].some(d=>id(m.get(k+d))===48)&&[1,6,7,8].includes(id(m.get(k-L))))return null
 let roof=false
 for(let j=y+2;j<32;j++){
  const i=id(m.get(key(x,j,z)))
  if(isRoof(i)||walls(i)){roof=true;break}
 }
 if(!roof)return null
 // Follow the lower or upper landing through a stairwell.
 const under=m.get(k-L)
 if(id(under)===38){
  const [dx,dz]=turn(0,1,rot(under))
  let a=x,b=z,h=y-1
  while(h>0&&id(m.get(key(a,h,b)))===38){a+=dx;b+=dz;h--}
  if(y-h<=4){x=a;z=b;y=h+1}
 }
 // Find the wall along each axis. Interior decoration never changes the floor.
 const edge=(a,b)=>{
  for(let l=1;l<=28;l++){
   const u=x+a*l,v=z+b*l
   if(!valid(u,y,v)||walls(id(m.get(key(u,y,v)))))return a?u:v
   const floor=key(u,y-1,v)
   if(!m.get(floor)&&![1,2,3].some(n=>id(m.get(floor-n*L))===38))return a?u:v
  }
  return (a?x:z)+(a||b)*28
 }
 return {left:edge(-1,0),right:edge(1,0),back:edge(0,-1),front:edge(0,1),y}
}
// Use the same side mask for scene invalidation and for the cutaway itself.
export function nearSides(angle){
 const c=Math.cos(angle),s=Math.sin(angle)
 return (c>.08?1:c<-.08?2:0)|(s>.15?4:s<-.15?8:0)
}
export function roomLayer(r,x,y,z,sides){
 if(!r||y<r.y||x<r.left-1||x>r.right+1||z<r.back-1||z>r.front+1)return 'solid'
 if(y>=r.y+3)return 'roof'
 if(x<r.left||x>r.right||z<r.back||z>r.front)return 'solid'
 return (sides&1&&z===r.front)||(sides&2&&z===r.back)||(sides&4&&x===r.right)||(sides&8&&x===r.left)?'near':'solid'
}
export function blueprint(m,v,x,y,z){
 const changes=new Map(),parts=plan(id(v),rot(v),tint(v))
 const high=Math.max(...parts.map(p=>p[1]))
 let overwrite=false
 for(let [u,h,w] of parts){
  if(!valid(x+u,y+h,z+w)||y+h<1)return null
  if(h!==-1)continue
  const k=key(x+u,y-1,z+w)
  for(let j=1;j<=Math.max(2,high);j++){
   const old=m.get(k+j*L)
   if(old){changes.set(k+j*L,0);if(!natural(id(old)))overwrite=true}
  }
  for(let below=k-L;below>=L&&!m.has(below);below-=L)changes.set(below,2)
 }
 for(let [u,h,w,i] of parts){
  const k=key(x+u,y+h,z+w)
  if(m.has(k)&&h!==-1&&!natural(id(m.get(k))))overwrite=true
  changes.set(k,i)
 }
 return {entries:[...changes],origin:[x,y,z],overwrite}
}
export function snap(m,hit,v,replace=false,auto=true){
 if(!hit)return
 const [x,y,z]=pos(hit.k),i=id(v),o=id(m.get(hit.k)),[a,b,c]=hit.n
 let X=x,Y=y,Z=z,R=rot(v)
 const mount=[61,62,144].includes(i)&&walls(o)&&!b
 if(auto&&!replace&&i===45&&slope(o)){
  // The closer slope can hide the last gap. Either edge can target it.
  const r=rot(m.get(hit.k)),[dx,dz]=turn(0,-1,r)
  if(ridgeAxis(m,x+dx,y,z+dz)===r%2)return [x+dx,y,z+dz,v]
 }
 if(!replace&&structural(i)&&(o===47||o===48)){
  // Window trim is thin and a door spans two cells. Aim anywhere on the frame.
  Y+=o===48?2:1
 }else if(mount){
  X+=a;Z+=c;R=c===1?0:c===-1?2:a===1?1:3
 }else if(small(i)&&tables(o))Y++
 else if(!replace&&!natural(o)&&o!==5&&!(floorTool(i)&&b)){
  X+=a;Z+=c;Y+=b
 }
 if(!valid(X,Y,Z)||Y===0)return
 if(auto&&!replace&&!mount)R=facing(m,X,Y,Z,v)
 return [X,Y,Z,code(i,R,tint(v))]
}
export function stroke(m,start,dx,dz,erase=false,replace=false,cut=31,rect=false){
 const [x,y,z,v]=start,steps=Math.max(Math.abs(dx),Math.abs(dz)),entries=new Map()
 const put=(X,Z)=>{
  if(!valid(X,y,Z)||y<1||y>cut)return
  const k=key(X,y,Z),o=id(m.get(k))
  if(!erase&&id(m.get(k-L))===48)return
  if(!erase&&id(v)===48&&(y+1>cut||y>=31||m.has(k+L)))return
  if(erase){if(o)entries.set(k,0)}
  else if(!o||o===5||replace||natural(o)||floorTool(id(v))&&walkable(o))entries.set(k,v)
 }
 if(rect)for(let i=0;i<=Math.abs(dx);i++)for(let j=0;j<=Math.abs(dz);j++)put(x+i*Math.sign(dx),z+j*Math.sign(dz))
 else for(let j=0;j<=steps;j++)put(x+Math.round(dx*j/(steps||1)),z+Math.round(dz*j/(steps||1)))
 return [...entries]
}
// Handles stretch an existing selection. Only remove cells belonging to it.
export function stretch(m,base,axis,steps,cut=31){
 const entries=new Map()
 for(let [k,v] of base){
  let p=pos(k)
  if(axis===1&&steps<0){
   for(let j=0;j>steps&&p[1]+j>0;j--){
    const q=k+j*L
    if(m.get(q)!==v)break
    entries.set(q,0)
   }
  }else for(let j=1;j<=Math.abs(steps);j++){
   p[axis]+=Math.sign(steps)
   if(!valid(...p)||p[1]>cut)break
   let q=key(...p),o=id(m.get(q))
   if(id(m.get(q-L))===48||o&&!natural(o)&&o!==5&&o!==id(v))break
   if(o!==id(v))entries.set(q,v)
  }
 }
 return [...entries]
}
export function repaintRoom(m,r,v,floor){
 const entries=[]
 if(!r)return entries
 for(let x=r.left;x<=r.right;x++)for(let z=r.back;z<=r.front;z++){
  const edge=x===r.left||x===r.right||z===r.back||z===r.front
  if(!valid(x,r.y,z)||edge===floor)continue
  for(let h=floor?-1:0;h<=(floor?-1:2);h++){
   const k=key(x,r.y+h,z),o=id(m.get(k))
   if(o>0&&o<=36&&o!==5)entries.push([k,v])
  }
 }
 return entries
}

// Search actual landings rather than mistaking a roof or wall under the camera for the floor.
export function roomAtView(m,cam){
 let best=null,score=Infinity
 const cx=Math.floor(cam.x),cz=Math.floor(cam.z)
 for(let dx=-7;dx<=7;dx++)for(let dz=-7;dz<=7;dz++){
  const x=cx+dx,z=cz+dz,d=dx*dx+dz*dz
  if(!valid(x,0,z)||d>score)continue
  for(let y=1;y<30;y++){
   const k=key(x,y,z)
   if(!walkable(id(m.get(k-L)))||isRoof(id(m.get(k-L)))||walls(id(m.get(k)))||walls(id(m.get(k+L))))continue
   const r=room(m,k)
   if(!r||![key(r.left,y,z),key(r.right,y,z),key(x,y,r.front),key(x,y,r.back)].every(q=>walls(id(m.get(q)))))continue
   const rank=d+Math.abs(y-cam.y)*.12
   if(rank<score){best=r;score=rank}
  }
 }
 return best
}
export const slope=i=>i>=41&&i<=44||i===46
export const structural=i=>i<=52&&!floorTool(i)
export const movable=i=>i>=53&&!natural(i)
function neighbor(m,x,y,z,r,l=1){
 const [a,b]=turn(0,l,r)
 return valid(x+a,y,z+b)?id(m.get(key(x+a,y,z+b))):0
}
// A seat faces a table. Window and door frames follow the row of wall blocks.
export function facing(m,x,y,z,v){
 const i=id(v),dirs=[0,1,2,3],at=r=>neighbor(m,x,y,z,r)
 if(i===53||i===86||i===57){
  for(const r of dirs)if(tables(at(r)))return r
 }
 if(i===47||i===48){
  const support=r=>+walls(at(r)) + +walls(neighbor(m,x,y-1,z,r))
  const alongX=support(1)+support(3),alongZ=support(0)+support(2)
  if(alongX!==alongZ)return alongX>alongZ?0:1
 }
 if(i>=53&&i<=79&&![65,66].includes(i)){
  for(const r of dirs)if(walls(at((r+2)%4)))return r
 }
 return rot(v)
}
function ridgeAxis(m,x,y,z){
 if(!valid(x,y,z)||m.has(key(x,y,z)))return
 for(const r of [0,1]){
  const [a,b]=turn(0,1,r)
  if(!valid(x+a,y,z+b)||!valid(x-a,y,z-b))continue
  const front=m.get(key(x+a,y,z+b)),back=m.get(key(x-a,y,z-b))
  if(slope(id(front))&&rot(front)===r&&slope(id(back))&&rot(back)===r+2)return r
 }
}
// Infer the outward slope from the ends of the supporting surface, not the camera.
// A stroked row is a single eave, including its two corners.
export function roofRow(m,entries,dx,dz,cut=31){
 if(!entries.length)return entries
 const [k,v]=entries[Math.floor(entries.length/2)],i=id(v)
 if(!slope(i)&&i!==45)return entries
 const [x,y,z]=pos(k)
 const run=r=>{
  let n=0
  while(n<28){
   const a=neighbor(m,x,y-1,z,r,n+1)
   if(!walls(a)||a===48)break
   n++
  }
  return n
 }
 const dirs=dx||dz?(Math.abs(dx)>=Math.abs(dz)?[0,2]:[1,3]):[0,2,1,3]
 const lengths=dirs.map(run),r=dirs[lengths.indexOf(Math.min(...lengths))]
 if(i===45)return entries.flatMap(([q,value])=>{
  const axis=ridgeAxis(m,...pos(q))
  const base=m.get(q-L)
  if(axis!==undefined&&y<cut&&!m.has(q+L)&&id(base)>0&&id(base)<=36&&id(base)!==5)
   return [[q,base],[q+L,code(i,axis,tint(value))]]
  return [[q,code(i,r%2,tint(value))]]
 })
 const angle=r
 return entries.map(([q,value])=>[q,code(i,angle,tint(value))])
}
