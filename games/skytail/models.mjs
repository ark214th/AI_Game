import * as T from './vendor/three.module.min.js'
import {random,wardrobe,lane} from './core.mjs'
export const pi=Math.PI, white=0xfff6db,blue=0x194371,wood=0x9a5334,gold=0xffbd19,red=0xf44933,teal=0x00bcbb,ink=0x271d3b
const shapes=new Map()
function shape(k,make){if(!shapes.has(k))shapes.set(k,make());return shapes.get(k)}
export function group(p,x=0,y=0,z=0){const g=new T.Group();p?.add(g);g.position.set(x,y,z);return g}
function part(p,geo,c,x,y,z,a,b,d){
  const m=new T.Mesh(geo,null);m.userData.c=c;m.position.set(x,y,z);m.scale.set(a,b,d);p.add(m);return m
}
export const box=(p,c,x,y,z,w,h,d)=>part(p,shape('b',()=>new T.BoxGeometry()),c,x,y,z,w,h,d)
export const ball=(p,c,x,y,z,w,h=w,d=w,n=10)=>part(p,shape('s'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.65))),c,x,y,z,w,h,d)
export const cyl=(p,c,x,y,z,r,h,t=1,n=10)=>part(p,shape('c'+t+'-'+n,()=>new T.CylinderGeometry(t,1,1,n)),c,x,y,z,r,h,r)
function ring(p,c,x,y,z,r,b,n=22){return part(p,shape('r'+b+n,()=>new T.TorusGeometry(1,b,6,n)),c,x,y,z,r,r,r)}
function rod(p,c,a,b,r,n=6){
  const v=new T.Vector3(...a),w=new T.Vector3(...b),m=cyl(p,c,...v.clone().lerp(w,.5).toArray(),r,v.distanceTo(w),1,n)
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize());return m
}
function star(p,c,x,y,z,r){
  return part(p,shape('star',()=>{
    const path=new T.Shape()
    for(let i=0;i<10;i++){const t=i*pi/5,a=i%2?.49:1;path[i?'lineTo':'moveTo'](Math.sin(t)*a,Math.cos(t)*a)}
    path.closePath();return new T.ExtrudeGeometry(path,{depth:.06,bevelThickness:.04,bevelSize:.04,bevelSegments:1})
  }),c,x,y,z,r,r,r)
}
// Merge the coloured solids of each moving part. Vertices are shaded in a single pass.
const uniforms={curve:{value:0},haze:{value:new T.Vector3()},light:{value:new T.Vector3()}}
export function weather(turn,fog,tint){
  uniforms.curve.value=turn
  for(const [k,v] of [['haze',fog],['light',tint]])uniforms[k].value.set(...v)
}
const material=new T.ShaderMaterial({uniforms,vertexColors:true,vertexShader:`
  uniform float curve;
  uniform vec3 haze,light;
  varying vec3 col;
  void main(){
    vec3 w=(modelMatrix*vec4(position,1.)).xyz;
    float d=clamp(-w.z,0.,125.);
    w.x+=curve*d*d;
    w.y-=d*d*.00125;
    vec3 N=normalize(mat3(modelMatrix)*normal);
    float k=dot(N,vec3(-.51,.81,.29));
    vec3 shade=mix(vec3(.62,.63,.76),vec3(1.12,1.075,1.),smoothstep(-.58,.95,k));
    vec3 rim=vec3(.22,.17,.13)*pow(max(0.,dot(N,vec3(-.67,.38,-.63))),5.);
    vec3 base=color*shade*light+rim;
    float fog=smoothstep(4.,108.,d);
    base+=vec3(.011,.009,.018)*clamp(w.y*.3,0.,1.);
    col=mix(base,haze,fog*.99);
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
  }`,fragmentShader:'varying vec3 col;void main(){gl_FragColor=vec4(col,1.);}'})
