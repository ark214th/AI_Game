// Motion is sampled on the game clock so poses, queued notes and particles
// all freeze together on pause. Positions are in logical canvas coordinates.
export const unit=x=>Math.max(0,Math.min(1,x));
export const mix=(a,b,q)=>a+(b-a)*q;
export function smooth(x){x=unit(x);return x*x*(3-2*x)}
export function out(x){return 1-(1-unit(x))**3}
export function spring(x){
 x=unit(x);
 return 1-Math.cos(x*9)*(1-x)**4;
}
export function jump(x){return 4*unit(x)*(1-unit(x))}
export function arc(x,y,u,v,height,q){
 q=unit(q);return [mix(x,u,q),mix(y,v,q)-height*jump(q)]
}
export function pullDistance(dx,dy){
 return unit(Math.max(Math.abs(dx),Math.abs(dy))/105)
}
export function opening(seconds){
 const unwind=out(seconds/.32), lid=unit((seconds-.16)/.65);
 return {unwind,lid,show:spring((seconds-.32)/.66),settle:smooth((seconds-1.19)/.55),
  flash:jump((seconds-.23)/.56),dimmer:smooth(seconds/.28)*(1-smooth((seconds-1.16)/.58))}
}
