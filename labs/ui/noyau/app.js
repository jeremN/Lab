'use strict'
{ /* Noyau : la sphère de points d'Orbe, avec ses vagues et sa lumière, et des loaders « Pixels » de loading.dev.
   Le loader n'est pas posé dessus : son dessin, lissé, devient un relief de la surface, et c'est la lumière d'Orbe qui le révèle. */
const S=$('scene'),C=$('noyau'),c=C.getContext('2d'),G=23,ETATS=['reflexion','recherche','ecoute','parole','fini','erreur'],NOMS={reflexion:'Réflexion',recherche:'Recherche',ecoute:'Écoute',parole:'Parole',fini:'Fini',erreur:'Erreur'},choix={reflexion:'vortex',recherche:'lenticular',ecoute:'vault',parole:'portal',fini:null,erreur:null}
const nomme=k=>k?k[0].toUpperCase()+k.slice(1):'Orbe seule'
/* ---- les motifs : chaque image tient sur 23 cases de côté, légèrement adoucie ---- */
const M={}
const charge=([nb,co,ms,d])=>new Promise((ok,non)=>{const i=new Image();i.onerror=non;i.onload=()=>{const k=document.createElement('canvas');k.width=co;k.height=co*nb;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const o=x.getImageData(0,0,co,co*nb).data,im=[],m=G-co>>1;for(let q=0;q<nb;q++){const f=new Float32Array(G*G);for(let b=0;b<co;b++)for(let a=0;a<co;a++)f[(b+m)*G+a+m]=o[((q*co+b)*co+a)*4+3]/255;im.push(f)}
  /* un trait fin perd de la force une fois lissé : chaque motif reçoit le gain qui remet ses crêtes à la même hauteur */
  let mx=0;for(const f of im)for(let j=0;j<G;j++)for(let a=0;a<G;a++){relief(f,(a+.5)/G*2-1,1-(j+.5)/G*2);mx=Math.max(mx,R3[0])}ok({im,ms,gain:1/mx})};i.src='data:image/png;base64,'+d})
/* L'image du moment, fondue entre deux images du loader pour que rien ne saute. */
function grille(k,g){const m=M[k],n=m.im.length,q=tm*1e3/m.ms*n%n,a=m.im[q|0],b=m.im[((q|0)+1)%n],f=q%1;for(let i=0;i<G*G;i++)g[i]=(a[i]+(b[i]-a[i])*f)*m.gain;return g}
const g1=new Float32Array(G*G),g2=new Float32Array(G*G),R3=[0,0,0]
/* Hauteur et pente du dessin en un point, par des courbes du second degré : aucune arête, aucun pixel visible. */
function relief(g,u,v){const X=(u+1)*.5*G-.5,Y=(1-v)*.5*G-.5,i=Math.round(X),j=Math.round(Y),a=X-i,b=Y-j,wx=[.5*(.5-a)**2,.75-a*a,.5*(.5+a)**2],wy=[.5*(.5-b)**2,.75-b*b,.5*(.5+b)**2],dx=[a-.5,-2*a,a+.5],dy=[b-.5,-2*b,b+.5];let h=0,p=0,q=0;for(let y=0;y<3;y++){const J=j+y-1;if(J<0||J>=G)continue;for(let x=0;x<3;x++){const I=i+x-1;if(I<0||I>=G)continue;const c=g[J*G+I];h+=c*wx[x]*wy[y];p+=c*dx[x]*wy[y];q+=c*wx[x]*dy[y]}}R3[0]=h;R3[1]=p*G*.5;R3[2]=-q*G*.5}
/* ---- la sphère d'Orbe : une spirale de Fibonacci, dont seule la moitié visible compte ---- */
const N=9000,P=[];for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.399963,z=Math.sin(a)*r;if(z>-.12)P.push([Math.cos(a)*r,y,z,(i*.7548777)%1])}
const unit=v=>{const n=Math.hypot(...v);return v.map(x=>x/n)},LUM=unit([-.62,.52,.6]),AXE=unit([.84,-.5,.16]),AXE2=unit([-.45,-.72,.5]),VOIX=unit([.1,-.35,.93])
let L=0,H=0,D=1,etat='reflexion',nom=choix.reflexion,avantNom=null,bascule=9,temps=.55,tm=.8,avant=0,tourne=false,vu=true,pret=false,taille=1,vitesse=0,secousse=0,fini=9,ondes=[],rouge=0,la=0,lb=0,va=0,vb=0,but=0,tient=false
const poids=Object.fromEntries(ETATS.map(e=>[e,+(e===etat)])),crete=(d,l,a)=>{const e=Math.sqrt(d*d+.0012),h=a*Math.exp(-e/l);return[h,-h*d/(e*l)]},vagues=[]
const parle=t=>Math.pow(Math.abs(Math.sin(t*3.1)*Math.sin(t*1.27+.6)),.7)
function prepare(t){vagues.length=0;const w=poids
  if(w.reflexion>.01)vagues.push([AXE,Math.sin(t*1.05)*1.12,.2,.1*w.reflexion,0])
  if(w.recherche>.01){vagues.push([AXE,Math.sin(t*1.9)*1.15,.15,.09*w.recherche,0]);vagues.push([AXE2,Math.sin(t*1.45+2)*1.15,.15,.065*w.recherche,0])}
  if(w.ecoute>.01){const f=.55+.45*Math.sin(t*2.3)*Math.sin(t*3.7+1);vagues.push([AXE2,t*5.5,17,.0105*w.ecoute*f,1]);vagues.push([VOIX,t*7,23,.0085*w.ecoute,1]);vagues.push([AXE,-t*4.2,13,.008*w.ecoute,1])}
  if(w.parole>.01)vagues.push([VOIX,t*8.5,8.5,(.008+.032*parle(t))*w.parole,1])
  if(fini<1.6)vagues.push([VOIX,1.15-fini*1.6,.17,.15*(1-fini/1.6),0])
  if(w.erreur>.01)vagues.push([AXE,-t*9,11,(.004+.05*secousse)*w.erreur,1])
  for(const o of ondes)vagues.push([o.p,Math.cos(o.t*2.1),.1,.17*Math.exp(-o.t*1.3),0])}
