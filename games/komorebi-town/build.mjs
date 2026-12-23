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
 if([61,62,144].includes(i)&&walls(o)&&!b){
  X+=a;Z+=c;R=c===1?0:c===-1?2:a===1?1:3
 }else if(small(i)&&tables(o))Y++
 else if(!replace&&!natural(o)&&o!==5&&!(floorTool(i)&&b)){
  X+=a;Z+=c;Y+=b
 }
 if(!valid(X,Y,Z)||Y===0)return
 if(auto&&i>=53&&i<=79&&![65,66].includes(i)){
  for(let r of [0,1,2,3]){
   let [dx,dz]=turn(0,-1,r)
   if(valid(X+dx,Y,Z+dz)&&walls(id(m.get(key(X+dx,Y,Z+dz))))){R=r;break}
  }
 }
 return [X,Y,Z,code(i,R,tint(v))]
}
export function stroke(m,start,dx,dz,erase=false,replace=false,cut=31,rect=false){
 const [x,y,z,v]=start,steps=Math.max(Math.abs(dx),Math.abs(dz)),entries=new Map()
 const put=(X,Z)=>{
  if(!valid(X,y,Z)||y<1||y>cut)return
  const k=key(X,y,Z),o=id(m.get(k))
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
   if(o&&!natural(o)&&o!==5&&o!==id(v))break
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
