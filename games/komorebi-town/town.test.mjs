import test from 'node:test'
import assert from 'node:assert/strict'
import {key,pos,id,code,items,plan,route,canStand,generate} from './world.mjs'
import {Town,decode,encode} from './life.mjs'
import {model,actor} from './models.mjs'
import {Renderer} from './render.mjs'

function stamp(a,type,x,z,r=0){
 a.change(plan(type,r).map(([dx,dy,dz,v])=>[key(x+dx,3+dy,z+dz),v]))
}
test('bridge changes the actual route to the bakery and undo restores the detour',()=>{
 const a=new Town(),start=a.player.k,target=a.sites.find(g=>g.j===1).k
 const path=()=>route(a.map,start,target,true)
 let long=path();assert.ok(long.includes(key(36,3,38)))
 stamp(a,138,35,34)
 const short=path();assert.ok(short.includes(key(35,3,34)));assert.ok(short.length<long.length)
 a.undo();assert.deepEqual(path(),long);a.undo(true);assert.deepEqual(path(),short)
 assert.ok(a.send(a.people[2],a.sites.find(g=>g.j===1)))
 for(let i=0;i<320;i++)a.tick(.05)
 assert.ok(a.visited.has(1))
})
test('all nine plans rotate and every facility is accessible',()=>{
 for(let j=0;j<9;j++)for(let r=0;r<4;r++){
  let a=new Town(null,0,true);stamp(a,133+j,20,20,r)
  let type=[0,1,2,3,4,-1,5,6,0][j]
  if(type>=0)assert.ok(a.sites.some(g=>g.j===type&&route(a.map,a.player.k,g.k,true)),j+' @ '+r)
  else assert.equal(id(a.map.get(key(20,2,20))),8)
 }
})
test('an original arrangement of furniture works without a blueprint',()=>{
 const a=new Town(null,1,true)
 a.change([[key(30,3,30),77],[key(33,3,30),78]])
 assert.equal(a.sites[0].name,'パンや')
 a.change([[key(30,3,30),0]]);assert.equal(a.sites.length,0)
})
test('save round trip preserves height, rotation, shade, progress and time',()=>{
 let a=new Town()
 a.change([[key(63,31,63),code(86,3,10)]])
 a.shirt=7;a.time=19.5;a.rain=true;a.visited.add('talk')
 let b=new Town(JSON.parse(JSON.stringify(a.save())))
 assert.deepEqual(a.map,b.map);assert.equal(b.time,19.5);assert.equal(b.shirt,7);assert.ok(b.rain&&b.visited.has('talk'))
 assert.deepEqual(decode(encode(a.map)),b.map)
})
test('deep water, walls, headroom and upper walkways',()=>{
 let m=generate(0,true)
 for(let x=0;x<64;x++)m.set(key(x,2,18),5)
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
 const ctx={createImageData:(w,h)=>({data:new Uint8Array(w*h*4)}),putImageData(){},drawImage(){}}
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
