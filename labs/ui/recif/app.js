'use strict'
{ /* Récif : le relevé est un vrai volume, une surface de corail échantillonnée en points. On la projette dans une grille de petits carrés ;
     l'envoi ne fait qu'autoriser les points à paraître, dans l'ordre où le fichier les livre. */
const L=141,H=84,W=$('envoi6'),V=$('vue6'),C=$('nuage6'),X=C.getContext('2d'),M=$('mini6'),MX=M.getContext('2d'),J=$('jeton6'),S=$('scene'),R=$('rappel6')
const EXEMPLE={nom:'recif-nord.ply',octets:1.44e9},DUREE=7.4
let P=null,e='',part=0,t=0,pause=false,anneau=0,tour=0,vit=0,penche=0,fichier=EXEMPLE,plie=false,age=9,fini=0
/* ---- le corail ---- */
function bruit(r){const p=[...Array(256).keys()];for(let i=255;i;i--){const j=r()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]]}const g=(x,y)=>{const a=p[(p[x&255]+y)&255]/255;return a},f=v=>v*v*(3-2*v)
  return(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=f(x-i),v=f(y-j);return melange(melange(g(i,j),g(i+1,j),u),melange(g(i,j+1),g(i+1,j+1),u),v)}}
function pousse(graine){const r=hasard(graine),n=bruit(r),s=graine===7?0:1,z=k=>s*(r()-.5)*k
  /* branches et dômes : x, y, rayon, épaisseur */
  const B=[[73,36,22,1],[62,50,20,.95],[84,42,20,.95],[68,64,17,.8],[93,54,16,.8],[52,37,12,.7],[58,30,10,.7],[50,26,9,.6],[43,17,9.5,.55],[37,14,6,.5],[45,50,12,.65],[36,62,10,.6],[31,70,8.5,.5],[42,58,9,.6],[105,58,11,.65],[113,64,10,.55],[118,72,9,.5],[98,76,8.5,.5],[104,86,8,.45],[92,68,9,.55]].map(([x,y,a,h])=>[x+z(16),y*.84+z(12),a*(1+z(.4)),h])
  const champ=(x,y)=>{let d=0,h=0;for(const[a,b,c,k]of B){const q=((x-a)**2+(y-b)**2)/(c*c);if(q<1){const w=(1-q)**2;d+=w;h=Math.max(h,Math.sqrt(1-q)*c*k)}}return[d,h]}
  const pts=[];for(let y=0;y<H;y+=.62)for(let x=0;x<L;x+=.62){const w=n(x*.09,y*.09)*7,[d,h]=champ(x+n(x*.22+9,y*.22)*4-2,y+n(x*.22,y*.22+40)*4-2);if(d<.05)continue
    /* les sillons : une onde repliée sur elle-même par le bruit, comme un corail cerveau */
    const s1=Math.sin((x*.34+w*1.6)+Math.sin(y*.21+w)*2.3),s2=Math.sin(y*.37+w*1.9+Math.sin(x*.17)*2),cr=Math.abs(s1*.62+s2*.38),bord=borne((d-.05)*2.2,0,1)
    const ton=borne((.12+.88*Math.pow(cr,.8))*(.25+.75*bord)*(.86+.28*n(x*.7,y*.7)),.04,1),z=h*(.82+.18*cr)
    pts.push([x-L/2,y-H/2,z,ton,1]);if(d>.12)pts.push([x-L/2,y-H/2,-z*.7,ton*.8,2])}
  for(let i=0;i<560;i++){const b=B[r()*B.length|0],a=r()*6.283,q=b[2]*(1+Math.abs(cloche(r))*.42);pts.push([b[0]+Math.cos(a)*q-L/2,b[1]+Math.sin(a)*q*.9-H/2,(r()-.5)*20,.1+r()*.16,0])}
  /* l'ordre d'arrivée : la mer amène d'abord le bout des branches de gauche */
  const o=pts.map((p,i)=>[p[0]*.9+44*n(p[0]*.055+30,p[1]*.055)+7*(r()-.5)+Math.abs(p[1])*-.12+(p[4]?0:-6),i]).sort((a,b)=>a[0]-b[0]),N=pts.length
  const f=k=>{const a=new Float32Array(N);o.forEach(([,i],j)=>a[j]=pts[i][k]);return a};return{N,x:f(0),y:f(1),z:f(2),t:f(3),k:f(4)}}
