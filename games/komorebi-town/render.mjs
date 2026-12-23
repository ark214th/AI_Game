import {Software} from './software.mjs?v=229'
import {nearSides,roomLayer} from './build.mjs?v=228'
import {model,connected} from './models.mjs?v=225'
import {N,L,pos,id,hash,key,valid} from './world.mjs?v=225'
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
const vs=`#version 300 es
precision highp float;
layout(location=0) in vec3 P;
layout(location=1) in vec3 N;
layout(location=2) in vec3 O;
layout(location=3) in vec3 S;
layout(location=4) in vec3 C;
layout(location=5) in vec2 attr;
uniform vec3 center,lightCenter;
uniform vec4 view;
uniform vec2 size;
uniform float clock,shadow;
out vec3 color,world,normal,light;
out float mat,height,distanceXZ;
void main(){
 float a=attr.y;
 mat2 rot=mat2(cos(a),-sin(a),sin(a),cos(a));
 vec3 p=P*S; p.xz=rot*p.xz;
 world=p+O;normal=N;normal.xz=rot*N.xz;
 mat=attr.x; height=P.y+.5;color=C;
 if(mat==2.)world.x+=sin(clock*1.7+world.z*.6+world.x*.3)*.048;
 vec3 q=world-lightCenter;
 light=vec3(q.x+q.y*.55,q.z+q.y*.38,-q.y)/vec3(22.,22.,46.);
 if(shadow>.5){gl_Position=vec4(light,1.);return;}
 q=world-center;
 float d=dot(view.yx,q.xz);
 distanceXZ=-d;
 gl_Position=vec4(dot(vec2(view.x,-view.y),q.xz)*size.x,(q.y*view.w-d*view.z)*size.y,-(d*view.w+q.y*view.z)/100.,1.);
}`
const fs=`#version 300 es
precision highp float;
in vec3 color,world,normal,light;
in float mat,height,distanceXZ;
uniform vec2 horizon;
uniform highp sampler2D depthMap;
uniform float clock,dark,rain,sunset,alpha,grid,shadow;
out vec4 outColor;
void main(){
 if(shadow>.5){outColor=vec4(1.);return;}
 vec3 L=light*.5+.5;
 float shade=0.;
 if(all(lessThan(abs(light.xy),vec2(.995)))){
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
    shade+=step(texture(depthMap,L.xy+vec2(float(i),float(j))*.00104).r+.00064,L.z)/9.;
 }
 float side=normal.y*.145-normal.x*.096-normal.z*.045+.878;
 vec3 col=color*side*(.91+height*.09);
 if(mat==5.)col*=1.12;
 if(mat==1.){
  float w=sin(world.x*5.+clock*1.5)+cos(world.z*10.-clock)+sin(world.x*3.+world.z*6.+clock);
  col=mix(vec3(.13,.67,.8),vec3(.37,.89,.89),.58+w*.12);
  col+=smoothstep(2.1,2.65,w)*.38;
 }
 if(mat==4.)col+=.018*sin(world.z*.7+world.x*.55);
 col*=mix(vec3(1.),vec3(.78,.83,.88),shade*(1.-rain*.5));
 col*=mix(vec3(1.),vec3(1.09,.76,.65),sunset);
 col*=mix(vec3(1.),vec3(.38,.47,.72),dark);
 col*=mix(vec3(1.),vec3(.77,.85,.96),rain);
 if(mat==3.)col=mix(col,vec3(1.,.79,.35),max(dark,sunset)*.98);
 if(grid>.5&&normal.y>.9){
  vec2 e=abs(fract(world.xz)-.5);
  col=mix(col,vec3(.22,.37,.3),.23*(1.-smoothstep(.0,.022,min(e.x,e.y))));
 }
 // Premultiplied coverage depends on horizontal distance, never roof height.
 float cover=1.-smoothstep(horizon.x,horizon.y,distanceXZ);
 outColor=vec4(col*cover,alpha*cover);
}`
export const rgb=c=>{let n=parseInt(c,16);return [(n>>16)/255,((n>>8)&255)/255,(n&255)/255]}
export class Renderer{
 constructor(canvas){
  this.canvas=canvas
  const gl=this.gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:false})
  this.cam={x:29.5,y:4.7,z:33,a:.42,e:.65,zoom:.79}
  this.dirty=true
  if(!gl){this.software=new Software(canvas);return}
  const prog=this.program=gl.createProgram()
  for(const [kind,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
   gl.attachShader(prog,s)
  }
  gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
  gl.useProgram(prog);this.uniform={}
  for(const k of 'center lightCenter view size clock shadow dark rain sunset grid alpha horizon'.split(' '))this.uniform[k]=gl.getUniformLocation(prog,k)
  const cube=[]
  for(let d=0;d<3;d++)for(let side of [-1,1])for(let j of [0,1,2,2,1,3]){
   const p=[0,0,0],n=[0,0,0];n[d]=side;p[d]=side*.5
   p[(d+1)%3]=((j&1)-.5)*side;p[(d+2)%3]=(j>>1)-.5;cube.push(...p,...n)
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(cube),gl.STATIC_DRAW)
  for(let j=0;j<2;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,3,gl.FLOAT,false,24,j*12)}
  for(let j=2;j<6;j++){gl.enableVertexAttribArray(j);gl.vertexAttribDivisor(j,1)}
  this.static=gl.createBuffer();this.dynamic=gl.createBuffer()
  this.depth=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.depth)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,1024,1024,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
  for(let k of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST)
  this.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.depth,0)
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)

 }
 sync(w,h){
  const c=this.cam
  this.w=w;this.h=h;this.unit=Math.min(w/16,h/10.4)*c.zoom
  this.cos=Math.cos(c.a);this.sin=Math.sin(c.a);this.s=Math.sin(c.e);this.t=Math.cos(c.e)
 }
 screen(x,y,z){
  const c=this.cam,dx=x-c.x,dz=z-c.z
  return [this.w/2+(dx*this.cos-dz*this.sin)*this.unit,this.h/2+((dx*this.sin+dz*this.cos)*this.s-(y-c.y)*this.t)*this.unit]
 }
 plane(u,v,y){
  const c=this.cam,X=(u-this.w/2)/this.unit,Z=((v-this.h/2)/this.unit+(y-c.y)*this.t)/this.s
  return [c.x+X*this.cos+Z*this.sin,c.z-X*this.sin+Z*this.cos]
 }
 pick(u,v){
  const [x,z]=this.plane(u,v,0),o=[x,0,z],d=[this.sin*this.t/this.s,1,this.cos*this.t/this.s]
  let hi=-Infinity,hit
  for(const [k,X,Y,Z,W,H,D] of this.bounds){
   if(Math.abs(X-x-Y*d[0])>W*.5+Math.abs(d[0])*H*.5||Math.abs(Z-z-Y*d[2])>D*.5+Math.abs(d[2])*H*.5)continue
   const p=[X,Y,Z],sz=[W,H,D];let lo=-Infinity,max=Infinity,side
   for(let j=0;j<3;j++){
    let delta=p[j]-o[j],r=sz[j]/2
    if(Math.abs(d[j])<1e-7){if(Math.abs(delta)>r){max=-Infinity;break}continue}
    let a=delta/d[j],b=r/Math.abs(d[j])
    lo=Math.max(lo,a-b);if(a+b<max){max=a+b;side=j}
    if(max<lo||max<hi)break
   }
   if(max>=lo&&max>hi){hi=max;const n=[0,0,0];n[side]=Math.sign(d[side]);hit={k,n}}
  }
  return hit
 }
 add(data,boxes,x,y,z,a=0){
  const cs=Math.cos(a),sn=Math.sin(a)
  for(let [l,h,b,w,t,d,c,f] of boxes)data.push(x+cs*l+sn*b,y+h,z+cs*b-sn*l,w,t,d,...rgb(c),f,a)
 }
 build(m,cut){
  const data=[],c=this.cam,range=this.range(),bounds=this.bounds=[],gl=this.gl
  const sides=nearSides(c.a)
  this.veil=[];this.panes=[];this.doorPanels=[]
  this.doors=[];this.built=[c.x,c.z,range];this.lights=[];this.smoke=[];this.fruit=[];this.water=[]
  const opaque=i=>i>0&&i<=36&&i!==5
  for(let [k,v] of (m.around?m.around(c.x,c.z,range):m)){
   const [x,y,z]=pos(k),i=id(v)
   if(y>cut||Math.abs(x-c.x)>range||Math.abs(z-c.z)>range)continue
   if(this.movingKeys?.has(k))continue
   const animating=this.omit?.has(k)
   const layer=roomLayer(this.room,x,y,z,sides),near=layer==='near'
   if(layer==='roof')continue
   if(i===48){if(!animating)this.doors.push([x,y,z,v,near]);if(!near)bounds.push([k,x+.5,y+1,z+.5,1,2,1]);continue}
   if(opaque(i)&&(!this.room||y<this.room.y-1)&&y<cut&&opaque(id(m.get(k+L)))&&x&&x<255&&z&&z<255&&[1,-1,N,-N].every(t=>opaque(id(m.get(k+t)))))continue
   const boxes=connected(m,k,v,x,z,Math.abs(x-c.x)+Math.abs(z-c.z)>20)
   // Transparent walls are visual only. A tap still reaches the furniture.
   if(near){this.add(i===47?this.panes:this.veil,boxes,x+.5,y,z+.5);continue}
   if(!animating)this.add(data,boxes,x+.5,y,z+.5)
   if(i===5)this.water.push([x,y,z])
   if(i===49)this.smoke.push([x+.5,y+1.3,z+.5])
   if([47,64,94,110,106].includes(i))this.lights.push([x+.5,y+(i===94?2:.65),z+.5])
   if(i===113||i===114)this.fruit.push([x,y,z])
   if(i<=36)bounds.push([k,x+.5,y+(i===5?.405:.5),z+.5,1,i===5?.81:1,1])
   else for(let [a,b,d,w,h,t] of boxes)bounds.push([k,x+.5+a,y+b,z+.5+d,w,h,t])
  }
  this.count=data.length/11
  if(this.software)this.scene=new Float32Array(data)
  else{gl.bindBuffer(gl.ARRAY_BUFFER,this.static);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)}
  this.dirty=false;this.cast=true;this.cut=cut
 }
 layers(){return [[this.veil,.28],[this.panes,.4],[this.doorPanels,.76]].filter(([data])=>data.length)}
 range(){return Math.min(66,Math.ceil(Math.hypot(this.w,this.h/this.s)/this.unit*.5+7))}
 draw(buffer,n){
  if(!n)return
  const gl=this.gl
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  for(let j=2;j<6;j++)gl.vertexAttribPointer(j,j===5?2:3,gl.FLOAT,false,44,(j-2)*12)
  gl.drawArraysInstanced(gl.TRIANGLES,0,36,n)
 }
 // Fade into the sky along the ground plane. Objects at the same distance
 // keep the same coverage from their base to the top of the roof.
 horizon(line,ground=this.cam.y-1.02){
  if(!line)return [256,257]
  // Move the fade beyond the scene as the last strip of sky leaves the frame.
  const far=((.5-line)*this.h/this.unit+(this.cam.y-ground)*this.t)/this.s+Math.max(0,.06-line)**2*10000
  const band=Math.min(3.5,far*.24)
  return [far-band*.45,far+band*.55]
 }
 render(m,cut,t,env,actors,ghost,grid,line=0,ground){
  let gl=this.gl,U=this.uniform,c=this.cam
  if(this.dirty||cut!==this.cut||Math.hypot(this.built[0]-c.x,this.built[1]-c.z)>5||this.range()>this.built[2]+2||this.range()<this.built[2]-6)this.build(m,cut)
  const horizon=this.horizon(line,ground)
  if(this.software)return this.software.render(this,t,env,actors,ghost,grid,horizon)
  gl.uniform2f(U.horizon,...horizon)
  gl.uniform1f(U.clock,t)
  if(this.cast){
   gl.uniform3f(U.lightCenter,c.x,3,c.z)
   gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.viewport(0,0,1024,1024)
   gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1f(U.shadow,1);this.draw(this.static,this.count)
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,this.depth);this.cast=false
  }
  gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
  if(line)gl.clearColor(0,0,0,0)
  else gl.clearColor(.46-env.dark*.32,.8-env.dark*.58,.88-env.dark*.51,1)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform3f(U.center,c.x,c.y,c.z);gl.uniform4f(U.view,this.cos,this.sin,this.s,this.t)
  gl.uniform2f(U.size,2*this.unit/this.w,2*this.unit/this.h)
  for(let [k,v] of Object.entries({...env,grid:+grid,alpha:1,shadow:0}))gl.uniform1f(U[k],v)
  this.draw(this.static,this.count)
  gl.uniform1f(U.grid,0)
  const dynamic=data=>{gl.bindBuffer(gl.ARRAY_BUFFER,this.dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);this.draw(this.dynamic,data.length/11)}
  dynamic(actors)
  if(ghost.length){
   gl.enable(gl.BLEND);gl.uniform1f(U.alpha,.55);gl.depthFunc(gl.LEQUAL)
   dynamic(ghost);gl.depthFunc(gl.LESS);gl.disable(gl.BLEND)
  }
  // Blend the closest surface only, even where bricks, windows and trim overlap.
  const layers=this.layers()
  if(layers.length){
   gl.colorMask(false,false,false,false)
   for(const [data] of layers)dynamic(data)
   gl.colorMask(true,true,true,true)
   gl.enable(gl.BLEND);gl.depthFunc(gl.EQUAL)
   for(const [data,opacity] of layers){gl.uniform1f(U.alpha,opacity);dynamic(data)}
   gl.depthFunc(gl.LESS);gl.disable(gl.BLEND)
  }
 }
}
