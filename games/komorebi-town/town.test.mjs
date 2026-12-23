import test from 'node:test'
import assert from 'node:assert/strict'
import {key,pos,id,code,items,plan,route,canStand,generate} from './world.mjs?v=225'
import {Town,decode,encode} from './life.mjs?v=225'
import {model,actor} from './models.mjs?v=225'
import {Renderer} from './render.mjs?v=229'

function stamp(a,type,x,z,r=0){
 a.change(plan(type,r).map(([dx,dy,dz,v])=>[key(x+dx,3+dy,z+dz),v]))
}
import {controls,jump} from './motion.mjs?v=225'
import {roomAtView,roofRow,facing,nearSides,roomLayer,room,stretch,snap,stroke,blueprint,repaintRoom} from './build.mjs?v=228'
test('a bridge connects Pol and a second bridge shortens the route',()=>{
 const a=new Town(),start=a.people[2].k,target=key(52,3,55)
 const path=()=>route(a.map,start,target)
 assert.equal(path(),null)
 stamp(a,138,55,63)
 let long=path();assert.ok(long.includes(key(55,3,63)))
 stamp(a,138,55,55)
 const short=path();assert.ok(short.includes(key(55,3,55)));assert.ok(short.length<long.length)
 a.undo();assert.deepEqual(path(),long);a.undo(true);assert.deepEqual(path(),short)
 a.settled=true;assert.ok(a.send(a.people[2],{k:target},false))
 for(let i=0;i<91;i++)a.tick(.055)
 assert.equal(a.people[2].k,target)
})
test('all eleven plans rotate and every facility is accessible',()=>{
 const a=new Town(null,0,true)
 for(let j=0;j<11;j++)for(let r=0;r<4;r++){
  stamp(a,133+j,35,30,r)
  let type=[0,1,2,3,4,-1,5,6,0,0,0][j]
  if(type>=0)assert.ok(a.sites.some(g=>g.j===type&&route(a.map,a.player.k,g.k,true)),j+' @ '+r)
  else assert.equal(id(a.map.get(key(35,2,30))),8)
  a.undo()
 }
})
test('walk, run and jump through the double door into the meadow',()=>{
 const a=new Town(),p=a.player,r=room(a.map,p.k)
 assert.equal((r.right-r.left-1)*(r.front-r.back-1),120)
 assert.equal(repaintRoom(a.map,r,12,true).length,120)
 for(let j=0;j<60;j++)controls(p,a.map,0,.4,1/60)
 assert.ok(p.z>48&&p.z<50);assert.ok(jump(p));assert.ok(!jump(p))
 for(let j=0;j<60;j++)controls(p,a.map,0,1,1/60)
 assert.ok(p.z>53);assert.equal(room(a.map,p.k),null);assert.equal(p.air,0)
 for(let j=0;j<300;j++)controls(p,a.map,1,0,1/60)
 assert.ok(p.x<54)
})
test('stroke, raise a wall, pull down, mount a cup, reject out of bounds plans',()=>{
 const a=new Town(null,0,true),m=a.map
 const row=stroke(m,[45,3,63,11],4,0)
 a.change(row);a.change(stretch(m,row,1,3))
 assert.equal(m.get(key(49,6,63)),11)
 let top=row.map(([k,v])=>[k+3*65536,v]);a.change(stretch(m,top,1,-1))
 assert.equal(m.has(key(45,6,63)),false)
 let k=key(44,3,61);a.change([[k,54]])
 assert.deepEqual(snap(m,{k,n:[1,0,0]},80),[44,4,61,80])
 assert.equal(blueprint(m,142,255,3,255),null)
})
test('a v1 town opens at its old coordinates and expands without replacing edits',()=>{
 let map=new Map([[29+34*64+8192,1],[22+24*64+12288,code(53,2,3)]])
 let a=new Town({map:encode(map),player:29+34*64+12288})
 assert.equal(a.player.k,key(29,3,34));assert.equal(a.map.get(key(22,3,24)),code(53,2,3))
 assert.equal(a.map.has(key(47,2,24)),false);assert.equal(a.map.get(key(220,2,220)),1)
})
test('an original arrangement of furniture works without a blueprint',()=>{
 const a=new Town(null,1,true)
 a.change([[key(30,3,30),77],[key(33,3,30),78]])
 assert.equal(a.sites[0].name,'パンや')
 a.change([[key(30,3,30),0]]);assert.equal(a.sites.length,0)
})
test('save round trip preserves height, rotation, shade, progress and time',()=>{
 let a=new Town()
 a.change([[key(255,31,255),code(86,3,10)]])
 a.shirt=7;a.time=19.5;a.rain=true;a.visited.add('talk')
 let b=new Town(JSON.parse(JSON.stringify(a.save())))
 assert.deepEqual(a.map,b.map);assert.equal(b.time,19.5);assert.equal(b.shirt,7);assert.ok(b.rain&&b.visited.has('talk'))
 assert.deepEqual(decode(encode(a.changes)),b.changes)
})
test('deep water, walls, headroom and upper walkways',()=>{
 let m=generate(0,true)
 for(let x=0;x<256;x++)m.set(key(x,2,18),5)
 assert.equal(route(m,key(10,3,15),key(10,3,19)),null)
 m.set(key(10,2,18),8);m.set(key(10,4,18),10)
 assert.ok(!canStand(m,10,3,18));assert.ok(canStand(m,10,5,18))
 m.delete(key(10,4,18));assert.equal(route(m,key(10,3,15),key(10,3,19)).length,4)
})
test('all blocks, props, animal poses and plans have finite geometry',()=>{
 for(let boxes of [...items.slice(1).map((_,i)=>model(i+1)),...Array.from({length:7},(_,i)=>actor(i,4,true))]){
  assert.ok(boxes.length)
  for(let b of boxes){assert.ok(b.slice(0,6).every(Number.isFinite));assert.match(b[6],/^[0-9a-f]{6}$/i)}
 }
})
test('projection, picking and inverse projection agree at two screen sizes after rotation',()=>{
 const r=Object.create(Renderer.prototype)
 r.cam={x:29.5,y:4.7,z:33,a:.42,e:.65,zoom:.79}
 r.bounds=[[33,28.5,2.5,31.5,1,1,1]]
 for(let [w,h] of [[1024,768],[1600,740],[768,1024],[1024,768]])for(let i=0;i<8;i++){
  r.cam.a+=Math.PI/4;r.sync(w,h)
  const uv=r.screen(28.5,3,31.5),[x,z]=r.plane(...uv,3)
  assert.ok(Math.hypot(x-28.5,z-31.5)<1e-6)
  assert.deepEqual(r.pick(...uv),{k:33,n:[0,1,0]})
 }
})
test('software path keeps terrain depth while actors move and supports cutaways',()=>{
 const prev=globalThis.document
 const ctx={createImageData:(w,h)=>({data:new Uint8Array(w*h*4)}),putImageData(){},drawImage(){},clearRect(){}}
 try{
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  const r=new Renderer({getContext:type=>type==='2d'?ctx:null}),m=generate()
  r.sync(320,240)
  const draw=(cut,actors=[])=>r.render(m,cut,1,{rain:0,dark:0,sunset:0},actors,[],false)
  draw(31);const before=r.software.pixels.slice(),data=[]
  assert.ok(new Set(before).size>100)
  r.add(data,actor(6,1,false),29.5,3,34.5)
  draw(31,data);assert.ok(before.some((v,i)=>v!==r.software.pixels[i]))
  draw(31);assert.deepEqual(before,r.software.pixels)
  draw(3);assert.ok(before.some((v,i)=>v!==r.software.pixels[i]))
 }finally{globalThis.document=prev}
})
test('putting a bed under the player keeps them inside, on the same floor',()=>{
 const a=new Town(),before=a.player.k
 a.change([[before,55]])
 assert.notEqual(a.player.k,before)
 assert.equal(pos(a.player.k)[1],3)
 assert.ok(room(a.map,a.player.k))
})
test('the room cutaway stays open all the way up a two-storey staircase',()=>{
 const a=new Town(null,0,true)
 stamp(a,143,40,46)
 const path=route(a.map,key(40,3,47),key(40,7,47))
 assert.ok(path)
 for(let k of path){
  const r=room(a.map,k)
  assert.equal(r.right-r.left,13)
  assert.equal(r.front-r.back,11)
  assert.ok(r.y===3||r.y===7)
 }
})

