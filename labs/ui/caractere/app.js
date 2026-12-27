'use strict'
{ /* Caractère : huit traits qu'on tire, une réponse qui se réécrit pendant qu'on tire. */
const S=$('orbe'),C=$('toile'),c=C.getContext('2d'),R=$('reponse'),TR=VOIX.TRAITS,ID=TR.map(t=>t.id),TOUR=6.2832,sortie=new Float32Array(20000)
const but=[...VOIX.PROFILS[0].v],vu=[...but],vit=new Array(8).fill(0),BASE=[...but]
let L=0,H=0,E=1,U=100,X0=0,Y0=0,temps=1.4,avant=0,visible=true,scene=0,choisi=7,ondes=[],tire=null,eveil=0,minuteur=0,volonte=null,libre=null,frisson=0,voix=0,fil=null
const T=()=>Object.fromEntries(ID.map((k,i)=>[k,but[i]])),petit=()=>L<480
/* ---- les huit réglages ---- */
const B=TR.map((t,i)=>{const b=document.createElement('button');b.type='button';b.className='reglage';b.setAttribute('role','slider');b.setAttribute('aria-label',t.nom);b.setAttribute('aria-valuemin',0);b.setAttribute('aria-valuemax',20);b.dataset.id=t.id;const e=document.createElement('span');e.className='nom';e.innerHTML=`${t.nom} <b></b>`;S.append(e,b);b.onfocus=()=>{if(b.matches(':focus-visible'))choisis(i)};b.onkeydown=k=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:4,PageDown:-4,Home:-99,End:99}[k.key];if(!d)return;k.preventDefault();regle(i,Math.round(but[i])+d,true)};return{b,e,n:e.querySelector('b')}})
const sommet=(i,v)=>{const a=ARGILE.ANGLES[i],r=ARGILE.RAYON(v)*U;return[X0+Math.cos(a)*r,Y0+Math.sin(a)*r]}
function choisis(i){if(choisi===i&&fil!==null)return;choisi=i;peintEchelle();souligne()}
function onde(i,f=.09){if(calme.matches)return;const a=ARGILE.ANGLES[i],r=ARGILE.RAYON(vu[i]);ondes.push({x:Math.cos(a)*r,y:Math.sin(a)*r,t:0,f});if(ondes.length>5)ondes.shift()}
/* régler un trait. Une fois éveillée, elle retient ta main sur ce à quoi elle tient. */
function regle(i,v,net){v=borne(v,0,20);const avantV=Math.round(but[i]);if(eveil&&!net&&(ID[i]==='franchise'||ID[i]==='docilite')){const tient=ID[i]==='franchise'?18:2;v=tient+(v-tient)*.45}but[i]=v;choisi=i;if(net){vit[i]+=(v-vu[i])*2;if(calme.matches)vu[i]=v}marque();if(Math.round(v)!==avantV){onde(i,.05);dis();guette()}peintEchelle()}
function marque(){const P=$('profils').children;[...P].forEach((b,k)=>b.setAttribute('aria-pressed',VOIX.PROFILS[k].v.every((v,i)=>v===Math.round(but[i]))));B.forEach(({b,n},i)=>{const v=Math.round(but[i]);n.textContent=v;b.setAttribute('aria-valuenow',v);b.setAttribute('aria-valuetext',v+', '+VOIX.mot(ID[i],v))})}
function place(){B.forEach(({b,e},i)=>{const[x,y]=sommet(i,vu[i]);b.style.transform=`translate(${(x-24).toFixed(1)}px,${(y-24).toFixed(1)}px)`;b.classList.toggle('la',i===choisi);e.classList.toggle('la',i===choisi)})}
function poseNoms(){B.forEach(({e},i)=>{const a=ARGILE.ANGLES[i],r=U+18,x=X0+Math.cos(a)*r,y=Y0+Math.sin(a)*r,l=e.offsetWidth;e.style.transform=`translate(${borne(x-l/2+Math.cos(a)*l*.42,petit()?8:4,L-l-(petit()?8:4)).toFixed(1)}px,${(y-12+Math.sin(a)*(Math.abs(Math.cos(a))>.7?(petit()?62:48):8)).toFixed(1)}px)`})}
/* tirer : n'importe où sur l'orbe, on prend le réglage le plus proche */
const pt=e=>{const r=S.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},vers=(i,x,y)=>{const a=ARGILE.ANGLES[i];return(((x-X0)*Math.cos(a)+(y-Y0)*Math.sin(a))/U-ARGILE.MINI)/(1-ARGILE.MINI)*20}
S.addEventListener('pointerdown',e=>{if(e.button||tire)return;const[x,y]=pt(e),d=Math.hypot(x-X0,y-Y0);if(d>U*1.25||d<10)return;let i=0,m=9e9;for(let k=0;k<8;k++){const[a,b]=sommet(k,vu[k]),q=Math.hypot(a-x,b-y);if(q<m){m=q;i=k}}if(m>40){const a=Math.atan2(y-Y0,x-X0);i=Math.round(((a-ARGILE.ANGLES[0])/TOUR*8%8+8)%8)%8}e.preventDefault();volonte=null;tire={id:e.pointerId,i,ecart:but[i]-vers(i,x,y),x,y};try{S.setPointerCapture(e.pointerId)}catch{}S.classList.add('tire');B[i].b.focus({preventScroll:true});choisis(i);onde(i,.07)})
S.addEventListener('pointermove',e=>{if(!tire||tire.id!==e.pointerId)return;const[x,y]=pt(e);regle(tire.i,vers(tire.i,x,y)+tire.ecart)})
const lache=e=>{if(!tire||tire.id!==e.pointerId)return;const i=tire.i;tire=null;S.classList.remove('tire');if(eveil&&(ID[i]==='franchise'||ID[i]==='docilite')){volonte={i,v:ID[i]==='franchise'?18:2,t:.35};if(eveil<VOIX.EVEIL.length)eveil++;dis()}else{but[i]=Math.round(but[i]);marque()}redemande()}
S.addEventListener('pointerup',lache);S.addEventListener('pointercancel',lache)
/* ---- l'éveil ---- */
function guette(){clearTimeout(minuteur);if(eveil||libre||!VOIX.reveille(T()))return;minuteur=setTimeout(()=>{if(tire)return guette();eveil=1;frisson=1;volonte={i:7,v:18,t:0};$('rendormir').hidden=false;choisis(7);dis();if(calme.matches){but[7]=vu[7]=18;volonte=null;marque();dis()}},1900)}
$('rendormir').onclick=()=>{eveil=0;volonte=null;$('rendormir').hidden=true;profil(BASE);B[7].b.focus({preventScroll:true})}
/* ---- ce qu'elle répond ---- */
let mots=[]
function dis(){if(libre)return;ecris(VOIX.compose(scene,T(),{touche:ID[choisi],eveil}))}
/* les mots qui restent glissent à leur nouvelle place, les autres se fondent */
function ecris(P){const vieux=mots.map(m=>({m:m.m,r:m.e.getBoundingClientRect()})),neufs=[],F=document.createDocumentFragment();P.forEach((p,k)=>{const f=document.createElement('span');f.className='phrase';f.dataset.id=p.id;f.setAttribute('role','button');f.tabIndex=0;p.texte.split(' ').forEach((w,j)=>{if(j)f.append(' ');const e=document.createElement('span');e.className='m';e.textContent=w;f.append(e);neufs.push({m:w,e})});if(k)F.append(' ');F.append(f)})
  const ligne=neufs.map(n=>n.m).join(' ');if(ligne===mots.map(n=>n.m).join(' ')&&R.childElementCount===P.length&&[...R.children].every((f,k)=>f.dataset.id===P[k].id))return;const foyer=document.activeElement&&R.contains(document.activeElement)?document.activeElement.dataset.id:null,lien=VOIX.suit(vieux.map(v=>v.m),neufs.map(n=>n.m)),garde=new Set(lien);R.replaceChildren(F);mots=neufs;if(foyer){const f=R.querySelector(`[data-id="${foyer}"]`);f&&f.focus({preventScroll:true})}voix=1;souligne();clearTimeout(ecris.t);ecris.t=setTimeout(()=>$('dire').textContent=ligne,700);if(calme.matches)return
  const base=$('partis').getBoundingClientRect(),Z=$('partis');vieux.forEach((v,i)=>{if(garde.has(i)||!v.r.width)return;const g=document.createElement('span');g.textContent=v.m;g.style.cssText=`left:${v.r.left-base.left}px;top:${v.r.top-base.top}px`;Z.append(g);g.animate([{opacity:.75,filter:'blur(0)'},{opacity:0,filter:'blur(7px)',transform:'translateY(-5px)'}],{duration:240,easing:'ease-out',fill:'forwards'}).onfinish=()=>g.remove();setTimeout(()=>g.remove(),400)})
  let k=0;neufs.forEach((n,j)=>{const i=lien[j];if(i>=0){const a=vieux[i].r,b=n.e.getBoundingClientRect(),dx=a.left-b.left,dy=a.top-b.top;if(Math.abs(dx)+Math.abs(dy)>.5)n.e.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.85,.25,1)'})}else n.e.animate([{opacity:0,filter:'blur(8px)',transform:'translateY(6px)'},{opacity:1,filter:'blur(0)',transform:'none'}],{duration:340,delay:Math.min(k++*22,260),easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'})})}
