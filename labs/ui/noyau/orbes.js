/* Les orbes : une sphère de points par canvas, toutes animées par la même boucle.
   Une orbe garde son motif toute sa vie. Un état ne change que sa façon de bouger : vitesse, relief, lumière, vagues.

     const o = orbe(canvas, { nom: 'vortex' })
     o.etat('reflexion')   veille, ecoute, reflexion, outil, accord, parole, fini, pause, erreur
     o.niveau(.7)          force de la voix ou du mot en cours, de 0 à 1 ; elle retombe toute seule
     o.onde()              une vague partie du devant

   Les motifs viennent de loading.dev (licence dans motifs.js). */
'use strict'
const orbe=(()=>{
const G=23,M={},R3=[0,0,0],g1=new Float32Array(G*G),unit=v=>{const n=Math.hypot(...v);return v.map(x=>x/n)},VOIX=unit([.1,-.35,.93]),LUM=unit([-.62,.52,.6])
/* ---- le caractère : chacune a ses axes, son allure et sa souplesse ---- */
const ORBES={orbe:{nom:'Orbe',axe:[.84,-.5,.16],axe2:[-.45,-.72,.5],allure:1,largeur:1,ressort:170},
vortex:{nom:'Vortex',axe:[.84,-.5,.16],axe2:[-.45,-.72,.5],allure:1.15,largeur:.9,ressort:210},
portal:{nom:'Portal',axe:[0,-.3,.95],axe2:[.2,-.9,.4],allure:.85,largeur:1.15,ressort:130},
umbra:{nom:'Umbra',axe:[-.7,.6,.35],axe2:[.8,.5,.3],allure:.7,largeur:1.5,ressort:90},
lenticular:{nom:'Lenticular',axe:[.05,1,.1],axe2:[1,.05,.2],allure:1,largeur:.8,ressort:190},
lissajous:{nom:'Lissajous',axe:[.7,.7,.1],axe2:[-.7,.7,.1],allure:1.3,largeur:.75,ressort:260},
offset:{nom:'Offset',axe:[1,0,.15],axe2:[.5,.85,.1],allure:.9,largeur:1.1,ressort:150},
vault:{nom:'Vault',axe:[.5,-.85,.2],axe2:[-.5,-.85,.2],allure:.6,largeur:1.3,ressort:110}}
for(const o of Object.values(ORBES)){o.axe=unit(o.axe);o.axe2=unit(o.axe2)}
/* ---- les états : relief du motif, vitesse du motif, lumière, allure des vagues, taille, couleurs ---- */
const CL=[232,232,232],SO=[46,46,47],ETATS={
veille:{relief:.3,motif:.3,lum:.8,temps:.6,taille:.97},
ecoute:{relief:.4,motif:.45,lum:.95,temps:1,taille:1},
reflexion:{relief:1,motif:1,lum:1,temps:1,taille:1},
outil:{relief:1,motif:2.1,lum:1.06,temps:1.25,taille:.98},
accord:{relief:.5,motif:.12,lum:.95,temps:.8,taille:1.04,clair:[243,196,112],sombre:[58,45,25]},
parole:{relief:.55,motif:.8,lum:1.05,temps:1,taille:1.01},
fini:{relief:.12,motif:.3,lum:1.12,temps:.7,taille:1},
pause:{relief:.8,motif:0,lum:.42,temps:.05,taille:.94},
erreur:{relief:.35,motif:.5,lum:1,temps:1,taille:.97,clair:[222,88,82],sombre:[58,24,24]}},NOMS=Object.keys(ETATS)
/* ---- les motifs : chaque image tient sur 23 cases de côté ---- */
const charge=([nb,co,ms,d])=>new Promise((ok,non)=>{const i=new Image();i.onerror=non;i.onload=()=>{const k=document.createElement('canvas');k.width=co;k.height=co*nb;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const o=x.getImageData(0,0,co,co*nb).data,im=[],m=G-co>>1;for(let q=0;q<nb;q++){const f=new Float32Array(G*G);for(let b=0;b<co;b++)for(let a=0;a<co;a++)f[(b+m)*G+a+m]=o[((q*co+b)*co+a)*4+3]/255;im.push(f)}
  /* un trait fin perd de la force une fois lissé : chaque motif reçoit le gain qui remet ses crêtes à la même hauteur */
  let mx=0;for(const f of im)for(let j=0;j<G;j++)for(let a=0;a<G;a++){relief(f,(a+.5)/G*2-1,1-(j+.5)/G*2);mx=Math.max(mx,R3[0])}ok({im,ms,gain:1/mx})};i.src='data:image/png;base64,'+d})
/* Hauteur et pente du dessin en un point, par des courbes du second degré : aucune arête, aucun pixel visible. */
function relief(g,u,v){const X=(u+1)*.5*G-.5,Y=(1-v)*.5*G-.5,i=Math.round(X),j=Math.round(Y),a=X-i,b=Y-j,wx=[.5*(.5-a)**2,.75-a*a,.5*(.5+a)**2],wy=[.5*(.5-b)**2,.75-b*b,.5*(.5+b)**2],dx=[a-.5,-2*a,a+.5],dy=[b-.5,-2*b,b+.5];let h=0,p=0,q=0;for(let y=0;y<3;y++){const J=j+y-1;if(J<0||J>=G)continue;for(let x=0;x<3;x++){const I=i+x-1;if(I<0||I>=G)continue;const c=g[J*G+I];h+=c*wx[x]*wy[y];p+=c*dx[x]*wy[y];q+=c*wx[x]*dy[y]}}R3[0]=h;R3[1]=p*G*.5;R3[2]=-q*G*.5}
/* L'image du moment, fondue entre deux images du loader pour que rien ne saute. */
function grille(k,tm){const m=M[k],n=m.im.length,q=tm*1e3/m.ms*n%n,a=m.im[q|0],b=m.im[((q|0)+1)%n],f=q%1;for(let i=0;i<G*G;i++)g1[i]=(a[i]+(b[i]-a[i])*f)*m.gain;return g1}
const chargement={},motif=k=>chargement[k]??=charge(MOTIFS[k]).then(m=>M[k]=m)
/* ---- la sphère : une spirale de Fibonacci, dont seule la moitié visible compte ---- */
const semis={};function points(N){if(semis[N])return semis[N];const P=[];for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.399963,z=Math.sin(a)*r;if(z>-.12)P.push([Math.cos(a)*r,y,z,(i*.7548777)%1])}return semis[N]=P}
const crete=(d,l,a)=>{const e=Math.sqrt(d*d+.0012),h=a*Math.exp(-e/l);return[h,-h*d/(e*l)]},parle=t=>Math.pow(Math.abs(Math.sin(t*3.1)*Math.sin(t*1.27+.6)),.7)
const OUV=1.24,CREUX=.27,LUEUR=.72,HAUT=.085 /* demi-largeur du motif en radians, lumière des creux et des crêtes, hauteur du relief */
/* Si le calcul dépasse 9 ms par image, les orbes se redessinent une image sur deux, à tour de rôle. */
const toutes=[];let tourne=false,avant=0,cout=0,tour=0
function boucle(t){const dt=Math.min(.04,(t-avant)/1000);avant=t;const t0=performance.now(),moitie=cout>9;let n=0;tour^=1;if(!calme.matches)for(const o of toutes)if(o.vu&&o.L){o.avance(dt);if(!moitie||(n&1)===tour||toutes.length<2)o.dessine();n++}cout+=((performance.now()-t0)*(moitie&&n>1?2:1)-cout)*.08;if(n)requestAnimationFrame(boucle);else tourne=false}
const lance=()=>{if(!tourne&&!calme.matches){tourne=true;avant=performance.now();requestAnimationFrame(boucle)}}
calme.addEventListener('change',()=>{if(calme.matches)for(const o of toutes)o.fige();lance()})

class Orbe{
  constructor(C,{nom='orbe',nb=9000,etat='veille',rayon=.37,tire=true}={}){
    this.C=C;this.c=C.getContext('2d');this.P=points(nb);this.grain=.0088*Math.sqrt(9000/nb)*(nb<5000?.86:1);this.rayon=rayon;this.nomEtat=etat;this.poids=Object.fromEntries(NOMS.map(e=>[e,+(e===etat)]))
    this.q={...ETATS[etat]};this.clair=[...(this.q.clair||CL)];this.sombre=[...(this.q.sombre||SO)]
    this.t=.55+toutes.length*1.7;this.tm=.8;this.depuis=9;this.echelle=this.q.taille;this.v=0;this.secousse=0;this.ondes=[];this.voix=0;this.muet=9;this.ang=0;this.vang=0;this.la=this.lb=this.va=this.vb=this.but=0;this.tient=false;this.L=0;this.vu=true
    this.nomme(nom);toutes.push(this);new IntersectionObserver(e=>{this.vu=e[0].isIntersecting;lance()}).observe(C)
    surTaille(C,(l,h)=>{this.L=l;this.H=h;const D=this.D=Math.min(2,devicePixelRatio||1);C.width=l*D;C.height=h*D;calme.matches?this.fige():this.dessine();lance()});if(tire)this.gestes()}
  nomme(k){this.nom=k;this.car=ORBES[k];this.apparu=0;this.v-=.6;if(k!=='orbe')motif(k).then(()=>{if(this.nom===k){this.C.dataset.pret=k;if(calme.matches)this.fige()}});else{this.C.dataset.pret=k;if(calme.matches&&this.L)this.fige()}}
  etat(e){if(!ETATS[e])return;const meme=e===this.nomEtat;this.nomEtat=e;this.C.dataset.etat=e;this.depuis=0;if(!meme)this.v-=.8;if(e==='erreur')this.secousse=1;if(calme.matches)this.fige()}
  niveau(v){this.voix=Math.max(this.voix,borne(v,0,1));this.muet=0}
  onde(p=VOIX){if(calme.matches)return;if(this.ondes.length>4)this.ondes.shift();this.ondes.push({p,t:0});this.v-=.35}
  vagues(){const V=[],w=this.poids,t=this.t,{axe:A,axe2:B,largeur:l}=this.car,f=this.muet<1.2?this.voix:null
    if(w.veille>.01)V.push([A,Math.sin(t*.8)*1.15,.34*l,.05*w.veille,0])
    if(w.reflexion>.01)V.push([A,Math.sin(t*1.05)*1.12,.2*l,.1*w.reflexion,0])
    if(w.outil>.01){V.push([A,Math.sin(t*2)*1.15,.15*l,.085*w.outil,0]);V.push([B,Math.sin(t*1.5+2)*1.15,.15*l,.065*w.outil,0])}
    if(w.ecoute>.01){const n=(f===null?.4+.35*Math.sin(t*2.3)*Math.sin(t*3.7+1):.3+1.5*f)*w.ecoute;V.push([VOIX,t*7.5,19,.012*n,1]);V.push([B,t*5.5,15,.011*n,1]);V.push([A,-t*4.2,12,.008*w.ecoute,1])}
    /* deux battements, puis un silence : on te demande quelque chose */
    if(w.accord>.01){const c=this.depuis%2.3;for(const d of[c,c-.3])if(d>0)V.push([VOIX,1.05-d*1.5,.15,.13*Math.exp(-d*2)*Math.min(1,d*14)*w.accord,0])}
    if(w.parole>.01)V.push([VOIX,t*8.5,8.5,(.007+.036*(f===null?parle(t):f))*w.parole,1])
    if(w.fini>.01&&this.depuis<1.6)V.push([VOIX,1.15-this.depuis*1.6,.17,.16*(1-this.depuis/1.6),0])
    if(w.erreur>.01)V.push([A,-t*9,11,(.004+.05*this.secousse)*w.erreur,1])
    for(const o of this.ondes)V.push([o.p,Math.cos(o.t*2.1),.1,.17*Math.exp(-o.t*1.3),0]);return V}
  dessine(){const{c,L,H,D,q}=this;if(!L)return;c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,L,H)
    const V=this.vagues(),R=Math.min(L,H)*this.rayon*this.echelle,cx=L/2+Math.sin(this.t*46)*this.secousse*R*.045,cy=H/2,r=Math.max(.55,R*this.grain),clair=new Path2D(),sombre=new Path2D(),force=M[this.nom]?q.relief*Math.min(1,this.apparu*2):0,A=force>.01?grille(this.nom,this.tm):null
    const bal=this.tient||calme.matches?0:1,ya=this.la+bal*Math.sin(this.t*.6)*.13,yb=this.lb+bal*Math.sin(this.t*.43+1)*.07,ca=Math.cos(ya),sa=Math.sin(ya),cb=Math.cos(yb),sb=Math.sin(yb),amp=HAUT*force
    /* pendant qu'un outil travaille, la lumière fait le tour de la sphère */
    const co0=Math.cos(this.ang),si0=Math.sin(this.ang),lx=LUM[0]*co0-LUM[1]*si0,ly=LUM[0]*si0+LUM[1]*co0,lz=LUM[2]
    for(const[x,y,z,seuil]of this.P){
      let h=0,gx=0,gy=0,gz=0,m=0,fd=1
      for(const[a,p,l,am,genre]of V){const s=x*a[0]+y*a[1]+z*a[2];let v,d;if(genre){const k=s*l-p;v=Math.sin(k)*am;d=Math.cos(k)*am*l}else[v,d]=crete(s-p,l,am);h+=v;gx+=d*(a[0]-x*s);gy+=d*(a[1]-y*s);gz+=d*(a[2]-z*s)}
      /* le motif : on remet le point dans son repère, on le déplie à plat, puis on ramène la pente sur la sphère */
      if(A){const y1=y*cb+z*sb,z1=z*cb-y*sb;let x2=x*ca-z1*sa,z2=z1*ca+x*sa;const dos=z2<0;if(dos){z2=-z2;x2=-x2}
        const sn=Math.max(1e-4,Math.hypot(x2,y1)),co=x2/sn,si=y1/sn,ro=Math.atan2(sn,z2)/OUV
        if(ro<1.15){relief(A,ro*co,ro*si);const[e,p,k]=R3;m=borne((e-.12)/.7,0,1);m=m*m*(3-2*m)*force;const b=borne((ro-.8)/.3,0,1);fd=1-(1-b*b*(3-2*b))*force;h+=e*amp*(1-.75*borne((ro-.75)/.3,0,1))
          const dr=(p*co+k*si)/OUV*amp,df=(k*co-p*si)*ro/sn*amp;let X=dr*z2*co-df*si,Y=dr*z2*si+df*co,Z=-dr*sn;if(dos){X=-X;Z=-Z}const z3=Z*ca-X*sa;gx+=X*ca+Z*sa;gy+=Y*cb-z3*sb;gz+=z3*cb+Y*sb}}
      let nx=x-gx,ny=y-gy,nz=z-gz;const n=Math.hypot(nx,ny,nz);nz/=n;if(nz<-.05)continue
      const e=(nx*lx+ny*ly)/n+nz*lz,on=((e*.78-.02)*(fd+(1-fd)*(CREUX+(1-CREUX)*m))+LUEUR*m*(.55+.45*e))*q.lum>seuil,f=R*(1+h),X=cx+x*f,Y=cy-y*f,s=on?r:r*.94,T=on?clair:sombre
      T.moveTo(X+s,Y);T.arc(X,Y,s,0,6.2832)}
    const j=borne(q.lum*1.6,.55,1);c.fillStyle=`rgb(${this.sombre.map(v=>v|0)})`;c.fill(sombre);c.fillStyle=`rgb(${this.clair.map(v=>v*j|0)})`;c.fill(clair)}
  avance(dt){const b=ETATS[this.nomEtat],q=this.q,k=1-Math.exp(-dt*5),a=this.car.allure;for(const n of['relief','motif','lum','temps','taille'])q[n]+=(b[n]-q[n])*k;for(const e of NOMS)this.poids[e]+=((e===this.nomEtat)-this.poids[e])*k
    const kc=1-Math.exp(-dt*8);for(let i=0;i<3;i++){this.clair[i]+=((b.clair||CL)[i]-this.clair[i])*kc;this.sombre[i]+=((b.sombre||SO)[i]-this.sombre[i])*kc}
    this.t+=dt*q.temps*a;this.tm+=dt*q.motif*a;this.depuis+=dt;this.apparu+=dt;this.muet+=dt;this.voix*=Math.exp(-dt*4.5);this.secousse*=Math.exp(-dt*4.2)
    if(this.nomEtat==='outil')this.vang+=(-2.5*a-this.vang)*k;else{const v=Math.round(this.ang/6.283185)*6.283185;this.vang+=((v-this.ang)*22-this.vang*8)*dt}this.ang+=this.vang*dt
    const but=b.taille+(this.nomEtat==='veille'?.014*Math.sin(this.t*2):this.nomEtat==='parole'?.035*(this.muet<1.2?this.voix:parle(this.t)):this.nomEtat==='ecoute'?.02*this.voix:0);this.v+=((but-this.echelle)*this.car.ressort-this.v*Math.sqrt(this.car.ressort)*1.15)*dt;this.echelle+=this.v*dt
    if(!this.tient){this.va+=((this.but-this.la)*16-this.va*4.6)*dt;this.la+=this.va*dt;this.vb+=(-this.lb*34-this.vb*7)*dt;this.lb+=this.vb*dt}
    for(const o of this.ondes)o.t+=dt;this.ondes=this.ondes.filter(o=>o.t<2.6)}
  /* Sans mouvement, chaque état devient une image fixe, prise au tiers de la boucle. */
  fige(){const b=ETATS[this.nomEtat];this.q={...b};this.clair=[...(b.clair||CL)];this.sombre=[...(b.sombre||SO)];for(const e of NOMS)this.poids[e]=+(e===this.nomEtat);this.secousse=this.v=this.vang=0;this.t=.55;this.echelle=b.taille;this.depuis=this.nomEtat==='accord'?.45:9;this.apparu=9;this.ondes=[];this.ang=this.nomEtat==='outil'?-1.9:0;this.la=this.but;this.lb=0;this.tm=M[this.nom]?M[this.nom].ms/3e3:.8;this.dessine()}
  /* toucher lance une onde, tirer fait glisser le motif sur la sphère ; il revient toujours de face */
  gestes(){const C=this.C;let g=null;const pt=e=>{const r=C.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},R=()=>Math.min(this.L,this.H)*this.rayon
    C.addEventListener('pointerdown',e=>{if(e.button)return;const[x,y]=pt(e);g={id:e.pointerId,x,y,X:x,Y:y,m:0,t:performance.now()};C.setPointerCapture(e.pointerId)})
    C.addEventListener('pointermove',e=>{if(!g||g.id!==e.pointerId)return;const[x,y]=pt(e),n=performance.now(),dx=(x-g.x)/R(),dy=(y-g.y)/R(),d=Math.max(8,n-g.t)/1e3;g.m+=Math.hypot(x-g.x,y-g.y);g.x=x;g.y=y;g.t=n;if(g.m<6)return;if(!this.tient){this.tient=true;this.va=this.vb=0;C.classList.add('tient')}this.la+=dx;this.lb=borne(this.lb+dy,-1.1,1.1);this.va=melange(this.va,dx/d,.4);this.vb=melange(this.vb,dy/d,.4);if(calme.matches)this.dessine()})
    const lache=e=>{if(!g||g.id!==e.pointerId)return;if(!this.tient&&e.type==='pointerup'){const a=(g.X-this.L/2)/R(),b=(this.H/2-g.Y)/R(),d=a*a+b*b;if(d<1.1)this.onde(unit([a,b,Math.sqrt(Math.max(0,1-d))]))}else if(this.tient){if(performance.now()-g.t>90)this.va=this.vb=0;this.va=borne(this.va,-14,14);this.vb=borne(this.vb,-6,6);this.but=Math.round((this.la+this.va*.3)/Math.PI)*Math.PI;if(calme.matches)this.fige()}g=null;this.tient=false;C.classList.remove('tient')}
    C.addEventListener('pointerup',lache);C.addEventListener('pointercancel',lache)
    C.addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d){e.preventDefault();if(calme.matches)return;this.but+=d[0]*Math.PI;this.vb+=d[1]*5}else if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)this.onde()}})}
}
const f=(C,o)=>new Orbe(C,o);f.orbes=ORBES;f.etats=NOMS;return f
})()