import {projected,placePanel} from './layout.mjs?v=228'
test('bed and colour palette stay clear of the model and landscape controls',()=>{
 const r=Object.create(Renderer.prototype)
 r.cam={x:40,y:3.3,z:46,a:.12,e:.89,zoom:.85}
 for(const [w,h,inset] of [[932,430,59],[1024,768,16],[1600,740,16],[667,320,16]]){
  r.sync(w,h)
  const rect=(left,top,right,bottom)=>({left,top,right,bottom})
  const controls=[rect(inset,8,inset+90,54),rect(w-inset-98,8,w-inset,54),
   rect(inset,h*.18,inset+44,h*.6),rect(w-inset-44,h*.18,w-inset,h*.6),rect(inset,h-104,w-inset,h)]
  for(const [x,z] of [[40,41],[35,42],[40,46],[44,48]])for(const [width,height] of [[231,51],[318,96]]){
   const bed=projected(r,model(55),x+.5,3,z+.5)
   const p=placePanel(bed,width,height,w,h,controls,inset)
   for(const box of [bed,...controls])assert.ok(p.x+width/2<=box.left||p.x-width/2>=box.right||
    p.y+height/2<=box.top||p.y-height/2>=box.bottom)
   assert.ok(p.x-width/2>=inset&&p.x+width/2<=w-inset&&p.y-height/2>=0&&p.y+height/2<=h)
  }
 }
})
test('exit bubble avoids the zoom rail when the door projects underneath it',()=>{
 const rail={left:834,right:875,top:105,bottom:235}
 const door={left:820,right:900,top:235,bottom:308}
 const {x,y}=placePanel(door,78,46,932,430,[rail],59,true)
 assert.ok(x+39<=rail.left&&y+23<=door.top)
})
test('near walls and windows fade without blocking taps, roof stays cut away on rotation',()=>{
 const r=Object.create(Renderer.prototype)
 r.cam={x:40,y:4,z:46,a:0,e:.78,zoom:1};r.sync(932,430);r.software={}
 const m=generate();r.room=room(m,key(40,3,47))
 for(const angle of [0,-.8,Math.PI,.8]){
  r.cam.a=angle;r.sync(932,430);r.build(m,31)
  assert.ok(r.veil.length&&r.panes.length)
  assert.equal(r.doors.filter(d=>d[4]).length,angle===Math.PI?0:2)
  const sides=nearSides(angle)
  assert.equal(roomLayer(r.room,40,7,46,sides),'roof')
  assert.equal(roomLayer(r.room,33,3,46,sides),angle===-.8?'near':'solid')
  for(const [k] of r.bounds)assert.equal(roomLayer(r.room,...pos(k),sides),'solid')
 }
})

