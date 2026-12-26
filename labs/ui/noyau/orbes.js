/* Les orbes : une sphère de points par canvas, toutes animées par la même boucle.
   Une orbe garde son motif toute sa vie. Un état change sa façon de bouger, et ce qu'il fait de ce motif (formes.js).
   Seule « finale » change de motif selon l'état : le nouveau repousse l'ancien, sans jamais couper, même si l'état change en route.

     const o = orbe(canvas, { nom: 'finale' })
     o.etat('reflexion')   veille, ecoute, reflexion, cherche, outil, navigue, equipe, compacte,
                           accord, parole, fini, pause, erreur, reessaie
     o.niveau(.7)          force de la voix ou du mot en cours, de 0 à 1 ; elle retombe toute seule
     o.avis(1)             pendant un accord, ce que tu t'apprêtes à répondre : 1 pour oui, −1 pour non, 0 sinon
     o.onde()              une vague partie du devant

   Les orbes portent les noms des loaders « Pixels » de loading.dev, qui ont inspiré leurs motifs. Les points qui grossissent, la recherche par bonds, le curseur,
   le compactage et le clignement s'inspirent de thinkingorbs.com ; les orbites, de libraries.dev/orbs ; le trou noir, les comètes
   et l'intérieur qui penche, de murmur (murmur.krispuckett.com). Les idées sont les leurs, le code est écrit pour cette sphère. */