export function bake(p,parent){
  const pos=[],norm=[],colors=[],idx=[]
  p.updateMatrixWorld(true)
  const v=new T.Vector3(),nm=new T.Matrix3()
  p.traverse(m=>{
    if(!m.isMesh)return
    const g=m.geometry,c=m.userData.c,base=pos.length/3
    nm.getNormalMatrix(m.matrixWorld)
    for(let i=0;i<g.attributes.position.count;i++){
      v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m.matrixWorld);pos.push(v.x,v.y,v.z)
      v.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(nm).normalize();norm.push(v.x,v.y,v.z)
      colors.push(c>>16&255,c>>8&255,c&255)
    }
    if(g.index)for(const i of g.index.array)idx.push(base+i)
    else for(let i=0;i<g.attributes.position.count;i++)idx.push(base+i)
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  geo.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
  geo.setIndex(idx)
  const out=new T.Mesh(geo,material);parent?.add(out);out.frustumCulled=false;return out
}
const sides=[-1,1]
function envelope(p,x,y,z,s){
  const g=group(p,x,y,z);g.scale.setScalar(s)
  box(g,0xc55a28,0,0,0,1.18,.78,.14)
  box(g,0xfffbdb,0,0,.02,1.12,.72,.15)
  for(const i of sides){
    box(g,0xe09553,i*.26,.157,.103,.64,.04,.02).rotation.z=.55*i
    box(g,0xeab773,i*.31,-.19,.103,.51,.025,.02).rotation.z=-.58*i
  }
  ball(g,red,0,-.016,.115,.128,.128,.04)
}
export function item(k){
  const g=group()
  if(k==='coin'||k==='star'){
    cyl(g,0xff8f00,0,0,0,.343,.105,1,20).rotation.x=pi/2
    for(const i of sides){
      cyl(g,0xffbf00,0,0,.06*i,.304,.02,1,20).rotation.x=pi/2
      ring(g,0xffed56,0,0,.06*i,.307,.10)
      star(g,0xff9020,0,0,.075*i,.245)
      star(g,0xfffb89,0,.017,.094*i,.214)
    }
  }else if(k==='letter'){
    envelope(g,0,0,0,1.02)
    for(const i of sides)for(let j=0;j<3;j++){
      ball(g,0xfffddf,i*(.69-j*.04),.16-j*.14,0,.28-j*.045,.091,.07).rotation.z=i*.5
    }
  }else if(k==='ring'){
    ring(g,0xff9314,0,0,0,1.05,.12,32);ring(g,0xfff75e,0,0,.08,1.03,.06,32)
    for(let i=0;i<4;i++)star(g,white,1.05*Math.sin(i*pi/2),1.05*Math.cos(i*pi/2),.15,.205)
  }else if(k==='pad'){
    box(g,blue,0,0,0,2,.12,1.85)
    box(g,0x14edaa,0,.075,0,1.92,.07,1.76)
    for(const i of sides)for(let j=-1;j<=1;j++)box(g,white,.31*i,.12,j*.48,.78,.04,.145).rotation.y=-i*.43
  }else if(k==='guard'){
    ball(g,0x0289eb,0,0,0,.51,.53,.22)
    ring(g,0x9affff,0,0,.1,.5,.09)
    for(const i of sides)box(g,white,.125*i,0,.24,.34,.125,.07).rotation.z=i*.82
  }else if(k==='gem'||k==='ruby'){
    const a=k==='gem'?.49:.29
    cyl(g,0xf43893,0,-a*.27,0,.01,a*1.25,a*100,7)
    cyl(g,0xff93cf,0,a*.59,0,a,a*.49,.59,7)
    star(g,white,-a*.38,a*.48,a,.14)
  }else if(k==='rich'){
    for(const i of sides){
      cyl(g,0xffae00,i*.22,i*.11,i*.08,.34,.113,1,16).rotation.x=pi/2
      ring(g,0xffff59,i*.22,i*.11,i*.08+.063,.31,.105)
      star(g,white,i*.22,i*.11,i*.08+.1,.193)
    }
  }else if(k==='mag'){
    const u=group(g);u.rotation.z=-.3
    for(const i of sides){
      box(u,red,.31*i,.03,0,.24,.59,.24);box(u,white,.31*i,.37,0,.25,.2,.25)
    }
    part(u,shape('u',()=>new T.TorusGeometry(.31,.125,8,16,pi)),red,0,-.22,0,1,1,1).rotation.z=pi
  }else if(k==='X'){
    box(g,0x87442e,0,1.32,0,2.17,2.64,1.96)
    for(let j=0;j<6;j++)box(g,j%2?0xce6a36:0xe1803d,0,.23+j*.43,0,2.2,.402,2)
    for(const i of sides){
      box(g,0xffc064,i*.99,1.32,0,.235,2.64,2.13)
      box(g,0xffc064,0,1.32+i*1.19,0,2.26,.24,2.16)
      box(g,0xfaac4f,0,1.32,1.032,.21,2.84,.115).rotation.z=i*.68
      for(const j of sides)box(g,blue,i*1,1.32+j*1.17,0,.31,.33,2.21)
    }
    box(g,0x63262a,0,1.35,1.12,1,1,.08).rotation.z=pi/4
    box(g,red,0,1.35,1.18,.88,.88,.08).rotation.z=pi/4
    for(const i of sides)box(g,white,0,1.35,1.24,.16,.84,.04).rotation.z=i*pi/4
  }else{
    if(k==='T'){box(g,0x542a92,0,2.14,-1.5,2.28,1.12,3);for(let j=0;j<4;j++)box(g,0xeaaaff,0,2.72,-j,.18,.06,.61)}
    const low=k==='J',y=low?.55:1.92,c=low?0xe94024:0x7837bf
    for(const i of sides){
      box(g,blue,i*.965,y*.51,0,.16,y*1.02,.16)
      box(g,0x284664,i*.965,.08,0,.32,.16,.69)
      ball(g,gold,i*.975,y+.315,0,.105)
    }
    box(g,low?0x9f261b:0x462678,0,y,0,2.29,.695,.23)
    box(g,c,0,y,.035,2.22,.607,.23)
    for(let j=-2;j<=2;j++)for(const i of sides){
      const s=low?1:-1
      box(g,white,j*.438+i*.088,y,.158,.26,.103,.04).rotation.z=-i*s*.72
    }
    for(const i of sides)box(g,low?0xffba37:0xeaacff,0,y+i*.279,.16,2.23,.054,.04)
    if(!low){
      box(g,0x4e2e86,0,2.46,0,2.24,.55,.18)
      for(let i=-2;i<=2;i++)box(g,0x9f5cdb,i*.442,2.46,.05,.4,.47,.12)
    }
  }
  return bake(g)
}

export function deck(seed){
  const g=group(),r=random(seed+17)
  box(g,wood,0,-.27,0,7.8,.4,12)
  for(let i=0;i<16;i++){
    const z=i*.75-5.625
    box(g,[0xf6bc78,0xffcf90,0xfac684,0xfac17c][Math.floor(r()*4)],0,-.086,z,7.65,.172,.731)
    for(let j=0;j<4;j++)box(g,j%2?0xffdc9b:0xeaa664,r()*6.5-3.25,.002,z+r()*.52-.26,.28+r()*.66,.004,.015+r()*.02)
    for(const s of sides){
      box(g,0xae6e44,s*3.52,.003,z,.073,.007,.073)
      if(i%4<3)box(g,0xfff4c9,s*lane/2,.006,z,.104,.012,.75)
    }
  }
  for(const s of sides){
    for(let j=0;j<4;j++)box(g,[0xce8044,0xd68851,0xe39759,0xeba663][j],s*(3.63-j*.071),.006,0,.071,.011,12)
    box(g,0xb56436,s*3.81,.04,0,.29,.24,12)
    box(g,0xffd380,s*3.81,.17,0,.3,.06,12)
    for(let j=0;j<3;j++){
      const z=j*4-6,x=s*3.81
      box(g,0xdb9150,x-s*.43,.009,z-.14,.83,.012,.22).rotation.y=-s*.31
      cyl(g,wood,x,.44,z,.153,1.24,1,8);cyl(g,0x086f87,x,.92,z,.168,.21,1,8)
      cyl(g,gold,x,1.07,z,.18,.107,1,8)
      for(let i=0;i<4;i++){
        const y=n=>.82-.23*Math.sin(n*pi/4)
        rod(g,0xed9d49,[x,y(i),z+i],[x,y(i+1),z+i+1],.046)
      }
      for(let i=0;i<3;i++)cyl(g,[red,teal,gold][(i+j)%3],x,.47,z+i+1,.006,.37,28,3)
    }
    const z=1.9*s,x=4.18*s
    cyl(g,wood,x,1.93,z,.07,4.3)
    ball(g,gold,x,4.12,z,.14)
    const pole=group(g,x,3.86,z)
    pole.rotation.y=-s*.53
    for(let j=0;j<3;j++)box(pole,[s===1?teal:red,white,s===1?teal:red][j],s*.48,-.15-j*.32,0,.96,.325,.055)
    box(pole,gold,0,.05,0,2,.065,.08)
  }
  return bake(g)
}
function fir(g,x,y,z,c,s){
  cyl(g,wood,x,y+s*.38,z,s*.075,s*.8)
  for(let i=0;i<2;i++)cyl(g,i?c:0x09856e,x,y+s*(.87+i*.41),z,s*(.42-i*.1),s*1.17,.09,7)
}
function cottage(g,x,y,z,s,roof){
  const h=group(g,x,y,z);h.scale.setScalar(s)
  box(h,0xfff1c9,0,.8,0,2,1.6,1.6)
  box(h,0xffd595,0,.13,0,2.1,.26,1.72)
  cyl(h,roof,0,1.93,0,1.64,.99,.19,4).rotation.y=pi/4
  box(h,white,.58,2.04,-.27,.27,.79,.32)
  box(h,wood,.58,2.45,-.27,.37,.1,.42)
  for(const i of sides){
    box(h,blue,i*.59,.98,.816,.37,.55,.06)
    box(h,teal,i*.59,.71,.86,.53,.095,.11)
    box(h,blue,i,1,0,.05,.62,.4)
  }
  box(h,0x884732,0,.45,.821,.44,.9,.06)
}
export function island(variant){
  const g=group(),r=random(6523+variant),mill=variant%2===0
  const tree=[0x6aba46,0xff8228,0x00bdb3,0xff93b2][variant>>1]
  const roof=[0xeb552c,0x19859d,0x6951df,0x326892][variant>>1]
  cyl(g,0x6978a0,0,-3.5,0,1.6,6.4,3.4,11)
  cyl(g,0x5baf53,0,-.32,0,5.52,.6,.99,12)
  cyl(g,0xadd94e,0,-.068,0,5.42,.16,1,12)
  for(let i=0;i<17;i++){
    const a=i*2*pi/17,x=Math.cos(a),z=Math.sin(a),h=1+r()*3
    cyl(g,i%2?0xa39194:0x878aa6,x*4.6,-h*.5-.29,z*4.6,.51,h,2.15,6)
    ball(g,i%2?tree:0x89cf46,x*4.92,0,z*4.92,.83,.34+r()*.42,.79,6)
    if(i%2)fir(g,x*4.4,0,z*4.4,tree,.88+r()*1.45)
  }
  if(mill){
    cyl(g,white,0,3,0,1.92,6,.73,14)
    cyl(g,roof,0,6.82,0,1.88,2.08,.05,14)
    for(let j=0;j<3;j++)cyl(g,0xffbd69,0,1.12+j*2.22,0,1.93-j*.2,.145,1,14)
    box(g,blue,0,1,1.78,.84,1.92,.23)
    for(const i of sides)box(g,blue,i*.85,3.61,1.35,.39,.78,.38)
    cottage(g,-2.6,0,1.34,1.04,roof)
  }else{
    cottage(g,0,0,0,1.92,roof);cottage(g,-2.55,0,-1.97,1.3,roof)
    cottage(g,1.96,0,2.15,1.22,roof)
    fir(g,-2.93,0,.79,tree,2.46)
  }
  if(variant>=6)for(let i=0;i<5;i++)ball(g,tree,2.7+r(),1.81+r(),r()*3-1.5,1.24,1,1.28,7)
  return bake(g)
}
export function blades(){
  const g=group()
  for(let i=0;i<4;i++){
    const b=group(g);b.rotation.z=i*pi/2
    box(b,wood,0,2.12,0,.119,4.24,.14);box(b,white,.42,2.66,0,.78,2.99,.064)
    box(b,red,.42,3.93,0,.78,.24,.08)
    for(let j=0;j<4;j++)box(b,0xcc823d,.42,1.21+j*.97,.04,.92,.063,.059)
  }
  ball(g,wood,0,0,.1,.43);ball(g,gold,0,0,.32,.25);return bake(g)
}
export function balloon(c){
  const g=group()
  ball(g,c,0,0,0,1.65,1.99,1.65,12)
  cyl(g,white,0,0,0,1.683,.42,1,12);cyl(g,gold,0,-1.75,0,.46,.6,2.6,12)
  for(const s of sides)rod(g,wood,[s*.45,-2,0],[s*.28,-3,0],.045)
  box(g,wood,0,-3,0,.78,.55,.78);return bake(g)
}

// Each joint pivots in local space. The flying scarf and tail trail the turn.
export function fox(look){
  const [,,,scarf,coat,fur]=wardrobe[look],root=group(),body=group(root),head=group(body,0,.64,-.04)
  const dark=0x562e24,leather=0xa84a1f,shoe=0xf03520
  let g=group()
  ball(g,fur,0,0,0,.526,.463,.464,18)
  ball(g,white,0,-.18,-.211,.482,.251,.332,14)
  for(const i of sides){
    const ear=group(g,i*.35,.394,.012);ear.rotation.z=-i*.37
    cyl(ear,fur,0,.02,0,.249,.43,.46,7)
    cyl(ear,dark,0,.328,0,.117,.193,.06,7)
    cyl(ear,0xffd9b4,0,.045,-.115,.144,.374,.04,6)
    for(let j=0;j<3;j++)cyl(g,j===0?fur:white,i*(.452-.014*j),-.058-.089*j,-.03,.153,.36,0,7).rotation.z=-i*(1.26+.19*j)
    ball(g,ink,i*.201,-.035,-.49,.061,.097,.048)
    ball(g,white,i*.211,.008,-.536,.027)
    ball(g,0xff815e,i*.322,-.139,-.412,.071,.032,.026)
  }
  ball(g,dark,0,-.16,-.556,.063,.041,.041)
  for(const i of sides){
    rod(g,0x72342a,[0,-.22,-.548],[i*.067,-.248,-.531],.009)
    rod(g,0x72342a,[i*.067,-.248,-.531],[i*.119,-.206,-.534],.009)
  }
  cyl(g,0x5c2f26,0,.16,.006,.515,.133,.94,20).scale.z=.463
  box(g,gold,0,.165,.458,.186,.119,.048);box(g,leather,0,.165,.49,.097,.071,.03)
  for(const i of sides){
    const eye=group(g,.21*i,.234,-.356);eye.rotation.x=.5;eye.rotation.y=-.33*i
    ball(eye,dark,0,0,0,.225,.206,.096)
    ring(eye,gold,0,0,-.068,.167,.18)
    ball(eye,0x00b4ce,0,0,-.075,.154,.153,.055)
    ball(eye,white,.053,.049,-.123,.056,.032,.017)
  }
  for(let i=-1;i<=1;i++)cyl(g,fur,i*.104,.45,-.094,.128,.272,.01,7).rotation.z=.45-i*.32
  bake(g,head)
  g=group()
  ball(g,0xf2b565,0,-.051,0,.268,.191,.216)
  ball(g,coat,0,.151,0,.312,.342,.253,14)
  cyl(g,gold,0,-.024,0,.294,.062,1,14).scale.z=.236
  for(const i of sides)box(g,leather,i*.183,.212,0,.075,.399,.449)
  box(g,dark,0,.173,.264,.485,.411,.198)
  box(g,leather,0,.193,.288,.458,.392,.211)
  box(g,0xe88931,0,.29,.346,.49,.2,.12)
  envelope(g,0,.219,.423,.313);box(g,gold,0,.031,.416,.127,.084,.03)
  ball(g,scarf,0,.351,-.026,.37,.135,.344,14)
  bake(g,body)
  const legs=[],arms=[],wings=[]
  for(const i of sides){
    const hip=group(body,.136*i,-.108,0),knee=group(hip,0,-.246,0)
    g=group();ball(g,fur,0,-.137,0,.098,.2,.102)
    cyl(g,0xffdaa0,0,-.084,0,.129,.164,.96);bake(g,hip)
    g=group();ball(g,fur,0,-.09,0,.095,.17,.1);cyl(g,white,0,-.144,0,.107,.11)
    ball(g,shoe,0,-.238,-.044,.136,.136,.212)
    ball(g,white,0,-.306,-.048,.141,.062,.215)
    ball(g,0x71341e,0,-.337,-.044,.116,.038,.188)
    box(g,white,0,-.218,.138,.16,.048,.035)
    bake(g,knee);legs.push({hip,knee,i})
    const arm=group(body,.27*i,.26,0);g=group()
    ball(g,coat,0,-.114,0,.118,.2,.123)
    cyl(g,gold,0,-.203,0,.116,.053)
    ball(g,fur,0,-.294,-.043,.084,.157,.089).rotation.x=.37
    ball(g,dark,0,-.393,-.12,.109,.128,.131)
    ball(g,leather,-i*.081,-.378,-.167,.06);bake(g,arm);arms.push({arm,i})
    const wing=group(body,i*.172,.265,.24)
    g=group()
    for(let j=0;j<4;j++){
      ball(g,white,i*(.85-j*.119),.19-j*.11,-.08+j*.205,.932-j*.123,.11,.172).rotation.z=i*.19
    }
    ball(g,gold,.61*i,.173,.067,.65,.11,.196).rotation.z=i*.25
    star(g,0xffdb40,.689*i,.209,.289,.151)
    bake(g,wing);wings.push({wing,i})
  }
  const tail=group(body,0,-.059,.158);g=group()
  for(let j=0;j<6;j++){
    const a=[.102,.146,.187,.204,.171,.098,.006]
    cyl(g,j>=4?white:fur,0,.024*j*j,.11+j*.158,a[j],.21,a[j+1]/a[j],12).rotation.x=pi/2-.211*j
  }
  bake(g,tail)
  const ribbons=[]
  for(const i of sides){
    let p=group(body,i*.159,.375,.305)
    for(let j=0;j<5;j++){
      g=group();box(g,j===3?0xffde67:scarf,0,0,.092,.139-j*.008,.039,.198)
      bake(g,p);ribbons.push({p,i,j});p=group(p,0,0,.177)
    }
  }
  function pose(r,t,spin=0){
    const a=r.d*.84,st=Math.sin(a),run=!spin&&!r.slide&&!r.jump&&!r.flight
    const slide=r.slide>0,fly=r.flight>0,jump=r.jump>0
    root.position.set(r.x*lane,r.y,0);root.rotation.y=spin||-r.tilt*.31
    body.position.y=slide?.33:fly?.85:.706+(run?.069*Math.abs(st):0)-(r.landing||0)*.5
    body.rotation.set(slide?1.05:fly?-.83:jump?-.43:-.2,run?st*.135:0,-r.tilt*.28+(slide?.28:0))
    if(r.stun)body.rotation.x=.57
    if(jump&&r.jumps===2)body.rotation.x-=Math.min(1,r.jump/.65)*pi*2
    head.rotation.set(fly?.64:slide?-.77:.12,-body.rotation.y*.83,Math.sin(t*4)*.045)
    for(const {hip,knee,i} of legs){
      hip.rotation.x=slide?1.36:jump?i*.88+.57:fly?-.23+i*.3:.45+i*st*.89
      knee.rotation.x=slide?-.27:fly?-.55:jump?-1.03:-.59-.54*Math.sin(a+1.15)*i
    }
    for(const {arm,i} of arms){
      arm.rotation.z=i*(fly?1.35:jump?1.27:.31)
      arm.rotation.x=slide?-1.3:jump?.251:fly?.1:-i*st*1.05-.051
    }
    for(const {wing,i} of wings){wing.visible=fly;wing.rotation.z=i*(.34+.46*Math.sin(t*12))}
    tail.rotation.set(slide?-.31:fly?.41:.19+.098*Math.cos(a*2),1.04+.26*st-r.tilt*.37,0)
    for(const {p,i,j} of ribbons){
      p.rotation.set((j?0:fly?.58:slide?-.76:-.14)+Math.sin(t*15-j*.85)*.145,j?.045*Math.cos(t*7-j):-.7+i*.22-r.tilt*.55,i*.24)
    }
  }
  return {root,pose}
}
