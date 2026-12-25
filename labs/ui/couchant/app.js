'use strict'
{ /* Couchant : une seule variable, l'heure. Le ciel, l'encre, la lumière des maquettes et les mesures en découlent ; personne ne bascule un « mode sombre ». */
const S=$('scene'),R=$('rang5'),LI=$('liste5'),MINUTE=1/60
let h=10+4*MINUTE,joue=!calme.matches,but=null,sale=true,ouvert=null
const NOMS=['vent','solaire','allee'],onglet={vent:0,solaire:0,allee:0}
/* ---- ce que l'heure veut dire ---- */
const doux=v=>{v=borne(v,0,1);return v*v*(3-2*v)},u6=h=>(h-6+24)%24
/* trois poids qui font toujours 1 : jour, crépuscule, nuit */
function poids(h){const c=[[0,2],[3.4,2],[5.2,1],[7,0],[16.6,0],[18.7,1],[20.7,2],[24,2]];let i=0;while(c[i+1][0]<h)i++;const v=melange(c[i][1],c[i+1][1],doux((h-c[i][0])/(c[i+1][0]-c[i][0])));return{jour:Math.max(0,1-v),crep:1-Math.abs(1-v),nuit:Math.max(0,v-1)}}
const HB=[6,10,14,18,22,26,30],VB=[23,21,24,29,32,31,23]
function mesures(h){const u=u6(h),i=Math.min(5,u/4|0),v=melange(VB[i],VB[i+1],doux(u/4-i))+.7*Math.sin(h*5.1),kw=Math.max(0,.172*v-.62),sol=u<12?6.4*Math.sin(u/12*Math.PI):0
  /* la voiture part à 7 h, revient à 9 h, puis se recharge jusqu'au soir */
  const loin=h>7&&h<9?Math.min(doux((h-7)/.5),doux((9-h)/.5)):0,b=h>=7&&h<9?melange(100,38,(h-7)/2):Math.min(100,38+((h-9+24)%24)*3.95),charge=!loin&&b<99.5
  return{v,kw,sol,loin,b,charge,pc:charge?7.4:0,km:b*4.2,maison:u<11?35+61*doux(u/11):96-61*(u-11)/13,kwh:u<12?6.4*12/Math.PI*(1-Math.cos(u/12*Math.PI)):6.4*24/Math.PI,raf:v*1.42}}
const heure=h=>{const m=Math.round(h*60)%1440;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
/* ---- couleurs : jour, crépuscule, nuit ---- */
const hx=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),CIEL={vent:[['#6fcbe0','#f1f5da'],['#7a7bb0','#cf8659'],['#091640','#30567d']],solaire:[['#fcc176','#fdf1cf'],['#95587f','#f3af73'],['#1a1236','#68416a']]},
CARTE={vent:[['#2b7780','#86c8c2','#2f8794'],['#4c5688','#b48a9c','#a97c8a'],['#12264f','#2f567f','#2c5078']],solaire:[['#a9551f','#f3a164','#c06c2e'],['#8a4a62','#d88d70','#cc8264'],['#33204f','#6a4470','#623f68']],allee:[['#1d6f50','#7cc295','#146f66'],['#55588e','#a9868f','#b98a8c'],['#0d2140','#24535f','#1f4d5b']]},LISTE=['#efefee','#6b5a7a','#121824']
for(const o of[CIEL,CARTE])for(const k in o)o[k]=o[k].map(a=>a.map(hx));const LC=LISTE.map(hx)
const mix=(a,b,c,p)=>`rgb(${a.map((v,i)=>Math.round(v*p.jour+b[i]*p.crep+c[i]*p.nuit))})`
const ecris=(e,s)=>{if(e.textContent!==s)e.textContent=s},met=(e,k,v)=>e.style.setProperty(k,v),NB=' ',u=(v,d,s)=>nombre(v,d)+NB+s
/* ---- mise en place ---- */
$('barres5').innerHTML=VB.map((v,i)=>`<span><i style="height:${((v-13)*.44).toFixed(2)}em"></i><small>${HB[i]%24} h</small></span>`).join('');const BARRES=[...$('barres5').querySelectorAll('i')]
{const r=hasard(5),o=()=>Array.from({length:46},()=>`${(r()*98+1).toFixed(1)}cqw ${(r()*112).toFixed(1)}cqw ${r()<.2?'.5px':'0'} rgba(255,255,255,${(.35+r()*.6).toFixed(2)})`);for(const e of S.querySelectorAll('.etoiles5'))e.style.boxShadow=o().map(q=>{const p=q.split(' ');return`${p[0]} ${p[1]} 0 ${p[2]} ${p.slice(3).join(' ')}`}).join(',')}
const cx=q=>q*440,cy=q=>70-(q<.5?66*Math.sin(q*2*Math.PI):0);{let d='M0 70';for(let i=1;i<=60;i++)d+=`L${(i*220/60).toFixed(1)} ${cy(i/120).toFixed(1)}`;for(const e of S.querySelectorAll('.tr5'))e.setAttribute('d',d+'L440 70');S.querySelector('.aire5').setAttribute('d',d+'Z')}
const TABS={vent:[['Vitesse','Vitesse du vent',m=>[u(m.v,0,'km/h'),m.v/50]],['Puissance','Puissance produite',m=>[u(m.kw,1,'kW'),m.kw/6]],['Rafales','Rafales',m=>[u(m.raf,0,'km/h'),m.raf/70]]],
solaire:[['Toit','Production du toit',m=>[u(m.sol,1,'kW'),m.sol/6.4]],['Réserve','Batterie de la maison',m=>[u(m.maison,0,'%'),m.maison/100]],['Total','Produite depuis 6 h',m=>[u(m.kwh,0,'kWh'),m.kwh/49]]],
allee:[['Batterie','Niveau de batterie',m=>[u(m.b,0,'%'),m.b/100]],['Autonomie','Autonomie estimée',m=>[u(m.km,0,'km'),m.b/100]],['Puissance',m=>m.loin?'En trajet':m.charge?'Puissance de charge':'Charge terminée',m=>[u(m.pc,1,'kW'),m.pc/7.4]]]}
const APP={};for(const k of NOMS){const a=$('a-'+k),o=a.querySelector('.ong5');TABS[k].forEach(([t],i)=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',!i);b.addEventListener('click',()=>choisit(k,i));o.append(b)});const v=document.createElement('div');v.innerHTML='<p></p><b></b>';a.querySelector('.vv5').append(v);APP[k]={a,o,v,t:a.querySelector('.v5'),p:a.querySelector('.p5'),b:[...o.querySelectorAll('button')]};a.querySelector('.ouvre5').addEventListener('click',()=>ouvre(k));a.querySelector('.dos5').addEventListener('click',()=>ouvre(null))}
/* l'ancienne mesure sort par la gauche, la nouvelle entre par la droite, ou l'inverse */
function choisit(k,i){const o=APP[k],av=onglet[k];if(av===i)return;const s=Math.sign(i-av);if(!calme.matches){const c=o.v.cloneNode(true);c.setAttribute('aria-hidden','true');o.v.after(c);c.animate({transform:['none',`translateX(${-s*22}%)`],opacity:[1,0]},{duration:320,easing:'ease-in',fill:'forwards'}).finished.finally(()=>c.remove());o.v.animate({transform:[`translateX(${s*26}%)`,'none'],opacity:[0,1]},{duration:460,easing:'cubic-bezier(.2,1.1,.4,1)'})}
  onglet[k]=i;met(o.o,'--k',i);o.b.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));affiche();dit5(o.v.textContent)}
const dit5=s=>{$('dire').textContent=s}
function ouvre(k){const av=ouvert;ouvert=k;if(k)LI.dataset.o=k;else delete LI.dataset.o;const r=NOMS.indexOf(k);NOMS.forEach((n,i)=>{const c=APP[n].a.classList;c.toggle('la5',n===k);c.toggle('av5',r>=0&&i<r);c.toggle('ap5',r>=0&&i>r);APP[n].a.querySelector('.ouvre5').tabIndex=k?-1:0});if(k)onde(k);sale=true;lance();affiche()
  setTimeout(()=>{if(k)APP[k].a.querySelector('.dos5').focus({preventScroll:true});else if(av)APP[av].a.querySelector('.ouvre5').focus({preventScroll:true})},calme.matches?40:300)}
addEventListener('keydown',e=>{if(e.key==='Escape'&&ouvert)ouvre(null)})
/* ---- l'écran ---- */
let theme=''
function affiche(){const p=poids(h),m=mesures(h),q=u6(h)/24,sombre=p.nuit+p.crep*.62>.45,clair=k=>{for(const[e,o]of[[$('t-vent'),CIEL.vent],[$('t-solaire'),CIEL.solaire]]){met(e,'--h',mix(o[0][0],o[1][0],o[2][0],p));met(e,'--b',mix(o[0][1],o[1][1],o[2][1],p))}}
  clair();for(const e of S.querySelectorAll('.tel5'))met(e,'--nuit',borne(p.nuit*1.1+p.crep*.15,0,1).toFixed(3));for(const k of NOMS){const o=CARTE[k],a=APP[k].a;['--h','--b','--h2'].forEach((n,i)=>met(a,n,mix(o[0][i],o[1][i],o[2][i],p)))}met(LI,'--l',mix(...LC,p))
  const t=sombre?'n':'j';if(t!==theme){theme=t;for(const e of S.querySelectorAll('.tel5'))met(e,'--t',sombre?'#fff':'#10231f');met(LI,'--tl',sombre?'#fff':'#10231f');met($('t-vent'),'--mou',sombre?'#7fb0d6':'#66b7aa');met($('t-vent'),'--vif',sombre?'#ffffff':'#12302b')}
  for(const e of S.querySelectorAll('.hh5'))ecris(e,heure(h).replace(/^0/,''));ecris($('kw5'),nombre(m.kw,1));ecris($('kmh5'),u(m.v,0,'km/h'));$('aig5').style.transform=`rotate(${60-doux(u6(h)/20)*70+6*Math.sin(h*3)}deg)`
  BARRES.forEach((b,i)=>met(b,'--p',Math.max(0,1-Math.abs(u6(h)+6-HB[i])/3).toFixed(2)))
  const nuit=q>=.5;ecris($('mode5'),nuit?'Vit sur sa batterie':'Produit son courant');ecris($('ps5'),u(m.sol,1,'kW'));ecris($('hc5'),heure(h));met($('prod5'),'--as',nuit?'#10231f':'#f0961a');$('fait5').style.stroke='var(--as)';$('kr5').setAttribute('width',cx(q)+4);const as=$('astre5');as.style.left=q*100+'%';as.style.top=cy(q)/74*100+'%';as.classList.toggle('nuit5',nuit)
  const i=$('heure5'),mn=Math.round(u6(h)*12)*5%1440;if(+i.value!==mn)i.value=mn;i.setAttribute('aria-valuetext',heure(h).replace(':',' h '))
  ecris(APP.vent.t,u(m.kw,1,'kW'));ecris(APP.solaire.t,u(m.sol,1,'kW'));ecris(APP.allee.t,m.loin>.3?'En trajet':u(m.b,0,'%'))
  for(const k of NOMS){const o=APP[k],[,l,f]=TABS[k][onglet[k]],[v,r]=f(m);ecris(o.v.firstChild,typeof l==='string'?l:l(m));ecris(o.v.lastChild,v);met(o.p,'--q',Math.max(.01,r*100).toFixed(1));o.p.style.opacity=r<.005?0:1}
  for(const b of $('moments5').children)b.setAttribute('aria-pressed',Math.abs(((+b.value-h+36)%24)-12)<.4);return[p,m]}
/* ---- les maquettes ---- */
let mod=null,rend=null,taille=0,tours={vent:[0,0],solaire:[0,0],allee:[0,0]},tient=null,lents=0,cadre=0,vus=new Set()
const TOILES={vent:['c-1','c-vent'],solaire:['c-2','c-solaire'],allee:['c-allee']},toile=i=>$(i)
/* seules les toiles visibles sont repeintes */
const guet=new IntersectionObserver(l=>{for(const e of l)e.isIntersecting?vus.add(e.target.id):vus.delete(e.target.id);sale=true;lance()},{threshold:.02});for(const e of S.querySelectorAll('.tel5'))guet.observe(e)
try{const T=Maquettes.T;rend=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});rend.shadowMap.enabled=true;rend.shadowMap.type=T.PCFSoftShadowMap;rend.setPixelRatio(1);mod=Maquettes.liste();rend.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();rend=null});rend.domElement.addEventListener('webglcontextrestored',()=>location.reload())}catch(e){rend=null}
function mesure(){const l=$('t-vent').clientWidth;if(!l||!rend)return;taille=Math.round(borne(l*Math.min(devicePixelRatio||1,2.5),300,860)*[1,.75,.55][cadre]);rend.setSize(taille,taille,false);for(const k of NOMS)for(const i of TOILES[k])toile(i).width=toile(i).height=taille;sale=true;lance()}
surTaille($('t-vent'),mesure)
const X={},ctx=i=>X[i]??=toile(i).getContext('2d')
function peint(t,d){if(!rend||!taille)return;const p=poids(h),m=mesures(h),o={v:m.v,nuit:p.nuit,loin:m.loin,charge:m.charge},base=.42+.36*Math.cos((h-13)/24*6.2832)
  for(const k of NOMS){const c=TOILES[k].filter(i=>vus.has(toile(i).closest('.tel5').id)&&(!ouvert||i.startsWith('c-'+ouvert)||!toile(i).closest('#liste5')));if(!c.length)continue;const q=mod[k];q.anime(t,calme.matches?0:d,o);Maquettes.eclaire(q,h,p,o);q.g.rotation.y=-base*(k==='allee'?.9:1)+(k==='allee'?-.12:0)+tours[k][0];q.nuages.forEach(([n,x],i)=>{n.position.x=x+(calme.matches?0:Math.sin(t*.13+i*2.1+x)*1.1);n.position.y+=0})
    rend.render(q.s,q.cam);for(const i of c){const y=ctx(i);y.clearRect(0,0,taille,taille);y.drawImage(rend.domElement,0,0)}}}
