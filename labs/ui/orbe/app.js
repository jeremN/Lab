'use strict'
{ /* Orbe : une sphère de points. Des vagues déplacent sa surface, la lumière suit, et chaque point s'allume ou s'éteint selon son propre seuil. */
const S=$('scene'),C=$('orbe'),c=C.getContext('2d'),ETATS=['reflexion','recherche','ecoute','parole','fini','erreur']
const N=9000,P=[]
/* Spirale de Fibonacci : des points à égale distance. Seule la moitié visible compte. */
for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.399963,z=Math.sin(a)*r;if(z>-.12)P.push([Math.cos(a)*r,y,z,(i*.7548777)%1])}
const unit=v=>{const n=Math.hypot(...v);return v.map(x=>x/n)}
const LUM=unit([-.62,.52,.6]),AXE=unit([.84,-.5,.16]),AXE2=unit([-.45,-.72,.5]),VOIX=unit([.1,-.35,.93])
let L=0,H=0,D=1,etat='reflexion',temps=0,avant=0,tourne=false,vu=true,taille=1,vitesse=0,secousse=0,fini=9,ondes=[]
const poids={reflexion:1,recherche:0,ecoute:0,parole:0,fini:0,erreur:0}
let rouge=0
/* Une vague : hauteur et pente à la distance d de sa crête. */
const crete=(d,l,a)=>{const e=Math.sqrt(d*d+.0012),h=a*Math.exp(-e/l);return[h,-h*d/(e*l)]}
const vagues=[]
function prepare(t){
  vagues.length=0
  const w=poids
  if(w.reflexion>.01)vagues.push([AXE,Math.sin(t*1.05)*1.12,.2,.13*w.reflexion,0])
  if(w.recherche>.01){vagues.push([AXE,Math.sin(t*1.9)*1.15,.15,.12*w.recherche,0]);vagues.push([AXE2,Math.sin(t*1.45+2)*1.15,.15,.085*w.recherche,0])}
  if(w.ecoute>.01){const f=.55+.45*Math.sin(t*2.3)*Math.sin(t*3.7+1);vagues.push([AXE2,t*5.5,17,.0105*w.ecoute*f,1]);vagues.push([VOIX,t*7,23,.0085*w.ecoute,1]);vagues.push([AXE,-t*4.2,13,.008*w.ecoute,1])}
  if(w.parole>.01){const s=Math.pow(Math.abs(Math.sin(t*3.1)*Math.sin(t*1.27+.6)),.7);vagues.push([VOIX,t*8.5,8.5,(.008+.032*s)*w.parole,1])}
  if(fini<1.6)vagues.push([VOIX,1.15-fini*1.6,.17,.15*(1-fini/1.6),0])
  if(w.erreur>.01)vagues.push([AXE,-t*9,11,(.004+.05*secousse)*w.erreur,1])
  for(const o of ondes)vagues.push([o.p,Math.cos(o.t*2.1),.1,.17*Math.exp(-o.t*1.3),0])
}
function dessine(){
  c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,L,H);prepare(temps)
  const R=Math.min(L*.36,H*.39)*taille,cx=L/2+Math.sin(temps*46)*secousse*7,cy=H/2,r=Math.max(.75,R*.0088)
  const clair=new Path2D(),sombre=new Path2D(),bord=r+.3
  for(const[x,y,z,seuil]of P){
    let h=0,gx=0,gy=0,gz=0
    for(const[a,p,l,amp,genre]of vagues){
      const s=x*a[0]+y*a[1]+z*a[2];let v,d
      if(genre){const q=s*l-p;v=Math.sin(q)*amp;d=Math.cos(q)*amp*l}else{[v,d]=crete(s-p,l,amp)}
      h+=v;gx+=d*(a[0]-x*s);gy+=d*(a[1]-y*s);gz+=d*(a[2]-z*s)
    }
    let nx=x-gx,ny=y-gy,nz=z-gz;const n=Math.hypot(nx,ny,nz);nx/=n;ny/=n;nz/=n
    if(nz<-.05)continue
    const k=R*(1+h),X=cx+x*k,Y=cy-y*k,e=nx*LUM[0]+ny*LUM[1]+nz*LUM[2],on=e*.78-.02>seuil,s=on?r:r*.94,T=on?clair:sombre
    T.moveTo(X+s,Y);T.arc(X,Y,s,0,6.2832)
  }
  c.fillStyle=`rgb(${melange(46,58,rouge)|0} ${melange(46,24,rouge)|0} ${melange(47,24,rouge)|0})`;c.fill(sombre)
  c.fillStyle=`rgb(${melange(232,222,rouge)|0} ${melange(232,88,rouge)|0} ${melange(232,82,rouge)|0})`;c.fill(clair)
}
function avance(dt){
  temps+=dt;const v=1-Math.exp(-dt*5)
  for(const e of ETATS)poids[e]+=((e===etat?1:0)-poids[e])*v
  rouge+=((etat==='erreur'?1:0)-rouge)*(1-Math.exp(-dt*9));secousse*=Math.exp(-dt*4.2);fini+=dt
  /* La taille suit un ressort, et la voix la fait respirer. */
  const but=etat==='parole'?1+.03*Math.abs(Math.sin(temps*3.1)*Math.sin(temps*1.27+.6)):etat==='erreur'?.97:1
  vitesse+=((but-taille)*170-vitesse*15)*dt;taille+=vitesse*dt
  for(const o of ondes)o.t+=dt;ondes=ondes.filter(o=>o.t<2.6)
}
function image(t){
  if(!vu||calme.matches){tourne=false;return}
  avance(Math.min(.04,(t-avant)/1000));avant=t;dessine();requestAnimationFrame(image)
}
const lance=()=>{if(!tourne&&vu&&!calme.matches){tourne=true;avant=performance.now();requestAnimationFrame(image)}}
/* Commandes : la pastille blanche glisse jusqu'à l'état choisi. */
const barre=$('etats'),pastille=$('pastille')
const place=()=>{const b=barre.querySelector('[aria-pressed=true]');pastille.style.cssText=`width:${b.offsetWidth}px;height:${b.offsetHeight}px;transform:translate(${b.offsetLeft}px,${b.offsetTop}px)`}
segment(barre,e=>{
  etat=e;place();vitesse-=.9;if(e==='fini')fini=0;if(e==='erreur')secousse=1;$('dire').textContent=barre.querySelector('[aria-pressed=true]').textContent
  if(calme.matches){for(const k of ETATS)poids[k]=+(k===e);rouge=+(e==='erreur');secousse=0;vitesse=0;fini=9;temps=.55;dessine()}
})
S.addEventListener('pointerdown',e=>{
  const[x,y]=point(e),R=Math.min(L*.36,H*.39),a=(x-L/2)/R,b=(H/2-y)/R,d=a*a+b*b;if(d>1.1)return
  if(ondes.length>4)ondes.shift();ondes.push({p:unit([a,b,Math.sqrt(Math.max(0,1-d))]),t:0});vitesse-=.35
})
new IntersectionObserver(e=>{vu=e[0].isIntersecting;lance()}).observe(S)
calme.addEventListener('change',()=>{dessine();lance()})
surTaille(S,(l,h)=>{L=l;H=h;D=Math.min(2,devicePixelRatio||1);C.width=l*D;C.height=h*D;if(!temps)temps=.55;dessine();place();lance()})
document.fonts.ready.then(place)
}
