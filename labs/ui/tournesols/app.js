'use strict'
{ /* Tournesols : tout le champ est peint par le programme, puis chaque fleur se retourne quand la vague passe. */
const S=$('scene'),C=$('champ'),cp=C.getContext('2d'),{TAU,FL,FE,choisit}=FLEURS
let prets=false;const peins=()=>{FLEURS.peins();prets=true}
/* ---- le champ : des rangs serrés au loin, et au premier plan des fleurs posées une à une ---- */
const GROS=[[95,790,230,'jaune0'],[437,965,192,'orange0'],[760,872,146,'mauve0'],[1095,975,196,'orange1'],[1512,792,242,'orange0'],[575,772,112,'miel0'],[377,725,112,'rouge0'],[922,812,116,'jaune1'],[1182,716,112,'miel1'],[1326,682,104,'rouge1'],[703,752,92,'rouge0'],[845,684,82,'jaune0'],[985,670,84,'miel0'],[1085,612,66,'orange0'],[440,592,74,'rouge1'],[548,652,64,'orange1'],[712,630,56,'jaune1'],[905,632,50,'rouge0'],[1240,600,58,'jaune0'],[240,640,70,'orange1'],[1470,580,74,'miel1'],[640,660,60,'miel1']],BORDS=[[87,405,62,'orange0'],[260,475,84,'rouge0'],[1387,453,86,'miel1'],[1546,396,64,'orange1']]
const R1=p=>!p.g&&p.R<36;let L=0,H=0,D=1,s=1,X0=0,fl=[],rq=0,av=0,t=0,vu=true,mx=0,my=0,sx=0,sy=0,pres=0,tourne=false,sens=1,W=1600,poussee=0
const ligne=x=>{const u=(x-800)/(W/2);return 516-92*Math.pow(Math.abs(u),2.3)}
function seme(){W=Math.min(1600,L/s);const r=hasard(12),V=['orange0','jaune0','orange1','miel0','jaune1','rouge0','miel1','rouge1'],P=[];const vieux=fl.length?fl[0].v:null
  for(let R=9,j=0;R<74;R*=1.2,j++){const n=Math.ceil((W+160)/(R*1.5));for(let i=0;i<=n;i++){const x=800-W/2-60+i*R*1.5+(j%2)*R*.75+(r()-.5)*R*.6;P.push({x,y:ligne(x)+(R-9)*3.7+(r()-.5)*R*.6,R:R*(.85+.35*r()),k:V[r()*8|0]})}}
  for(const[x,y,R,k]of GROS)P.push({x,y,R,k,g:1});for(const[x,y,R,k]of BORDS)P.push({x:800+(x-800)*W/1600,y:y+(W<1200?40:0),R:R*(W<1200?.72:1),k,tige:1,g:1})
  fl=P.filter(p=>!(p.R<60&&!p.g&&GROS.some(g=>Math.hypot(p.x-g[0],p.y-g[1])<g[2]*.55))).map(p=>({...p,a:r()*TAU,ax:(r()-.5)*.7,ph:r()*TAU,o:r(),v:vieux??0,w:0,but:vieux===null?0:Math.round(vieux),de:-1,loin:R1(p),fe:p.R>26?[r()*TAU,r()*5|0,r()*TAU,r()*5|0]:null})).sort((a,b)=>(a.tige?a.y-60:a.y)-(b.tige?b.y-60:b.y))}
/* v va de 0 (de dos) à 1 (de face) */
/* Les rangs du fond ne bougent que pendant une vague : le reste du temps, on recopie leur image. */
const loin=document.createElement('canvas'),cl=loin.getContext('2d');let c=cp,sale=true
function fleur(f){const R=f.R,x=f.x,y=f.y,A=FL[f.k],d=R*2*s*D,pr=pres*Math.exp(-(((x-sx)**2+(y-sy)**2)/(260*260))),lx=borne((sx-x)/420,-1,1)*pres,ly=borne((sy-y)/420,-1,1)*pres,ba=calme.matches||f.loin?0:Math.sin(t*1.1+f.ph+x*.006)*.035
  c.save();c.translate(x+lx*R*.05*pr,y+ly*R*.05*pr)
  if(f.tige){c.strokeStyle='#1f7a55';c.lineWidth=R*.1;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(R*.12,R,R*.05,R*2.6);c.stroke()}
  if(f.fe)for(let i=0;i<(f.R>40?2:1);i++){const k=choisit(FE[f.fe[i*2+1]],d*.8);c.save();c.rotate(f.fe[i*2]);c.translate(R*.95,0);c.drawImage(k,-R*.72,-R*.72,R*1.44,R*1.44);c.restore()}
  const q=Math.cos(Math.PI*f.v),de=q>0,e=Math.max(.03,Math.abs(q)),lev=Math.sin(Math.PI*f.v);c.translate(0,-lev*R*.16);const ax=f.ax+ba;c.rotate(ax);c.scale(e,1+lev*.05);c.rotate(f.a+ba-ax);const z=1+pr*.05;c.scale(z,z)
  c.drawImage(choisit(de?A.d:A.f,d),-R,-R,R*2,R*2)
  if(!de){c.rotate(-f.a);if(R>24)c.translate(lx*R*.055*e,ly*R*.055);c.rotate(f.a);c.drawImage(choisit(A.c,d),-R,-R,R*2,R*2)}
  c.restore()}
const repere=()=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,C.width,C.height);c.setTransform(D*s,0,0,D*s,X0*D,(H-1000*s)*D)}
function dessine(){if(!L||!prets)return;const a=800-L/2/s,b=800+L/2/s,vus=q=>{for(const f of fl)if(f.loin===q&&f.x+f.R*1.9>a&&f.x-f.R*1.9<b)fleur(f)}
  if(sale){const g=pres;pres=0;c=cl;repere();c.fillStyle='#1d5b55';c.beginPath();c.moveTo(a,1001);for(let x=a;x<=b+20;x+=20)c.lineTo(x,ligne(x)+4);c.lineTo(b+20,1001);c.fill();vus(true);c=cp;pres=g;sale=false}
  repere();c.setTransform(1,0,0,1,0,0);c.drawImage(loin,0,0);c.setTransform(D*s,0,0,D*s,X0*D,(H-1000*s)*D);vus(false)}
