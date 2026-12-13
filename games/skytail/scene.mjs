import * as T from './vendor/three.module.min.js'
import {clamp,lane,zone} from './core.mjs'
import {group,fox,blades,balloon,island,deck,item,weather,red,gold,teal,pi} from './models.mjs'

const skies=[
 ['#007cea','#46cfff','#fff7c7','#81cafa','#fffeef','#9ed5ff',[.72,.91,1],[1,1.01,1]],
 ['#5f52be','#ff8f7b','#fff1a0','#f7a594','#ffedd9','#f59796',[1,.78,.59],[1.05,.86,.8]],
 ['#151755','#3651aa','#d6a4e2','#51579c','#ada8ea','#646ec3',[.43,.46,.78],[.81,.8,1.04]],
 ['#5b87ef','#ffb8d8','#ffe9d4','#c2c3fa','#fff3f1','#ecb9da',[.95,.82,.99],[1.01,.95,1]]]
function texture(){
  const c=document.createElement('canvas');c.width=c.height=64
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,3,32,32,32)
  g.addColorStop(0,'#fff');g.addColorStop(.56,'#ffffff91');g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64);return new T.CanvasTexture(c)
}
export class View{
 constructor(canvas,bg,fx){
  this.gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
  this.bg=bg;this.fx=fx;this.ctx=fx.getContext('2d')
  this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(60,1,.1,174)
  this.skies=skies.map((_,i)=>{const img=new Image();img.src="sky"+i+".webp";return img});this.biome=-1;this.time=0;this.quality=1
  const add=m=>{this.scene.add(m);return m}
  this.land=group(this.scene)
  this.decks=[deck(1),deck(2)]
  this.track=Array.from({length:11},(_,j)=>{const m=this.decks[j%2].clone();this.land.add(m);return m})
  this.towns=[];const b=blades()
  this.isles=Array.from({length:11},()=>{
    const pivot=group(this.land),sails=b.clone()
    pivot.add(sails);sails.position.set(0,5.35,1.97);return {pivot,sails}
  })
  this.balloons=[red,teal,gold].map(c=>{const m=balloon(c);this.land.add(m);return m})
  const map=texture()
  this.pool={};this.templates={}
  for(const k of ['J','S','T','X','coin','letter','ring','star','mag','pad','ruby','rich','gem','guard'])this.templates[k]=item(k)
  this.flat=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,color:0x4e1d36,opacity:.52}))
  this.flat.rotation.x=-pi/2
  this.halo=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,color:0xffe52f,opacity:.46,blending:T.AdditiveBlending}))
  this.shadow=add(this.flat.clone());this.shadow.renderOrder=-1
  this.sparks=[];this.streaks=[];this.turn=0
  this.resize()
 }
 warm(i=1){
   if(i>3)return
   for(let j=2*i;j<=2*i+1;j++)if(!this.towns[j])this.towns[j]=island(j)
   setTimeout(()=>this.warm(i+1),710)
 }
 resize(){
   const w=this.w=innerWidth,h=this.h=innerHeight
   this.ratio=Math.min(2,devicePixelRatio,Math.sqrt(1780000/(w*h)))*this.quality
   this.gl.setPixelRatio(this.ratio);this.gl.setSize(w,h,false)
   this.fx.width=w*this.ratio;this.fx.height=h*this.ratio;this.ctx.setTransform(this.ratio,0,0,this.ratio,0,0)
   this.bg.style.backgroundSize=Math.max(w,h*2)+'px '+h+'px'
 }
 setLook(n){
   if(n===this.look)return
   if(this.actor){
     this.actor.root.traverse(o=>o.geometry?.dispose());this.scene.remove(this.actor.root)
   }
   this.actor=fox(n);this.scene.add(this.actor.root);this.look=n
 }
 setZone(i){
   if(this.biome===i)return
   this.biome=i
   this.bg.style.backgroundImage='url('+this.skies[i].src+')'
   for(let j=i*2;j<i*2+2;j++)if(!this.towns[j])this.towns[j]=island(j)
   this.isles.forEach((obj,j)=>{
     if(obj.land)obj.pivot.remove(obj.land)
     obj.land=this.towns[i*2+j%2].clone();obj.pivot.add(obj.land)
     obj.sails.visible=!(j%2)
   })
 }
 setCam(r,show){
   const aspect=this.w/this.h,air=Math.min(1,r.y/4.55)*(r.flight?1:0)
   const focal=clamp(aspect*1.08,.66,.95)-air*.065
   const c=this.cam
   c.aspect=aspect;c.fov=Math.atan(.5/focal)*360/pi
   const z=show?(aspect<=.9?focal*5.93:3.5):6.85+air*.49
   const y=show?(aspect<=.9?1.41:1.47):z*.567/focal+r.y*(.16+air*.56)
   c.position.set(show?0:r.x*(aspect<.72?1.88:1.04),y,z)
   c.rotation.set(0,0,-r.tilt*.029)
   c.updateProjectionMatrix()
   c.projectionMatrix.elements[9]=show?-.16:-.47+air*.095
   c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
   c.updateMatrixWorld()
 }
 place(r,t,show){
   const {d}=r
   this.land.visible=!show
   if(show)return
   const s=Math.floor((d+3)/12)
   this.track.forEach((m,j)=>m.position.z=d-(s+j)*12)
   const first=Math.floor(d/14)
   this.isles.forEach(({pivot,sails},j)=>{
     const n=first+(j-first%11+11)%11
     const side=n%4<2?1:-1,z=d-n*14
     pivot.visible=z<9
     pivot.position.set(side*(12.5+4.35*(1+Math.sin(n*31.9))),1.75*Math.sin(n*12.9)-2.32,z)
     pivot.scale.setScalar(.88+.21*Math.sin(n*27.2))
     pivot.rotation.y=-side*(.76+Math.sin(n*19.29)*.36)
     sails.rotation.z=t*.63+n
   })
   this.balloons.forEach((m,j)=>{
     const z=(d*.37+j*41)%123-108
     m.position.set((j===1?-1:1)*(8+j*3),8+Math.sin(t*.8+j)*1.67,z)
   })
   const used={}
   for(const o of r.objects){
     let dz=o.d-d
     if(dz>99||dz< (o.k.length===1?-1.45:-2.6))continue
     if(r.flight&&o.d<r.airEnd-.12*r.airV&&o.k!=='ring'&&o.k!=='star'&&o.k.length>1)continue
     const k=o.long?'T':o.k,arr=this.pool[k]??=[],index=used[k]??0
     used[k]=index+1
     if(!arr[index]){
       const m=this.templates[k].clone(),shade=this.flat.clone(),glow=this.halo.clone()
       this.land.add(m,shade,glow);arr.push({m,shade,glow})
     }
     const {m,shade,glow}=arr[index]
     const ground=k.length===1,coin=k==='coin'||k==='star',special=!ground&&!coin&&k!=='pad'&&k!=='ring'
     let x=o.x*lane+this.turn*Math.max(dz,0)**2,y=o.y+(special?.093*Math.sin(t*5):0)-.00125*Math.max(dz,0)**2
     if(r.mag&&k==='coin'&&dz<10){
       const a=clamp((10-dz)/6,0,1);x+=(r.x*lane-x)*a;y+=(r.y+.8-y)*a
     }
     m.visible=true
     const duck=ground&&r.inv&&dz<2.7||ground&&r.flight&&o.d<r.airEnd
     m.scale.y=duck?clamp((dz-.3)*.4,.009,1):1
     m.scale.z=1
     const drift=o.from===undefined?0:(o.from-o.x)*clamp((dz-13)/14,0,1)
     m.position.set((o.x+drift)*lane,o.y+(special?.093*Math.sin(t*5):0),-dz+(o.long?1.5:0))
     if(r.mag&&k==='coin'&&dz<10)m.position.set(x,y,-dz)
     if(ground&&dz<0)m.scale.y*=Math.max(.01,1+dz*.89)
     m.rotation.y=coin?.87*Math.sin(t*4+o.d*.094):special?.24*Math.sin(t*4):0
     m.rotation.z=special?.14*Math.sin(t*4):0
     shade.visible=dz<34&&k!=='ring'&&k!=='star'
     shade.position.set(x+drift*lane,.023-.00125*Math.max(dz,0)**2,-dz+.14)
     shade.scale.set(ground?3.46:.95,ground?2.17:.76,1)
     glow.visible=(k!=='pad'&&!ground&&dz<49)
     if(glow.visible){glow.position.set(x,y,-dz-.14);glow.scale.setScalar(special?3.1:k==='ring'?3:1.21)}
   }
   for(const k in this.pool)for(let j=used[k]||0;j<this.pool[k].length;j++){
      const a=this.pool[k][j];a.m.visible=a.shade.visible=a.glow.visible=false
   }
 }
 screen(v){v.project(this.cam);return [(1+v.x)*this.w*.5,(1-v.y)*this.h*.5]}
 burst(k,o,r){
   const hurt=k==='hurt',coin=k==='coin'||k==='star',land=k==='land'||k==='double'
   const [x,y]=this.screen(new T.Vector3((o?.x??r.x)*lane,(o&&o.y||r.y+(land?.03:.81)),o?r.d-o.d:0))
   if(coin||k==='letter')this.streaks.push({x,y,mail:k==='letter',f:0})
   const n=coin?5:land?11:26
   for(let j=0;j<n;j++){
     const a=Math.random()*pi*2,v=this.h*(.07+Math.random()*(coin?.18:.44)),life=(coin?.25:.48)*(.6+Math.random()*.57)
     this.sparks.push({x,y,vx:Math.sin(a)*v,vy:Math.cos(a)*v-(land?.18:.1)*this.h,life,max:life,
       c:hurt?j%2?'#ff5b44':'#fff':land?'#fffcd8':j%2?'#fff949':'#fff',
       size:this.h*(coin?.011:.021)*(.34+Math.random()),land})
   }
 }
 effects(r,dt,show){
   const c=this.ctx,w=this.w,h=this.h
   c.clearRect(0,0,w,h)
   if(show)return
   if(r.flight||r.v>22){
     c.save();c.translate(w/2,h*.37)
     c.lineWidth=2;c.strokeStyle=r.flight?'#fffa':'#ffffff44'
     for(let i=0;i<36;i++){
       const a=i*2.399,rate=(i*.373+r.t*1.75)%1,dx=Math.cos(a)*w,dy=Math.sin(a)*h
       const v=.35+rate*.48
       c.globalAlpha=Math.sin(rate*pi);c.beginPath();c.moveTo(dx*v,dy*v);c.lineTo(dx*(v+.103),dy*(v+.103));c.stroke()
     }c.restore()
   }
   if(r.inv){
     const [x,y]=this.screen(new T.Vector3(r.x*lane,r.y+.87,0)),rad=h*.147
     c.save();c.translate(x,y);c.scale(this.w/h<.71?.72:1,this.w/h<.71?.72:1)
     c.strokeStyle='#b7ffff';c.lineWidth=3;c.globalAlpha=Math.min(1,r.inv*2)
     const aura=c.createRadialGradient(0,0,rad*.51,0,0,rad)
     aura.addColorStop(0,'#05e4ff00');aura.addColorStop(.86,'#05edff33');aura.addColorStop(1,'#a4ffffbb')
     c.beginPath();c.arc(0,0,rad,0,pi*2);c.fillStyle=aura;c.fill();c.stroke()
     c.rotate(this.time*4);c.strokeStyle='white';c.lineWidth=5
     c.beginPath();c.arc(0,0,rad*.91,0,.83);c.stroke();c.restore()
   }
   for(const p of this.streaks){
     p.f+=dt*(p.mail?1.78:2.66)
     if(p.f>=1)continue
     const a=p.f*p.f
     const px=p.x+(p.mail?w*.066-p.x:w*.86-p.x)*a,py=p.y+(h*.079-p.y)*p.f
     c.globalAlpha=1-a;c.fillStyle=p.mail?'#fff9c7':'#ffdf27';c.strokeStyle=p.mail?'#fd6931':'#fffad3'
     c.lineWidth=2
     if(p.mail){
       c.fillRect(px-13,py-8,26,16);c.strokeRect(px-13,py-8,26,16)
       c.beginPath();c.moveTo(px-13,py-8);c.lineTo(px,py+2);c.lineTo(px+13,py-8);c.stroke()
     }else{
       c.beginPath();c.arc(px,py,h*.008,0,pi*2);c.fill();c.stroke()
     }
   }
   this.streaks=this.streaks.filter(p=>p.f<1)
   for(const p of this.sparks){
     p.life-=dt;if(p.life<=0)continue
     p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=h*dt*.67
     const v=p.life/p.max,b=p.size*v
     c.fillStyle=p.c;c.globalAlpha=Math.min(1,v*2)
     c.beginPath()
     if(p.land)c.ellipse(p.x,p.y,b,b*.78,0,0,pi*2)
     else for(let j=0;j<8;j++){
       const a=j*pi/4+v*2,rad=j%2?b*.31:b
       c.lineTo(p.x+Math.cos(a)*rad,p.y+Math.sin(a)*rad*1.45)
     }
     c.fill()
   }
   this.sparks=this.sparks.filter(p=>p.life>0)
   c.globalAlpha=1
 }
 draw(r,dt,show=false){
   const t=this.time+=dt,i=show?0:zone(r.d)
   this.setZone(i)
   this.turn=show?0:.0049*Math.sin(r.d*.015)*Math.min(1,r.d*.01)
   this.bg.style.transform="translate3d("+(-this.turn*250)+"%,0,0) scale(1.035)"
   weather(this.turn,skies[i][6],skies[i][7])
   this.place(r,t,show);this.setCam(r,show)
   this.actor.pose(r,t,show?pi+.51*Math.sin(t*1.19):0)
   this.actor.root.scale.setScalar(show?1:.88);this.actor.root.visible=true
   this.shadow.visible=!show;this.shadow.position.set(r.x*lane,.031,.09)
   this.shadow.scale.set(1.75+r.y*.22,1.12+r.y*.16,1)
   this.gl.render(this.scene,this.cam);this.effects(r,dt,show)
 }
}
