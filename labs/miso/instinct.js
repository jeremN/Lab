// Les événements sont datés en secondes. Pas de tirage aléatoire par image.
const {sin,max,min,abs,exp}=Math
const ease=x=>{x=max(0,min(1,x));return x*x*(3-2*x)}
const beat=(age,rise,hold,fall)=>ease(age/rise)*(1-ease((age-rise-hold)/fall))
function noise(i){
 const n=sin(i*137.375+3.1)*8711.27
 return n-Math.floor(n)
}
export function reflexes(state,t,dt,look,activity,sleep,pal,trait){
 const clock=t+(pal?9.13:0)
 const rest=(1-activity)*(1-sleep)
 // Respiration plus lente pendant la sieste, expiration plus longue.
 const phase=2.38*clock+.31*sin(.82*clock)
 const breath=sin(phase)+.16*sin(phase*2-.45)
 const asleep=sin(1.69*clock+.22*sin(.74*clock))
 const inhale=(breath*(1-sleep)+asleep*sleep)*(1-.55*activity)
 const change=look-(state.attention??look)
 state.attention=look-change*exp(-dt*5)
 if(abs(change)>.36&&t-(state.listen??-10)>.78){
  state.listen=t;state.direction=Math.sign(change)
 }
 const lag=t-(state.listen??-10)
 const reflex=beat(lag,.085,.025,.42)
 const block=Math.floor(clock/4.7)
 const elapsed=clock-block*4.7
 const tick=elapsed-.6-2.85*noise(block+31)
 const side=noise(block+7)<.5?-1:1
 const flick=beat(tick,.067,.012,.17)-.2*beat(tick-.17,.09,0,.19)
 const ear=s=>(
  (s===side?.29*flick:.11*beat(tick-.16,.07,0,.22))*(1-.65*activity)+
  (s===state.direction?-.095*reflex:.17*beat(lag-.08,.09,.04,.45))*(1-sleep))
 const blinkAt=elapsed-(.45+3*noise(block+8))
 const blink=max(beat(blinkAt,.068,.025,.13),
  noise(block+13)<.27?beat(blinkAt-.34,.06,.02,.1):0)
 const tip=beat(tick+.22,.31,.06,.54)-.48*beat(tick-.32,.22,0,.45)
 const sniff=beat(tick-.62,.14,.02,.2)+.55*beat(tick-1.01,.12,.02,.19)
 const intensity=[1,.72,1.22][trait]??1
 return {inhale,blink,ear,reflex:reflex*rest,
  tip:intensity*(tip*(1-.84*sleep)+.6*reflex*rest),
  sniff:sniff*rest,drift:sin(clock*1.14)*rest}
}

// Étirement en trois temps. Le bassin monte avant le transfert sur les antérieurs.
export function stretchPose(progress){
 const p=progress
 return {
  up:beat(p,.24,.53,.23),
  bow:beat(p-.1,.28,.18,.28),
  reach:beat(p-.035,.28,.28,.28),
  lift:beat(p-.45,.26,.04,.23)
 }
}

// Intégration par petits pas. Le retard par articulation reste identique
// pendant les changements de cadence du jeu entre repos et déplacement.
export function tailWave(state,dt,target){
 const wave=state.wave??=new Float32Array(27)
 const steps=max(1,Math.ceil(dt*240))
 const amount=dt*76/(steps+dt*76)
 const previous=wave[0]
 for(let step=1;step<=steps;step++){
  wave[0]=previous+(target-previous)*step/steps
  for(let i=1;i<wave.length;i++)wave[i]+=amount*(wave[i-1]-wave[i])
 }
 return wave
}
