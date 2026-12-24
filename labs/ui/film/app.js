'use strict'
{ /* Film : tout dépend du seul temps T. On peut donc lire, ralentir, revenir en arrière ou s'arrêter sur n'importe quelle image. */
const S=$('scene'),C=$('film'),c=C.getContext('2d'),DUREE=15.8
const NOIR='#0d0d0d',PIN='#1c5b45',PALE='#cfcfcf',FOND='#fafafa'
let L=0,H=0,k=1,D=1,T=0,joue=!calme.matches,vitesse=1,dernier=0

/* — Le temps — */
const courbe=(a,b,d,e)=>q=>{if(q<=0)return 0;if(q>=1)return 1;let u=q;for(let i=0;i<8;i++){const v=1-u,f=3*v*v*u*a+3*v*u*u*d+u*u*u-q,g=3*v*v*a+6*v*u*(d-a)+3*u*u*(1-d);if(Math.abs(g)<1e-4)break;u=borne(u-f/g,0,1)}const v=1-u;return 3*v*v*u*b+3*v*u*u*e+u*u*u}
const POSE=courbe(.16,1,.3,1),ALLER=courbe(.7,0,.18,1),PART=courbe(.6,0,.9,.4),EVENTAIL=courbe(.62,.04,.52,.86),PLONGE=courbe(.55,0,.75,.55)
const pas=(t,debut,duree,e=POSE)=>e(borne((t-debut)/duree,0,1))
const ressort=t=>t<=0?0:1-Math.exp(-8.5*t)*Math.cos(10.5*t)

/* — Les lettres : chacune grandit en descendant l'alphabet jusqu'à la bonne — */
const mesures=new Map()
function mesure(m){let a=mesures.get(m);if(!a){c.save();c.font='400 100px Geist,sans-serif';a=[0];for(let i=1;i<=m.length;i++)a.push(c.measureText(m.slice(0,i)).width/100);c.restore();mesures.set(m,a)}return a}
function decale(l,n){if(n<=0)return l;const o=l.charCodeAt(0),[b,m]=o>47&&o<58?[48,10]:o>64&&o<91?[65,26]:o>96&&o<123?[97,26]:[0,0];return m?String.fromCharCode(b+(o-b+n)%m):l}
function ecrit(m,x,y,taille,age,droite,sortie=0){
  const a=mesure(m),x0=droite?x-a[m.length]*taille:x
  for(let i=0;i<m.length;i++){
    const q=(age-i*.042)/.2;if(q<=0)break;if(m[i]===' ')continue
    const z=(q<1?melange(.28,1,POSE(q)):1)*(1-pas(sortie,(m.length-i)*.012,.16,PART));if(z<.03)continue
    c.font=`400 ${(taille*z).toFixed(2)}px Geist,sans-serif`;c.fillText(q<1?decale(m[i],Math.ceil((1-q)*6)):m[i],x0+a[i]*taille,y)
  }
}
/* — Les huit concurrents, inventés — */
const LISTE=[['Norda 6 Aster','#1785e6'],['Velm 4 Néon','#2fb457'],['Lumen 5.5','#ee8a2c'],['Halo 5.2','#e2504f'],['Corvelle 4','#25609d'],['Sillon 1.0','#b99a2b'],['Ombre 3 Pro','#5b54dd'],['Tessel 4.7','#b63bc6']]
function marque(i,x,y,r){
  c.save();c.translate(x,y);c.lineWidth=r*.2;c.lineCap='butt';c.beginPath()
  if(i===0)for(let j=0;j<3;j++){c.save();c.rotate(j*Math.PI/3);c.moveTo(r,0);c.ellipse(0,0,r,r*.4,0,0,7);c.restore()}
  else if(i===1){c.lineWidth=r*.42;c.arc(0,0,r*.72,.5,5.2)}
  else if(i===2){c.lineWidth=r*.24;for(let j=0;j<9;j++){const a=j*Math.PI*2/9;c.moveTo(Math.cos(a)*r*.2,Math.sin(a)*r*.2);c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}}
  else if(i===3){for(const[a,b]of[[-.52,0],[.52,0],[0,-.52],[0,.52]]){c.moveTo(a*r,b*r-r*.42);c.lineTo(a*r+r*.42,b*r);c.lineTo(a*r,b*r+r*.42);c.lineTo(a*r-r*.42,b*r);c.closePath()}c.fill();c.restore();return}
  else if(i===4){c.arc(-r*.12,0,r*.85,1.57,4.71);c.closePath();c.moveTo(r*.95,0);c.arc(r*.45,0,r*.45,0,7);c.fill();c.restore();return}
  else if(i===5)for(let j=-1;j<2;j++){c.moveTo(-r,j*r*.55+r*.2);c.quadraticCurveTo(-r*.4,j*r*.55-r*.45,0,j*r*.55);c.quadraticCurveTo(r*.4,j*r*.55+r*.45,r,j*r*.55-r*.2)}
  else if(i===6){c.arc(0,0,r*.86,0,7);c.moveTo(-r,r);c.lineTo(r,-r)}
  else{c.rect(-r*.8,-r*.8,r*1.6,r*1.6);c.moveTo(-r*.8,0);c.lineTo(r*.8,0);c.moveTo(0,-r*.8);c.lineTo(0,r*.8)}
  c.stroke();c.restore()
}
const camera=(z,fx,fy)=>c.setTransform(D*k*z,0,0,D*k*z,D*(L/2-fx*k*z),D*(H/2-fy*k*z))

/* — 1. L'éventail — */
const PX=-255,PY=-20,OUVRE=.95,haut=t=>-2.62*pas(t,OUVRE,1.85,EVENTAIL),basse=t=>1.1*pas(t,OUVRE,1.85,EVENTAIL)
const JETONS=[]
{const r=hasard(26),lettre=()=>String.fromCharCode(97+(r()*26|0)),mot=()=>{const n=r()
    if(n<.27)return[LISTE[r()*8|0][0],1];if(n<.66)return[(r()<.45?'−':'+')+(1+r()*12|0)+' %',1]
    if(n<.86)return[String(r()*900+(r()<.3?1000:40)|0),0];return[lettre().toUpperCase()+lettre()+lettre()+lettre()+' '+(r()*900+99|0),0]}
  for(let R=92;R<930;R+=23)for(let a=-2.6+r()*.1;a<1.08;){const[m,noir]=mot();JETONS.push({m,noir,R,a,l:0,h:r(),t:0,f:2.45+r()*.6});a+=(m.length*10.6+13)/R}}
function preparer(){
  mesures.clear()
  for(const j of JETONS){j.l=mesure(j.m)[j.m.length]*19
    /* L'instant où l'ouverture découvre entièrement ce mot. */
    let a=OUVRE,b=OUVRE+1.85;const min=j.a-.02,max=j.a+j.l/j.R+.02
    for(let i=0;i<14;i++){const m=(a+b)/2;if(haut(m)<min&&basse(m)>max)b=m;else a=m}j.t=b}
}
function eventail(t){
  if(t>3.4)return
  const q=pas(t,1.95,1.6,PLONGE),z=Math.exp(1.22*q)*melange(1.06,1,pas(t,0,1.1)),m=pas(t,1.45,1.6,ALLER)
  camera(z,115*m,-95*m)
  const A=haut(t),B=basse(t),dehors=1-pas(t,2.5,.5,x=>x)
  c.fillStyle=NOIR;c.textBaseline='alphabetic'
  for(const[a,y,m,d]of[[A,-17,'Décembre 2026',0],[B,63,'Résultats Lumen',.1]]){c.save();c.translate(PX,PY);c.rotate(a);c.globalAlpha=pas(t,.02+d,.55)*dehors;c.font='400 66px Geist,sans-serif';c.letterSpacing='-1px';c.fillText(m,0,y+18*(1-pas(t,d,.8)));c.restore()}
  if(t<OUVRE)return
  const rmin=melange(380,88,pas(t,1.05,.62,ALLER)),rmax=melange(500,940,pas(t,1.75,.9,ALLER))
  for(const j of JETONS){
    if(j.R<rmin||j.R>rmax)continue
    const fin=j.a+j.l/j.R;if(fin<A||j.a>B)continue
    const reste=1-borne((t-j.f)/.3,0,1);if(!reste)continue
    const age=t-j.t-j.h*.16,mur=age>.26
    c.globalAlpha=reste*(j.noir?1:.86);c.fillStyle=mur&&j.noir&&j.R<rmax-46?NOIR:PIN
    if(mur){const a=j.a+j.l/j.R/2;c.save();c.translate(PX+Math.cos(a)*j.R,PY+Math.sin(a)*j.R);c.rotate(a+1.5708);c.textAlign='center';c.font='400 19px Geist,sans-serif';c.fillText(j.m,0,6);c.restore();continue}
    /* Au bord, les lettres sortent une par une et défilent encore. */
    const av=mesure(j.m);for(let i=0;i<j.m.length;i++){if(j.m[i]===' ')continue
      const a=j.a+(av[i]+av[i+1])*9.5/j.R;if(a<A+.03||a>B-.03)continue
      c.save();c.translate(PX+Math.cos(a)*j.R,PY+Math.sin(a)*j.R);c.rotate(a+1.5708);c.textAlign='center';c.font='400 19px Geist,sans-serif';c.fillText(decale(j.m[i],1+((t*24+i*7+j.h*26)|0)%25),0,6);c.restore()}
  }
  c.globalAlpha=1;c.textAlign='left'
}
/* — 2. La liste — */
const B0=3.38,rangee=i=>(i-3.5)*84,DEPART=6.35
function liste(t){
  if(t<B0||t>DEPART+1.3)return
  const q=pas(t,B0,2.7,courbe(.3,.3,.2,1));camera(melange(1.42,1,q),melange(-20,0,q),melange(-205,0,q))
  LISTE.forEach(([m,teint],i)=>{
    const a=t-B0-i*.25,y=rangee(i);c.fillStyle=NOIR
    ecrit(m,96,y+14,41,a,true,Math.max(0,t-DEPART-i*.02))
    const pousse=ressort(a-m.length*.042-.02);if(pousse<=0)return
    /* Le signe garde sa place dans l'histoire : il part au centre et devient la forme du radar. */
    const v=pas(t,DEPART+.08+i*.045,.72,ALLER),x=melange(148,0,v)+Math.sin(v*3.14)*(60-i*8),Y=melange(y,0,v)
    if(v<1){c.fillStyle=c.strokeStyle=v>.5?teint:NOIR;marque(i,x,Y,21*pousse*melange(1,.3,v))}
  })
}
/* — 3. Le radar, puis le graphique : aucun trait ne disparaît, il se déplie — */
const R0=290,U0=10.65,RAYONS=7,Y0=262,GAUCHE=-235,DROITE=385,CIME=-190,MOYEN=33,yv=v=>Y0-v*50
const FORMES=LISTE.map((_,i)=>{const r=hasard(41+i),b=[.72,.66,.6,.2,.52,.45,.42,.33][i];return Array.from({length:RAYONS},()=>borne(b*(.78+r()*.5),.1,.93))})
const ORDRE=[3,7,6,5,4,2,1,0]
const CIBLES=[[MOYEN],[158],[283],[DROITE],[GAUCHE+126],[GAUCHE],[GAUCHE+126]].map(a=>a[0])
/* Un cercle ouvert à l'opposé de son milieu, dont la courbure tombe à zéro. */
function deplie(r,u,sens,x1,y1,large){
  const ang=6.28318*(1-u),l=melange(6.28318*r,large,u),mx=melange(0,x1,u),my=melange(-sens*r,y1,u),n=90;c.beginPath()
  for(let i=0;i<=n;i++){const s=(i/n-.5)*l,a=ang/l,x=ang<.001?s:Math.sin(s*a)/a,y=ang<.001?0:(1-Math.cos(s*a))/a;c.lineTo(mx+x,my+sens*y)}c.stroke()
}
function radar(t){
  if(t<DEPART+.3)return
  const g0=DEPART+.35,u=pas(t,U0,1.45,courbe(.6,0,.16,1)),fin=pas(t,U0-.9,.5,x=>x),fil=1/Math.min(1,k*1.15)
  camera(melange(melange(.94,1,pas(t,g0,1.4)),1,u),0,0);c.lineCap='butt'
  /* cercles */
  for(let j=4;j>=0;j--){
    const r=R0*(j+1)/5,p=pas(t,g0+(4-j)*.07,1,ALLER);if(p<=0)continue
    c.strokeStyle=j===1?'#2b2b2b':PALE;c.lineWidth=(j===1?1.7:1.3)*fil
    if(u>0){if(j===1)deplie(r,u,1,(GAUCHE+DROITE)/2,Y0,DROITE-GAUCHE);else if(j===4||j===0){c.globalAlpha=1-pas(t,U0+.45,.55,x=>x);deplie(r,u,-1,j?20:75,j?640:Y0+130,j?1500:620);c.globalAlpha=1}continue}
    if(j===2||j===3){c.globalAlpha=1-fin;if(fin>=1){c.globalAlpha=1;continue}}
    c.beginPath();c.arc(0,0,r,-1.5708,-1.5708+6.28318*p);c.stroke();c.globalAlpha=1
  }
  /* rayons */
  for(let i=0;i<RAYONS;i++){
    const p=pas(t,g0+.2+i*.04,.8,ALLER);if(p<=0)continue
    const v=pas(t,U0+.02+i*.035,1.3,courbe(.6,0,.16,1)),a0=-1.5708+i*6.28318/RAYONS;let a1=-1.5708;if(a0>0&&a0<3.2)a1=1.5708;if(a0>=3.2)a1=4.71239
    const cible=CIBLES[i],a=melange(a0,a1,v),l=melange(R0*p,Y0+118-CIME,v),mx=melange(Math.cos(a0)*R0*p/2,cible,v),my=melange(Math.sin(a0)*R0*p/2,(Y0+118+CIME)/2,v)
    if(i===6)c.globalAlpha=1-v;c.strokeStyle=i?PALE:'#9b9b9b';c.lineWidth=1.3*fil;if(!i&&v>.02)c.setLineDash([6,melange(0,5,v)])
    c.beginPath();c.moveTo(mx-Math.cos(a)*l/2,my-Math.sin(a)*l/2);c.lineTo(mx+Math.cos(a)*l/2,my+Math.sin(a)*l/2);c.stroke();c.setLineDash([]);c.globalAlpha=1
  }
  /* formes */
  ORDRE.slice().reverse().forEach(i=>{
    const z=ressort((t-DEPART-.72-i*.05)*.8)*(1-pas(t,8.95+ORDRE.indexOf(i)*.15,.55,PART));if(z<=.004)return
    c.beginPath();FORMES[i].forEach((v,j)=>{const a=-1.5708+j*6.28318/RAYONS;c.lineTo(Math.cos(a)*R0*v*z,Math.sin(a)*R0*v*z)});c.closePath()
    c.fillStyle=c.strokeStyle=LISTE[i][1];c.globalAlpha=.075;c.fill();c.globalAlpha=1;c.lineWidth=1.9*fil;c.stroke()
  })
  /* échelle du radar */
  const pt=Math.max(19,11/k);c.font=`400 ${pt}px Geist,sans-serif`;c.textAlign='right';c.fillStyle='#4c4c4c'
  for(const[m,j]of[['+15 %',4],['0 %',1],['−5 %',0]]){c.globalAlpha=pas(t,g0+.8,.4)*(1-fin);c.fillText(m,-9,-R0*(j+1)/5+pt+4)}
  c.globalAlpha=1;c.textAlign='left';graphique(t,fil)
}
const POINTS=[[106,8,'d'],[41,8,'g',-28,24],[143,7,'d'],[14,6,'g'],[-156,3,'h'],[-104,2,'l',58,3.75],[-72,2,'l',58,2.85],[47,1.05,'d']]
function graphique(t,fil){
  const g=U0+.62;if(t<g)return
  const pt=Math.max(23,11.5/k),z=pas(t,U0+1.25,.75,ALLER),e=pas(t,g+.1,.8,ALLER)
  if(z>0){c.globalCompositeOperation='multiply';c.fillStyle='#dfe6e1';c.fillRect(GAUCHE,Y0-(Y0-CIME)*z,MOYEN-GAUCHE,(Y0-CIME)*z);c.globalCompositeOperation='source-over'}
  c.strokeStyle=PALE;c.lineWidth=1.3*fil;c.beginPath();c.moveTo(GAUCHE,yv(5));c.lineTo(GAUCHE+(DROITE-GAUCHE)*e,yv(5));c.stroke()
  c.font=`400 ${pt}px Geist,sans-serif`;c.fillStyle='#4c4c4c';c.globalAlpha=pas(t,g+.1,.5);c.textAlign='right';c.fillText('+5 %',GAUCHE-14,yv(5)+pt*.35);c.fillText('0 %',GAUCHE-14,Y0+pt*.35)
  c.textAlign='center';c.globalAlpha=pas(t,g+.7,.5);c.fillText('Coût moyen',MOYEN,CIME-16);c.textAlign='left'
  c.fillStyle=PIN;c.globalAlpha=pas(t,U0+1.75,.5);c.fillText('Meilleur rapport',GAUCHE+16,CIME+pt+10);c.globalAlpha=1
  POINTS.forEach(([x,v,sens,lx,ly],i)=>{
    const a=t-(U0+1.95)-[6,4,7,3,0,1,2,5][i]*.075,p=ressort(a);if(p<=0)return
    const y=yv(v),[m,teint]=LISTE[i],w=mesure(m)[m.length]*pt,s=pt*.46
    let mx,my=y;if(sens==='d')mx=x+28;else if(sens==='g'){mx=(lx?x+lx:x-24)-w-s-9;if(ly)my=y+ly}else if(sens==='h'){mx=x-s-14;my=y-34}else{mx=lx+s;my=yv(ly)}
    if(lx!=null){const q=pas(a,.05,.4);const bx=sens==='g'?x+lx+4:mx-s-6;c.strokeStyle='#a9b3ad';c.lineWidth=1.2*fil;c.beginPath();c.moveTo(x,y);c.lineTo(melange(x,bx,q),melange(y,my,q));c.stroke()}
    c.fillStyle='#fff';c.beginPath();c.arc(x,y,11.5*p,0,7);c.fill();c.fillStyle=teint;c.beginPath();c.arc(x,y,8.6*p,0,7);c.fill()
    c.fillStyle=c.strokeStyle=NOIR;const n=ressort(a-.16);if(n>0)marque(i,mx,my,s*n);c.fillStyle=NOIR;ecrit(m,mx+s+8,my+pt*.35,pt,a-.24)
  })
}
function image(){
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle=FOND;c.fillRect(0,0,C.width,C.height)
  eventail(T);c.globalAlpha=1;c.textAlign='left';c.letterSpacing='0px';liste(T);c.globalAlpha=1;radar(T)
  const f=pas(T,DUREE-.35,.35,x=>x);if(f){c.setTransform(1,0,0,1,0,0);c.globalAlpha=f;c.fillStyle=FOND;c.fillRect(0,0,C.width,C.height)}
  c.globalAlpha=1;c.textAlign='left'
}
/* — Commandes — */
const CHAPITRES=[0,B0,6.45,U0-.05],TEMPS=$('temps')
let vu=true,chap=-1
function regle(){
  TEMPS.value=Math.round(T*100);TEMPS.style.setProperty('--p',T/DUREE*100+'%');const n=CHAPITRES.filter(x=>x<=T+.001).length-1
  if(n!==chap){chap=n;TEMPS.setAttribute('aria-valuetext',['Éventail','Liste','Radar','Graphique'][n]);$('actes').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n))}
}
function tour(t){
  const dt=Math.min(.05,(t-dernier)/1000);dernier=t
  if(joue&&vu){T+=dt*vitesse;if(T>=DUREE)T=0;image();regle();requestAnimationFrame(tour)}else tourne=false
}
let tourne=false
const lance=()=>{if(!tourne&&joue&&vu){tourne=true;dernier=performance.now();requestAnimationFrame(tour)}}
const lecture=v=>{joue=v;$('lire').textContent=v?'Pause':'Lire';lance()}
const va=t=>{T=borne(t,0,DUREE-.4);image();regle()}
$('lire').onclick=()=>{if(!joue&&T>=DUREE-.45)T=0;lecture(!joue)}
$('lent').onclick=e=>{const v=vitesse===1;vitesse=v?.25:1;e.currentTarget.setAttribute('aria-pressed',v)}
TEMPS.max=(DUREE-.4)*100;TEMPS.oninput=()=>{lecture(false);va(TEMPS.value/100)}
$('actes').onclick=e=>{const b=e.target.closest('button');if(b){va(+CHAPITRES[b.value]);if(!calme.matches)lecture(true)}}
S.onclick=()=>$('lire').click()
new IntersectionObserver(e=>{vu=e[0].isIntersecting;lance()}).observe(S)
const pret=()=>surTaille(S,(l,h)=>{L=l;H=h;k=Math.min(l,h)/1000;D=Math.min(2,devicePixelRatio||1);C.width=l*D;C.height=h*D;image()})
document.fonts.load('400 40px Geist').catch(()=>{}).then(()=>{preparer();if(calme.matches)T=14.6;lecture(joue);regle();pret()})
}