function pas(n){rq=0;if(!vu||document.hidden){av=0;return}const dt=av?Math.min(.04,(n-av)/1e3):.016;av=n;t+=dt;const k=1-Math.exp(-dt*6);sx+=(mx-sx)*k;sy+=(my-sy)*k;pres+=(poussee-pres)*(1-Math.exp(-dt*4))
  for(const f of fl){if(f.de>=0){f.de-=dt;if(f.de<0)f.but=f.vers}if(f.v!==f.but||f.w){if(f.loin)sale=true;f.w+=((f.but-f.v)*95-f.w*(12+f.o*3))*dt;f.v+=f.w*dt;if(Math.abs(f.but-f.v)<.002&&Math.abs(f.w)<.02){f.v=f.but;f.w=0}}}
  dessine();if(!calme.matches)rq=requestAnimationFrame(pas)}
const lance=()=>{if(!rq&&vu)rq=requestAnimationFrame(pas)}
/* ---- la vague : elle part d'une fleur et atteint chacune selon la distance ---- */
function vague(x,y,vers,attente=0){sens=vers;let der=0;for(const f of fl){const d=Math.hypot(f.x-x,(f.y-y)*1.5);f.vers=vers;f.de=calme.matches?-1:attente+d/1150+f.o*.09;if(f.x===x&&f.y===y)f.de=calme.matches?-1:.001;if(calme.matches){f.v=f.but=vers;f.w=0;sale=true}der=Math.max(der,f.de)}$('refaire').textContent=vers?'Détourner les fleurs':'Tourner les fleurs vers toi';lance();if(calme.matches)dessine();return der}
const TI=$('titre');function titre(x){const m=x.split(' ');TI.textContent='';TI.setAttribute('aria-label',x);m.forEach((w,i)=>{const e=document.createElement('span');e.ariaHidden='true';e.textContent=w;TI.append(e,i<m.length-1?' ':'');if(!calme.matches)e.animate([{opacity:0,transform:'translateY(.12em)'},{opacity:1,transform:'none'}],{duration:620,delay:i*70,easing:'ease-out',fill:'backwards'})})}
const cache=()=>{if(calme.matches)return;for(const e of TI.children)e.animate([{opacity:1},{opacity:0}],{duration:240,fill:'forwards'})}
const mauve=()=>fl.find(f=>f.k==='mauve0');let fil=0;const plus=(f,ms)=>new Promise(o=>{const m=fil;setTimeout(()=>{if(m===fil)f();o()},calme.matches?0:ms)})
function ouvre(){fil++;const m=mauve();for(const f of fl){f.v=f.but=0;f.w=0;f.de=-1}sale=true;if(calme.matches){vague(m.x,m.y,1);titre('Bonjour, soleil.');return}m.vers=1;m.de=.35;TI.textContent='';plus(()=>titre('Bonjour, soleil.'),820);plus(()=>vague(m.x,m.y,1),900);lance()}
/* ---- le bouton : le champ se détourne le temps de l'aller-retour, puis te retrouve ---- */
const B=$('continuer');let etape=0;B.onclick=async()=>{if(etape===1)return;if(etape===2){etape=0;B.textContent='Continuer dans le navigateur';$('mot').textContent='Tu reviendras ici, connecté.';ouvre();return}
  etape=1;fil++;B.setAttribute('aria-disabled','true');B.textContent='On t’attend ici…';$('dire').textContent='Connexion simulée en cours';cache();const m=mauve();vague(m.x,m.y,0);await plus(()=>0,1900);etape=2;B.removeAttribute('aria-disabled');vague(m.x,m.y,1);titre('Te revoilà.');B.textContent='Se déconnecter';$('mot').textContent='Connexion simulée : rien n’a quitté cette page.';$('dire').textContent='Te revoilà. Connexion simulée.'}
