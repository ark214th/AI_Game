// Project each rotated model box, including any offsets for wall/table mounting.
export function projected(renderer,boxes,x,y,z){
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
 for(const [a,b,c,w,h,d] of boxes){
  for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
   const [px,py]=renderer.screen(x+a+u,y+b+h/2,z+c+v)
   left=Math.min(left,px);right=Math.max(right,px)
   top=Math.min(top,py);bottom=Math.max(bottom,py+h*renderer.t*renderer.unit)
  }
 }
 return {left,top,right,bottom}
}

// Try above, below and beside the object. Edges of other controls supply
// additional candidates when the ideal position is occupied or offscreen.
export function placePanel(target,width,height,w,h,obstacles,inset=10,pointer=false){
 const gap=12,half=width/2,high=height/2
 const cx=(target.left+target.right)/2,cy=(target.top+target.bottom)/2
 const above=target.top-high-gap,below=target.bottom+high+gap
 const xs=[cx],ys=[above,below,cy]
 for(const r of [target,...obstacles]){
  xs.push(r.left-gap-half,r.right+gap+half)
  ys.push(r.top-gap-high,r.bottom+gap+high)
 }
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
 const cols=new Set(xs.map(x=>clamp(x,inset+half,w-inset-half)))
 const rows=new Set(ys.map(y=>clamp(y,high+10,h-high-10)))
 let best=Infinity,result
 for(const x of cols)for(const y of rows){
  const area=r=>Math.max(0,Math.min(x+half+8,r.right)-Math.max(x-half-8,r.left))*
   Math.max(0,Math.min(y+high+8,r.bottom)-Math.max(y-high-8,r.top))
  let cost=area(target)*1000
  for(const r of obstacles)cost+=area(r)*10000
  cost+=pointer?Math.hypot(x-cx,y-above):Math.hypot(x-cx,y-cy)+(y<=above?0:y>=below?10:25)
  if(cost<best){best=cost;result={x,y}}
 }
 return result
}
