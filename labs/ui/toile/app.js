'use strict'
{ /* Toile : une membrane tendue sur un cadre. Chaque case est un ressort lié à ses voisines ; le fichier appuie dessus, la lumière vient d'en haut,
     et l'ombre qui en résulte est rendue en cinq gris seulement, tramés. */
const Z=$('zone7'),C=$('toile7'),X=C.getContext('2d'),S=$('scene'),M=$('mots7'),PAS=2.5,Q=2
let W=0,H=0,w=0,h=0,z,v,but,im,px=null,l=0,ht=0
const BAYER=(()=>{let b=[[0]];while(b.length<8){const n=b.length;b=Array.from({length:n*2},(_,y)=>Array.from({length:n*2},(_,x)=>4*b[y%n][x%n]+[[0,2],[3,1]][y/n|0][x/n|0]))}return b.flat().map(k=>(k+.5)/64)})()
const GRIS5=[5,17,30,45,62]
surTaille(Z,(a,b)=>{l=a;ht=b;W=Math.ceil(a/PAS);H=Math.ceil(b/PAS);w=Math.ceil(W/Q)+1;h=Math.ceil(H/Q)+1;z=new Float32Array(w*h);v=new Float32Array(w*h);but=new Float32Array(w*h);C.width=W;C.height=H;im=X.createImageData(W,H);lance()})
const bord=d=>1-Math.exp(-d/4.2)
/* La forme que la toile prendrait si l'on n'appuyait plus jamais autrement : un creux large, retenu par le cadre. */
function vise(){but.fill(0);if(!px)return;const k=1/(PAS*Q),x0=px[0]*k,y0=px[1]*k,s=1/(2*(l*.22*k)**2),f=px[2];for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)but[y*w+x]=f*Math.exp(-((x-x0)**2+((y-y0)*1.15)**2)*s)*bord(x)*bord(w-1-x)*bord(y)*bord(h-1-y)}
function choc(x,y,f,r=5){const k=1/(PAS*Q);x*=k;y*=k;for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const d=((i-x)**2+(j-y)**2)/(r*r);if(d<9)v[j*w+i]+=f*Math.exp(-d)}lance()}
function remue(d){if(calme.matches){z.set(but);v.fill(0);return 0}let e=0;const n=3,t=d/n;for(let q=0;q<n;q++){for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,L=z[i-1]+z[i+1]+z[i-w]+z[i+w]-4*z[i];v[i]+=(L*900+(but[i]-z[i])*170-v[i]*6.5)*t}for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;z[i]+=v[i]*t}}
  for(let i=0;i<z.length;i+=7)e=Math.max(e,Math.abs(v[i])*.05,Math.abs(but[i]-z[i]));return e}
function trame(){const d=im.data;for(let y=0;y<H;y++){const fy=(y+.5)/Q,j=Math.min(h-2,fy|0),b=fy-j;for(let x=0;x<W;x++){const fx=(x+.5)/Q,i=Math.min(w-2,fx|0),a=fx-i,k=j*w+i
  const p=z[k]*(1-a)*(1-b)+z[k+1]*a*(1-b)+z[k+w]*(1-a)*b+z[k+w+1]*a*b,gy=(z[k+w]-z[k])*(1-a)+(z[k+w+1]-z[k+1])*a,gx=(z[k+1]-z[k])*(1-b)+(z[k+w+1]-z[k+w])*b
  const s=.5-gy*.44-gx*.17-p*.012,n=borne(Math.floor(borne(s,0,1)*4+BAYER[(y&7)*8+(x&7)]*.998),0,4),o=(y*W+x)*4,c=GRIS5[n];d[o]=d[o+1]=d[o+2]=c;d[o+3]=255}}
  X.putImageData(im,0,0);const c=z[(h>>1)*w+(w>>1)];M.style.transform=`translateY(${(c*2.6).toFixed(2)}px) scale(${(1-c*.012).toFixed(4)})`}
