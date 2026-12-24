'use strict'
{ /* Éclat : on écarte une année, elle se défait en douze mois. */
const AN=27,mois=[],total=[],r=hasard(2026)
for(let a=0;a<AN;a++){
  const pente=[-.9,-1.3,-2.1,2.1,.7,.3,1.1,.3,-3.6,1.9,1,0,1.1,2.4,.9,-.1,.8,1.5,-.6,2.3,1.3,2.1,-1.8,1.9,1.8,1.3,.1][a]
  mois[a]=[...Array(12)].map(()=>Math.round((pente+cloche(r)*2.4)*10)/10);total[a]=mois[a].reduce((s,v)=>s+v,0)
}
const max=Math.max(...total),min=Math.min(...total),n=12000
const g=new Grains($('grains'),n,1.5),an=new Uint8Array(n),mo=new Uint8Array(n),U=new Float32Array(n),V=new Float32Array(n)
{const h=hasard(5),poids=total.map(v=>Math.abs(v)+9),s=poids.reduce((a,b)=>a+b)
 let a=0,cumul=poids[0]
 for(let i=0;i<n;i++){
  while(i/n*s>cumul&&a<AN-1)cumul+=poids[++a]
  an[i]=a;U[i]=h();V[i]=h()<.24?.97+h()*.03:h()
  let t=h()*mois[a].reduce((q,v)=>q+Math.abs(v)+.4,0),m=0;while(m<11&&(t-=Math.abs(mois[a][m])+.4)>0)m++;mo[i]=m
 }}
let L=0,H=0,ouvert=-1,p=0,zone=[0,0]
const y0=()=>8+max/(max-min)*(H-44),Y=v=>y0()-v/(max-min)*(H-44)+(v>0?-3:3)
/* Bord gauche et largeur de chaque année quand le puits est ouvert à p. */
function colonnes(){
  const c=[];if(ouvert<0||!p){for(let a=0;a<AN;a++)c[a]=[a*L/AN,L/AN];zone=[0,0];return c}
  const large=melange(L/AN,L*(L<480?.66:.58),p),reste=(L-large)/(AN-1)
  for(let a=0;a<AN;a++)c[a]=[a*reste+(a>ouvert?large-reste:0),a===ouvert?large:reste]
  zone=c[ouvert];return c
}
function pose(duree=620,delai=140,courbe=34){
  const c=colonnes(),eclate=p>.45
  for(let i=0;i<n;i++){
    const a=an[i];let[x,w]=c[a],v=total[a],t=BLANC,al=melange(.42,1,V[i]**3)
    const dans=a===ouvert
    if(dans&&eclate){const pad=10;w=(w-2*pad)/12;x+=pad+mo[i]*w;v=mois[a][mo[i]];t=v>=0?VERT:ROUGE;al=Math.max(al,.62)}
    const m=w*.09
    g.groupe[i]=dans&&eclate?100+mo[i]:a
    g.va(i,x+m+U[i]*(w-2*m),Y(v*V[i]||v*.001),t,al,(dans?1.6:.5)*delai*(g.phase[i]/6.28),duree,dans?courbe*1.8:courbe*.35)
  }
  etiquettes(c,eclate)
}
function etiquettes(c,eclate){
  const m=[]
  for(const a of[0,5,10,15,20,25]){const x=c[a][0]+c[a][1]/2;if(ouvert>=0&&p>.45&&a&&(Math.abs(c[a][1])<20||a===ouvert))continue;m.push([Math.max(16,x),H-10,''+(2000+a)])}
  if(eclate)for(let k=0;k<12;k++)m.push([zone[0]+10+(k+.5)*(zone[1]-20)/12,H-10,INITIALES[k]+'\u200b'.repeat(k),'fort'])
  mots(m)
  const f=$('fosse');f.style.left=zone[0]+'px';f.style.width=zone[1]+'px';f.style.opacity=ouvert<0?0:p
  $('zero').style.top=y0()+'px'
  boutons.forEach((b,a)=>{b.style.left=c[a][0]+'px';b.style.width=c[a][1]+'px'})
}
function textes(){
  const ouverte=ouvert>=0&&p>.45,v=ouverte?mois[ouvert]:total,hausses=v.filter(x=>x>0).length,s=total.reduce((q,x)=>q*(1+x/100),1)
  $('remettre').disabled=ouvert<0
  ouverte?dit('De quoi '+(2000+ouvert)+' est-elle faite ?',pluriel(12-hausses,'mois').replace('moiss','mois')+' en baisse, '+hausses+' en hausse'):dit('Écarte une année','De quoi est-elle faite ?')
  chiffres(ouverte
    ?[[''+(2000+ouvert),signe(total[ouvert],1)+' %'],['Meilleur mois',signe(Math.max(...v),1)+' %'],['Pire mois',signe(Math.min(...v),1)+' %'],['Mois en hausse',hausses+' sur 12']]
    :[['Depuis 2000',signe(s*100-100)+' %'],['Meilleure année',signe(max,1)+' %'],['Pire année',signe(min,1)+' %'],['Années en hausse',hausses+' sur '+AN]])
  $('chiffres').querySelector('dd').style.color=(ouverte?total[ouvert]:s-1)>=0?'var(--vert)':'var(--rouge)'
}
function ouvre(a){ouvert=a;p=1;bulle();g.eclaire();pose();textes();boutons.forEach((b,i)=>b.setAttribute('aria-expanded',i===a))}
function ferme(){pose.apply(null,(p=0,[]));ouvert=-1;g.eclaire();textes();boutons.forEach(b=>b.setAttribute('aria-expanded',false))}
const boutons=total.map((v,a)=>{
  const b=document.createElement('button');b.className='annee';b.tabIndex=a?-1:0
  b.setAttribute('aria-label',(2000+a)+', '+signe(v,1)+' %. Voir les mois');b.setAttribute('aria-expanded',false)
  $('boutons').append(b);return b})
let geste=null
$('boutons').addEventListener('pointerdown',e=>{const a=boutons.indexOf(e.target);if(a<0||e.button)return
  geste={a,x:e.clientX,bouge:false,deja:a===ouvert};e.target.setPointerCapture(e.pointerId)})
$('boutons').addEventListener('pointermove',e=>{
  if(geste&&!geste.deja){const d=Math.abs(e.clientX-geste.x);if(d>6||geste.bouge){geste.bouge=true;ouvert=geste.a;p=borne(d/110,.02,1);bulle();pose(200,40,20);textes()}return}
  const[x,y]=point(e),a=boutons.indexOf(e.target);if(a<0)return
  if(a===ouvert&&p){const m=borne((x-zone[0]-10)/(zone[1]-20)*12|0,0,11);bulle(x,y,MOIS[m]+' '+(2000+a),signe(mois[a][m],1)+' %');g.eclaire(q=>q>=100&&q!==100+m?.6:1)}
  else{bulle(x,y,''+(2000+a),signe(total[a],1)+' %');g.eclaire(q=>q<100&&q!==a?.6:1)}
})
const lache=()=>{if(!geste)return;const q=geste;geste=null;if(q.bouge)p>.3?ouvre(q.a):ferme();else if(!q.deja)ouvre(q.a)}
$('boutons').addEventListener('pointerup',lache);$('boutons').addEventListener('pointercancel',()=>{if(geste?.bouge)ferme();geste=null})
$('boutons').addEventListener('click',e=>{const a=boutons.indexOf(e.target);if(e.detail===0&&a>=0)a===ouvert?ferme():ouvre(a)})
$('boutons').addEventListener('keydown',e=>{const a=boutons.indexOf(e.target),s={ArrowRight:1,ArrowLeft:-1}[e.key];if(e.key==='Escape')ferme()
  if(!s)return;const c=boutons[borne(a+s,0,AN-1)];boutons.forEach(b=>b.tabIndex=-1);c.tabIndex=0;c.focus();e.preventDefault()})
$('scene').addEventListener('pointerleave',()=>{bulle();g.eclaire()})
$('remettre').onclick=ferme
surTaille($('scene'),(l,h,premiere)=>{
  L=l;H=h;g.dimensionne(l,h)
  if(premiere)for(let i=0;i<n;i++)g.pose(i,(an[i]+U[i])*L/AN,y0())
  pose(premiere?800:0,premiere?500:0);textes()
})
}