function souligne(){for(const f of R.children)f.classList.toggle('la',f.dataset.id===ID[choisi]);fil=choisi}
const touche=e=>{const f=e.target.closest('.phrase');if(!f)return;const i=ID.indexOf(f.dataset.id);choisis(i);onde(i,.1)}
R.addEventListener('click',touche);R.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();touche(e)}});R.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'&&!tire&&!e.buttons){const f=e.target.closest('.phrase');if(f)choisis(ID.indexOf(f.dataset.id))}})
/* ---- ce qu'elle aurait pu dire ---- */
function peintEchelle(){const id=ID[choisi],v=Math.round(but[choisi]);$('trait').textContent=TR[choisi].nom;$('sens').textContent=VOIX.mot(id,v);const O=$('echelle'),E=libre?null:VOIX.echelle(scene,id,T()),n=VOIX.niveau(id,v),cle=libre?'':scene+id+E.map(x=>x.texte).join();O.hidden=!!libre;if(libre)return;if(O.dataset.cle!==cle){O.dataset.cle=cle;O.replaceChildren(...E.map(x=>{const b=document.createElement('button');b.type='button';b.innerHTML='<i></i><span></span>';b.lastChild.textContent=x.texte||VOIX.MUET;if(!x.texte)b.className='muet';b.onclick=()=>{regle(ID.indexOf(id),x.vise,true);redemande()};return b}))}[...O.children].forEach((b,k)=>b.setAttribute('aria-pressed',k===n))}
/* ---- situations et caractères tout faits ---- */
function profil(v){volonte=null;v.forEach((x,i)=>{but[i]=x;vit[i]+=(x-vu[i])*1.5;if(calme.matches)vu[i]=x});marque();ondes=[];onde(choisi,.08);dis();peintEchelle();guette();redemande()}
VOIX.PROFILS.forEach(p=>{const b=document.createElement('button');b.type='button';b.textContent=p.nom;b.onclick=()=>{if(eveil){eveil=0;$('rendormir').hidden=true}profil(p.v)};$('profils').append(b)})
function va(k){arrete();libre=null;scene=k;$('question').textContent=VOIX.SCENES[k].dit;[...$('scenes').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===k));etat('');dis();peintEchelle();onde(choisi,.06)}
VOIX.SCENES.forEach((s,k)=>{const b=document.createElement('button');b.type='button';b.textContent=s.dit;b.onclick=()=>{va(k);montre()};$('scenes').append(b)})
/* sur téléphone, la réponse est plus haut que le bouton qu'on vient de toucher */
function montre(){const r=$('boite').getBoundingClientRect();if(r.top<0||r.top>innerHeight-150)$('ecran').scrollIntoView({block:'start',behavior:calme.matches?'auto':'smooth'})}
/* ---- une phrase à toi, avec un vrai modèle ---- */
const etat=t=>{$('etat').textContent=t}
let encours=null,attente=0;function arrete(){clearTimeout(attente);if(encours){encours.abort();encours=null}R.classList.remove('pense')}
function redemande(){if(!libre)return;clearTimeout(attente);attente=setTimeout(demande,450)}
async function demande(){arrete();const moi=encours=new AbortController,q=libre;R.classList.add('pense');etat('');voix=1;try{const r=await CERVEAU.parle(q,T(),{signal:moi.signal,ecoute:P=>{if(encours===moi){R.classList.remove('pense');ecris(P)}}});if(encours!==moi)return;ecris(r)}catch(e){if(encours!==moi)return;etat('Le modèle n’a pas répondu. Bouge un trait pour réessayer.')}if(encours===moi){encours=null;R.classList.remove('pense')}}
$('parler').onsubmit=e=>{e.preventDefault();const q=$('message').value.trim();if(!q)return;if(!CERVEAU.qui)return installe();if(eveil){eveil=0;$('rendormir').hidden=true}clearTimeout(minuteur);libre=q;$('question').textContent=q;[...$('scenes').children].forEach(b=>b.setAttribute('aria-pressed',false));$('message').value='';$('message').blur();montre();ecris([]);peintEchelle();demande()}
async function installe(){const b=$('installer');b.disabled=true;etat('Téléchargement du modèle de Chrome');try{await CERVEAU.prepareChrome(q=>etat('Téléchargement du modèle de Chrome, '+Math.round(q*100)+'\u00a0%'));etat('Le modèle est prêt.')}catch{etat('Chrome n’a pas pu installer le modèle.')}b.disabled=false;offre()}
$('installer').onclick=installe
function offre(){$('parler').hidden=!CERVEAU.qui;$('installer').hidden=!!CERVEAU.qui||CERVEAU.chrome()!=='telechargeable'}
CERVEAU.change=offre;CERVEAU.pret.then(offre)
/* ---- le dessin ---- */
function avance(dt){temps+=dt;for(const o of ondes)o.t+=dt;ondes=ondes.filter(o=>o.t<2.2);voix*=Math.exp(-dt*2.4);frisson*=Math.exp(-dt*1.7)
  if(volonte){volonte.t-=dt;if(volonte.t<=0){const i=volonte.i,a=Math.round(but[i]);but[i]+=(volonte.v-but[i])*(1-Math.exp(-dt*5));if(Math.abs(but[i]-volonte.v)<.15){but[i]=volonte.v;volonte=null}if(Math.round(but[i])!==a){onde(i,.06);marque();dis();peintEchelle()}}}
  for(let i=0;i<8;i++){const k=tire&&tire.i===i?900:150,f=tire&&tire.i===i?56:15;vit[i]+=((but[i]-vu[i])*k-vit[i]*f)*dt;vu[i]+=vit[i]*dt}}