/* ---- le dessin : chaque case garde son point le plus proche de l'œil ---- */
const PROF=new Float32Array(L*H),TON=new Float32Array(L*H),FRAIS=new Float32Array(L*H),VIDE=new Uint8Array(L*H),NIV=16
const PAL=Array.from({length:NIV},(_,i)=>{const q=i/(NIV-1),c=q<.5?teinte([226,233,248],[141,164,224],q*2):teinte([141,164,224],[40,54,150],q*2-1);return`rgb(${c.map(Math.round)})`})
function projette(){const c=Math.cos(tour),s=Math.sin(tour),cp=Math.cos(penche),sp=Math.sin(penche),n=Math.round(part*P.N),fr=e==='fini'?Math.max(0,1-age*2)*P.N*.03:P.N*.045;PROF.fill(-1e9);VIDE.fill(0);FRAIS.fill(0)
  for(let i=0;i<P.N;i++){const x0=P.x[i],z0=P.z[i],x=x0*c+z0*s,z1=z0*c-x0*s,y=P.y[i]*cp-z1*sp,z=z1*cp+P.y[i]*sp,u=Math.round(x+L/2),v=Math.round(y+H/2);if(u<0||v<0||u>=L||v>=H)continue;const k=v*L+u
    if(i>=n){if(P.k[i]||i%3)VIDE[k]=1;continue}
    if(z>PROF[k]){PROF[k]=z;const om=borne(.72+z/52,.4,1.080);TON[k]=P.t[i]*(P.k[i]?om:1);FRAIS[k]=fr>0?borne(1-(n-i)/fr,0,1):0}}}
function peint(x,l,h,d){const p=l*d/L,g=[...Array(NIV)].map(()=>[]);x.clearRect(0,0,l*d,h*d);x.fillStyle='#e7eaef';const m=p*.5,b=(p-m)/2;x.beginPath();for(let k=0;k<L*H;k++)if(PROF[k]<-1e8){if(VIDE[k])x.rect(k%L*p+b,(k/L|0)*p+b,m,m)}else g[borne(Math.round(Math.max(TON[k],FRAIS[k]*(.5+TON[k]*.7))*(NIV-1)),0,NIV-1)].push(k);x.fill()
  for(let i=0;i<NIV;i++){if(!g[i].length)continue;const q=p*(.6+.2*i/NIV),o=(p-q)/2;x.fillStyle=PAL[i];x.beginPath();for(const k of g[i])x.rect(k%L*p+o,(k/L|0)*p+o,q,q);x.fill()}}
let l=0,h=0,dpr=1
function dessine(){if(!P||!l)return;projette();peint(X,l,h,dpr);if(plie)peint(MX,58,58*H/L,2)}
surTaille(V,(a,b)=>{l=a;h=b;dpr=Math.min(3,devicePixelRatio||1);C.width=Math.round(a*dpr);C.height=Math.round(b*dpr);dessine();if(!tient&&!e)place()});M.width=116;M.height=72
/* ---- l'envoi ---- */
const go=v=>v>=1e9?nombre(v/1e9,2)+' Go':v>=1e6?nombre(v/1e6,v<1e7?1:0)+' Mo':nombre(Math.max(1,v/1e3))+' ko',recu=(v,o)=>o>=1e9?nombre(v/1e9,2):o>=1e6?nombre(v/1e6,o<1e7?1:0):nombre(v/1e3),ecris=(i,s)=>{const q=$(i);if(q.textContent!==s)q.textContent=s}
/* le débit démarre, enfle, puis retombe : la courbe est intégrée une fois pour savoir où l'on en est */
const debit=q=>.16+Math.sin(Math.min(1,q*1.080)*Math.PI)**1.3+.07*Math.sin(q*31),CUM=[0];for(let i=0;i<400;i++)CUM.push(CUM[i]+debit(i/400));const TOT=CUM[400]
const avance=q=>{const v=borne(q,0,1)*400,i=Math.min(399,v|0);return(CUM[i]+(CUM[i+1]-CUM[i])*(v-i))/TOT}
const ICO={pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="4.5" height="16" rx="1"/><rect x="14.5" y="4" width="4.5" height="16" rx="1"/></svg>Pause',va:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>Reprendre'}
function textes(){const pc=e==='fini'?100:Math.min(99,Math.floor(part*100)),o=fichier.octets,q=t/DUREE,v=debit(q)/TOT*400/DUREE*o;ecris('pour6',pc+' %');ecris('pr6',pc+' %');ecris('recu6',`${recu(o*part,o)} / ${go(o)}`)
  ecris('reste6',e==='fini'?`${nombre(P.N)} points reçus`:pause?'En pause':part<.004?'On démarre':`${go(v)}/s, reste ${Math.max(1,Math.ceil(DUREE-t))} s`)
  ecris('mot6',e==='fini'?'Relevé reçu':pause?'Envoi en pause':'Envoi en cours');ecris('note6',e==='fini'?'Fais tourner le récif avec le doigt ou les flèches.':'Tu peux fermer, l’envoi continue.');ecris('annule6',e==='fini'?'Recommencer':'Annuler')
  const b=$('pause6');b.hidden=e==='fini';const k=pause?'va':'pause';if(b.dataset.k!==k){b.dataset.k=k;b.innerHTML=ICO[k]}}
