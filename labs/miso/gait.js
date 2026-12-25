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

// Slide the scapula around the ribs. During support the chest settles
// between the shoulders. The blade then advances with the lifted wrist.
export function scapula(paw,run,gesture){
 const swing=paw.lift/24
 const slide=-paw.x*.21*run+gesture*6
 return {slide,rise:run*(6*swing-1.6)+gesture*6,
  crest:run*(2.5+3*swing)+gesture*4.5}
}

// Sample from sacrum to neck. At speed the back rounds when the paws
// gather under the belly, then lengthens as the front feet reach out.
export function spine(f,phase,run,pace,gather,curve){
 const span=Math.sin(Math.PI*f)
 const wave=phase-2.6*f
 return {
  up:span*run*((1-pace)*2.6*Math.sin(2*phase-3*f)+pace*(9*gather+1.6*Math.sin(wave))),
  side:span*(run*(4-2*pace)*Math.sin(wave)-.65*curve),
  along:(.5-f)*run*pace*14*gather
 }
}