const OUV=1.24 /* demi-largeur du motif sur la sphère, en radians */
const CREUX=.27,LUEUR=.72 /* part de lumière laissée aux creux, et ce que gagnent les crêtes */
const HAUT=.085 /* hauteur du relief, en rayons de sphère */
function dessine(){if(!L)return;c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,L,H);prepare(temps)
  const R=Math.min(L*.36,H*.39)*taille,cx=L/2+Math.sin(temps*46)*secousse*7,cy=H/2,r=Math.max(.75,R*.0088),clair=new Path2D(),sombre=new Path2D(),A=nom&&pret?grille(nom,g1):null,B=avantNom&&pret?grille(avantNom,g2):null,passage=bascule<1.1
  const bal=tient||calme.matches?0:1,ya=la+bal*Math.sin(temps*.6)*.13,yb=lb+bal*Math.sin(temps*.43+1)*.07,ca=Math.cos(ya),sa=Math.sin(ya),cb=Math.cos(yb),sb=Math.sin(yb),amp=HAUT*(1-poids.parole*(.5-.75*parle(temps)))
  for(const[x,y,z,seuil]of P){
    let h=0,gx=0,gy=0,gz=0
    for(const[a,p,l,am,genre]of vagues){const s=x*a[0]+y*a[1]+z*a[2];let v,d;if(genre){const q=s*l-p;v=Math.sin(q)*am;d=Math.cos(q)*am*l}else{[v,d]=crete(s-p,l,am)}h+=v;gx+=d*(a[0]-x*s);gy+=d*(a[1]-y*s);gz+=d*(a[2]-z*s)}
    /* le relief du loader : on remet le point dans le repère du motif, on le déplie à plat, puis on ramène la pente sur la sphère */
    let m=0,fd=1
    if(A||B){const y1=y*cb+z*sb,z1=z*cb-y*sb;let x2=x*ca-z1*sa,z2=z1*ca+x*sa;const dos=z2<0;if(dos){z2=-z2;x2=-x2}
      const sn=Math.max(1e-4,Math.hypot(x2,y1)),th=Math.atan2(sn,z2),co=x2/sn,si=y1/sn,ro=th/OUV;if(ro<1.15){const u=ro*co,v=ro*si;let e=0,p=0,q=0;const w=passage?borne((bascule-(1-(x*LUM[0]+y*LUM[1]+z*LUM[2]))*.3)/.42,0,1):1,k=w*w*(3-2*w);if(A){relief(A,u,v);e+=R3[0]*k;p+=R3[1]*k;q+=R3[2]*k}if(B&&k<1){relief(B,u,v);e+=R3[0]*(1-k);p+=R3[1]*(1-k);q+=R3[2]*(1-k)}
        m=borne((e-.12)/.7,0,1);m=m*m*(3-2*m);{const b=borne((ro-.8)/.3,0,1);fd=b*b*(3-2*b);if(!A)fd=1-(1-fd)*(1-k);if(!B&&A)fd=1-(1-fd)*k}h+=e*amp*(1-.75*borne((ro-.75)/.3,0,1));const dr=(p*co+q*si)/OUV*amp,df=(q*co-p*si)*ro/sn*amp;let X=dr*z2*co-df*si,Y=dr*z2*si+df*co,Z=-dr*sn;if(dos){X=-X;Z=-Z}const z3=Z*ca-X*sa,x3=X*ca+Z*sa;gx+=x3;gy+=Y*cb-z3*sb;gz+=z3*cb+Y*sb}}
    let nx=x-gx,ny=y-gy,nz=z-gz;const n=Math.hypot(nx,ny,nz);nx/=n;ny/=n;nz/=n;if(nz<-.05)continue
    const e=nx*LUM[0]+ny*LUM[1]+nz*LUM[2],on=(e*.78-.02)*(fd+(1-fd)*(CREUX+(1-CREUX)*m))+LUEUR*m*(.55+.45*e)>seuil,f=R*(1+h),X=cx+x*f,Y=cy-y*f,s=on?r:r*.94,T=on?clair:sombre
    T.moveTo(X+s,Y);T.arc(X,Y,s,0,6.2832)}
  if(!passage)avantNom=null
  c.fillStyle=`rgb(${melange(46,58,rouge)|0} ${melange(46,24,rouge)|0} ${melange(47,24,rouge)|0})`;c.fill(sombre);c.fillStyle=`rgb(${melange(232,222,rouge)|0} ${melange(232,88,rouge)|0} ${melange(232,82,rouge)|0})`;c.fill(clair)}