const dis=s=>{$('dire').textContent=s}
function envoie(f){if(e)return;fichier=f;let g=7;if(f!==EXEMPLE){g=11;for(const c of f.nom)g=g*31+c.charCodeAt(0)|0}P=pousse(g);part=t=tour=vit=penche=0;pause=false;e=W.dataset.e='envoi';ecris('nom6',f.nom);ecris('poids6',`${go(f.octets)}, nuage de points 3D`);J.classList.add('avale');V.classList.remove('dessus');C.setAttribute('aria-label','Relevé du récif, en cours d’arrivée');textes();dis(`Envoi de ${f.nom} commencé.`);if(calme.matches){dessine()}lance();if(document.activeElement===J||document.activeElement===$('parcours6'))setTimeout(()=>$('pause6').focus(),60)}
function termine(){e=W.dataset.e='fini';part=1;age=0;C.tabIndex=0;C.setAttribute('aria-label','Relevé du récif, complet. Flèches pour le faire tourner.');textes();dis('Relevé reçu.')}
function vide(){e='';delete W.dataset.e;C.removeAttribute('tabindex');part=0;plie=false;W.classList.remove('plie');R.classList.remove('la');J.classList.remove('avale');place();dis('Envoi annulé.')}
let av=0,rq=0,prise=null
function image(n){rq=0;const d=av?borne((n-av)/1e3,0,.05):.016;av=n;let vif=false
  if(e==='envoi'){if(!pause){t+=d;part=avance(t/DUREE);if(t>=DUREE)termine();vif=true;textes()}}
  else if(e==='fini'){age+=d;if(age<.6)vif=true;if(prise)vif=true;else if(Math.abs(vit)>.001){tour+=vit*d;vit*=Math.exp(-d*1.9);vif=true}else if(!calme.matches&&age>.7&&age<5.5){/* une fois complet, il montre son relief puis revient */const q=(age-.7)/4.8;tour=Math.sin(q*6.283)*.55*Math.sin(q*Math.PI);vif=true}else if(age<.8)vif=true}
  if(vif||!e)dessine();if(vif)lance();else av=0}
function lance(){if(!rq)rq=requestAnimationFrame(image)}
/* ---- le fichier qu'on traîne ---- */
let jx=0,jy=0,tient=null
const pose=()=>J.style.transform=`translate(${jx}px,${jy}px)`
function place(){const a=S.getBoundingClientRect(),b=W.getBoundingClientRect();jx=borne(b.right-a.left-J.offsetWidth*.72,8,a.width-J.offsetWidth-10);jy=V.getBoundingClientRect().bottom-a.top+56;pose()}
const dedans=ev=>{const r=V.getBoundingClientRect();return ev.clientX>r.left&&ev.clientX<r.right&&ev.clientY>r.top&&ev.clientY<r.bottom}
J.addEventListener('pointerdown',ev=>{if(ev.button)return;J.setPointerCapture(ev.pointerId);tient={x:ev.clientX-jx,y:ev.clientY-jy,a:ev.clientX,b:ev.clientY,loin:false};J.classList.add('tient')})
J.addEventListener('pointermove',ev=>{if(!tient)return;if(Math.hypot(ev.clientX-tient.a,ev.clientY-tient.b)>5)tient.loin=true;jx=ev.clientX-tient.x;jy=ev.clientY-tient.y;pose();V.classList.toggle('dessus',dedans(ev))})
const lache=ev=>{if(!tient)return;const l=tient.loin;tient=null;J.classList.remove('tient');V.classList.remove('dessus');if(ev.type==='pointerup'&&dedans(ev)&&l){envoie(EXEMPLE);return}
  if(l){const a=J.style.transform;place();if(!calme.matches)J.animate([{transform:a},{transform:J.style.transform}],{duration:420,easing:'cubic-bezier(.3,1.3,.4,1)'});J.dataset.non=1;setTimeout(()=>delete J.dataset.non,50)}}
