/* Les formes : le motif de chaque orbe, calculé image par image, et ce que chaque état en fait.
   `effet` agit sur les points un par un, `bandes` les fait tourner, `soleil` déplace la lumière ; `seule` : la forme joue tous ses états elle-même.
   Une forme donne `accent` (de combien ses crêtes grossissent les points), `etats` (ses réglages, un par état), `champ` (la hauteur, et la lumière si elle en a besoin, en un point du disque)
   et parfois `tetes` (où passent les pensées). `tourne` fait avancer l'angle o.A, `flux` fait avancer la phase o.F.
   Les noms rappellent les loaders « Pixels » de loading.dev, dont ces orbes sont parties ; les motifs sont redessinés ici. */
'use strict'
const FORMES=(()=>{
const T2=6.283185,bosse=(x,l)=>Math.exp(-(x/l)*(x/l)),doux=x=>{x=borne(x,0,1);return x*x*(3-2*x)},alea=n=>{const s=Math.sin(n*127.1+3.7)*43758.5453;return s-Math.floor(s)}
const tous=['veille','ecoute','reflexion','cherche','outil','navigue','equipe','compacte','accord','parole','fini','pause','erreur','reessaie']
const etats=(base,d)=>Object.fromEntries(tous.map(e=>[e,{tourne:0,flux:0,creux:1,...base,...d[e]}]))
/* deux battements toutes les 2,3 secondes, pour l'accord */
const battement=d=>{const c=d%2.3;return Math.exp(-c*5)+(c>.3?Math.exp(-(c-.3)*5):0)}
/* nouvel essai : on revient vite en arrière, puis on repart */
const rebours=(d,a,b)=>{const c=d%2.1;return c<.8?-a*Math.sin(Math.PI*c/.8):b*Math.sin(Math.PI*(c-.8)/1.3)}

/* ---- Orbe : pas de motif, seulement la houle ; un phare quand un outil travaille ---- */
const orbe={nue:true,etats:etats({creux:0},{outil:{tourne:3.4},reflexion:{tourne:.6}})}

/* ---- Portal : des anneaux en enfilade, un tunnel qu'on traverse, une porte qui s'ouvre ---- */
const portal={accent:.14,etats:etats({nb:2.2,dec:.2,ouvre:0,brise:0},{
  veille:{nb:1.5,flux:.9,dec:.2,tourne:.3,creux:.45},ecoute:{nb:3,flux:-3.2,dec:0,ouvre:.14,creux:.35},reflexion:{nb:2.3,flux:1.8,dec:.5,tourne:.9},
  cherche:{nb:2.6,flux:3,dec:.1,ouvre:.26,creux:.85},outil:{nb:2.4,flux:10,dec:.62,tourne:1.5,ouvre:.16,creux:1.15},navigue:{nb:1.4,flux:.6,creux:.25},equipe:{nb:1.8,flux:1.2,creux:.35},
  compacte:{nb:4,flux:-6,dec:0,creux:.8},accord:{nb:1.1,dec:0,ouvre:.52,creux:1.1},parole:{nb:2.2,flux:5,dec:0,creux:.3},fini:{nb:1.6,flux:3,dec:0,ouvre:1.3,creux:.7},
  pause:{nb:2.3,dec:.45,creux:.9},erreur:{nb:2.3,flux:.5,tourne:.6,dec:.1,brise:1},reessaie:{nb:2.3,dec:.4,tourne:.5}}),
 champ(s,o,x){const cx=Math.cos(o.A)*s.dec,cy=Math.sin(o.A)*s.dec,ou=Math.max(0,s.ouvre-x.accord*(.17*x.bat*(1-Math.abs(x.av))-(x.av>0?.24:.4)*x.av)),w=s.nb*T2,ov=doux(ou/.1)
  return(u,v,r)=>{const k=Math.max(0,1-r),a=u-cx*k,b=v-cy*k,q=Math.hypot(a,b),p=q*w-o.F;let e=.5+.5*Math.cos(p);e*=e
    if(s.brise>.01){const i=Math.round(p/T2),z=Math.cos(Math.atan2(b,a)*2-alea(i)*T2-o.A*(i&1?2:-2));e*=1-s.brise*doux((z+.1)/.35)}
    return ov?melange(e,e*doux((q-ou)/.12)+1.1*bosse(q-ou,.075),ov):e}},
 tetes(s,o,k){const r=((k*.37+o.F/(s.nb*T2))%.9+.9)%.9+.1,f=k*2.4+o.t*(k%2?.8:-.8);return[r*Math.cos(f),r*Math.sin(f),Math.sin(Math.PI*r)]}}

/* ---- Umbra : une lune. L'ombre ronde fait les éclipses ; `lune` éclaire la sphère en volume pour les vraies phases ----
   lampe : l'ombre devient une lumière ; iris : des fibres autour de la pupille ; rides : la lumière ondule ; couronne : des flammes au bord ;
   etoiles : elles s'allument côté nuit ; fissure : la lune se fend ; anneaux : ombres emboîtées ; lunes : quatre satellites */
const CRATERES=[[-.34,.3,.2],[.26,.44,.13],[.42,-.06,.17],[-.08,-.14,.12],[-.5,-.24,.14],[.12,-.5,.2],[-.24,.68,.1],[.66,.3,.1],[-.2,-.7,.1],[.02,.14,.07],[.58,-.46,.09]]
const umbra={lumiere:true,seule:true,etats:etats({loin:.5,rayon:.8,flou:.2,bord:.4,lampe:0,casse:0,passe:0,crat:.55,lune:0,cap:-.9,iris:0,rides:0,couronne:0,etoiles:0,fissure:0,anneaux:0,lunes:0},{
  veille:{loin:3,bord:0,lune:1,cap:-1.95,creux:.85,etoiles:.75,crat:.8},ecoute:{loin:0,rayon:.34,flou:.07,bord:.9,creux:.7,iris:1,crat:0},reflexion:{loin:3,bord:0,lune:1,flux:1.15,creux:1,etoiles:1,crat:.9},
  cherche:{loin:0,rayon:.44,flou:.16,lampe:1,bord:.15,creux:1,crat:1,etoiles:.8},outil:{loin:0,rayon:1.02,flou:.07,bord:.5,creux:.5,crat:0,couronne:1},navigue:{loin:0,rayon:.62,flou:.3,lampe:1,bord:0,creux:.6,etoiles:.7,crat:.6},equipe:{loin:3,bord:0,creux:.5,lunes:1,etoiles:.7,crat:0,lune:1,cap:-2.7},
  compacte:{loin:3,bord:0,anneaux:1,flux:-5,creux:.8,crat:.2},accord:{loin:1.62,rayon:1.6,flou:.08,bord:.7,creux:.9,etoiles:.5},parole:{loin:.62,rayon:.66,flou:.1,bord:.7,tourne:.35,creux:.6,rides:1,flux:7,crat:.2},
  fini:{loin:3,rayon:.8,bord:0,creux:.95,crat:1,lune:1,cap:-.35},pause:{loin:3,bord:0,lune:1,cap:-2.72,creux:.8,etoiles:.9},erreur:{loin:.25,rayon:.85,flou:.5,bord:.15,fissure:1,creux:1,crat:.9},reessaie:{loin:0,rayon:.72,passe:1,flou:.1,bord:.9,creux:.9,etoiles:.8,crat:.5}}),
 /* d'où vient le soleil : `cap` fixe la phase, et en réflexion la lunaison défile */
 soleil(s,o,x){const a=s.cap+(x.reflexion>.01?x.reflexion*(o.F-s.cap):0);const p=s.lune+s.lampe+s.anneaux*(1-s.lune)+x.accord*Math.max(0,x.av)*.8;return{part:Math.min(1,p),x:s.lune*Math.sin(a),y:.16,z:s.lune*Math.cos(a)+(p-s.lune)}},
 champ(s,o,x){const d=s.loin+s.passe*1.75*Math.cos(o.F)+x.accord*x.av*1.5,ra=Math.max(.04,s.rayon+x.v*(x.ecoute*.34-x.parole*.36)-x.accord*.08*x.bat),ca=Math.cos(o.A),sa=Math.sin(o.A),cx=ca*d,cy=sa*d,lib=Math.sin(o.t*.35)*.07
  return(u,v,r,L)=>{const q=Math.hypot(u-cx,v-cy)-ra,jour=doux(q/s.flou*.5+.5);let l=melange(.06+.94*jour,1.3-1.27*jour,s.lampe),e=0,g=s.lampe*.16*(1-jour)
    if(s.crat>.01)for(const c of CRATERES){const a=u-c[0]-lib,b=v-c[1],k=Math.hypot(a,b);if(k<c[2]*1.9){const z=bosse(k-c[2],.045);e+=s.crat*(.7*z-.3*doux((c[2]-k)/.07));l*=1+s.crat*(.55*z-.72*doux((c[2]-.02-k)/.05))}}
    if(s.iris>.01&&q>0){const f=Math.atan2(v,u),z=.5+.5*Math.cos(22*f+2.4*Math.sin(5*f+o.t*.6)+x.v*3*Math.sin(3*f-o.t*5));l*=1-s.iris*.8*(1-z)*doux((1-r)/.25);e+=s.iris*.35*z*doux((.95-r)/.3)}
    if(s.rides>.01&&q>0){const z=.5+.5*Math.cos(13*q-o.F);l*=1-s.rides*.75*(1-z*z)*Math.exp(-q*1.1);const w=z*z*z*z*Math.exp(-q)*(.3+x.v);e+=s.rides*.5*w;g+=s.rides*.5*w}
    if(s.anneaux>.01){const a=u+.22*(1-r),z=.5+.5*Math.cos(15*Math.hypot(a,v)-o.F);l=melange(l,.08+.95*doux((z-.3)/.35),s.anneaux);e+=s.anneaux*.7*z*z;g+=s.anneaux*.4*z**5}
    L[0]=l;L[1]=g+s.bord*bosse(q-.03,.05)*.6;return e+s.bord*bosse(q-.02,.08)*.8}},
 /* ce qui touche les points un par un */
 effet(s,o,x){const t=o.t,co=s.couronne,fi=s.fissure*(1+.5*o.secousse),lu=s.lunes,q=o.d.veille%5.2-4.7,cil=x.veille*(q>0?Math.sin(Math.PI*q/.5):0),lim=1.05-1.03*cil,eclair=x.fini*Math.exp(-o.d.fini*2.1),perle=t*.9,M=[],so=this.soleil(s,o,x),fil=x.pause,serre=1-x.compacte*(.16+.12*Math.sin(o.d.compacte*2.6))
  if(lu>.01)for(let k=0;k<4;k++){const a=t*.75+k*1.5708,X=.6*Math.cos(a),Y=.5*Math.sin(a)+.12*Math.cos(a);M.push([X,Y,Math.sqrt(1-X*X-Y*Y),.27-.035*k,a*1.7+k])}
  return(X,Y,Z,g,E)=>{if(s.etoiles>.01){const n=(g*97.31)%1;if(n>.955)E.nuit=s.etoiles*Math.max(0,.35+.75*Math.sin(t*(1.2+n*40%3)+n*900))}
    const rr=Math.hypot(X,Y);E.ray*=serre;if(fil>.01){const k=X*so.x+Y*so.y+Z*so.z;if(k>0)E.bo+=fil*k*1.7}
    if((co>.01||eclair>.01)&&rr>.84){const f=Math.atan2(Y,X),b=(rr-.84)/.16,fl=Math.max(0,.3+.42*Math.sin(3*f+t*.8)+.34*Math.sin(7*f-t*1.5)+.24*Math.sin(13*f+t*2.6));let p=(f-perle)%T2;if(p>Math.PI)p-=T2;if(p<-Math.PI)p+=T2;const pe=Math.exp(-p*p/.02)
      E.h+=co*b*b*(.03+.3*fl*((g*31.7)%1)+.05*pe);E.bo+=co*b*(.28+.5*fl+1.1*pe)+eclair*b*1.2}
    if(fi>.01){const j=.5*X+.13*Math.sin(X*7+1)+.06*Math.sin(X*19),k=Y-j,a=Math.sign(k)*fi*.055*doux(1.2-rr*.5);E.dx-=a*.45;E.dy+=a;E.bo+=s.fissure*Math.exp(-k*k/.0016)*(.55+.45*Math.sin(t*23+X*9))}
    for(const m of M){const a=X-m[0],b=Y-m[1],c=Math.acos(borne(X*m[0]+Y*m[1]+Z*m[2],-1,1))/m[3];if(c<1.25&&Z>0){if(c<1){const l=(a*Math.cos(m[4])+b*Math.sin(m[4]))/m[3];E.noir*=1-lu;E.h+=lu*.06*Math.sqrt(1-c*c);E.bo+=lu*(l>-.1?.62:.02)}else E.noir*=1-.8*lu}}
    if(cil>.01){const k=Math.abs(Y)-lim;if(k>0)E.noir*=1-doux(k/.06);E.bo+=cil*.8*Math.exp(-k*k/.0009)}}},
 tetes(s,o,k){const c=CRATERES[(k*3+Math.floor(o.t*.45+k*.31))%CRATERES.length],f=o.t*(k%2?2.2:-1.8)+k;return[c[0]+Math.cos(f)*c[2],c[1]+Math.sin(f)*c[2],Math.sin(Math.PI*((o.t*.45+k*.31)%1))]}}

/* ---- Lenticular : des lames parallèles, une loupe qui les écarte ---- */
const lenticular={etats:etats({nb:2.2,onde:.6,loupe:0,glisse:0},{
  veille:{nb:1.5,flux:.7,onde:.8,creux:.45},ecoute:{nb:2.8,flux:2.2,onde:1.6,creux:.35},reflexion:{nb:2.2,flux:2,onde:1.1,tourne:.22},cherche:{nb:3,flux:.8,onde:.1,loupe:.72,creux:.95},
  outil:{nb:2.3,flux:5,onde:0,tourne:2,creux:1.15},navigue:{nb:1.5,flux:.6,creux:.28},equipe:{nb:1.8,flux:1.2,creux:.38},compacte:{nb:3.8,flux:4,onde:.2,creux:.85},
  accord:{nb:1.9,onde:0,creux:1},parole:{nb:2.2,flux:4,onde:1.4,creux:.35},fini:{nb:.6,onde:.2,creux:.1},pause:{nb:2.2,onde:1,creux:.85},erreur:{nb:2.3,flux:.9,onde:0,glisse:1},reessaie:{nb:2.2,onde:.4}}),
 repos:Math.PI/2,
 champ(s,o,x){const a=o.A+1.35,ca=Math.cos(a),sa=Math.sin(a),w=s.nb*T2,on=.13*s.onde*(1+1.6*x.v*(x.parole+x.ecoute))
  return(u,v,r)=>{let q=u*ca+v*sa;const l=v*ca-u*sa;if(s.loupe>.01)q*=1-s.loupe*Math.exp(-r*r/.16);if(s.glisse>.01)q+=s.glisse*(alea(Math.floor(l*2.6+7)+Math.floor(o.t*2.2)*.13)-.5)*.5
    const c=.5+.5*Math.cos(w*(q+on*Math.sin(l*3.2+o.t*1.3))-o.F+x.accord*x.bat*1.5);return c*c}},
 tetes(s,o,k){const a=o.A+1.35,q=(Math.round((k-2.5)*.8)*T2+o.F%T2)/(s.nb*T2),l=((k*.41+o.t*(k%2?.32:-.27))%1+1)%1*1.7-.85;return[Math.cos(a)*q-Math.sin(a)*l,Math.sin(a)*q+Math.cos(a)*l,1-Math.abs(l)]}}

/* ---- Lissajous : un stylo trace une courbe ; chaque état a son rapport de fréquences ---- */
const lissajous={trace:true,accent:.62,etats:etats({a:1,b:1,ampli:.76,cale:0,cible:1.5708,trainee:0,plume:2,bruit:0,vibre:0},{
  veille:{tourne:.55,creux:.55,trainee:.5,plume:1.2},ecoute:{cale:1,vibre:1,ampli:.68,creux:.7},reflexion:{a:3,b:2,tourne:.6,trainee:.55,plume:2.2},cherche:{a:1,b:2,ampli:.46,tourne:1.8,creux:.9},
  outil:{a:5,b:4,tourne:.75,trainee:.68,plume:3.4,creux:1.15},navigue:{ampli:.98,cale:1,creux:.3},equipe:{a:2,b:1,tourne:.6,creux:.4},compacte:{a:4,b:3,ampli:.5,tourne:2,creux:.9},
  accord:{cale:1,cible:.35,creux:1.1},parole:{cale:1,vibre:1,ampli:.62,creux:.75},fini:{cale:1,ampli:1.35,creux:.7},pause:{a:3,b:2,creux:.9},erreur:{a:3,b:2,bruit:1,tourne:.3,creux:.9},reessaie:{a:3,b:2,trainee:1,plume:0,cale:0,creux:1.1}}),
 point(s,o,x,q){const d=o.A+x.accord*(Math.sin(o.d.accord*2.73)*.5+x.bat*.35),k=s.ampli*(1+s.vibre*x.v*.26*Math.sin(13*q-o.t*7)),g=s.bruit*.11;return[k*Math.sin(s.a*q+d)+g*(alea(Math.floor(q*7)+Math.floor(o.t*9)*.31)-.5),k*Math.sin(s.b*q)+g*(alea(Math.floor(q*7)+50+Math.floor(o.t*9)*.17)-.5)]},
 tetes(s,o,k,x){const[a,b]=this.point(s,o,x,o.F+k*T2/6);return[a,b,1]}}

/* ---- Offset : une trame de bosses rondes ; une rangée sur deux se décale ---- */
const offset={accent:.3,etats:etats({pas:.36,dec:1,glisse:0,onde:.6,sens:4.5,loupe:0,casse:0,plein:0},{
  veille:{pas:.4,flux:1,onde:.7,creux:.5},ecoute:{pas:.32,flux:-3.4,sens:6,onde:.8,creux:.4},reflexion:{flux:2.4,onde:.9},cherche:{pas:.3,loupe:1,onde:0,creux:1},
  outil:{pas:.36,glisse:.62,onde:.25,flux:2,creux:1.15},navigue:{pas:.4,flux:.8,creux:.3},equipe:{flux:1.5,creux:.4},compacte:{pas:.26,flux:-4,onde:.5,creux:.9},
  accord:{pas:.42,dec:1,onde:0,creux:1.1},parole:{pas:.34,flux:5,sens:6,onde:.9,creux:.4},fini:{plein:1,onde:0,creux:.15},pause:{onde:.8,creux:.9},erreur:{casse:1,onde:.2,flux:1},reessaie:{onde:.5}}),
 champ(s,o,x){const h=s.pas*.87,ca=.924,sa=.383,dec=s.dec*(1-x.accord*borne(x.bat*1.3,0,1)),gl=o.G
  return(u,v,r)=>{const a=u*ca+v*sa,b=v*ca-u*sa,j=Math.round(b/h),p=j&1;let q=a-s.pas*.5*dec*p-(p?gl:-gl);if(s.casse>.01)q+=s.casse*(alea(j+Math.floor(o.t*2.4)*.7)-.5)*.5
    q-=Math.round(q/s.pas)*s.pas;const d=Math.hypot(q,b-j*h);let t=.62+s.onde*.45*Math.cos(s.sens*r-o.F);if(s.loupe>.01)t=melange(t,.35+.95*Math.exp(-r*r/.12),s.loupe);const k=s.pas*(.1+.36*t);return melange(borne(t+.25,0,1.1)*doux((k-d)/(s.pas*.34)+.5),.8,s.plein)}},
 tetes(s,o,k){const n=Math.floor(o.t*1.3+k*.37),f=doux(((o.t*1.3+k*.37)%1)*1.6),c=i=>[Math.cos(alea(i*7+k)*T2)*.75*Math.sqrt(alea(i*3+k*5)),Math.sin(alea(i*7+k)*T2)*.75*Math.sqrt(alea(i*3+k*5))],a=c(n),b=c(n+1);return[melange(a[0],b[0],f),melange(a[1],b[1],f),1]}}

/* ---- Vault : un cadran de coffre. Les points tournent avec leur couronne, cran par cran ----
   cran : vitesse ; echelle : taille du cadran ; aligne : encoches en haut ; coince : mécanisme bloqué ; rond, dents : engrenage ;
   radar : aiguille qui balaie ; serrure : trou de serrure ; petits : quatre petits cadrans ; porte : elle s'ouvre */
const vault={accent:.42,eclat:true,seule:true,crans:true,etats:etats({cran:0,echelle:1,aligne:0,coince:0,fente:1,rond:0,dents:0,radar:0,serrure:0,petits:0,porte:0,gradue:.6},{
  veille:{cran:.4,creux:.6},ecoute:{echelle:.94,creux:.85,gradue:1},reflexion:{cran:2.6},cherche:{cran:1.5,echelle:.9,creux:.6,radar:1,gradue:1},outil:{cran:7,creux:1.15,rond:1,dents:1,gradue:0},navigue:{echelle:.95,creux:.4,gradue:.8},equipe:{creux:1.1,petits:1,gradue:0},
  compacte:{cran:5.45,creux:1,echelle:.95},accord:{aligne:1,creux:1.1,serrure:1,gradue:.3},parole:{echelle:.95,creux:.7,gradue:.4},fini:{porte:1,creux:.8,gradue:0},pause:{creux:.95},erreur:{coince:1,gradue:.8},reessaie:{creux:1.1,gradue:1}}),
 /* la combinaison : en réflexion, une couronne après l'autre trouve son chiffre, puis tout se relâche */
 trouve(o,x,k){const c=o.d.reflexion%6.4;return x.reflexion*doux((c-1.2-1.35*k)/.3)*(1-doux((c-5.5)/.25))},
 angles(s,o,x){const L=[];for(let k=0;k<3;k++){const c=(o.K-k)/3,b=Math.floor(c),f=(c-b)*3;let a=(k&1?-1:1)*1.047198*(b+(f<1?doux(f/.72):1));const m=1.5708+Math.round((a-1.5708)/T2)*T2;a=melange(a,m,borne(doux(s.aligne)+this.trouve(o,x,k),0,1));a+=s.coince*((k-1)*.42+(.05+.3*o.secousse)*Math.sin(o.t*31+k*2)*(Math.sin(o.t*3.1)>-.2))+x.accord*(x.av<0?x.av*(k+1)*.38:-x.av*(k===0?1.5708:0));L.push(a)}return L},
 /* les points suivent leur couronne */
 bandes(s,o,x){const A=this.angles(s,o,x),e=s.echelle,n=1-Math.max(s.petits,s.porte);return ro=>{const r=ro/e;return r<.14||r>.9?0:n*(r<.38?A[0]:r<.62?A[1]:A[2])}},
 champ(s,o,x){const A=this.angles(s,o,x),n=[],T=[0,1,2].map(k=>this.trouve(o,x,k));for(let k=0;k<3;k++){const c=[];for(let i=0;i<3;i++)c.push(Math.cos(A[k]+i*1.047198),Math.sin(A[k]+i*1.047198));n.push(c)}
  const ec=s.echelle*(1+x.v*.12*(x.parole+x.ecoute)-x.accord*.05*x.bat+x.accord*x.av*.1),R=[.26*ec,.5*ec,.74*ec],gros=1-Math.max(s.petits,s.porte),cle=x.accord*Math.max(0,x.av)*1.5708,cc=Math.cos(cle),sc=Math.sin(cle),lueur=(.45+.55*x.bat+.5*Math.max(0,x.av))*(1+Math.min(0,x.av)),ai=-o.t*3.2,dc=s.coince*.07
  const P=[];if(s.petits>.01)for(let k=0;k<4;k++){const a=.785+k*1.5708+o.t*.22,c=o.t*(1.1+k*.35)+k,b=Math.floor(c),z=(k&1?-1:1)*1.047198*(b+doux((c-b)/.4)),m=[.55*Math.cos(a),.55*Math.sin(a),z];for(let i=0;i<3;i++)m.push(Math.cos(z+i*1.047198),Math.sin(z+i*1.047198));P.push(m)}
  const ou=doux((o.d.fini-.3)/.75),Rp=.08+.74*ou,fuite=1-.72*doux((o.d.fini-1.3)/1.4)
  return(u,v,r,L)=>{let e=0,l=0;const f=Math.atan2(v,u)
    if(gros>.01)for(let k=0;k<3;k++){const c=n[k],a=k===1?u-dc:u,b=k===1?v+dc*.6:v;let d=0;for(let i=0;i<6;i+=2){const z=Math.abs(a*c[i]+b*c[i+1]);if(z>d)d=z}
      if(s.rond>.01)d=melange(d,r-s.dents*.034*borne(2.2*Math.cos((6+k*6)*(f-A[k])),-1,1),s.rond);const p=bosse(d-R[k],.062);if(p<.02)continue
      const co=(u*Math.cos(A[k])+v*Math.sin(A[k]))/Math.max(r,.01),g=s.fente*(1-s.rond*.6)*doux((co-.88)/.07);e=Math.max(e,p*(1-g)*gros);l+=p*g*T[k]*1.5}
    if(s.gradue>.01){const g=bosse(r-.97,.045)*doux((Math.cos(30*f)-.1)/.4);e=Math.max(e,g*s.gradue*1.2)}
    if(s.radar>.01){let d=(f-ai)%T2;if(d<0)d+=T2;l+=s.radar*(Math.exp(-d*1.5)*.5+bosse(d,.07)*.5)*doux((1-r)/.1)*doux(r/.08)}
    if(s.serrure>.01&&r<.5){const a=(u*cc+v*sc)/1.18,b=(v*cc-u*sc)/1.18,z=Math.min(Math.hypot(a,b-.05)-.1,Math.max(Math.abs(a)-(.035+(.05-b)*.2),-.2-b,b-.05));e=Math.max(e*(1-s.serrure*doux((.24-r)/.05)),0);l+=s.serrure*lueur*doux((.02-z)/.035)*.95}
    if(s.petits>.01)for(const m of P){const a=u-m[0],b=v-m[1],h=Math.hypot(a,b);if(h>.36)continue;const d=Math.max(Math.abs(a*m[3]+b*m[4]),Math.abs(a*m[5]+b*m[6]),Math.abs(a*m[7]+b*m[8])),co=(a*Math.cos(m[2])+b*Math.sin(m[2]))/Math.max(h,.01),g=doux((co-.8)/.1),p=bosse(d-.2,.05);e=Math.max(e,s.petits*p*(1-g));l+=s.petits*(p*g*.9+bosse(h,.045)*.8)}
    if(s.porte>.01){const c=n[2];let d=0;for(let i=0;i<6;i+=2){const z=Math.abs(u*c[i]+v*c[i+1]);if(z>d)d=z}e=Math.max(e,s.porte*bosse(d-Rp,.08));l+=s.porte*fuite*doux((Rp-d)/.06)*(.42+.38*Math.cos(6*f+o.t*.7))*(.35+.65*doux(r/.5))}
    L[1]=l;return e}},
 effet(s,o,x){const t=o.t,q=o.d.veille%6.5,ref=-1.5+q*1.7,vei=x.veille,co=s.coince,c=o.d.compacte%3.1,pr=x.compacte,choc=Math.floor(t*13)
  /* la presse : trois coups, puis elle relâche */
  let k=0,cp=0;for(let i=0;i<3;i++){k+=doux((c-.25-.55*i)/.14);const a=(c-.32-.55*i)/.1;cp+=Math.exp(-a*a)}const ray=1-pr*.4*(k/3)*(1-doux((c-2.25)/.35))
  return(X,Y,Z,g,E)=>{E.ray*=ray;if(vei>.01){const d=(X*.8+Y*.6-ref)/.11;E.bo+=vei*.42*Math.exp(-d*d)}
    if(pr>.01&&cp>.02){const r=Math.hypot(X,Y);if(r>.8)E.bo+=pr*cp*(r-.8)*3.2}
    if(co>.01&&Z>.2){const n=(g*131.7+choc*.3719)%1;if(n>.987)E.bo+=co*1.2;}}},
 tetes(s,o,k,x){const A=this.angles(s,o,x),i=k%3,a=A[i]+(k>2?Math.PI:0),r=[.26,.5,.74][i]*s.echelle*1.04;return[r*Math.cos(a),r*Math.sin(a),k>2?.7:1]}}
/* ---- Finale : une seule orbe, et pour chaque état le motif qui le raconte le mieux ----
   Écoute, réflexion et parole s'enchaînent souvent : réflexion et réponse partagent la trame, l'outil revient à l'orbe nue. */
const finale={veille:'orbe',ecoute:'umbra',reflexion:'offset',cherche:'portal',outil:'orbe',navigue:'orbe',equipe:'portal',compacte:'offset',accord:'portal',parole:'offset',fini:'offset',pause:'orbe',erreur:'offset',reessaie:'orbe'}
return{finale,orbe,portal,umbra,lenticular,lissajous,offset,vault,doux,battement,rebours}
})()