function avance(dt){temps+=dt;tm+=dt;bascule+=dt;const v=1-Math.exp(-dt*5);for(const e of ETATS)poids[e]+=((e===etat?1:0)-poids[e])*v
  rouge+=((etat==='erreur'?1:0)-rouge)*(1-Math.exp(-dt*9));secousse*=Math.exp(-dt*4.2);fini+=dt
  const b=etat==='parole'?1+.03*parle(temps):etat==='erreur'?.97:1;vitesse+=((b-taille)*170-vitesse*15)*dt;taille+=vitesse*dt
  if(!tient){va+=((but-la)*16-va*4.6)*dt;la+=va*dt;vb+=(-lb*34-vb*7)*dt;lb+=vb*dt}
  for(const o of ondes)o.t+=dt;ondes=ondes.filter(o=>o.t<2.6)}
/* ---- les vignettes ---- */
const V=[],gv=new Float32Array(G*G);function vignettes(){for(const v of V){if(!M[v.k])continue;grille(v.k,gv);const x=v.c.getContext('2d');x.clearRect(0,0,92,92);x.fillStyle='#e8e8e8';x.beginPath();for(let q=0;q<G*G;q++){const a=gv[q];if(a<.12)continue;const X=q%G*4+2,Y=(q/G|0)*4+2,s=.5+1.1*a;x.moveTo(X+s,Y);x.arc(X,Y,s,0,6.2832)}x.fill()}}
function boucle(t){if(!vu||calme.matches){tourne=false;return}const dt=Math.min(.04,(t-avant)/1000);avant=t;avance(dt);dessine();vignettes();requestAnimationFrame(boucle)}
const lance=()=>{if(!tourne&&vu&&!calme.matches){tourne=true;avant=performance.now();requestAnimationFrame(boucle)}}
/* Sans mouvement, chaque état devient une image fixe, prise au tiers de la boucle. */
const fige=()=>{for(const k of ETATS)poids[k]=+(k===etat);rouge=+(etat==='erreur');secousse=vitesse=0;taille=1;fini=9;ondes=[];avantNom=null;tm=M[nom]?M[nom].ms/3e3:.8;dessine();vignettes()}
/* ---- les commandes ---- */
const barre=$('etats'),pastille=$('pastille'),rail=$('rail'),place=()=>{const b=barre.querySelector('[aria-pressed=true]');pastille.style.cssText=`width:${b.offsetWidth}px;height:${b.offsetHeight}px;transform:translate(${b.offsetLeft}px,${b.offsetTop}px)`}
function coche(doux){for(const b of rail.children){const o=b.value===nom;b.setAttribute('aria-pressed',o);if(o){const z=rail.getBoundingClientRect(),r=b.getBoundingClientRect();if(r.left<z.left+20||r.right>z.right-20)rail.scrollTo({left:b.offsetLeft-rail.offsetLeft-rail.clientWidth/2+b.offsetWidth/2,behavior:doux&&!calme.matches?'smooth':'auto'})}}$('nom').textContent=nomme(nom)}
function met(k){if(k===nom)return;avantNom=nom;nom=k;bascule=0;coche(true)}
for(const k of Object.keys(MOTIFS)){const b=document.createElement('button');b.value=k;b.title=nomme(k);b.setAttribute('aria-label','Motif '+nomme(k));b.innerHTML='<canvas width="92" height="92" aria-hidden="true"></canvas>';b.onclick=()=>{const v=k===nom?null:k;choix[etat]=v;vitesse-=.45;met(v);$('dire').textContent=`${nomme(v)}, pour l’état ${NOMS[etat]}`;if(calme.matches)fige()};rail.append(b);V.push({k,c:b.firstChild})}
segment(barre,e=>{etat=e;place();vitesse-=.9;if(e==='fini')fini=0;if(e==='erreur')secousse=1;met(choix[e]);$('dire').textContent=NOMS[e];if(calme.matches)fige()})
/* ---- toucher lance une onde, tirer fait glisser le motif sur la sphère ; il revient toujours de face ---- */
const onde=p=>{if(calme.matches)return;if(ondes.length>4)ondes.shift();ondes.push({p,t:0});vitesse-=.35},revient=()=>{but=Math.round((la+va*.3)/Math.PI)*Math.PI};let g=null
C.addEventListener('pointerdown',e=>{if(e.button)return;const[x,y]=point(e);g={id:e.pointerId,x,y,X:x,Y:y,m:0,t:performance.now()};C.setPointerCapture(e.pointerId)})
C.addEventListener('pointermove',e=>{if(!g||g.id!==e.pointerId)return;const[x,y]=point(e),n=performance.now(),R=Math.min(L*.36,H*.39),dx=(x-g.x)/R,dy=(y-g.y)/R,d=Math.max(8,n-g.t)/1e3;g.m+=Math.hypot(x-g.x,y-g.y);g.x=x;g.y=y;g.t=n;if(g.m<6)return;if(!tient){tient=true;va=vb=0;C.classList.add('tient')}la+=dx;lb=borne(lb+dy,-1.1,1.1);va=melange(va,dx/d,.4);vb=melange(vb,dy/d,.4);if(calme.matches)dessine()})
const lache=e=>{if(!g||g.id!==e.pointerId)return;if(!tient&&e.type==='pointerup'){const R=Math.min(L*.36,H*.39),a=(g.X-L/2)/R,b=(H/2-g.Y)/R,d=a*a+b*b;if(d<1.1)onde(unit([a,b,Math.sqrt(Math.max(0,1-d))]))}else if(tient){if(performance.now()-g.t>90)va=vb=0;va=borne(va,-14,14);vb=borne(vb,-6,6);revient();if(calme.matches){la=but;lb=0;dessine()}}g=null;tient=false;C.classList.remove('tient')}
C.addEventListener('pointerup',lache);C.addEventListener('pointercancel',lache)
C.addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d){e.preventDefault();if(calme.matches)return;but+=d[0]*Math.PI;vb+=d[1]*5}else if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)onde(VOIX)}})
new IntersectionObserver(e=>{vu=e[0].isIntersecting;lance()}).observe(S);calme.addEventListener('change',()=>{if(calme.matches)fige();lance()})
surTaille(S,(l,h)=>{L=l;H=h;D=Math.min(2,devicePixelRatio||1);C.width=l*D;C.height=h*D;dessine();place();lance()});document.fonts.ready.then(place)
Promise.all(Object.entries(MOTIFS).map(async([k,v])=>{M[k]=await charge(v)})).then(()=>{pret=true;C.dataset.pret='1';if(calme.matches)fige()});coche()
}
