'use strict'
{ /* Prise : on branche, le courant traverse la fiche, puis le socle en verre s'allume. */
const S=$('scene'),D=$('dessin'),F=$('fiche8'),COURSE=19.5
let relie=false,p=0,vp=0,x=0,vx=0,lum=0,eclair=9,tenu=null,avant=0,demande=0,attente=0
const mets=(id,v)=>$(id).setAttribute('transform',v),doux=v=>v*v*(3-2*v),pente=(v,a,b)=>doux(borne((v-a)/(b-a),0,1))
function dessine(){
  const y=COURSE*p,b=-10*borne(p,0,1.100),r=x*.32
  /* La fiche pivote autour du point où pend le câble. */
  mets('fiche8',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(-r).toFixed(2)} 0 36)`);mets('socle',`translate(0 ${b.toFixed(2)})`)
  $('cable').setAttribute('d',`M0 ${-14+y*.96}C0 ${8+y} ${x} ${12+y} ${x} ${37+y}`)
  const h=pente(eclair,0,.36),g=pente(eclair,.3,.78);$('eclairHaut').setAttribute('cy',22+h*104);$('eclairHaut').style.opacity=eclair<.42?Math.sin(borne(eclair/.4,0,1)*Math.PI)**.6*.9:0
  $('eclairBas').setAttribute('cy',150+g*66);$('eclairBas').style.opacity=eclair>.28&&eclair<.8?Math.sin(borne((eclair-.28)/.5,0,1)*Math.PI)*.85:0
  D.style.setProperty('--on',lum.toFixed(3))}
function image(t){demande=0;const dt=Math.min(.03,(t-avant)/1000);avant=t;let bouge=false
  if(calme.matches){if(tenu==null){p=+relie;x=0}vp=vx=0;lum=+relie;eclair=9;dessine();return}
  if(tenu==null){const w=relie?21:11,z=relie?.72:.82;vp+=(-w*w*(p-relie)-2*w*z*vp)*dt;p+=vp*dt;vx+=(-150*x-9*vx)*dt;x+=vx*dt;if(Math.abs(p-relie)+Math.abs(vp)*.05+Math.abs(x)+Math.abs(vx)*.05>.003)bouge=true;else{p=+relie;x=vp=vx=0}}
  if(eclair<1&&(eclair>0||p>.9)){eclair+=dt;bouge=true}
  const but=relie&&eclair>.36?1:0;if(Math.abs(lum-but)>.002){lum+=(but-lum)*(1-Math.exp(-dt*(but?7:13)));bouge=true}else lum=but
  if(relie&&eclair<1)bouge=true;dessine();if(bouge||tenu!=null)lance()}
const lance=()=>{if(!demande){demande=requestAnimationFrame(image);if(performance.now()-avant>80)avant=performance.now()-16}}
function change(v,parole=true){if(v===relie)return;relie=v;eclair=v?0:9;S.classList.toggle('relie',v);$('oui').inert=v;$('titre').textContent=v?'Forge et Carnet sont reliés':'Relier Forge à Carnet ?';$('titre').getAnimations().forEach(a=>a.cancel());if(!calme.matches)$('titre').animate([{opacity:.2,filter:'blur(3px)'},{opacity:1,filter:'blur(0)'}],{duration:260,easing:'ease-out'});$('non').setAttribute('aria-label',v?'Débrancher':'Plus tard');if(parole)$('dire').textContent=v?'Forge et Carnet sont reliés':'La liaison est coupée';lance()}
$('oui').onclick=()=>{const f=document.activeElement===$('oui');change(true);if(f)$('non').focus({preventScroll:true})}
/* « Plus tard » : la prise fait non de la tête. */
$('non').onclick=()=>{if(relie)change(false);else{vx=170;$('dire').textContent='D’accord, rien n’est relié';lance()}}
/* À la main : on descend la fiche jusqu'au déclic, on la remonte pour couper. */
F.addEventListener('pointerdown',e=>{if(e.button)return;tenu={id:e.pointerId,x:e.clientX,y:e.clientY,p,x0:x};F.setPointerCapture(e.pointerId);S.classList.add('tire')})
F.addEventListener('pointermove',e=>{if(!tenu||e.pointerId!==tenu.id)return;const k=D.getBoundingClientRect().width/420,dy=(e.clientY-tenu.y)/k/COURSE,dx=(e.clientX-tenu.x)/k;let q=tenu.p+dy;q=q>1?1+(1-Math.exp(-(q-1)*.4))*.22:q<0?-(1-Math.exp(q*.45))*.75:q
  /* Près du socle, l'aimant prend le relais ; l'écart de côté se referme. */
  p=q;x=(tenu.x0+(1-Math.exp(-Math.abs(dx)/46))*Math.sign(dx)*26)*(1-pente(p,.25,.95));if(!relie&&p>.78){change(true);lache()}else if(relie&&p<.42)change(false);lance()})
const lache=()=>{if(!tenu)return;tenu=null;vp=0;S.classList.remove('tire');lance()}
F.addEventListener('pointerup',lache);F.addEventListener('pointercancel',lache)
segment($('theme'),v=>S.dataset.theme=v)
$('non').setAttribute('aria-label','Plus tard');dessine()
}