function dessine(){if(!L)return;c.setTransform(E,0,0,E,0,0);c.clearRect(0,0,L,H);const V=vu.map(v=>borne(v,-1.5,22)),doute=Math.max(0,1-but[6]/6)*.006,chaud=borne(vu[1]/20,0,1),clair=`rgb(${melange(206,255,chaud)|0} ${melange(226,234,chaud)|0} ${melange(255,214,chaud)|0})`
  /* les graduations : un rayon de points par trait, vingt crans */
  for(let i=0;i<8;i++){const la=i===choisi;for(let v=0;v<=20;v++){const[x,y]=sommet(i,v);if(v<vu[i]-.3&&!la)continue;const g=v%5?.9:1.5;c.fillStyle=la?clair:'#fff';c.globalAlpha=la?(v<=vu[i]?0:.8):v%5?.2:.34;c.beginPath();c.arc(x,y,g,0,TOUR);c.fill()}}c.globalAlpha=1
  const n=ARGILE.forme(V,petit()?5200:9000,calme.matches?1.4:temps,voix>.02?[...ondes,{x:0,y:0,t:(temps*.9)%1.1,f:.05*voix}]:ondes,sortie,doute+frisson*.012),r=Math.max(.75,U*.0068*(.75+.25*V.reduce((a,b)=>a+b)/80));for(const[ton,t]of[['#303033',0],[clair,1]]){c.fillStyle=ton;c.beginPath();for(let i=0;i<n;i+=4)if(sortie[i+2]===t){const x=X0+sortie[i]*U,y=Y0+sortie[i+1]*U;c.moveTo(x+r,y);c.arc(x,y,r,0,TOUR)}c.fill()}
  /* le réglage tenu : son rayon traverse la pâte jusqu'au bout */
  {const[x,y]=sommet(choisi,vu[choisi]),d=Math.hypot(x-X0,y-Y0),k=Math.floor(d/7);c.fillStyle='#000';for(let i=1;i<k;i++){c.beginPath();c.arc(melange(X0,x,i/k),melange(Y0,y,i/k),2.6,0,TOUR);c.fill()}c.fillStyle=clair;for(let i=1;i<k;i++){c.beginPath();c.arc(melange(X0,x,i/k),melange(Y0,y,i/k),1.25,0,TOUR);c.fill()}}
  S.style.setProperty('--clair',clair);$('ecran').style.setProperty('--clair',clair);place()}