/* faire tourner : la maquette suit le doigt, puis glisse un peu */
for(const k of NOMS)for(const i of TOILES[k]){const c=toile(i);c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);tient={k,x:e.clientX,t:performance.now()};tours[k][1]=0;lance()});c.addEventListener('pointermove',e=>{if(tient?.k!==k)return;const n=performance.now(),d=(e.clientX-tient.x)*.0085;tours[k][0]+=d;tours[k][1]=melange(tours[k][1],d/Math.max(.008,(n-tient.t)/1e3),.35);tient={k,x:e.clientX,t:n};sale=true;lance()});const f=()=>{if(tient){tient=null;if(calme.matches)tours[k][1]=0}};c.addEventListener('pointerup',f);c.addEventListener('pointercancel',f)}
const onde=k=>{if(!calme.matches)tours[k][1]=1.5}
/* ---- le temps ---- */
let av=0,rq=0,tt=0,ici=true
new IntersectionObserver(([e])=>{ici=e.isIntersecting;if(ici)lance()}).observe(S)
function image(n){rq=0;const d=av?borne((n-av)/1e3,0,.06):.016;av=n;tt+=d;if(d>.045)lents++;else lents=Math.max(0,lents-1);if(lents>45&&cadre<2){cadre++;lents=0;mesure()}
  if(but!==null){const r=(but-h+24)%24,p=Math.min(r,Math.max(.4,r*2.6)*d);h=(h+p)%24;if(r-p<.01){h=but;but=null;boutons()}sale=true}else if(joue){h=(h+d*24/36)%24;sale=true}
  for(const k of NOMS)if(tient?.k!==k&&Math.abs(tours[k][1])>.002){tours[k][0]+=tours[k][1]*d;tours[k][1]*=Math.exp(-d*2.6);sale=true}
  if(sale)affiche();if(sale||!calme.matches)peint(tt,d);sale=false;if(ici&&(!calme.matches||but!==null||tient||NOMS.some(k=>Math.abs(tours[k][1])>.002)))lance();else av=0}