test('seats turn to the table from opposite sides unless manually rotated',()=>{
 const m=new Map([[key(8,3,9),54],[key(7,2,9),11],[key(9,2,9),11]])
 const seat=code(53,0,5)
 for(const [x,r] of [[7,1],[9,3]]){
  const hit={k:key(x,2,9),n:[0,1,0]}
  assert.deepEqual(snap(m,hit,seat),[x,3,9,code(53,r,5)])
  assert.deepEqual(snap(m,hit,seat,false,false),[x,3,9,seat])
 }
})
test('frames follow a side wall and leave the full two-cell doorway clear',()=>{
 const door=key(6,4,10),win=key(6,5,11)
 const m=new Map([[door,48],[win,47],[key(6,4,11),14],[key(6,4,9),14]])
 assert.equal(facing(m,6,4,10,48),1)
 for(const k of [door,win]){
  assert.deepEqual(snap(m,{k,n:[1,0,0]},14),[6,6,pos(k)[2],14])
 }
 assert.deepEqual(stroke(m,[6,5,10,14],0,0),[])
 assert.deepEqual(stroke(m,[6,6,10,14],0,1),[[key(6,6,10),14],[key(6,6,11),14]])
 m.set(key(6,5,10),11);m.delete(door)
 assert.deepEqual(stroke(m,[6,4,10,48],0,0),[])
})
test('roof slopes meet across the ridge, preserving paint, existing blocks and height limit',()=>{
 const m=new Map(stroke(new Map(),[35,7,46,11],4,2,false,false,31,true))
 for(const [z,r] of [[46,2],[48,0]]){
  const row=roofRow(m,stroke(m,[35,8,z,code(41,0,3)],4,0),4,0)
  assert.equal(row.length,5)
  for(const [k,v] of row){assert.equal(v,code(41,r,3));m.set(k,v)}
 }
 const hit={k:key(35,8,48),n:[0,1,0]}
 const start=snap(m,hit,45)
 assert.deepEqual(start,[35,8,47,45])
 const base=stroke(m,start,4,0)
 const ridge=roofRow(m,base,4,0)
 assert.equal(ridge.length,10)
 assert.equal(new Map(ridge).get(key(37,9,47)),45)
 assert.equal(new Map(ridge).get(key(37,8,47)),11)
 assert.equal(roofRow(m,base,4,0,8).length,5)
 m.set(key(37,9,47),49)
 assert.equal(new Map(roofRow(m,base,4,0)).has(key(37,9,47)),false)
})
test('find the real room when the camera is outside the roof, reject an open platform',()=>{
 const m=new Map(),cam={x:40.5,z:47.5,y:6}
 for(let x=35;x<=39;x++)for(let z=46;z<=48;z++){
  m.set(key(x,3,z),11);m.set(key(x,7,z),11)
 }
 assert.equal(roomAtView(m,cam),null)
 for(let x=35;x<=39;x++)for(let z=46;z<=48;z++){
  if(x===35||x===39||z===46||z===48)m.set(key(x,4,z),14)
 }
 m.set(key(37,4,48),48)
 assert.deepEqual(roomAtView(m,cam),{left:35,right:39,back:46,front:48,y:4})
})