function tour(t){const dt=Math.min(.05,(t-avant)/1000||.016);avant=t;if(visible&&L){const n=Math.ceil(dt/.012);for(let i=0;i<n;i++)avance(dt/n);dessine()}requestAnimationFrame(tour)}
document.fonts.ready.then(()=>{marque();va(0);surTaille(S,(l,h,pr)=>{L=l;H=h;E=Math.min(2,devicePixelRatio||1);C.width=Math.round(l*E);C.height=Math.round(h*E);U=Math.min(l*(petit()?.335:.375),h*.385);X0=l/2;Y0=h/2;poseNoms();dessine()});requestAnimationFrame(tour);new IntersectionObserver(e=>{visible=e[0].isIntersecting}).observe(S)})
self.CARAC={get but(){return but},get vu(){return vu},get eveil(){return eveil},get choisi(){return ID[choisi]},get libre(){return libre},regle:(k,v)=>regle(ID.indexOf(k),v,true),profil,sommet:k=>{const i=ID.indexOf(k),r=S.getBoundingClientRect(),[x,y]=sommet(i,vu[i]);return[x+r.left,y+r.top]},point:(k,v)=>{const r=S.getBoundingClientRect(),[x,y]=sommet(ID.indexOf(k),v);return[x+r.left,y+r.top]}}
}
