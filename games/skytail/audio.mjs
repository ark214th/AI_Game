// A small sequencer. Music follows the course and the extra air melody only
// runs in flight. All oscillators live in the same audio context.
let ctx,bus,beat=0,next=0,last=0,chain=0,enabled=true
export function audio(on){
  enabled=on
  if(!on){if(ctx)ctx.suspend().catch(()=>{});return}
  try{
    if(!ctx){
      ctx=new (window.AudioContext||window.webkitAudioContext)()
      bus=ctx.createGain();bus.gain.value=.42;bus.connect(ctx.destination)
    }
    if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{})
  }catch{}
}
function tone(f,d,g=.1,w='sine',wait=0,end=0){
  if(!ctx||!enabled)return
  const t=ctx.currentTime+wait,n=ctx.createGain(),o=ctx.createOscillator()
  o.type=w;o.frequency.value=f
  if(end){o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d)}
  n.gain.setValueAtTime(.0001,t);n.gain.linearRampToValueAtTime(g,t+.009)
  n.gain.exponentialRampToValueAtTime(.0001,t+d)
  o.connect(n);n.connect(bus);o.start(t);o.stop(t+d+.02)
}
const freq=n=>440*2**((n-69)/12)
export function sound(k){
  if(!enabled||!ctx)return
  if(k==='coin'||k==='star'){
    chain=ctx.currentTime-last<.38?(chain+1)%8:0;last=ctx.currentTime
    const n=[72,74,76,79,81,84,86,88][chain]
    tone(freq(n),.165,.13);tone(freq(n+12),.113,.041,'sine',.022)
  }else if(k==='hurt'){tone(220,.33,.24,'triangle',0,38);tone(120,.18,.13,'sawtooth',0,51)}
  else if(k==='slide'||k==='move')tone(245,.13,.069,'triangle',0,56)
  else if(k==='jump'||k==='double')tone(k==='jump'?266:396,.26,.13,'triangle',0,890)
  else if(k==='land')tone(125,.11,.08,'sine',0,47)
  else if(k==='tap')tone(635,.12,.14,'sine',0,863)
  else{
    const notes=({perfect:[81,88],ring:[79,84],launch:[64,67,72,76,79,84,88],letter:[76,79,84],mag:[76,81,88],done:[74,71,67,62],win:[72,76,79,84,91],start:[60,67,72]})[k]
    notes?.forEach((n,j)=>tone(freq(n),.38,.163,'triangle',j*.077))
  }
}
export function music(r,z){
  if(!ctx||!enabled||ctx.state!=='running')return
  const t=ctx.currentTime
  if(t>next+.2)next=t
  const interval=60/(r.flight?166:132+z*4)/2
  while(next<t+.095){
    const off=Math.max(0,next-t),i=beat%8,j=Math.floor(beat/8)%8
    const root=[[48,43,45,41,48,40,41,43],[41,43,40,45,41,43,48,48],[45,41,48,43,45,41,43,40],[48,45,41,43,40,45,41,43]][z][j]
    const chord=[0,[40,45].includes(root)?3:4,7,12,14]
    if(i===0||i===3||i===5||i===6)tone(freq(root-(i===5?5:12)),.38,.153,'triangle',off)
    if(i%2===0)tone(129,.146,.147,'sine',off,41)
    if(i===2||i===6)tone(426,.111,.043,'triangle',off,85)
    if(i%2||r.flight)tone(freq(root+12+chord[[0,1,2,3,4,3,2,1][i]]),.275,.047,'triangle',off)
    const lead=[[2,3,-1,4,3,2,-1,1],[2,-1,1,0,2,-1,-1,-1],[3,-1,4,3,2,-1,1,2],[3,-1,-1,2,1,-1,-1,-1]][j%4][i]
    if(lead>=0)tone(freq(root+(r.flight?36:24)+chord[lead]),.37,.061,'sine',off)
    next+=interval;beat++
  }
}
