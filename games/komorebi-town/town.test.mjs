import test from 'node:test'
import assert from 'node:assert/strict'
import {key,pos,id,code,items,plan,route,canStand,generate} from './world.mjs?v=225'
import {Town,decode,encode} from './life.mjs?v=225'
import {model,actor} from './models.mjs?v=225'
import {Renderer} from './render.mjs?v=225'

function stamp(a,type,x,z,r=0){
 a.change(plan(type,r).map(([dx,dy,dz,v])=>[key(x+dx,3+dy,z+dz),v]))
}
import {controls,jump} from './motion.mjs?v=225'
import {room,stretch,snap,stroke,blueprint,repaintRoom} from './build.mjs?v=225'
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