J.addEventListener('pointerup',lache);J.addEventListener('pointercancel',lache)
/* un simple toucher, ou Entrée : le fichier y va tout seul */
J.addEventListener('click',()=>{if(J.dataset.non||e)return;if(calme.matches){envoie(EXEMPLE);return}const a=S.getBoundingClientRect(),r=V.getBoundingClientRect(),x=r.left-a.left+r.width*.5-30,y=r.top-a.top+r.height*.6;J.animate([{transform:J.style.transform},{transform:`translate(${x}px,${y}px)`}],{duration:520,easing:'cubic-bezier(.4,0,.2,1)'}).finished.then(()=>{jx=x;jy=y;pose();envoie(EXEMPLE)});V.classList.add('dessus')})
$('parcours6').addEventListener('click',()=>envoie(EXEMPLE))
/* un vrai fichier : seuls son nom et son poids sont lus, rien ne part */
addEventListener('dragover',ev=>{if(!ev.dataTransfer?.types?.includes('Files'))return;ev.preventDefault();V.classList.toggle('dessus',!e&&dedans(ev))});addEventListener('dragleave',ev=>{if(!ev.relatedTarget)V.classList.remove('dessus')})
addEventListener('drop',ev=>{const f=ev.dataTransfer?.files?.[0];if(!f)return;ev.preventDefault();V.classList.remove('dessus');if(!e&&dedans(ev))envoie({nom:f.name,octets:Math.max(1,f.size)})})
/* ---- les boutons ---- */
$('pause6').addEventListener('click',()=>{pause=!pause;textes();dis(pause?'Envoi en pause.':'Envoi repris.');if(!pause)lance()})
$('annule6').addEventListener('click',()=>{vide();J.focus({preventScroll:true})})
function plier(v){plie=v;W.classList.toggle('plie',v);R.classList.toggle('la',v);if(e){textes();dessine();lance()}}
$('ferme6').addEventListener('click',()=>{if(!e){ecris('mot6','Envoyer un relevé');ecris('pr6','')}plier(true);J.classList.add('avale');setTimeout(()=>R.focus({preventScroll:true}),60)})
R.addEventListener('click',()=>{plier(false);if(!e){J.classList.remove('avale');place()}setTimeout(()=>$('ferme6').focus({preventScroll:true}),60)})
/* ---- tourner le récif ---- */
C.addEventListener('pointerdown',ev=>{if(e!=='fini')return;C.setPointerCapture(ev.pointerId);prise={x:ev.clientX,y:ev.clientY,t:performance.now()};vit=0;age=Math.max(age,6);lance()})
C.addEventListener('pointermove',ev=>{if(!prise)return;const n=performance.now(),d=(ev.clientX-prise.x)*.009;tour+=d;if(ev.pointerType==='mouse')penche=borne(penche+(ev.clientY-prise.y)*.006,-.7,.7);vit=melange(vit,d/Math.max(.008,(n-prise.t)/1e3),.4);prise={x:ev.clientX,y:ev.clientY,t:n}})
const fin=()=>{if(prise){prise=null;if(calme.matches)vit=0;lance()}};C.addEventListener('pointerup',fin);C.addEventListener('pointercancel',fin)
C.addEventListener('keydown',ev=>{const k={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}[ev.key];if(!k||e!=='fini')return;ev.preventDefault();age=9;tour+=k[0];penche=borne(penche+k[1],-.7,.7);dessine()})
document.fonts?.ready.then(()=>{if(!e&&!tient)place()})
}