/* ---- les fichiers ---- */
const IC=k=>$('ic7').content.querySelector(`[data-k=${k}]`).outerHTML,genre=n=>/\.pdf$/i.test(n)?'pdf':/\.(mov|mp4|webm|avi|mkv)$/i.test(n)?'mov':'img',MAX=20e6,permis=n=>/\.(png|jpe?g|gif|webp|svg|avif|heic|pdf|zip)$/i.test(n)
const po=o=>o>=1e6?nombre(o/1e6,o<2e7&&o%1e6?1:0)+' Mo':nombre(Math.max(1,o/1e3))+' ko',dis=s=>{$('dire').textContent=s},SVG=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`
let F=[],num=0
function compte(){const n=F.length;$('liste7').classList.toggle('la',n>0);if(n)$('nb7').textContent=pluriel(n,'fichier')}
function ajoute(nom,octets,exemple){const f={id:++num,nom,octets,p:0,etat:'',echoue:exemple&&genre(nom)==='pdf',vit:1/borne(octets/2.1e6,1.6,5)};f.e=document.createElement('li');f.e.className='lig7 neuf';f.e.innerHTML=`<div><i class="vig7">${IC(genre(nom))}</i><div class="txt7"><b><span></span><em></em></b><canvas aria-hidden="true"></canvas><small></small></div><span class="recu7" hidden>${SVG('M5 12.5l4.5 4.500L19 7.5')}Reçu</span><button class="act7 ret7" hidden>${SVG('M19.5 12a7.5 7.5 0 1 1-2.4-5.500M19.5 3.500v4h-4')}</button><button class="act7 oter7">${SVG('M6.5 6.500l11 11M17.5 6.500l-11 11')}</button></div>`
  const q=s=>f.e.querySelector(s);f.c=q('canvas');f.q=q;q('b span').textContent=nom;q('.oter7').setAttribute('aria-label',`Retirer ${nom}`);q('.ret7').setAttribute('aria-label',`Réessayer ${nom}`);q('.oter7').addEventListener('click',()=>ote(f));q('.ret7').addEventListener('click',()=>{f.echoue=false;f.p=0;change(f,'envoi');q('.oter7').focus({preventScroll:true})})
  F.push(f);$('lignes7').append(f.e);compte();f.e.getBoundingClientRect();f.e.classList.remove('neuf');change(f,octets>MAX?'lourd':permis(nom)?'envoi':'refus');if(F.length>5)f.e.scrollIntoView({block:'nearest'})}
function change(f,etat){f.etat=etat;const{q}=f,ko=etat!=='envoi'&&etat!=='recu';f.e.classList.toggle('rate',ko);f.c.hidden=etat!=='envoi';q('em').hidden=etat!=='envoi';q('.recu7').hidden=etat!=='recu';q('.ret7').hidden=etat!=='echec'
  const s={recu:po(f.octets),echec:'Envoi interrompu',lourd:'Trop lourd, 20 Mo au plus',refus:'Ce format n’est pas accepté'}[etat];if(s)q('small').textContent=s;if(etat==='envoi')barre(f);dis(etat==='envoi'?`${f.nom} : envoi en cours.`:etat==='recu'?`${f.nom} : reçu.`:`${f.nom} : ${s}.`);lance()}
function ote(f){const i=F.indexOf(f);if(i<0)return;F.splice(i,1);const g=F[i]||F[i-1];f.e.classList.add('neuf');setTimeout(()=>f.e.remove(),calme.matches?0:420);compte();dis(`${f.nom} retiré.`);(g?g.q('.oter7'):$('choix7')).focus({preventScroll:true})}
/* La barre avance pleine, précédée d'une frange de points de plus en plus rares. */
function barre(f){const c=f.c,L=c.clientWidth;f.q('em').textContent=Math.min(99,Math.floor(f.p*100))+' %';f.q('small').textContent=`${po(f.octets*f.p)} sur ${po(f.octets)}`;if(!L)return;const n=Math.floor(L/2);if(c.width!==n){c.width=n;c.height=3}const x=c.getContext('2d'),a=f.p*n,fr=Math.min(34,a*.6+3);x.fillStyle='#2b2b2b';x.fillRect(0,0,n,3);x.fillStyle='#eee';x.fillRect(0,0,Math.max(0,a|0),3);for(let i=Math.max(0,a|0);i<Math.min(n,a+fr);i++)for(let y=0;y<3;y++)if(BAYER[y*2*8+(i&7)]<.62*(1-(i-a)/fr))x.fillRect(i,y,1,1)}
/* ---- la boucle ---- */
let rq=0,av=0
function image(n){rq=0;const d=av?borne((n-av)/1e3,0,.033):.016;av=n;let vif=false;if(w){vise();if(remue(d)>.004)vif=true;trame()}
  for(const f of F)if(f.etat==='envoi'){f.p+=f.vit*d*(.55+.9*Math.sin(Math.min(1,f.p+.12)*3));if(f.echoue&&f.p>.62)change(f,'echec');else if(f.p>=1){f.p=1;change(f,'recu')}else barre(f);vif=true}
  if(vol)vif=glisse(d)||vif;if(vif)lance();else av=0}
function lance(){if(!rq)rq=requestAnimationFrame(image)}
/* ---- traîner un fichier : il suit avec un peu de retard et penche dans les virages ---- */
let vol=null
const rel=e=>{const r=Z.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},dans=([x,y])=>x>0&&y>0&&x<l&&y<ht
function prend(j,x,y,e){const a=j.getBoundingClientRect(),s=S.getBoundingClientRect(),g=j.cloneNode(true);g.id='vol7';g.removeAttribute('aria-label');g.setAttribute('aria-hidden','true');g.tabIndex=-1;S.append(g);j.classList.add('parti');vol={j,g,x:a.left-s.left,y:a.top-s.top,ox:x-a.left,oy:y-a.top,vx:0,vy:0,a:0,w:a.width,h:a.height,e:1};vol.bx=vol.x;vol.by=vol.y;pose()}
const pose=()=>{vol.g.style.transform=`translate(${vol.x}px,${vol.y}px) rotate(${vol.a}deg) scale(${vol.e})`}
function glisse(d){const k=calme.matches?1:1-Math.exp(-d*24),x0=vol.x;vol.x+=(vol.bx-vol.x)*k;vol.y+=(vol.by-vol.y)*k;const vx=(vol.x-x0)/Math.max(d,.004);vol.a+=((calme.matches?0:borne(vx*.012,-9,9))-vol.a)*(1-Math.exp(-d*9));pose();return Math.abs(vol.bx-vol.x)+Math.abs(vol.by-vol.y)+Math.abs(vol.a)*3>.3}
function suit(x,y){const s=S.getBoundingClientRect(),p=rel({clientX:x,clientY:y});vol.bx=x-s.left-vol.ox;vol.by=y-s.top-vol.oy;const o=dans(p);Z.classList.toggle('dessus',o);px=o?[p[0],p[1],6.5]:null;lance()}
function lache(ok){const{j,g}=vol,m=g.style.transform,p=px;vol=null;px=null;Z.classList.remove('dessus');const fin=()=>{g.remove();j.classList.remove('parti')}
  if(ok&&p){choc(p[0],p[1],90);ajoute(j.dataset.n,+j.dataset.o,true);if(calme.matches)fin();else g.animate([{transform:m,opacity:1},{transform:m+' scale(.55)',opacity:0}],{duration:260,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'}).finished.then(fin)}
  else{const a=j.getBoundingClientRect(),s=S.getBoundingClientRect();if(calme.matches)fin();else g.animate([{transform:m},{transform:`translate(${a.left-s.left}px,${a.top-s.top}px)`}],{duration:380,easing:'cubic-bezier(.3,1.25,.4,1)',fill:'forwards'}).finished.then(fin)}lance()}
for(const j of $('jetons7').children){let t=null,saute=false
  j.addEventListener('pointerdown',e=>{if(e.button||vol)return;j.setPointerCapture(e.pointerId);t=[e.clientX,e.clientY]})
  j.addEventListener('pointermove',e=>{if(!t)return;if(!vol&&Math.hypot(e.clientX-t[0],e.clientY-t[1])>4)prend(j,t[0],t[1]);if(vol)suit(e.clientX,e.clientY)})
  const f=e=>{if(!t)return;t=null;if(vol){saute=true;setTimeout(()=>saute=false,60);lache(e.type==='pointerup')}};j.addEventListener('pointerup',f);j.addEventListener('pointercancel',f)
  /* toucher ou Entrée : le fichier fait le trajet tout seul */
  j.addEventListener('click',()=>{if(saute||vol)return;const a=j.getBoundingClientRect(),r=Z.getBoundingClientRect(),x0=a.left+a.width/2,y0=a.top+a.height/2,x1=r.left+r.width/2,y1=r.top+r.height*.55;prend(j,x0,y0);if(calme.matches){suit(x1,y1);lache(true);return}const t0=performance.now(),pas=()=>{if(!vol||vol.j!==j)return;const q=Math.min(1,(performance.now()-t0)/620),k=q<.5?4*q*q*q:1-(-2*q+2)**3/2;suit(melange(x0,x1,k),melange(y0,y1,k)-Math.sin(k*Math.PI)*26);if(q<1)requestAnimationFrame(pas);else setTimeout(()=>{if(vol&&vol.j===j)lache(true)},170)};pas()})}
/* la main seule : un simple effleurement */
Z.addEventListener('pointermove',e=>{if(vol)return;const p=rel(e);px=[p[0],p[1],e.pressure>0||e.buttons?5:2];lance()});Z.addEventListener('pointerdown',e=>{if(e.target.closest('label'))return;const p=rel(e);px=[p[0],p[1],5];lance()})
for(const k of['pointerleave','pointerup','pointercancel'])Z.addEventListener(k,e=>{if(vol)return;if(k==='pointerup'&&px&&!e.target.closest('label'))choc(px[0],px[1],-40);if(k!=='pointerup'||e.pointerType!=='mouse')px=null;lance()})
/* de vrais fichiers : on lit leur nom et leur poids, rien ne part */
const vrais=fs=>[...fs].slice(0,6).forEach((f,i)=>setTimeout(()=>ajoute(f.name,Math.max(1,f.size)),i*90))
$('choix7').addEventListener('change',e=>{choc(l/2,ht*.55,70);vrais(e.target.files);e.target.value=''})
addEventListener('dragover',e=>{if(!e.dataTransfer?.types?.includes('Files'))return;e.preventDefault();const p=rel(e),o=dans(p);px=o?[p[0],p[1],6.5]:null;Z.classList.toggle('dessus',o);lance()});addEventListener('dragleave',e=>{if(!e.relatedTarget){px=null;Z.classList.remove('dessus');lance()}})
addEventListener('drop',e=>{if(!e.dataTransfer?.files?.length)return;e.preventDefault();const p=rel(e);px=null;Z.classList.remove('dessus');if(dans(p)){choc(p[0],p[1],90);vrais(e.dataTransfer.files)}})
$('vide7').addEventListener('click',()=>{const a=F;F=[];compte();setTimeout(()=>a.forEach(f=>f.e.remove()),calme.matches?0:450);if(!calme.matches)choc(l/2,ht,-60,8);dis('Liste vidée.');$('choix7').focus({preventScroll:true})})
}
