// Detail indexes feed four existing levels of geometry, textures and effects.
// Keep the original preference key, including older fixed high and max modes.
function canvasBudget(target=60){
 const profiles={
  auto:['Auto',1,2,target===30?2100000:4000000,'Résolution adaptative'],
  eco:['Éco',0,1,1500000,'Moins de pixels et d’effets'],
  balanced:['Équilibré',1,1.75,3000000,'Détails standards'],
  high:['Élevé',2,2.5,5000000,'Détails renforcés'],
  ultra:['Ultra',3,2.65,6500000,'Effets complets'],
  max:['Max',3,Infinity,8388608,'Détail maximal · consommation accrue']
 }
 const key='lab-graphics-v1'
 const nav=globalThis.navigator||{}
 const initial=nav.deviceMemory<=2||nav.hardwareConcurrency<=4?1.5:2
 let mode='auto',ceiling=initial,count=0,elapsed=0,fast=0,report
 let fps=0,p95=0
 const samples=new Float32Array(512)
 try{
  const saved=localStorage.getItem(key)
  if(Object.hasOwn(profiles,saved))mode=saved
 }catch{}
 const ratio=(w=1,h=1)=>{
  const dpr=globalThis.devicePixelRatio||1
  const [,,limit,pixels]=profiles[mode]
  const min=mode==='max'?1.5:mode==='ultra'?1.4:mode==='high'?1.25:1
  const factor=mode==='auto'?Math.min(dpr,ceiling):Math.min(limit,Math.max(min,dpr))
  return Math.min(factor,Math.sqrt(pixels/Math.max(1,w*h)),8192/Math.max(1,w,h))
 }
 function choose(value){
  if(!Object.hasOwn(profiles,value))return
  mode=value;ceiling=initial;count=elapsed=fast=fps=p95=0
  try{localStorage.setItem(key,mode)}catch{}
 }
 return {
  ratio,choose,
  get mode(){return mode},
  get detail(){return profiles[mode][1]},
  stats(){return {mode,fps,p95,target,ceiling}},
  sample(dt,resize){
   if(dt<=0||dt>.3||!Number.isFinite(dt)||globalThis.document?.hidden)return
   samples[count++%samples.length]=dt*1000
   elapsed+=dt
   if(elapsed<2)return
   fps=count/elapsed
   const sorted=samples.slice(0,Math.min(count,samples.length)).sort()
   p95=sorted[Math.ceil(sorted.length*.95)-1]
   elapsed=count=0
   if(mode==='auto'){
    const old=ratio()
    if(fps<target*.63){ceiling=Math.max(1,ceiling-.25);fast=0}
    else if(fps>target*.9){
     if(++fast>=4){ceiling=Math.min(2,ceiling+.25);fast=0}
    }else fast=0
    if(old!==ratio())resize()
   }
   report?.()
  },
  panel(dialog,canvas,refresh){
   const label=document.createElement('label')
   label.style.cssText='display:block;margin:12px 0;padding:10px;border:1px solid #98b3ba66;border-radius:10px;font:600 14px system-ui;color:inherit;text-align:left'
   label.innerHTML='Graphismes <select id="quality" aria-label="Qualité graphique" style="width:100%;margin:6px 0;padding:8px;min-height:44px;font:16px system-ui;border-radius:7px;color:#f5f3df;background:#152733;border:1px solid #78959b"></select><small style="display:block;color:inherit;font:12px/1.45 system-ui"></small>'
   const select=label.querySelector('select')
   for(const [key,[title]] of Object.entries(profiles))select.add(new Option(title,key))
   report=()=>{
    if(!label.isConnected){report=null;return}
    select.value=mode
    const timing=fps?Math.round(fps)+' i/s · P95 '+Math.round(p95)+' ms':'Cible '+target+' i/s'
    label.querySelector('small').textContent=canvas.width+' × '+canvas.height+' px · '+profiles[mode][4]+' · '+timing
   }
   select.onchange=()=>{choose(select.value);refresh();report?.()}
   dialog.querySelector('h2').after(label)
   report()
  }
 }
}
