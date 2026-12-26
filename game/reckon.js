// Where somebody has got to since they were last heard of: straight on, at the speed they had. Both sides work this out,
// so a visitor only has to say something when it is no longer true. That is what keeps a crowd inside the free plan.
export const EVERY=2,STALE=2.6;
export const ahead=(d,age)=>{const s=d.sp*Math.min(age,STALE);return[d.x+Math.sin(d.ry)*s,d.z+Math.cos(d.ry)*s]};
// true when the others already have it right: o is what was said last, p is now
export function known(o,p,age){if(!o||o.p!==p.p||o.w!==p.w||o.n!==p.n||o.g!==p.g||o.c!==p.c||!p.sp!==!o.sp)return false;const[x,z]=ahead(o,age),t=p.ry-o.ry;return Math.hypot(p.x-x,p.z-z)<.5&&Math.abs(Math.atan2(Math.sin(t),Math.cos(t)))<.3&&(age<EVERY||!p.sp)}
