// A press belongs to the finger that started it, even when the game pad
// already owns the primary touch. Never rely on a follow-up mouse click.
export function bindButtons(root,activate){
 const presses=new Map()
 function release(id){
  const press=presses.get(id)
  if(press){
   presses.delete(id)
   press.button.classList.remove('pressed')
  }
  return press
 }
 function reset(){for(const id of presses.keys())release(id)}
 function usable(b){return b?.isConnected&&!b.disabled&&!b.closest('[hidden]')}
 function contains(p,e){
  const r=p.bounds,d=p.slop
  return e.clientX>=r.left-d&&e.clientX<=r.right+d&&e.clientY>=r.top-d&&e.clientY<=r.bottom+d
 }
 root.addEventListener('pointerdown',e=>{
  if(e.button!==0)return
  const b=e.target.closest('[data-do]')
  if(!usable(b))return
  const action=b.dataset.do
  const instant=action==='jump'||action==='act'
  const press={button:b,action,instant,bounds:b.getBoundingClientRect(),slop:e.pointerType==='mouse'?0:12}
  presses.set(e.pointerId,press)
  try{b.setPointerCapture(e.pointerId)}catch{/* The document still receives in-page releases. */}
  b.classList.add('pressed')
  if(instant)activate(action)
 })
 root.addEventListener('pointermove',e=>{
  const p=presses.get(e.pointerId)
  if(p&&!contains(p,e))release(e.pointerId)
 })
 root.addEventListener('pointerup',e=>{
  const p=release(e.pointerId)
  if(!p||p.instant||!contains(p,e))return
  if(usable(p.button)&&p.button.dataset.do===p.action)activate(p.action)
 })
 for(const type of ['pointercancel','lostpointercapture']){
  root.addEventListener(type,e=>{
   if(type==='pointercancel'||presses.get(e.pointerId)?.button===e.target)release(e.pointerId)
  })
 }
 // Enter, Space and accessibility activation do not have a pointer sequence.
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]')
  if(!usable(b))return
  if((e.detail===0&&!e.pointerType)||!('PointerEvent' in root.defaultView))activate(b.dataset.do)
 })
 return {reset,cancel:release}
}