function lance(){if(!rq)rq=requestAnimationFrame(image)}
function boutons(){const b=$('joue5'),v=joue&&but===null;b.setAttribute('aria-label',v?'Arrêter le temps':'Laisser filer la journée');b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${v?'M8 5v14M16 5v14':'M8 5l11 7-11 7z'}"${v?'':' fill="currentColor"'}/></svg>`}
$('joue5').addEventListener('click',()=>{joue=!(joue&&but===null);but=null;boutons();dit5(joue?'La journée défile.':'Il est '+heure(h).replace(':',' h ')+'.');lance()})
$('moments5').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;joue=false;if(calme.matches){h=+b.value;sale=true}else but=+b.value;boutons();dit5(b.textContent);lance()})
const K=$('courbe5');let glisse=false,reprend=false;const vers=e=>{const r=K.getBoundingClientRect();h=(6+borne((e.clientX-r.left)/r.width,0,.9985)*24)%24;sale=true;lance()}
K.addEventListener('pointerdown',e=>{if(e.button)return;K.setPointerCapture(e.pointerId);glisse=true;reprend=joue;joue=false;but=null;vers(e)});K.addEventListener('pointermove',e=>{if(glisse)vers(e)});const lache=()=>{if(!glisse)return;glisse=false;joue=reprend;boutons();lance()};K.addEventListener('pointerup',lache);K.addEventListener('pointercancel',lache)
$('heure5').addEventListener('input',e=>{joue=false;but=null;h=(6+e.target.value/60)%24;sale=true;boutons();lance()})
if(calme.matches)h=14+17*MINUTE
boutons();affiche();lance()
}
