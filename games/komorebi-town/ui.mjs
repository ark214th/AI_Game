import {model,actor} from './models.mjs?v=225'
import {items,id} from './world.mjs?v=225'
import {rgb} from './render.mjs?v=228'
const glyph={
 rect:'M3 5H21V19H3ZM9 5V19M15 5V19M3 12H21',
 line:'M2 9H22V15H2ZM9 9V15M15 9V15',
 up:'M5 12L12 5L19 12M12 5V21',
 jump:'M4 19Q12 22 20 19M6 9L12 3L18 9M12 3V16',
 hand:'M7 13V5A1.5 1.5 0 0 1 10 5V11V3A1.5 1.5 0 0 1 13 3V11V5A1.5 1.5 0 0 1 16 5V12V8A1.5 1.5 0 0 1 19 8V15Q19 22 13 22Q9 22 7 19L3 14Q2 10 7 13Z',
 copy:'M8 8H20V21H8ZM4 15H3V3H15V5',
 palette:'M12 21A9 9 0 1 1 21 11Q21 15 17 15H14Q12 15 14 18Q15 21 12 21ZM7 11V12M10 7V8M15 7V8M17 10V11',
 box:'M3 8L12 4L21 8L12 12ZM3 8V17L12 21L21 17V8M12 12V21M8 6L17 10V14',
 play:'M7 4L20 12L7 20Z',

 leaf:'M20 3C7 2 1 8 5 17C14 22 22 16 20 3ZM3 22L15 9M9 16L9 11M12 13H16',
 close:'M6 6L18 18M6 18L18 6',plus:'M4 12H20M12 4V20',minus:'M4 12H20',
 sun:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5',
 moon:'M20 15A9 9 0 0 1 9 3A9.5 9.5 0 1 0 20 15Z',
 rain:'M5 14A4 4 0 1 1 6 6A6 6 0 0 1 18 8A3 3 0 1 1 18 14ZM8 17L7 20M13 17L12 21M18 17L17 20',
 menu:'M4 6H20M4 12H20M4 18H20',camera:'M3 7H7L9 4H15L17 7H21V20H3ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13',
 book:'M12 6Q8 3 3 5V19Q7 17 12 20Q17 17 21 19V5Q15 3 12 6V20',
 build:'M3 19L12 10L15 13L6 22ZM8 6L12 2Q17 2 20 6L22 9L19 12L15 8L12 10ZM15 13L18 10',
 walk:'M15 5A2 2 0 1 1 11 5A2 2 0 1 1 15 5M5 13L8 9L12 8L16 12L20 13M12 9L10 15L15 17L16 22M10 15L8 19L4 21',
 left:'M4 10A8 8 0 1 1 5 17M4 4V10H10',right:'M20 10A8 8 0 1 0 19 17M20 4V10H14',
 target:'M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12M12 2V6M12 18V22M2 12H6M18 12H22M12 11V13',
 cube:'M3 7L12 2L21 7V17L12 22L3 17ZM3 7L12 12L21 7M12 12V22',
 layers:'M2 8L12 3L22 8L12 13ZM2 12L12 17L22 12M2 16L12 21L22 16',
 undo:'M9 5L3 11L9 17M4 11H14Q21 11 21 19',redo:'M15 5L21 11L15 17M20 11H10Q3 11 3 19',
 erase:'M3 14L14 3L22 11L13 20H9ZM9 8L17 16M10 20H22',
 edit:'M3 21L5 14L17 2L22 7L10 19ZM14 5L19 10',
 move:'M2 12H22M12 2V22M5 9L2 12L5 15M19 9L22 12L19 15M9 5L12 2L15 5M9 19L12 22L15 19',
 mail:'M2 5H22V19H2ZM2 5L12 13L22 5',
 bag:'M4 7H20L21 21H3ZM8 10V6A4 4 0 0 1 16 6V10M9 14H15',
 ok:'M4 13L10 19L21 5',sound:'M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
 mute:'M3 9H7L12 4V20L7 15H3ZM16 9L22 15M16 15L22 9',
 shirt:'M8 3L2 7L5 12L8 10V21H16V10L19 12L22 7L16 3Q12 10 8 3Z',
 heart:'M12 21L4 13C-2 5 8 0 12 7C16 0 26 5 20 13Z',
 home:'M2 12L12 3L22 12M5 10V21H19V10M10 21V14H14V21',
 help:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9A3 3 0 1 1 13 12Q12 12 12 14M12 17V17.2',
 map:'M3 5L9 3L15 5L21 3V19L15 21L9 19L3 21ZM9 3V19M15 5V21'
}
export const $=id=>document.getElementById(id)
export const icon=name=>name?'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyph[name]+'"/></svg>':''
export const btn=(action,glyph,label,cls='',only=false)=>'<button data-do="'+action+'" class="'+cls+(only?' circle':'')+'" aria-label="'+label+'">'+icon(glyph)+(only?'':label)+'</button>'
export const tile=(v,chosen)=>'<button class="tile '+(chosen?'on':'')+'" data-do="item:'+v+'"><canvas width="144" height="108" data-v="'+v+'"></canvas><span style="--letters:'+items[id(v)].name.length+'">'+items[id(v)].name+'</span></button>'
// Orthographic icon pass. Reuse the same boxes as the playable model.
export function thumbnail(canvas,boxes){
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height
 const pt=(x,y,z)=>[.88*x-.47*z,.25*x+.46*z-.86*y]
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
 let shapes=boxes.map(([x,y,z,w,h,d,c])=>{
  const p=Array.from({length:8},(_,i)=>pt(x+(i&1?.5:-.5)*w,y+(i&2?.5:-.5)*h,z+(i&4?.5:-.5)*d))
  for(let [a,b] of p){left=Math.min(left,a);top=Math.min(top,b);right=Math.max(right,a);bottom=Math.max(bottom,b)}
  return {p,c,depth:.47*x+.6*y+.88*z-.19*(w+h+d)}
 })
 const size=.94*Math.min(W/(right-left),H/(bottom-top))
 ctx.translate(W/2,H/2);ctx.scale(size,size);ctx.translate(-(left+right)/2,-(top+bottom)/2)
 for(let {p,c} of shapes.sort((a,b)=>a.depth-b.depth)){
  for(let [idx,light] of [[[1,3,7,5],.76],[[4,5,7,6],.93],[[2,3,7,6],1.08]]){
   ctx.beginPath();for(let j of idx)ctx.lineTo(...p[j]);ctx.closePath()
   ctx.fillStyle=ctx.strokeStyle='rgb('+rgb(c).map(v=>Math.floor(v*255*light)).join(',')+')';ctx.lineWidth=.65/size;ctx.fill();ctx.stroke()
  }
 }
}
export function thumbs(el){el.querySelectorAll('[data-v]').forEach(c=>thumbnail(c,model(+c.dataset.v)))}