'use strict'
const orbe=(()=>{
const G=44,E=1.2,R3=[0,0,0],hau=new Float32Array(G*G),lum=new Float32Array(G*G),brd=new Float32Array(G*G),mas=new Float32Array(G*G),fon=new Float32Array(G*G),pas=new Float32Array(G*G),{doux,battement,rebours}=FORMES,unit=v=>{const n=Math.hypot(...v);return v.map(x=>x/n)},VOIX=unit([.1,-.35,.93]),LUM=unit([-.62,.52,.6])
/* ---- le caractère : chacune a ses axes, son allure et sa souplesse ---- */
const ORBES={finale:{nom:'Finale',axe:[.84,-.5,.16],axe2:[-.45,-.72,.5],allure:1,largeur:1,ressort:150},
orbe:{nom:'Orbe',axe:[.84,-.5,.16],axe2:[-.45,-.72,.5],allure:1,largeur:1,ressort:170},
vortex:{nom:'Vortex',axe:[.84,-.5,.16],axe2:[-.45,-.72,.5],allure:1.15,largeur:.9,ressort:210,spirale:true},
portal:{nom:'Portal',axe:[0,-.3,.95],axe2:[.2,-.9,.4],allure:.85,largeur:1.15,ressort:130},
umbra:{nom:'Umbra',axe:[-.7,.6,.35],axe2:[.8,.5,.3],allure:.7,largeur:1.5,ressort:90},
lenticular:{nom:'Lenticular',axe:[.05,1,.1],axe2:[1,.05,.2],allure:1,largeur:.8,ressort:190},
lissajous:{nom:'Lissajous',axe:[.7,.7,.1],axe2:[-.7,.7,.1],allure:1.3,largeur:.75,ressort:260},
offset:{nom:'Offset',axe:[1,0,.15],axe2:[.5,.85,.1],allure:.9,largeur:1.1,ressort:150},
vault:{nom:'Vault',axe:[.5,-.85,.2],axe2:[-.5,-.85,.2],allure:.6,largeur:1.3,ressort:110}}
for(const o of Object.values(ORBES)){o.axe=unit(o.axe);o.axe2=unit(o.axe2)}
/* ---- les états : relief du motif, vitesse du motif, lumière, allure des vagues, taille, couleurs ---- */
const CL=[232,232,232],SO=[46,46,47],ETATS={
veille:{lum:.8,temps:.6,taille:.97},
ecoute:{lum:.95,temps:1,taille:1},
reflexion:{lum:1,temps:1,taille:1},
cherche:{lum:.6,temps:.8,taille:1},
outil:{lum:1.06,temps:1.25,taille:.98},
navigue:{lum:.5,temps:.7,taille:1},
equipe:{lum:.55,temps:.9,taille:1},
compacte:{lum:.92,temps:1,taille:1},
accord:{lum:.95,temps:.8,taille:1.04,clair:[243,196,112],sombre:[58,45,25]},
parole:{lum:1.05,temps:1,taille:1.01},
fini:{lum:1.12,temps:.7,taille:1},
pause:{lum:.42,temps:.05,taille:.94},
erreur:{lum:1,temps:1,taille:.97,clair:[222,88,82],sombre:[58,24,24]},
reessaie:{lum:1,temps:1.2,taille:.98}},NOMS=Object.keys(ETATS)
const LIBELLES={veille:'Veille',ecoute:'Écoute',reflexion:'Réflexion',cherche:'Recherche',outil:'Outil',navigue:'Navigation',equipe:'Équipe',compacte:'Compactage',accord:'Accord',parole:'Réponse',fini:'Fini',pause:'Pause',erreur:'Erreur',reessaie:'Nouvel essai'}
/* ---- le tourbillon de Vortex est calculé, pas dessiné : chaque état peut l'enrouler, le serrer, l'inverser ou le casser ----
   b2, b3 : bras ; ronds : anneaux ; torsion : enroulement ; tourne : vitesse des bras ; flux : anneaux vers le bord (+) ou vers l'œil (−) ;
   creux : relief ; oeil : profondeur du centre ; ressort : les points eux-mêmes se tordent ; casse : les bras se brisent */
const TOUR={
veille:{b2:1,b3:0,ronds:0,torsion:1.7,tourne:.4,flux:0,creux:.5,oeil:.1,ressort:0,casse:0},
ecoute:{b2:.3,b3:0,ronds:1,torsion:2.4,tourne:.5,flux:-3,creux:.3,oeil:.5,ressort:0,casse:0},
reflexion:{b2:.35,b3:1,ronds:0,torsion:3.3,tourne:1.3,flux:0,creux:1,oeil:.25,ressort:0,casse:0},
cherche:{b2:1,b3:0,ronds:0,torsion:4.2,tourne:1.8,flux:0,creux:.75,oeil:.2,ressort:0,casse:0},
outil:{b2:1,b3:0,ronds:0,torsion:5.6,tourne:4.6,flux:0,creux:1.1,oeil:1.2,ressort:.5,casse:0},
navigue:{b2:1,b3:0,ronds:0,torsion:1.4,tourne:.3,flux:0,creux:.3,oeil:0,ressort:0,casse:0},
equipe:{b2:0,b3:1,ronds:0,torsion:1.2,tourne:.7,flux:0,creux:.4,oeil:.2,ressort:0,casse:0},
compacte:{b2:1,b3:0,ronds:0,torsion:4.8,tourne:2.4,flux:0,creux:.8,oeil:.4,ressort:0,casse:0},
accord:{b2:1,b3:0,ronds:0,torsion:3.4,tourne:0,flux:0,creux:.95,oeil:.6,ressort:0,casse:0},
parole:{b2:.15,b3:0,ronds:1,torsion:2,tourne:.8,flux:4,creux:.25,oeil:0,ressort:0,casse:0},
fini:{b2:1,b3:0,ronds:0,torsion:0,tourne:.15,flux:0,creux:.08,oeil:0,ressort:0,casse:0},
pause:{b2:1,b3:.3,ronds:0,torsion:3,tourne:0,flux:0,creux:.9,oeil:.3,ressort:0,casse:0},
erreur:{b2:.2,b3:1,ronds:0,torsion:3,tourne:.5,flux:0,creux:.95,oeil:.5,ressort:0,casse:1},
reessaie:{b2:1,b3:0,ronds:0,torsion:-3.4,tourne:0,flux:0,creux:1,oeil:.4,ressort:0,casse:0}}
/* Hauteur du tourbillon et ses deux pentes, à la distance ro de l'œil et à l'angle fi. */
function spirale(s,A,F,ro,fi){const l=Math.log(ro+.2),dl=1/(ro+.2),b=s.casse,cs=b*1.5*Math.sin(ro*9+A*2),dc=b*13.5*Math.cos(ro*9+A*2);let c=0,dr=0,df=0;const W=Math.max(.5,s.b2+s.b3+s.ronds)
  for(const[w,n]of[[s.b2,2],[s.b3,3]])if(w>.01){const q=n*(fi-A)+s.torsion*l*1.35+cs,z=Math.sin(q)*w;c+=Math.cos(q)*w;df-=n*z;dr-=z*(s.torsion*dl*1.35+dc)}
  if(s.ronds>.01){const q=11*ro-F,z=Math.sin(q)*s.ronds;c+=Math.cos(q)*s.ronds;dr-=11*z}
  const u=.5+.5*c/W,g=Math.exp(-((ro/.2)**2)),e=u*u,k=u/W,o=1-g;R3[0]=e*o-s.oeil*g;R3[1]=k*dr*o+(e+s.oeil)*g*50*ro;R3[2]=k*df*o}
/* Hauteur et pente du dessin en un point, par des courbes du second degré : aucune arête, aucun pixel visible. */
function relief(g,u,v){const X=(u+1)*.5*G-.5,Y=(1-v)*.5*G-.5,i=Math.round(X),j=Math.round(Y),a=X-i,b=Y-j,wx=[.5*(.5-a)**2,.75-a*a,.5*(.5+a)**2],wy=[.5*(.5-b)**2,.75-b*b,.5*(.5+b)**2],dx=[a-.5,-2*a,a+.5],dy=[b-.5,-2*b,b+.5];let h=0,p=0,q=0;for(let y=0;y<3;y++){const J=j+y-1;if(J<0||J>=G)continue;for(let x=0;x<3;x++){const I=i+x-1;if(I<0||I>=G)continue;const c=g[J*G+I];h+=c*wx[x]*wy[y];p+=c*dx[x]*wy[y];q+=c*wx[x]*dy[y]}}R3[0]=h;R3[1]=p*G*.5;R3[2]=-q*G*.5}
/* Le motif du moment, calculé une fois par image sur une grille de 44 cases ; les points le lisent ensuite en douceur. */
function grille(f,s,o,x){hau.fill(0);const pas=2*E/G
  if(f.trace){const n=300,l=.062;for(let i=0;i<n;i++){const q=i/n*6.283185,a=((o.F-q)%6.283185+6.283185)%6.283185,w=1-s.trainee+s.trainee*Math.exp(-a*.95);if(w<.02)continue;const[u,v]=f.point(s,o,x,q),X=(u/E+1)*.5*G-.5,Y=(1-v/E)*.5*G-.5;for(let J=Math.max(0,Math.ceil(Y-3));J<=Math.min(G-1,Y+3);J++)for(let I=Math.max(0,Math.ceil(X-3));I<=Math.min(G-1,X+3);I++){const d=((I-X)**2+(J-Y)**2)*pas*pas,h=w*1.15*Math.exp(-d/(l*l));if(h>hau[J*G+I])hau[J*G+I]=h}}return hau}
  const c=f.champ(s,o,x),Li=[1,0];for(let j=0,k=0;j<G;j++)for(let i=0;i<G;i++,k++){const u=((i+.5)/G*2-1)*E,v=(1-(j+.5)/G*2)*E,r=Math.hypot(u,v);if(r>1.32){lum[k]=1;brd[k]=0;continue}hau[k]=c(u,v,r,Li);lum[k]=Li[0];brd[k]=Li[1]}return hau}
function lit(g,u,v){const X=borne((u/E+1)*.5*G-.5,0,G-1.01),Y=borne((1-v/E)*.5*G-.5,0,G-1.01),i=X|0,j=Y|0,a=X-i,b=Y-j,k=j*G+i;return(g[k]*(1-a)+g[k+1]*a)*(1-b)+(g[k+G]*(1-a)+g[k+G+1]*a)*b}
/* ---- la sphère : une spirale de Fibonacci, dont seule la moitié visible compte ---- */
const semis={};function points(N){if(semis[N])return semis[N];const P=[];for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.399963,z=Math.sin(a)*r;if(z>-.12)P.push([Math.cos(a)*r,y,z,(i*.7548777)%1])}return semis[N]=P}
const crete=(d,l,a)=>{const e=Math.sqrt(d*d+.0012),h=a*Math.exp(-e/l);return[h,-h*d/(e*l)]},parle=t=>Math.pow(Math.abs(Math.sin(t*3.1)*Math.sin(t*1.27+.6)),.7)
const OUV=1.24,CREUX=.27,LUEUR=.72,HAUT=.085 /* demi-largeur du motif en radians, lumière des creux et des crêtes, hauteur du relief */
/* Si le calcul dépasse 9 ms par image, les orbes se redessinent une image sur deux, à tour de rôle. */
/* ---- ce qui se pose sur la sphère : orbites des sous-agents, curseur, regards ---- */
const base=(n,v)=>{n=unit(n);const u=unit([n[1],-n[0],0]);return{n,u,w:[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]],v}}
const ORBITES=[base([.25,.95,.35],1.9),base([-.8,.45,.45],-1.5),base([.75,.5,-.5],1.35),base([.1,-.35,.95],-2.3)]
const FLECHE=[[0,0],[0,-1],[.24,-.78],[.42,-1.16],[.6,-1.08],[.42,-.71],[.74,-.7]],dansFleche=(x,y)=>{let d=false;for(let i=0,j=6;i<7;j=i++){const[a,b]=FLECHE[i],[c,e]=FLECHE[j];if(b>y!==e>y&&x<(c-a)*(y-b)/(e-b)+a)d=!d}return d}
const REGARDS=[[.34,.3],[-.42,.12],[.1,-.45],[.52,-.1],[-.22,.5],[-.5,-.3],[.2,.08],[.42,-.42],[-.08,.32],[-.36,-.02]]
const toutes=[];let tourne=false,avant=0,cout=0,tour=0
function boucle(t){const dt=Math.min(.04,(t-avant)/1000);avant=t;const t0=performance.now(),moitie=cout>9;let n=0;tour^=1;if(!calme.matches)for(const o of toutes)if(o.vu&&o.L){o.avance(dt);if(!moitie||(n&1)===tour||toutes.length<2)o.dessine();n++}cout+=((performance.now()-t0)*(moitie&&n>1?2:1)-cout)*.08;if(n)requestAnimationFrame(boucle);else tourne=false}
const lance=()=>{if(!tourne&&!calme.matches){tourne=true;avant=performance.now();requestAnimationFrame(boucle)}}
calme.addEventListener('change',()=>{if(calme.matches)for(const o of toutes)o.fige();lance()})