/* ---- la souris est le soleil ; toucher une fleur la retourne et entraîne les autres ---- */
const vers=e=>{const[x,y]=point(e);return[(x-X0)/s,(y-H+1000*s)/s]}
S.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&!e.buttons)return;[mx,my]=vers(e);if(!poussee){poussee=1;if(pres<.05){sx=mx;sy=my}}});S.addEventListener('pointerleave',()=>poussee=0)
C.addEventListener('pointerup',e=>{if(etape===1)return;const[x,y]=vers(e);let q=null;for(const f of fl)if(Math.hypot(f.x-x,f.y-y)<f.R*.85)q=f;if(!q)return;fil++;const v=q.but>.5?0:1;vague(q.x,q.y,v);if(v)plus(()=>titre(etape===2?'Te revoilà.':'Bonjour, soleil.'),380);else cache();$('dire').textContent=v?'Les fleurs se tournent vers toi':'Les fleurs se détournent'})
$('refaire').onclick=()=>{if(etape===1)return;const m=mauve();if(sens){fil++;vague(m.x,m.y,0);cache()}else{fil++;vague(m.x,m.y,1);plus(()=>titre(etape===2?'Te revoilà.':'Bonjour, soleil.'),380)}}
new IntersectionObserver(e=>{vu=e[0].isIntersecting;av=0;lance()}).observe(S);document.addEventListener('visibilitychange',lance)
surTaille(S,(l,h,un)=>{L=l;H=h;D=Math.min(2,devicePixelRatio||1);C.width=loin.width=l*D;C.height=loin.height=h*D;sale=true;s=Math.max(l/1600,h*.00078);X0=l/2-800*s;if(!prets)peins();seme();if(un){ouvre();S.dataset.pret='1'}dessine()})
}
