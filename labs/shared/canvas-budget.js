// Display scale is independent of input coordinates and simulation time.
function canvasBudget(target=60){
 const profiles=['eco','auto','high','max'],key='lab-graphics-v1'
 let mode='auto',ceiling=2,count=0,elapsed=0,fast=0
 try{
  const saved=localStorage.getItem(key)
  if(profiles.includes(saved))mode=saved
 }catch{}
 const ratio=(w=1,h=1)=>{
  const dpr=globalThis.devicePixelRatio||1
  const factor=mode==='eco'?1:mode==='max'?Math.max(1.5,dpr):
   mode==='high'?Math.min(2.5,Math.max(1.25,dpr)):Math.min(dpr,ceiling)
  const pixels=mode==='max'?8388608:mode==='high'?5000000:mode==='eco'?1500000:target===30?2100000:4000000
  return Math.min(factor,Math.sqrt(pixels/Math.max(1,w*h)),8192/Math.max(1,w,h))
 }
 function choose(value){
  if(!profiles.includes(value))return
  mode=value;ceiling=2;count=elapsed=fast=0
  try{localStorage.setItem(key,mode)}catch{}
 }
 return {
  ratio,choose,
  get mode(){return mode},
  get detail(){return profiles.indexOf(mode)},
  sample(dt,resize){
   if(mode!=='auto'||dt<=0||dt>.3)return
   count++;elapsed+=dt
   if(elapsed<2)return
   const fps=count/elapsed,old=ratio()
   if(fps<target*.63){ceiling=Math.max(1,ceiling-.25);fast=0}
   else if(fps>target*.9){
    if(++fast>=4){ceiling=Math.min(2,ceiling+.25);fast=0}
   }else fast=0
   elapsed=count=0
   if(old!==ratio())resize()
  },
  panel(dialog,canvas,refresh){
   const label=document.createElement('label')
   label.style.cssText='display:block;margin:12px 0;padding:10px;border:1px solid #98b3ba66;border-radius:10px;font:600 14px system-ui;color:inherit;text-align:left'
   label.innerHTML='Graphismes <select id="quality" style="width:100%;margin:6px 0;padding:8px;min-height:44px;font:16px system-ui;border-radius:7px;color:#f5f3df;background:#152733;border:1px solid #78959b"><option value="eco">Éco</option><option value="auto">Auto</option><option value="high">Élevé</option><option value="max">Max</option></select><small aria-live="polite" style="display:block;color:inherit;font:12px/1.45 system-ui"></small>'
   const select=label.querySelector('select')
   const info=['Moins de pixels et d’effets','Résolution adaptative','Détails renforcés','Détail maximal · consommation accrue']
   function report(){
    select.value=mode
    label.querySelector('small').textContent=canvas.width+' × '+canvas.height+' px · '+info[profiles.indexOf(mode)]
   }
   select.onchange=()=>{choose(select.value);refresh();report()}
   dialog.querySelector('h2').after(label)
   report()
  }
 }
}
