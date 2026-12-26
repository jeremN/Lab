/* Les formes : le motif de chaque orbe, calculé image par image, et ce que chaque état en fait.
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
 champ(s,o,x){const cx=Math.cos(o.A)*s.dec,cy=Math.sin(o.A)*s.dec,ou=Math.max(0,s.ouvre-x.accord*.17*x.bat),w=s.nb*T2,ov=doux(ou/.1)
  return(u,v,r)=>{const k=Math.max(0,1-r),a=u-cx*k,b=v-cy*k,q=Math.hypot(a,b),p=q*w-o.F;let e=.5+.5*Math.cos(p);e*=e
    if(s.brise>.01){const i=Math.round(p/T2),z=Math.cos(Math.atan2(b,a)*2-alea(i)*T2-o.A*(i&1?2:-2));e*=1-s.brise*doux((z+.1)/.35)}
    return ov?melange(e,e*doux((q-ou)/.12)+1.1*bosse(q-ou,.075),ov):e}},
 tetes(s,o,k){const r=((k*.37+o.F/(s.nb*T2))%.9+.9)%.9+.1,f=k*2.4+o.t*(k%2?.8:-.8);return[r*Math.cos(f),r*Math.sin(f),Math.sin(Math.PI*r)]}}

/* ---- Umbra : une ombre ronde passe devant la lumière ; les états sont des phases de lune ---- */
const umbra={lumiere:true,etats:etats({loin:.5,rayon:.8,flou:.2,bord:.4,lampe:0,casse:0,passe:0},{
  veille:{loin:.42,rayon:.82,flou:.2,tourne:.16,creux:.35,bord:.35},ecoute:{loin:0,rayon:.42,flou:.12,bord:.8,creux:.6},reflexion:{loin:0,rayon:.72,passe:1,flux:1.25,flou:.13,bord:.7,tourne:.2,creux:.9},
  cherche:{loin:0,rayon:.46,flou:.2,lampe:1,bord:.2,creux:.5},outil:{loin:.05,rayon:.6,flou:.05,bord:1.5,tourne:2.6,creux:1},navigue:{loin:1.35,rayon:.8,creux:.3,bord:.2},equipe:{loin:.7,rayon:.9,flou:.35,tourne:.4,creux:.3,bord:.2},
  compacte:{loin:0,rayon:.78,flou:.1,bord:1,tourne:1,creux:.8},accord:{loin:1.62,rayon:1.6,flou:.08,bord:.7,creux:.8},parole:{loin:.75,rayon:.72,flou:.18,bord:.6,tourne:.35,creux:.5},
  fini:{loin:2.5,rayon:.8,bord:0,creux:.2},pause:{loin:.12,rayon:1.15,flou:.3,bord:.25,creux:.6},erreur:{loin:.1,rayon:.66,flou:.07,bord:1.1,casse:1,tourne:.25,creux:1},reessaie:{loin:0,rayon:.72,passe:1,flou:.12,bord:.9,creux:.9}}),
 champ(s,o,x){const d=s.loin+s.passe*1.75*Math.cos(o.F),ra=Math.max(.05,s.rayon+x.v*(x.ecoute*.4-x.parole*.42)-x.accord*.1*x.bat),ca=Math.cos(o.A),sa=Math.sin(o.A),cx=ca*d,cy=sa*d,cs=s.casse*(.2+.06*Math.sin(o.t*5))
  return(u,v,r,L)=>{let a=u-cx,b=v-cy;if(cs){const z=a*ca+b*sa>0?cs:-cs;a+=-sa*z;b+=ca*z}
    const q=Math.hypot(a,b)-ra,jour=doux(q/s.flou*.5+.5);L[0]=melange(.1+.9*jour,1.15-1.05*jour,s.lampe);const c=x.outil>.01?1+x.outil*.45*Math.cos(5*Math.atan2(b,a)+o.t*2):1;L[1]=s.bord*bosse(q-.03,.05)*.6*c;return s.bord*bosse(q-.02,.08)*.9}},
 tetes(s,o,k){const f=k*1.05+o.t*(k%2?.7:-.5),d=s.loin+s.passe*1.75*Math.cos(o.F);return[Math.cos(o.A)*d+Math.cos(f)*s.rayon,Math.sin(o.A)*d+Math.sin(f)*s.rayon,.9]}}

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
 point(s,o,x,q){const d=o.A+x.accord*(Math.sin(o.depuis*2.73)*.5+x.bat*.35),k=s.ampli*(1+s.vibre*x.v*.26*Math.sin(13*q-o.t*7)),g=s.bruit*.11;return[k*Math.sin(s.a*q+d)+g*(alea(Math.floor(q*7)+Math.floor(o.t*9)*.31)-.5),k*Math.sin(s.b*q)+g*(alea(Math.floor(q*7)+50+Math.floor(o.t*9)*.17)-.5)]},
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

/* ---- Vault : trois couronnes à six côtés qui tournent par crans, comme un coffre ---- */
const vault={accent:.42,etats:etats({cran:0,echelle:1,aligne:0,coince:0,fente:1},{
  veille:{cran:.45,creux:.55},ecoute:{cran:.5,echelle:.92,creux:.5},reflexion:{cran:2.4},cherche:{cran:3,echelle:.72,creux:.9},outil:{cran:7,creux:1.2},navigue:{cran:.6,creux:.3},equipe:{cran:1.2,creux:.4},
  compacte:{cran:4,echelle:.66,creux:.9},accord:{aligne:1,creux:1.15},parole:{cran:.8,echelle:.95,creux:.5},fini:{aligne:1,echelle:2.2,creux:.9},pause:{creux:.9},erreur:{coince:1},reessaie:{creux:1.1}}),
 angles(s,o){const L=[];for(let k=0;k<3;k++){const c=(o.K-k)/3,b=Math.floor(c),f=(c-b)*3;let a=(k&1?-1:1)*1.047198*(b+(f<1?doux(f/.72):1));const m=1.5708+Math.round((a-1.5708)/T2)*T2;a=melange(a,m,doux(s.aligne));a+=s.coince*((k-1)*.42+(.05+.3*o.secousse)*Math.sin(o.t*31+k*2));L.push(a)}return L},
 champ(s,o,x){const A=this.angles(s,o),n=[];for(let k=0;k<3;k++){const c=[];for(let i=0;i<3;i++)c.push(Math.cos(A[k]+i*1.047198),Math.sin(A[k]+i*1.047198));n.push(c)}const ec=s.echelle*(1+x.v*.22*(x.parole+x.ecoute)-x.accord*.09*x.bat),R=[.3*ec,.57*ec,.85*ec]
  return(u,v,r)=>{let e=0;for(let k=0;k<3;k++){const c=n[k];if(Math.abs(r-R[k]*1.08)>.24)continue;let d=0;for(let i=0;i<6;i+=2){const z=Math.abs(u*c[i]+v*c[i+1]);if(z>d)d=z}
      let h=bosse(d-R[k],.068);const co=(u*Math.cos(A[k])+v*Math.sin(A[k]))/Math.max(r,.01);h*=1-s.fente*doux((co-.86)/.08);if(h>e)e=h}return e}},
 tetes(s,o,k){const A=this.angles(s,o),i=k%3,a=A[i]+(k>2?Math.PI:0),r=[.3,.57,.85][i]*s.echelle*1.04;return[r*Math.cos(a),r*Math.sin(a),1]}}
return{orbe,portal,umbra,lenticular,lissajous,offset,vault,doux,battement,rebours}
})()