class Orbe{
  constructor(C,{nom='orbe',nb=9000,etat='veille',rayon=.37,tire=true}={}){
    this.C=C;this.c=C.getContext('2d');this.P=points(nb);this.grain=.0088*Math.sqrt(9000/nb)*(nb<5000?.86:1);this.rayon=rayon;this.nomEtat=etat;this.poids=Object.fromEntries(NOMS.map(e=>[e,+(e===etat)]))
    this.q={...ETATS[etat]};this.clair=[...(this.q.clair||CL)];this.sombre=[...(this.q.sombre||SO)]
    this.A=0;this.F=0;this.K=0;this.G=0;this.elan=0;this.av=0;this.avis0=0;this.t=.55+toutes.length*1.7;this.depuis=9;this.d=Object.fromEntries(NOMS.map(e=>[e,9]));this.fr=9;this.pousse=0;this.dedans=false;this.ox=this.oy=0;this.echelle=this.q.taille;this.v=0;this.secousse=0;this.ondes=[];this.voix=0;this.muet=9;this.ang=0;this.vang=0;this.la=this.lb=this.va=this.vb=this.but=0;this.fx=.2;this.fy=.12;this.vfx=this.vfy=0;this.regard=toutes.length*3%10;this.clic=9;this.px=this.py=this.pX=this.pY=0;this.tient=false;this.L=0;this.vu=true
    this.nomme(nom);toutes.push(this);new IntersectionObserver(e=>{this.vu=e[0].isIntersecting;lance()}).observe(C)
    surTaille(C,(l,h)=>{this.L=l;this.H=h;const D=this.D=Math.min(2,devicePixelRatio||1);C.width=l*D;C.height=h*D;calme.matches?this.fige():this.dessine();lance()});if(tire)this.gestes()}
  nomme(k){this.nom=k;this.car=ORBES[k];this.couches=null;if(k==='finale')this.fusionne();else{this.forme=this.car.spirale?{etats:TOUR}:FORMES[k];this.s={...this.forme.etats[this.nomEtat]}}this.apparu=0;this.v-=.6;this.C.dataset.pret=k;if(calme.matches&&this.L)this.fige()}
  etat(e){if(!ETATS[e])return;const avant=this.nomEtat;this.nomEtat=e;this.C.dataset.etat=e;this.depuis=this.d[e]=0;this.pas=-1;this.avis0=0;delete this.C.dataset.avis;if(e!==avant){this.v-=.8;if(this.couches)this.releve(avant,e)}if(e==='erreur')this.secousse=1;if(calme.matches)this.fige()}
  /* ---- finale : une couche par motif, et pour chaque case de la grille la part de chacun ---- */
  fusionne(){this.forme={};this.couches={};const la=FORMES.finale[this.nomEtat];for(const k of new Set(Object.values(FORMES.finale))){const p=this.couches[k]=Object.create(this);p.s={...FORMES[k].etats[this.nomEtat]};p.A=p.F=p.K=p.G=0;p.W=new Float32Array(G*G).fill(+(k===la));p.part=+(k===la)}}
  /* un nouveau motif part du centre, ou de l'endroit du dernier clic ; pour écouter et se reposer, il rentre au contraire depuis le bord */
  releve(avant,e){const a=FORMES.finale[avant],b=FORMES.finale[e];if(a===b)return;this.fr=0;this.pousse=1;this.dedans=e==='ecoute'||e==='veille'||e==='pause';const n=avant==='navigue'&&!this.dedans;this.ox=n?this.fx*.8:0;this.oy=n?this.fy*.8:0;const p=this.couches[b];if(p.part<.02){p.W.fill(0);p.part=0;p.s={...FORMES[b].etats[e]};/* le phare entre par le côté visible */if(e==='outil')p.A=-1.7}}
  /* les poids des seuls états que ce motif raconte */
  siens(k){const w={};for(const e of NOMS)w[e]=FORMES.finale[e]===k?this.poids[e]:0;return w}
  front(r){return this.dedans?(r-1.3+this.fr)/.3:(this.fr-r)/.3}
  avanceCouches(dt){const la=FORMES.finale[this.nomEtat],C=this.couches;this.fr+=dt*2.3;this.pousse*=Math.exp(-dt*1.9)
    for(const k in C)if(k===la||C[k].part>.002)this.mene(C[k],FORMES[k],dt,this.siens(k),k===la)
    if(C[la].part>.9995)return
    for(let j=0,i=0;j<G;j++)for(let q=0;q<G;q++,i++)pas[i]=1-Math.exp(-dt*10*doux(this.front(Math.hypot(((q+.5)/G*2-1)*E-this.ox,(1-(j+.5)/G*2)*E-this.oy))))
    for(const k in C){const p=C[k],but=+(k===la);if(!but&&p.part<=.002){if(p.part){p.W.fill(0);p.part=0}continue}let n=0;for(let i=0;i<G*G;i++){p.W[i]+=(but-p.W[i])*pas[i];n+=p.W[i]}p.part=n/(G*G)}}
  /* le relief et la lumière de toutes les couches, chacune selon sa part */
  compose(vient){hau.fill(0);brd.fill(0);mas.fill(0);lum.fill(1);fon.fill(1);const Li=[1,0],cr=this.pousse*Math.min(1,this.fr*4)
    for(const k in this.couches){const p=this.couches[k],f=FORMES[k];if(f.nue||p.part<=.002)continue;const x=this.contexte(p,this.siens(k)),c=f.champ(x.s,p,x),fo=x.s.creux*vient,pl=Math.min(1,fo)
      for(let j=0,i=0;j<G;j++)for(let q=0;q<G;q++,i++){const w=p.W[i];if(w<.002)continue;const u=((q+.5)/G*2-1)*E,v=(1-(j+.5)/G*2)*E,r=Math.hypot(u,v);if(r>1.32)continue;const e=c(u,v,r,Li);hau[i]+=w*fo*e
        if(f.lumiere){lum[i]+=w*vient*(Li[0]-1);brd[i]+=w*vient*Li[1]}else{const m=doux((e-.1)/.65)*fo;mas[i]+=w*m;fon[i]-=w*pl;brd[i]+=w*(f.accent||0)*m}}}
    /* une crête douce marque la limite entre les deux */
    if(cr>.02)for(let j=0,i=0;j<G;j++)for(let q=0;q<G;q++,i++){const z=this.front(Math.hypot(((q+.5)/G*2-1)*E-this.ox,(1-(j+.5)/G*2)*E-this.oy))*.3,h=cr*Math.exp(-z*z/.012);hau[i]+=h*.75;brd[i]+=h*.3}return hau}
  niveau(v){this.voix=Math.max(this.voix,borne(v,0,1));this.muet=0;if(this.forme.crans)this.elan+=1}
  avis(v){this.avis0=v;this.C.dataset.avis=v;if(calme.matches&&this.nomEtat==='accord'){this.av=v;this.dessine()}}
  onde(p=VOIX){if(calme.matches)return;if(this.ondes.length>4)this.ondes.shift();this.ondes.push({p,t:0});this.v-=.35}
  vagues(){const V=[],w=this.poids,t=this.t,{axe:A,axe2:B,largeur:l}=this.car,f=this.muet<1.2?this.voix:null
    if(w.veille>.01)V.push([A,Math.sin(t*.8)*1.15,.34*l,.05*w.veille,0])
    if(w.reflexion>.01)V.push([A,Math.sin(t*1.05)*1.12,.2*l,.1*w.reflexion,0])
    if(w.outil>.01){V.push([A,Math.sin(t*2)*1.15,.15*l,.085*w.outil,0]);V.push([B,Math.sin(t*1.5+2)*1.15,.15*l,.065*w.outil,0])}
    if(w.ecoute>.01){const n=(f===null?.4+.35*Math.sin(t*2.3)*Math.sin(t*3.7+1):.3+1.5*f)*w.ecoute;V.push([VOIX,t*7.5,19,.012*n,1]);V.push([B,t*5.5,15,.011*n,1]);V.push([A,-t*4.2,12,.008*w.ecoute,1])}
    /* deux battements, puis un silence : on te demande quelque chose */
    if(w.accord>.01){const c=this.d.accord%2.3;for(const d of[c,c-.3])if(d>0)V.push([VOIX,1.05-d*1.5,.15,.13*Math.exp(-d*2)*Math.min(1,d*14)*w.accord,0])}
    if(w.parole>.01)V.push([VOIX,t*8.5,8.5,(.007+.036*(f===null?parle(t):f))*w.parole,1])
    if(w.fini>.01&&this.d.fini<1.6)V.push([VOIX,1.15-this.d.fini*1.6,.17,.16*(1-this.d.fini/1.6)*w.fini,0])
    if(w.erreur>.01)V.push([A,-t*9,11,(.004+.05*this.secousse)*w.erreur,1])
    /* l'orbe nue rembobine sa houle */
    if((this.forme.nue||this.couches)&&w.reessaie>.01){const c=this.d.reessaie%2.1;V.push([A,c<.8?1.25-2.5*doux(c/.8):-1.25+2.5*(c-.8)/1.3,.17,.14*w.reessaie,0]);V.push([B,c<.8?1.25-2.5*doux(c/.8):-1.25+2.5*(c-.8)/1.3,.17,.07*w.reessaie,0])}
    for(const o of this.ondes)V.push([o.p,Math.cos(o.t*2.1),.1,.17*Math.exp(-o.t*1.3),0]);return V}
  dessine(){const{c,L,H,D,q}=this;if(!L)return;c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,L,H)
    const V=this.vagues(),R=Math.min(L,H)*this.rayon*this.echelle,cx=L/2+Math.sin(this.t*46)*this.secousse*R*.045,cy=H/2,r=Math.max(.55,R*this.grain),clair=new Path2D(),sombre=new Path2D(),sp=this.car.spirale?this.tourbillon():null,fu=this.couches,um=fu&&fu.umbra&&fu.umbra.part>.002?fu.umbra:null,fo=um?FORMES.umbra:this.forme,vient=Math.min(1,this.apparu*2),cx0=um?this.contexte(um,this.siens('umbra')):sp||fu||fo.nue?null:this.contexte(),st=cx0?cx0.s:null,seule=!fu&&!!fo.seule,effet=fo.effet&&st?fo.effet(st,um||this,cx0):null,bandes=fo.bandes&&st?fo.bandes(st,this,cx0):null,Ef={h:0,bo:0,noir:1,ray:1,dx:0,dy:0,nuit:0},force=fu?1:(sp?sp.creux:st?st.creux:0)*vient,A=fu?this.compose(vient):sp?1:st?grille(fo,st,this,cx0):null,nuit=fo.lumiere?vient:0
    const bal=this.tient||calme.matches?0:1,po=this.poids,vise=(po.cherche+(fo.lumiere&&!fu?po.navigue*.9:0))*.95,ya=this.la+bal*Math.sin(this.t*.6)*.13+vise*Math.asin(this.fx)+this.px*.3,yb=this.lb+bal*Math.sin(this.t*.43+1)*.07-vise*Math.asin(this.fy)+this.py*.24,ca=Math.cos(ya),sa=Math.sin(ya),cb=Math.cos(yb),sb=Math.sin(yb),amp=HAUT*force
    /* pendant qu'un outil travaille, la lumière fait le tour de la sphère */
    const co0=Math.cos(this.ang),si0=Math.sin(this.ang),so=fo.soleil&&st?fo.soleil(st,um||this,cx0):null;if(so&&um)so.part*=um.part;let lx=LUM[0]*co0-LUM[1]*si0,ly=LUM[0]*si0+LUM[1]*co0,lz=LUM[2];if(so&&so.part>.01){lx=melange(lx,so.x,so.part);ly=melange(ly,so.y,so.part);lz=melange(lz,so.z,so.part);const n=Math.hypot(lx,ly,lz)||1;lx/=n;ly/=n;lz/=n}
    /* ---- les effets du moment, préparés une fois par image ---- */
    const n0=this.P.length,fin=2.4/n0*1.4,tetes=po.reflexion>.02||fo.trace?this.pensees(ya,yb,cx0):[],phare=fu?FORMES.finale.outil==='orbe'?po.outil:0:fo.nue?po.outil:0,AP=fu?.orbe?fu.orbe.A:this.A,pe=seule?0:po.equipe,pn=po.navigue,pc=seule?0:po.compacte,ph=seule?0:po.cherche,pt0=po.outil
    const fz=Math.sqrt(Math.max(0,1-this.fx*this.fx-this.fy*this.fy)),bat=Math.exp(-this.clic*7)*Math.min(1,this.clic*30),ech=(nbf=>nbf?.72:.56)(n0<2500)*(1-.16*bat)
    const qc=this.d.compacte%3.4,front=-1.2+2.4*doux(qc/1.5),gonfle=doux((qc-2.1)/.5),qv=this.d.veille%5.2-4.84,cil=seule?0:po.veille*(qv>0&&!calme.matches?Math.sin(Math.PI*qv/.36):0)
    for(const pt of this.P){let x=pt[0],y=pt[1],z=pt[2];const seuil=pt[3]
      /* le ressort tord les points autour de l'œil ; la densité ne change pas */
      if(sp&&sp.ressort){const y1=y*cb+z*sb,z1=z*cb-y*sb,x2=x*ca-z1*sa,z2=z1*ca+x*sa,w=sp.ressort*Math.exp(-1.7*Math.max(0,1-z2)),cw=Math.cos(w),sw=Math.sin(w),X=x2*cw-y1*sw,Y=x2*sw+y1*cw,Z=z2*ca-X*sa;x=X*ca+z2*sa;y=Y*cb-Z*sb;z=Z*cb+Y*sb}
      /* les couronnes du coffre emportent leurs points */
      if(bandes&&z>0){const y1=y*cb+z*sb,z1=z*cb-y*sb,x2=x*ca-z1*sa,z2=z1*ca+x*sa,w=bandes(Math.atan2(Math.hypot(x2,y1),z2)/OUV);if(w){const cw=Math.cos(w),sw=Math.sin(w),X=x2*cw-y1*sw,Y=x2*sw+y1*cw,Z=z2*ca-X*sa;x=X*ca+z2*sa;y=Y*cb-Z*sb;z=Z*cb+Y*sb}}
      let h=0,gx=0,gy=0,gz=0,m=0,fd=1,bo=0,ray=1,noir=1
      for(const[a,p,l,am,genre]of V){const s=x*a[0]+y*a[1]+z*a[2];let v,d;if(genre){const k=s*l-p;v=Math.sin(k)*am;d=Math.cos(k)*am*l}else[v,d]=crete(s-p,l,am);h+=v;gx+=d*(a[0]-x*s);gy+=d*(a[1]-y*s);gz+=d*(a[2]-z*s)}
      /* le motif : on remet le point dans son repère, on le déplie à plat, puis on ramène la pente sur la sphère */
      if(A){const y1=y*cb+z*sb,z1=z*cb-y*sb;let x2=x*ca-z1*sa,z2=z1*ca+x*sa;const dos=z2<0;if(dos){z2=-z2;x2=-x2}
        if(sp){const sn=Math.max(1e-4,Math.hypot(x2,y1)),co=x2/sn,si=y1/sn,ro=Math.atan2(sn,z2)/OUV;spirale(sp,this.A,this.F,ro,Math.atan2(y1,x2));const bd=1-borne((ro-.85)/.4,0,1),pl=1-.7*borne((ro-.8)/.35,0,1);m=borne((R3[0]-.1)/.65,0,1);m=m*m*(3-2*m)*force*bd;fd=1-bd*Math.min(1,force);
        /* l'œil devient un trou noir : rien au centre, un anneau de lumière autour, plus vif du côté qui vient vers toi */
        if(pt0>.01){const a=(ro-.27)/.045;bo+=pt0*Math.exp(-a*a)*(.55+.45*Math.cos(Math.atan2(y1,x2)-this.A*1.6));noir=1-pt0*borne((.25-ro)/.05,0,1)}h+=R3[0]*amp*pl;const dr=R3[1]/OUV*amp*pl,df=R3[2]/sn*amp*pl;let X=dr*z2*co-df*si,Y=dr*z2*si+df*co,Z=-dr*sn;if(dos){X=-X;Z=-Z}const z3=Z*ca-X*sa;gx+=X*ca+Z*sa;gy+=Y*cb-z3*sb;gz+=z3*cb+Y*sb}else{const sn=Math.max(1e-4,Math.hypot(x2,y1)),co=x2/sn,si=y1/sn,ro=Math.atan2(sn,z2)/OUV
        if(ro<1.24){const u=ro*co,w=ro*si;relief(A,u/E,w/E);const e=R3[0],p=R3[1]/E,k=R3[2]/E,bd=1-doux((ro-.85)/.36),pl=1-.75*borne((ro-.8)/.35,0,1);h+=e*amp*pl*bd
          if(fu){m=bd*lit(mas,u,w);fd=1-bd*(1-lit(fon,u,w));noir=melange(1,lit(lum,u,w),bd);bo+=bd*lit(brd,u,w)}else if(nuit){noir=melange(1,melange(1,lit(lum,u,w),bd),nuit);bo+=nuit*bd*lit(brd,u,w)}else{m=borne((e-.1)/.65,0,1);m=m*m*(3-2*m)*force*bd;fd=1-bd*Math.min(1,force);if(fo.accent)bo+=fo.accent*m;if(fo.eclat)bo+=vient*bd*lit(brd,u,w)}
          const dr=(p*co+k*si)/OUV*amp,df=(k*co-p*si)*ro/sn*amp;let X=dr*z2*co-df*si,Y=dr*z2*si+df*co,Z=-dr*sn;if(dos){X=-X;Z=-Z}const z3=Z*ca-X*sa;gx+=X*ca+Z*sa;gy+=Y*cb-z3*sb;gz+=z3*cb+Y*sb}}}
      /* l'orbe nue devient un phare : un pan de lumière fait le tour */
      if(phare>.01){let a=(Math.atan2(x*.96+y*.28,z)-AP)%6.283185;if(a>3.14159)a-=6.283185;if(a<-3.14159)a+=6.283185;const e=Math.exp(-a*a/(a<0?.16:.02));bo+=phare*e*.75;h+=phare*e*.035;noir*=1-phare*.5*(1-e)}
      if(effet){Ef.h=Ef.bo=Ef.dx=Ef.dy=Ef.nuit=0;Ef.noir=Ef.ray=1;effet(x,y,z,seuil,Ef);if(um){const w=um.part;for(const k of['h','bo','dx','dy','nuit'])Ef[k]*=w;Ef.noir=melange(1,Ef.noir,w);Ef.ray=melange(1,Ef.ray,w)}h+=Ef.h;bo+=Ef.bo;noir*=Ef.noir}
      if(ph>.01){const d=1-(x*this.fx+y*this.fy+z*fz),a=Math.exp(-d/.034);bo+=ph*a;h+=ph*a*.075}
      for(const[a,b,e,f]of tetes){const d=1-(x*a+y*b+z*e);if(d<fin*9)bo+=f*Math.exp(-d/fin)}
      if(pe>.01)for(const o of ORBITES){const d=x*o.n[0]+y*o.n[1]+z*o.n[2];if(d>.13||d<-.13)continue;let a=(o.v*this.t-Math.atan2(x*o.w[0]+y*o.w[1]+z*o.w[2],x*o.u[0]+y*o.u[1]+z*o.u[2])*1)*Math.sign(o.v)%6.283185;if(a<0)a+=6.283185;const e=Math.exp(-d*d/(.0012+.0038*Math.exp(-a/.35)))*(1.25*Math.exp(-a/.75)+.1);bo+=pe*e;h+=pe*Math.exp(-d*d/.006)*Math.exp(-a/.2)*.05}
      if(pn>.01){const u=(x-this.fx)/ech,v=(y-this.fy)/ech;if(u>-.02&&u<.78&&v<.03&&v>-1.2&&dansFleche(u,v)){bo+=pn*1.2;h+=pn*.05}else if(bat>.01||this.clic<.8){const d=Math.hypot(x-this.fx,y-this.fy),a=(d-this.clic*1.3)/.05;bo+=pn*.8*Math.exp(-a*a)*Math.max(0,1-this.clic/.8)}}
      if(pc>.01){const d=x*.98+y*.18,k=doux((front-d)/.1)*(1-gonfle);ray*=1-.36*k*pc;if(qc<1.6){const a=(d-front)/.055;bo+=pc*Math.exp(-a*a)}}
      let py=y;if(effet)ray*=Ef.ray;if(cil>.01){py=y*(1-.92*cil);bo+=cil*.55*doux((Math.abs(y)-.45)/.4)}
      let nx=x-gx,ny=y-gy,nz=z-gz;const n=Math.hypot(nx,ny,nz);nz/=n;if(nz<-.05)continue
      const e=(nx*lx+ny*ly)/n+nz*lz;if(Ef.nuit&&nz>.1&&e*noir<.1)bo+=Ef.nuit*.8;const on=((e*.78-.02)*(fd+(1-fd)*(CREUX+(1-CREUX)*m))+LUEUR*m*(.55+.45*e))*q.lum*noir+bo*1.3>seuil,f=R*(1+h)*ray,X=cx+x*f+Ef.dx*R,Y=cy-py*f-Ef.dy*R,s=(on?r:r*.94)*(.55+.45*ray)*(1+Math.min(1.1,bo)*.95),T=on?clair:sombre
      T.moveTo(X+s,Y);T.arc(X,Y,s,0,6.2832)}
    const j=borne(q.lum*1.6+(pn+pe+ph)*.5,.55,1);c.fillStyle=`rgb(${this.sombre.map(v=>v|0)})`;c.fill(sombre);c.fillStyle=`rgb(${this.clair.map(v=>v*j|0)})`;c.fill(clair)}
  /* en réflexion, quelques pensées suivent le motif : les bras jusqu'à l'œil, les anneaux, les lames, la courbe… */
  pensees(ya,yb,x){let p=this,f=this.forme;if(this.couches){const k=FORMES.finale.reflexion;p=this.couches[k];f=FORMES[k];x=this.contexte(p,this.siens(k))}const L=[],s=x?x.s:p.s,ca=Math.cos(ya),sa=Math.sin(ya),cb=Math.cos(yb),sb=Math.sin(yb),w=this.poids.reflexion
    const pose=(ro,fi,v)=>{if(ro>1.15||v<.02)return;const sn=Math.sin(ro*OUV),x2=sn*Math.cos(fi),y1=sn*Math.sin(fi),z2=Math.cos(ro*OUV),z1=z2*ca-x2*sa;L.push([x2*ca+z2*sa,y1*cb-z1*sb,z1*cb+y1*sb,v])}
    if(w>.02)for(let k=0;k<6;k++){if(this.car.spirale){const p=(this.t*.3+k/6)%1,ro=1.02-.92*p;pose(ro,this.A+(6.283185*k-s.torsion*Math.log(ro+.2)*1.35)/3,Math.sin(Math.PI*p)*w*1.3)}
      else if(f.nue)pose(.2+.65*Math.abs(Math.sin(this.t*.4+k*1.9)),k*1.05+this.t*(k%2?.5:-.4)+Math.sin(this.t+k)*.5,w)
      else{const[u,v,a]=f.tetes(s,p,k,x);pose(Math.hypot(u,v),Math.atan2(v,u),a*w*1.3)}}
    /* la pointe du stylo */
    if(f.trace&&s.trainee>.05){const[u,v]=f.point(s,p,x,p.F);pose(Math.hypot(u,v),Math.atan2(v,u),s.trainee*1.6)}return L}
  /* ce qui vit à l'intérieur de l'état : la voix, les battements de l'accord */
  contexte(p=this,w=this.poids){const v=this.muet<1.2?this.voix:parle(this.t)*.8,s={...p.s};s.creux+=.6*v*(w.parole+w.ecoute);return{...w,s,v,bat:battement(this.d.accord),av:this.av}}
  /* le regard : il saute d'un point à l'autre pour chercher, et clique quand il navigue */
  regarde(dt){const e=this.nomEtat,nav=e==='navigue';this.clic+=dt;if(nav||e==='cherche'){const d=nav?1.75:.95,i=Math.floor(this.depuis/d);if(i!==this.pas){this.pas=i;this.regard=(this.regard+1+(i*7&1))%REGARDS.length;this.clique=nav}
      if(nav&&this.clique&&this.depuis%d>.85){this.clique=false;this.clic=0;if(this.forme.crans)this.elan+=3;const z=Math.sqrt(1-this.fx*this.fx-this.fy*this.fy);this.ondes.push({p:[this.fx,this.fy,z],t:0});this.v-=.4}}
    const[a,b]=REGARDS[this.regard],dx=nav?-.16:0,dy=nav?.26:0,k=nav?70:130,f=2*Math.sqrt(k)*.82;this.vfx+=((a*(nav?.8:1.1)+dx-this.fx)*k-this.vfx*f)*dt;this.vfy+=((b*(nav?.7:1.1)+dy-this.fy)*k-this.vfy*f)*dt;this.fx=borne(this.fx+this.vfx*dt,-.7,.7);this.fy=borne(this.fy+this.vfy*dt,-.65,.65)}
  /* le tourbillon du moment : l'état, plus ce qui vit à l'intérieur de l'état */
  tourbillon(){const s={...this.s},w=this.poids,v=this.muet<1.2?this.voix:parle(this.t)*.8
    s.creux+=.75*v*(w.parole+w.ecoute)
    if(w.accord>.01){const c=this.d.accord%2.3,b=Math.exp(-c*5)+(c>.3?Math.exp(-(c-.3)*5):0);s.ressort-=w.accord*(.75*(1-Math.exp(-this.d.accord*2))-.5*b);s.torsion+=w.accord*1.3*b}
    if(w.reessaie>.01){const c=this.d.reessaie%2.1;s.torsion+=w.reessaie*7.2*doux((c-.75)/.45)*(1-doux((c-1.8)/.3));s.ressort+=w.reessaie*(-.8*Math.sin(Math.PI*borne(c/.9,0,1)))}
    if(w.erreur>.01)s.ressort+=w.erreur*this.secousse*Math.sin(this.t*38)*.35
    return s}
  /* un motif avance : ses réglages glissent vers ceux de l'état ; s'il s'efface, il finit son geste */
  mene(p,f,dt,w,vif){const s=p.s,c=f.etats[this.nomEtat],lent=1-Math.exp(-dt*3.4),d=this.d.reessaie;if(vif)for(const n in c)s[n]+=(c[n]-s[n])*lent;const v=this.muet<1.2?this.voix:parle(this.t)*.8
    /* en réflexion il hésite : il ralentit, repart un peu en arrière, puis reprend */
    const h=w.reflexion*Math.exp(-((((this.d.reflexion%4.6)-3.4)/.38)**2))*2.3;p.A+=dt*s.tourne*(1-h)*Math.min(1,this.q.temps+.4*(this.nomEtat!=='pause'));if(w.reessaie>.01)p.A+=dt*w.reessaie*rebours(d,9,6);p.F+=dt*s.flux*(1+2.2*v)
    if(f.nue||f===this.forme&&this.car.spirale)return
    const e=w.reessaie;if(f.trace)p.F+=dt*(s.plume+(e>.01?e*rebours(d,9,8):0));else if(e>.01)p.F+=dt*e*(f.lumiere?rebours(d,6,5):rebours(d,14,10))
    p.K+=dt*((s.cran||0)+(e>.01?e*rebours(d,16,11):0));p.G+=dt*((s.glisse||0)+(e>.01?e*rebours(d,1.4,1):0));if(!vif)return
    /* au repos, chaque motif revient à sa position d'équilibre */
    const P=Math.PI,z=1-Math.exp(-dt*4);if(s.cale>.05)p.A+=(c.cible+Math.round((p.A-c.cible)/P)*P-p.A)*z*s.cale;else if(!c.tourne&&this.nomEtat!=='pause')p.A+=(Math.round(p.A/(2*P))*2*P-p.A)*z;if(s.pas&&!c.glisse&&this.nomEtat!=='pause'&&e<.05)p.G+=(Math.round(p.G/s.pas)*s.pas-p.G)*z}
  avance(dt){const b=ETATS[this.nomEtat],q=this.q,k=1-Math.exp(-dt*5),a=this.car.allure;for(const n of['lum','temps','taille'])q[n]+=(b[n]-q[n])*k;for(const e of NOMS)this.poids[e]+=((e===this.nomEtat)-this.poids[e])*k
    const kc=1-Math.exp(-dt*8);for(let i=0;i<3;i++){this.clair[i]+=((b.clair||CL)[i]-this.clair[i])*kc;this.sombre[i]+=((b.sombre||SO)[i]-this.sombre[i])*kc}
    if(this.couches)this.avanceCouches(dt);else this.mene(this,this.forme,dt,this.poids,true)
    {const p=this.elan*(1-Math.exp(-dt*13));this.elan-=p;this.K+=p;this.av+=(this.avis0-this.av)*(1-Math.exp(-dt*7))}
    this.regarde(dt);{const k=1-Math.exp(-dt*5);this.px+=(this.pX-this.px)*k;this.py+=(this.pY-this.py)*k}
    this.t+=dt*q.temps*a;this.depuis+=dt;for(const e of NOMS)this.d[e]+=dt;this.apparu+=dt;this.muet+=dt;this.voix*=Math.exp(-dt*4.5);this.secousse*=Math.exp(-dt*4.2)
    if(this.nomEtat==='outil')this.vang+=(-2.5*a-this.vang)*k;else{const v=Math.round(this.ang/6.283185)*6.283185;this.vang+=((v-this.ang)*22-this.vang*8)*dt}this.ang+=this.vang*dt
    const but=b.taille+(this.nomEtat==='veille'?.014*Math.sin(this.t*2):this.nomEtat==='parole'?.035*(this.muet<1.2?this.voix:parle(this.t)):this.nomEtat==='ecoute'?.02*this.voix:0);this.v+=((but-this.echelle)*this.car.ressort-this.v*Math.sqrt(this.car.ressort)*1.15)*dt;this.echelle+=this.v*dt
    if(!this.tient){this.va+=((this.but-this.la)*16-this.va*4.6)*dt;this.la+=this.va*dt;this.vb+=(-this.lb*34-this.vb*7)*dt;this.lb+=this.vb*dt}
    for(const o of this.ondes)o.t+=dt;this.ondes=this.ondes.filter(o=>o.t<2.6)}
  /* Sans mouvement, chaque état devient une image fixe, prise au tiers de la boucle. */
  fige(){const b=ETATS[this.nomEtat];this.q={...b};if(this.couches)this.fusionne();else this.s={...this.forme.etats[this.nomEtat]};for(const p of this.couches?Object.values(this.couches):[this]){p.A=p.s.cale?p.s.cible:.4;p.F=this.nomEtat==='reessaie'?4:1.2;p.K=2.4;p.G=0}this.fr=9;this.pousse=0;this.elan=0;this.av=this.avis0;this.clair=[...(b.clair||CL)];this.sombre=[...(b.sombre||SO)];for(const e of NOMS)this.poids[e]=+(e===this.nomEtat);this.secousse=this.v=this.vang=0;this.t=.55;this.echelle=b.taille;this.depuis={accord:.45,compacte:.8,reessaie:1.4,reflexion:4.4,equipe:3}[this.nomEtat]??9;for(const e of NOMS)this.d[e]=this.depuis;this.fx=this.nomEtat==='navigue'?-.12:.3;this.fy=.26;this.clic=9;this.px=this.py=0;this.apparu=9;this.ondes=[];this.ang=this.nomEtat==='outil'?-1.9:0;this.la=this.but;this.lb=0;this.dessine()}
  /* toucher lance une onde, tirer fait glisser le motif sur la sphère ; il revient toujours de face */
  gestes(){const C=this.C;let g=null;C.addEventListener('pointerleave',()=>this.pX=this.pY=0);const pt=e=>{const r=C.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},R=()=>Math.min(this.L,this.H)*this.rayon
    C.addEventListener('pointerdown',e=>{if(e.button)return;const[x,y]=pt(e);g={id:e.pointerId,x,y,X:x,Y:y,m:0,t:performance.now()};C.setPointerCapture(e.pointerId)})
    C.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!g){const[x,y]=pt(e);this.pX=borne(x/this.L*2-1,-1,1);this.pY=borne(y/this.H*2-1,-1,1)}if(!g||g.id!==e.pointerId)return;const[x,y]=pt(e),n=performance.now(),dx=(x-g.x)/R(),dy=(y-g.y)/R(),d=Math.max(8,n-g.t)/1e3;g.m+=Math.hypot(x-g.x,y-g.y);g.x=x;g.y=y;g.t=n;if(g.m<6)return;if(!this.tient){this.tient=true;this.va=this.vb=0;C.classList.add('tient')}this.la+=dx;this.lb=borne(this.lb+dy,-1.1,1.1);this.va=melange(this.va,dx/d,.4);this.vb=melange(this.vb,dy/d,.4);if(calme.matches)this.dessine()})
    const lache=e=>{if(!g||g.id!==e.pointerId)return;if(!this.tient&&e.type==='pointerup'){const a=(g.X-this.L/2)/R(),b=(this.H/2-g.Y)/R(),d=a*a+b*b;if(d<1.1)this.onde(unit([a,b,Math.sqrt(Math.max(0,1-d))]))}else if(this.tient){if(performance.now()-g.t>90)this.va=this.vb=0;this.va=borne(this.va,-14,14);this.vb=borne(this.vb,-6,6);this.but=Math.round((this.la+this.va*.3)/Math.PI)*Math.PI;if(calme.matches)this.fige()}g=null;this.tient=false;C.classList.remove('tient')}
    C.addEventListener('pointerup',lache);C.addEventListener('pointercancel',lache)
    C.addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d){e.preventDefault();if(calme.matches)return;this.but+=d[0]*Math.PI;this.vb+=d[1]*5}else if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)this.onde()}})}
}
const f=(C,o)=>new Orbe(C,o);f.orbes=ORBES;f.etats=NOMS;f.libelles=LIBELLES;return f
})()