test('low camera shows sky behind the upper wall, including after a turn',()=>{
 const prev=globalThis.document
 const ctx={createImageData:(w,h)=>({data:new Uint8Array(w*h*4)}),putImageData(){},drawImage(){},clearRect(){}}
 try{
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  const r=new Renderer({getContext:type=>type==='2d'?ctx:null})
  const env={rain:0,dark:0,sunset:0}
  Object.assign(r.cam,{x:40.5,y:4.02,z:54.5,e:.32,zoom:.92})
  for(const [a,x,z] of [[0,40,45],[Math.PI/2,31,54]]){
   r.cam.a=a;r.sync(320,150);r.dirty=true
   const m=new Map([[key(x,5,z),14]])
   const [u,v]=r.screen(x+.5,5.5,z+.5)
   const alpha=()=>{
    const sw=r.software
    return sw.pixels[Math.floor(v*sw.h/r.h)*sw.w+Math.floor(u*sw.w/r.w)]>>>24
   }
   assert.ok(v>0&&v<.27*r.h)
   r.render(m,31,1,env,[],[],false,.27)
   assert.equal(alpha(),255)
   m.clear();r.dirty=true
   r.render(m,31,1,env,[],[],false,.27)
   assert.equal(alpha(),0)
   r.render(m,31,1,env,[],[],false)
   assert.equal(alpha(),255)
  }
 }finally{globalThis.document=prev}
})
