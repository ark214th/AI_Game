import {key,pos,id,rot,code,valid,pass,walkable,canStand,nearest,route,generate,step} from './world.mjs'
import {folk} from './models.mjs'
export const places=[
 ['おうち',55,[54,58,53,57],'sleep','ふかふかの ベッド！'],
 ['パンや',78,[77],'bread','やきたて ほかほか！'],
 ['カフェ',79,[54,86,84],'tea','おちゃで ひとやすみ♪'],
 ['としょかん',56,[53,57,93],'book','つづきが きになるなあ'],
 ['こうえん',101,[102,103,104],'dance','もう いっかい！'],
 ['おんがく',92,[67,90,91],'dance','いっしょに うたおう！'],
 ['はなぞの',100,[122,123,124,125,126,127],'dance','いい かおりだね']
]
export const distance=(a,b)=>Math.abs(a%64-b%64)+Math.abs((a>>6)%64-(b>>6)%64)+Math.abs((a>>12)-(b>>12))
export const decode=s=>{
 const m=new Map()
 for(let j=0;j<s.length;j+=3)m.set(s.charCodeAt(j)+(s.charCodeAt(j+1)<<15),s.charCodeAt(j+2))
 return m
}
export function encode(m){
 let str=''
 for(let [k,v] of m)str+=String.fromCharCode(k&32767,k>>15,v)
 return str
}
export function floorY(m,k){return (k>>12)-1+step(id(m.get(k-4096)))}
export function person(n,k){
 const [x,y,z]=pos(k)
 return {n,k,x:x+.5,y,z:z+.5,angle:.42,path:[],wait:2+n*1.8,action:'',speak:'',timer:0}
}
export class Town{
 constructor(data,seed=0,empty=false){
  this.map=data?decode(data.map):generate(seed,empty)
  this.time=data?.time??9;this.rain=data?.rain??false;this.auto=data?.auto??true
  this.shirt=data?.shirt??5;this.fruit=data?.fruit||0;this.picked=data?.picked||{}
  this.known=new Set(data?.known||[]);this.visited=new Set(data?.visited||[]);this.events=[]
  this.edits=[];this.redos=[];this.people=[];this.guests=data?.guests??2
  this.player=person(6,data?.player??key(29,3,34));this.people.push(this.player)
  this.survey()
  this.events=[]
 }
 save(){return {map:encode(this.map),time:this.time,rain:this.rain,auto:this.auto,shirt:this.shirt,fruit:this.fruit,picked:this.picked,guests:this.guests,known:[...this.known],visited:[...this.visited],player:this.player.k}}
 survey(){
  const m=this.map,all=[]
  for(let [k,v] of m)if(id(v)>=53)all.push({k,i:id(v)})
  this.sites=[];this.rest=[];this.fun=[]
  places.forEach(([name,anchor,options,act,msg],j)=>{
   for(let a of all)if(a.i===anchor&&all.some(b=>options.includes(b.i)&&distance(a.k,b.k)<=5&&Math.abs((a.k>>12)-(b.k>>12))<=1)){
    if(j!==0&&this.sites.some(s=>s.j===j&&distance(a.k,s.k)<=4))continue
    this.sites.push({...a,name,act,msg,j})
    if(!this.known.has(j)){this.known.add(j);this.events.push(name+'が できたよ！')}
   }
  })
  for(let a of all){
   if([53,57,86,93].includes(a.i))this.rest.push({...a,act:'seat',msg:'ここ きもちいいね〜'})
   if([67,90,91,101,102,103,100].includes(a.i))this.fun.push({...a,act:'dance',msg:'たのしいね♪'})
  }
  const beds=this.sites.filter(s=>!s.j).length
  this.guests=Math.min(6,Math.max(this.guests,beds+1,new Set(this.sites.map(s=>s.j)).size))
  while(this.people.length<=this.guests){
   let n=this.people.length-1,[x,z]=[[27,34],[30,32],[31,34],[28,35],[27,35],[30,35]][n]
   this.people.push(person(n,nearest(m,x,3,z)));this.events.push(folk[n][0]+'が あそびに きたよ！')
  }
  for(let p of this.people){
   p.path=[];p.goal=null;p.action='';p.last=null;p.carry=p.snack=null
   if(!canStand(m,...pos(p.k)))p.k=nearest(m,...pos(p.k))
   if(p.k<0)continue
   const [x,y,z]=pos(p.k);p.x=x+.5;p.y=floorY(m,p.k);p.z=z+.5
   if(this.edits.length){p.wait=p.n*.23+.15;p.timer=0}
  }
 }
 change(entries,history=true){
  const delta=[]
  for(let [k,v] of new Map(entries)){
   if(k<4096||k>=131072)continue
   const old=this.map.get(k)||0
   if(old===v)continue
   delta.push([k,old,v]);if(v)this.map.set(k,v);else this.map.delete(k)
  }
  if(!delta.length)return false
  if(history){this.edits.push(delta);if(this.edits.length>60)this.edits.shift();this.redos=[]}
  this.survey();return true
 }
 undo(redo=false){
  let d=(redo?this.redos:this.edits).pop()
  if(!d)return false
  ;(redo?this.edits:this.redos).push(d)
  return this.change(d.map(([k,a,b])=>[k,redo?b:a]),false)
 }
 send(p,goal,near=true){
  let path=route(this.map,p.k,goal.k,near)
  if(!path)return false
  p.path=path;p.goal=goal;p.wait=0;p.action='';p.timer=0
  if(!path.length)this.arrive(p)
  return true
 }
 say(p,s,action='',time=3.2){p.speak=s;p.timer=time;p.action=action;p.wait=time+.7}
 arrive(p){
  const g=p.goal;p.goal=null
  if(!g)return
  if(g.person&&distance(p.k,g.person.k)>2){
   if(this.send(p,{k:g.person.k,person:g.person}))return
   this.say(p,'みちが ふさがっているよ');return
  }
  if(g.person){
   let f=g.person;f.path=[];f.goal=null
   const desired=folk[f.n][4],done=this.sites.some(s=>s.name===desired)
   this.say(f,done?desired+' だいすき！ ありがとう！':folk[f.n][3],'dance',4)
   p.angle=Math.atan2(f.x-p.x,f.z-p.z);f.angle=p.angle+Math.PI
   this.visited.add('talk');this.events.push(folk[f.n][0]+' と おはなし')
  }else if(g.act){
   if(g.act==='fruit'){
    if(Date.now()-(this.picked[g.k]||0)<90000)return this.say(p,'また あとで こよう')
    this.picked[g.k]=Date.now();this.fruit++;this.events.push('くだもの ＋1  ・  '+this.fruit+'こ')
   }
   if(g.act==='seat'||g.act==='sleep'){
    const [a,b,c]=pos(g.k);p.x=a+.5;p.y=b+(g.act==='seat'?.37:.67);p.z=c+.5;p.angle=rot(this.map.get(g.k))*Math.PI/2
   }else p.angle=.42
   this.say(p,g.msg,g.act,3.7)
   if(g.j!==undefined)this.visited.add(g.j)
   if(p.n!==6&&['bread','book','tea'].includes(g.act))p.carry=g.act
   if(g.act==='seat'&&p.carry){
    p.snack=p.carry;p.carry=null
    p.speak={bread:'ここで パンを たべよう♪',book:'ゆっくり よめるね',tea:'おそとで おちゃ しよう'}[p.snack]
   }
  }else p.wait=1.8
 }
 decide(p){
  const [x,y,z]=pos(p.k),m=this.map
  let wish=folk[p.n][4],night=this.time>20||this.time<6
  p.snack=null
  if(p.carry){
   for(let g of [...this.rest].sort((a,b)=>distance(a.k,p.k)-distance(b.k,p.k))){
    if(!this.people.some(o=>o!==p&&o.last===g.k)&&this.send(p,g)){p.last=g.k;return}
   }
   p.carry=null
  }
  const pool=[...this.sites,...this.rest,...this.fun]
  let prev=p.last
  if(Math.random()<.86||!prev){
   let ranked=pool.map(g=>[g,Math.random()*5+(g.name===wish?2:0)+(night&&g.j===0?9:0)+(this.rain&&g.j===2?3:0)-(prev===g.k?9:0)-distance(p.k,g.k)*.08+(!prev&&p.n===1&&g.j===1?10:0)]).sort((a,b)=>b[1]-a[1])
   for(let [g] of ranked.slice(0,3))if(g.k!==prev&&this.send(p,g)){p.last=g.k;return}
  }
  for(let t=0;t<4;t++){
   let a=x+Math.floor(Math.random()*11)-5,b=z+Math.floor(Math.random()*11)-5
   if(canStand(m,a,y,b)&&this.send(p,{k:key(a,y,b)},false))return
  }
  p.wait=2
 }
 tick(dt){
  if(this.auto)this.time=(this.time+dt*.04167)%24
  for(let p of this.people){
   if(p.k<0)continue
   p.timer-=dt;p.wait-=dt
   if(p.path.length){
    const k=p.path[0],[u,h,v]=pos(k),dx=u+.5-p.x,dz=v+.5-p.z,dist=Math.hypot(dx,dz)
    const f=Math.min(1,dt*(p.n===6?3.8:1.65)/Math.max(.001,dist))
    p.x+=f*dx;p.z+=f*dz;p.y+=(floorY(this.map,k)-p.y)*f
    p.angle=Math.atan2(dx,dz)
    if(f===1){p.k=p.path.shift();if(!p.path.length)this.arrive(p)}
   }else if(p.wait<=0){
    if(['seat','sleep'].includes(p.action)){
     const [x,y,z]=pos(p.k);p.x=x+.5;p.z=z+.5;p.y=floorY(this.map,p.k)
    }
    p.action=''
    if(p.n!==6)this.decide(p)
   }
  }
 }
}
