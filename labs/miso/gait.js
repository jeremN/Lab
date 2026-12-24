// Un cycle complet, en unités du dessin. L'axe local va du museau vers la queue.
export const cycle=112
const tau=2*Math.PI
const mix=(a,b,k)=>a+(b-a)*k
function step(phase,contact,height){
 const f=phase-Math.floor(phase)
 // Pendant l'appui, la patte recule exactement autant que le chat avance.
 const swing=Math.max(0,(f-contact)/(1-contact))
 return {
  x:cycle*(f-contact/2-swing*swing*(3-2*swing)),
  lift:height*Math.sin(Math.PI*swing)**2
 }
}
export function pawPosition(angle,front,side,sprint){
 const phase=angle/tau
 const walk=step(phase+(side<0?.5:0)+(front?.25:0),.57,17)
 const bound=step(phase+(side<0?.12:0)+(front?.51:0),.31,26)
 return {x:mix(walk.x,bound.x,sprint),lift:mix(walk.lift,bound.lift,sprint)}
}

// Résolution du triangle hanche-genou-jarret, genou orienté vers le museau.
// La patte avant fléchit en sens opposé. Une extension souple absorbe les
// écarts de longueur aux limites des poses sans déplacer les pieds au sol.
export function bend(x,y,px,py,front){
 const dx=px-x,dy=py-y,d=Math.max(.001,Math.hypot(dx,dy))
 const length=front?34:29
 const h=Math.min(front?13:19,Math.sqrt(Math.max(0,length**2-d*d/4)))
 const offset=(front?-1:1)*h/d
 return [(x+px)*.5-dy*offset,(y+py)*.5+dx*offset]
}
