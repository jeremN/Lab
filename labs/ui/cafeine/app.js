'use strict'
{ /* Caféine : chaque tasse est absorbée en une heure environ, puis s'élimine de moitié toutes les cinq heures. */
const S=$('scene'),C=$('points'),c=C.getContext('2d'),DOSE=95,KE=Math.LN2/5,KA=3.5,SEUIL=50,D0=6,D1=30
const dose=h=>h<=0?0:DOSE*KA/(KA-KE)*(Math.exp(-KE*h)-Math.exp(-KA*h))
let PAS=8,tasses=[8,11,15.5],choix=0,lit=23,L=0,H=0,D=1,vue=[],teinte=[],demande=0,survol=null,g=null
const X=h=>g.x+(h-D0)/(D1-D0)*g.l,Hx=x=>D0+(x-g.x)/g.l*(D1-D0),Y=mg=>g.y-mg/g.max*g.h
const taux=(h,liste=tasses)=>liste.reduce((s,t)=>s+dose(h-t),0)
const heure=h=>{const m=Math.round(h*60)%1440;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
/* L'échelle s'agrandit quand les tasses s'accumulent. */
function echelle(){let p=0;for(let h=D0;h<=D1;h+=.1)p=Math.max(p,taux(h));g.max=Math.max(L<560?250:225,p*1.14)}
const mgs=v=>nombre(Math.round(v))+' mg'
/* L'heure limite de la dernière tasse, une fois les autres bues. */
function limite(){
  if(!tasses.length)return'Aucune tasse, nuit tranquille'
  const o=[...tasses].sort((a,b)=>a-b);o.pop();const reste=SEUIL-taux(lit,o);if(reste<=0)return'Au-dessus de la limite même sans la dernière'
  for(let h=lit;h>=D0;h-=1/60)if(dose(lit-h)<=reste&&lit-h>1)return'Dernière tasse avant '+heure(Math.floor(h*4+1e-6)/4)
  return'Une tasse de trop pour cette nuit'
}
const boutons=$('tasses')
function commandes(){
  echelle()
  while(boutons.children.length<tasses.length){const b=document.createElement('button');b.className='tasse';b.setAttribute('role','slider');b.setAttribute('aria-valuemin',D0);b.setAttribute('aria-valuemax',D1);b.append(document.createElement('span'));boutons.append(b)}
  while(boutons.children.length>tasses.length)boutons.lastChild.remove()
  tasses.forEach((t,i)=>{const b=boutons.children[i];b.style.left=X(t)+'px';b.classList.toggle('choisi',i===choix);b.firstChild.textContent=heure(t);b.setAttribute('aria-label',`Tasse ${i+1}`);b.setAttribute('aria-valuenow',t.toFixed(2));b.setAttribute('aria-valuetext',heure(t))})
  $('resume').textContent=`${pluriel(tasses.length,'tasse')} · ${mgs(tasses.length*DOSE)} · demi-vie 5 h`;$('limite').textContent=limite()
  const l=$('lit');l.style.left=X(lit)+'px';l.style.top=g.haut+'px';l.style.height=g.y-g.haut-6+'px';l.setAttribute('aria-valuenow',lit.toFixed(2));l.setAttribute('aria-valuetext',heure(lit));l.classList.toggle('gauche',X(lit)>L-190)
  $('litHeure').textContent='Coucher '+heure(lit);$('litReste').textContent=mgs(taux(lit))+' encore en toi'
  /* Le sommet, tant qu'il ne gêne pas l'heure du coucher. */
  let p=0,ph=0;for(let h=D0;h<=D1;h+=1/30){const v=taux(h);if(v>p){p=v;ph=h}}
  const s=$('pic'),proche=lit-ph<(L<560?10:6.6)&&lit-ph>-7;s.hidden=!p||proche;s.style.left=X(ph)+'px';s.style.top=g.haut+'px';s.style.height=Math.max(0,Y(p)-g.haut-8)+'px';$('picMg').textContent='Pic '+mgs(p);$('picHeure').textContent=heure(ph)
  $('ajoute').disabled=tasses.length>5;$('retire').disabled=choix<0||!tasses[choix]
}
function image(){
  demande=0;let bouge=false;const n=Math.floor(g.l/PAS*1.0)+1
  c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,L,H)
  c.strokeStyle='#2c2c2c';c.lineWidth=1;c.beginPath();c.moveTo(g.x,g.y+.5);c.lineTo(g.x+g.l,g.y+.5);for(let h=D0;h<=D1;h+=3){c.moveTo(X(h)+.5,g.y);c.lineTo(X(h)+.5,g.y+7)}c.stroke()
  c.setLineDash([3,5]);c.strokeStyle='#444';c.beginPath();c.moveTo(g.x,Y(SEUIL));c.lineTo(g.x+g.l,Y(SEUIL));c.stroke();c.setLineDash([])
  const rangs=Math.floor(g.h/PAS),mono='13px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';c.font=mono;c.fillStyle='#707070';c.fillText('50',g.x+g.l+9,Y(SEUIL)+4)
  c.textAlign='center';c.fillStyle='#4e4e4e';for(let h=6;h<=30;h+=6)c.fillText(String(h%24).padStart(2,'0'),X(h),g.y+77);c.textAlign='left'
  for(let i=0;i<n;i++){
    const h=Hx(g.x+i*PAS),but=taux(h);if(vue[i]==null)vue[i]=0;const e=but-vue[i];if(calme.matches||Math.abs(e)<.15)vue[i]=but;else{vue[i]+=e*.2;bouge=true}
    let age=99,qui=-1;tasses.forEach((t,j)=>{const a=h-t;if(a>=-.02&&a<age){age=a;qui=j}})
    const monte=age<1.15,bleu=qui===choix&&age<2.3?1-borne((age-1.1)/1.2,0,1):0;teinte[i]=(teinte[i]||0)+(bleu-(teinte[i]||0))*(calme.matches?1:.25);if(Math.abs(bleu-teinte[i])>.02)bouge=true
    const haut=(g.y-Y(vue[i]))/PAS,x=g.x+i*PAS,creux=Math.max(2,haut*.12+2)
    for(let j=2;j<rangs;j++){
      const y=g.y-j*PAS,sous=haut-j
      if(sous<0){const halo=Math.exp(sous/2.6)*.32+.035;if(halo<.05&&(i+j)%2)continue;c.fillStyle=`rgba(150,150,150,${halo})`;c.fillRect(x-.8,y-.8,1.6,1.6);continue}
      if(j<creux)continue
      const v=j/Math.max(1,haut),t=teinte[i],b=monte?melange(.16,1,Math.pow(v,1.25)):melange(.15,.36,v*v),r=monte?melange(1.4,3.4,Math.min(1,v*1.7))*PAS/8:PAS/4.7
      const B=(b*255)|0,bl=Math.max(b,.55*t);c.fillStyle=t>.03?`rgb(${melange(B,58*bl*1.1,t)|0} ${melange(B,132*bl*1.05,t)|0} ${melange(B,250*bl,t)|0})`:`rgb(${B} ${B} ${B})`
      if(monte){c.beginPath();c.arc(x,y,r,0,7);c.fill()}else c.fillRect(x-r,y-r,r*2,r*2)
    }
  }
  tasses.forEach((t,i)=>{c.fillStyle=i===choix?'#3b84fa':'#555';for(let y=Y(taux(t))-4;y<g.y+21;y+=7)c.fillRect(X(t)-1,y,2,2)})
  if(survol!=null){const v=taux(survol),x=X(survol),y=Y(v),m=heure(survol)+' · '+mgs(v).toUpperCase(),l=c.measureText(m).width,gx=x+l+18>L?x-l-12:x+10;c.fillStyle='#0d0d0d';c.fillRect(gx-4,y-20,l+8,18);c.fillStyle='#fff';c.beginPath();c.arc(x,y,3.6,0,7);c.fill();c.fillText(m,gx,y-7)}
  if(bouge)lance()
}
const lance=()=>{if(!demande)demande=requestAnimationFrame(image)}
const refait=()=>{commandes();lance()}
const place=(i,h)=>{tasses[i]=borne(Math.round(h*60)/60,D0,D1-.5);refait()}
const ajoute=h=>{if(tasses.length>5)return;tasses.push(0);choix=tasses.length-1;place(choix,Math.round(h*2)/2)}
const retire=i=>{tasses.splice(i,1);choix=Math.min(i,tasses.length-1);refait()}
let prise=null
boutons.addEventListener('pointerdown',e=>{const b=e.target.closest('.tasse');if(!b)return;prise=choix=[...boutons.children].indexOf(b);b.setPointerCapture(e.pointerId);survol=null;refait()})
boutons.addEventListener('pointermove',e=>{if(prise!=null)place(prise,Hx(point(e)[0]))})
for(const n of['pointerup','pointercancel'])boutons.addEventListener(n,()=>{if(prise!=null)place(prise,Math.round(tasses[prise]*4)/4);prise=null})
boutons.addEventListener('focusin',e=>{choix=[...boutons.children].indexOf(e.target.closest('.tasse'));refait()})
const fleche=e=>({ArrowLeft:-.25,ArrowDown:-.25,ArrowRight:.25,ArrowUp:.25,PageDown:-1,PageUp:1})[e.key]
boutons.addEventListener('keydown',e=>{const d=fleche(e);if(d){e.preventDefault();place(choix,tasses[choix]+d)}if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();retire(choix);boutons.children[choix]?.focus()}})
const dort=h=>{lit=borne(Math.round(h*4)/4,20,28);refait()}
$('lit').addEventListener('pointerdown',e=>e.currentTarget.setPointerCapture(e.pointerId));$('lit').addEventListener('pointermove',e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))dort(Hx(point(e)[0]))})
$('lit').addEventListener('keydown',e=>{const d=fleche(e);if(d){e.preventDefault();dort(lit+d)}})
const dans=e=>{const[x,y]=point(e);return x>=g.x&&x<=g.x+g.l&&y<g.y&&y>g.y-g.h?Hx(x):null}
S.addEventListener('pointermove',e=>{const h=prise==null&&!e.target.closest('button')?dans(e):null;if(h!==survol){survol=h&&Math.round(h*2)/2;lance()}})
S.addEventListener('pointerleave',()=>{survol=null;lance()})
S.addEventListener('click',e=>{if(e.target.closest('button'))return;const h=dans(e);if(h!=null)ajoute(h)})
$('ajoute').onclick=()=>ajoute(tasses.length?Math.min(21,Math.max(...tasses)+3):8);$('retire').onclick=()=>retire(choix)
surTaille(S,(l,h)=>{L=l;H=h;PAS=l<560?5.5:8;D=Math.min(2,devicePixelRatio||1);C.width=l*D;C.height=h*D;const m=l<560?12:44,b=h-104;g={x:m,l:Math.floor((l-m-(l<560?34:60))/PAS)*PAS,y:b,haut:l<560?58:52};g.h=b-g.haut-14;vue=[];commandes();lance()})
}
