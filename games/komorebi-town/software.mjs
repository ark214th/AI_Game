// Fallback for browsers with accelerated graphics disabled. Rasterize the same
// instanced boxes with an orthographic depth buffer, caching the still scenery.
export class Software {
 constructor(canvas){
  this.ctx=canvas.getContext('2d',{alpha:true})
  this.temp=document.createElement('canvas')
  this.buf=this.temp.getContext('2d',{alpha:true})
 }
 resize(w,h){
  this.w=this.temp.width=w;this.h=this.temp.height=h
  this.image=this.buf.createImageData(w,h)
  this.pixels=new Uint32Array(this.image.data.buffer)
  this.depth=new Float32Array(w*h)
  this.savedDepth=new Float32Array(w*h)
  this.saved=new Uint32Array(w*h)
  this.backdrop=null
  this.tag=''
 }
 // Each face is a parallelogram. Interpolate depth over its horizontal spans.
 face(x,y,z,ux,uy,uz,vx,vy,vz,color,alpha){
  const det=ux*vy-vx*uy
  if(Math.abs(det)<.01)return
  if(uy<0){x+=ux;y+=uy;z+=uz;ux=-ux;uy=-uy;uz=-uz}
  if(vy<0){x+=vx;y+=vy;z+=vz;vx=-vx;vy=-vy;vz=-vz}
  const a=(uz*vy-vz*uy)/(ux*vy-vx*uy),b=(vz*ux-uz*vx)/(ux*vy-vx*uy)
  const start=Math.max(0,Math.ceil(y-.5)),stop=Math.min(this.h,Math.ceil(y+uy+vy-.5))
  for(let j=start;j<stop;j++){
   const f=j+.5-y
   const l=x+(f<uy?ux*f/uy:ux+vx*(f-uy)/vy)
   const r=x+(f<vy?vx*f/vy:vx+ux*(f-vy)/uy)
   const lo=Math.max(0,Math.ceil(Math.min(l,r)-.5)),hi=Math.min(this.w,Math.ceil(Math.max(l,r)-.5))
   let q=z+a*(lo+.5-x)+b*f,idx=j*this.w+lo
   for(let i=lo;i<hi;i++,idx++,q+=a)if(q>this.depth[idx]){
    this.depth[idx]=q
    if(alpha&&alpha!==true){
     const bg=this.backdrop[idx],a=alpha,b=1-a
     this.pixels[idx]=0xff000000|((bg&255)*b+(color&255)*a)|((((bg>>8)&255)*b+((color>>8)&255)*a)<<8)|((((bg>>16)&255)*b+((color>>16)&255)*a)<<16)
    }else this.pixels[idx]=alpha?(((this.pixels[idx]>>>1)&0x7f7f7f7f)+((color>>>1)&0x7f7f7f7f))|0xff000000:color
   }
  }
 }
 boxes(r,data,env,grid,alpha=false){
  const {dark,sunset,rain}=env,S=this.w/r.w*r.unit
  const cc=r.cos,ss=r.sin,te=r.t,se=r.s,cam=r.cam
  const rr=255*(1-.61*dark)*(1+.09*sunset)*(1-.23*rain)
  const gg=255*(1-.52*dark)*(1-.24*sunset)*(1-.15*rain)
  const bb=255*(1-.27*dark)*(1-.35*sunset)*(1-.04*rain)
  for(let i=0;i<data.length;i+=11){
   const X=data[i]-cam.x,Y=data[i+1]-cam.y,Z=data[i+2]-cam.z
   const d=X*ss+Z*cc
   const cx=this.w*.5+(X*cc-Z*ss)*S,cy=this.h*.5+(d*se-Y*te)*S,cz=d*te+Y*se
   const w=data[i+3],h=data[i+4],l=data[i+5],bound=(w+h+l)*S*.5+1
   if(cx<-bound||cy<-bound||cx>this.w+bound||cy>this.h+bound)continue
   const a=data[i+10],co=Math.cos(a),si=Math.sin(a),u=ss*co-cc*si,v=cc*co+ss*si
   const ax=v*S*w,ay=u*se*S*w,az=u*te*w,bx=-u*S*l,by=v*se*S*l,bz=v*te*l,dy=-te*S*h,dz=se*h
   let red=rr*data[i+6],green=gg*data[i+7],blue=bb*data[i+8],mat=data[i+9]
   if(mat===3){
    let glow=Math.max(dark,sunset);red+=(255-red)*glow;green+=(197-green)*glow;blue+=(86-blue)*glow
   }
   if(mat===5){red*=1.12;green*=1.12;blue*=1.12}
   const color=f=>0xff000000|Math.min(255,red*f)|Math.min(255,green*f)<<8|Math.min(255,blue*f)<<16
   const x=cx-(ax+bx)*.5,y=cy-(ay+by+dy)*.5,z=cz-(az+bz+dz)*.5
   const gx=grid&&w>=.99&&l>=.99?1-.8/S:1
   if(gx!==1)this.face(x,y+dy,z+dz-.001,ax,ay,az,bx,by,bz,color(.82),alpha)
   this.face(x,y+dy,z+dz,ax*gx,ay*gx,az*gx,bx*gx,by*gx,bz*gx,color(1.02),alpha)
   let p=u>=0?1:0
   this.face(x+ax*p,y+ay*p,z+az*p,bx,by,bz,0,dy,dz,color(p?.75:.91),alpha)
   p=v>=0?1:0
   this.face(x+bx*p,y+by*p,z+bz*p,ax,ay,az,0,dy,dz,color(p?.84:.95),alpha)
  }
 }
 render(r,t,env,actors,ghost,grid,[near,far]){
  const ratio=Math.min(1.35,Math.sqrt((r.moving?410000:1300000)/(r.w*r.h)))
  const w=Math.round(r.w*ratio),h=Math.round(r.h*ratio)
  if(this.w!==w||this.h!==h)this.resize(w,h)
  const tag=[...Object.values(r.cam),Math.round(env.dark*32),Math.round(env.sunset*32),env.rain,grid].join(',')
  if(this.tag!==tag||this.data!==r.scene){
   this.tag=tag;this.data=r.scene;this.depth.fill(-500)
   this.pixels.fill(env.dark>.5?0xff65432b:0xffe6ce82)
   this.boxes(r,r.scene,env,grid)
   // Small contact shadows along depth discontinuities.
   const gap=Math.max(1,Math.round(r.unit*ratio*.055))
   for(let j=gap*w+gap;j<w*h;j++){
    const z=this.depth[j]
    if(this.depth[j-gap]-z>.16||this.depth[j-w*gap]-z>.16){
     const c=this.pixels[j]
     this.pixels[j]=(c-((c>>>3)&0x001f1f1f))|0xff000000
    }
   }
   this.saved.set(this.pixels);this.savedDepth.set(this.depth)
  }else{this.pixels.set(this.saved);this.depth.set(this.savedDepth)}
  const ripples=[]
  for(const [x,y,z] of r.water){
   if(y>r.cut)continue
   const time=t*1.75+x*29+z*13.3
   const width=Math.max(0,Math.sin(time))*.43
   if(width>.025)ripples.push(x+.5+Math.sin(time*.5)*.24,y+.819,z+.5+Math.cos(time*.28)*.31,width,.01,.054,.72,.98,1,0,0)
  }
  this.boxes(r,ripples,env,false)
  this.boxes(r,actors,env,false);if(ghost.length)this.boxes(r,ghost,env,false,true)
  const layers=r.layers()
  if(layers.length){
   this.backdrop??=new Uint32Array(this.pixels.length)
   this.backdrop.set(this.pixels)
   for(const [data,opacity] of layers)this.boxes(r,data,env,false,opacity)
  }
  // Undo the camera pitch to recover horizontal distance from pixel row
  // and the depth buffer. Canvas ImageData uses straight alpha.
  if(near<256){
   const step=r.s/(r.unit*w/r.w)
   for(let y=0;y<h;y++){
    const row=(h*.5-y-.5)*step
    for(let j=y*w,end=j+w;j<end;j++){
     const d=row-this.depth[j]*r.t
     if(d<=near)continue
     const f=Math.min(1,(d-near)/(far-near))
     this.image.data[4*j+3]=255*(1-f*f*(3-2*f))
    }
   }
  }
  this.buf.putImageData(this.image,0,0)
  this.ctx.clearRect(0,0,r.canvas.width,r.canvas.height)
  this.ctx.drawImage(this.temp,0,0,r.canvas.width,r.canvas.height)
 }
}
