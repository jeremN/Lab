'use strict'
{ /* Fournil : cinq cadrans faits des mêmes points. Rien n'est dessiné deux fois : chaque point connaît sa couleur à atteindre et y va à son rythme. */
const COUL=[[236,227,213],[42,28,23],[217,117,47],[163,138,131],[222,201,181],[150,140,133]],NOIR=1,FEU=2,ROSE=3,PALE=4,GRIS=5
const CH={0:'01110100011001110101110011000101110',1:'010110010010010010111',2:'01110100010000100110010001000011111',3:'01110100010000100110000011000101110',4:'00010001100101010010111110001000010',5:'11111100001111000001000011000101110',6:'01110100001000011110100011000101110',7:'11111000010001000100010000100001000',8:'01110100011000101110100011000101110',9:'01110100011000101111000010000101110',':':'0010100','%':'10001000110001000100010001000110001'}
const r=hasard(23),R=19
class Cadran{constructor(id,cols){this.c=$(id);this.x=this.c.getContext('2d');this.n=cols;const k=cols*R;this.but=new Uint8Array(k);this.co=new Float32Array(k*3).map((_,i)=>COUL[0][i%3]);this.vit=new Float32Array(k).map(()=>5+r()*16);this.att=new Float32Array(k);this.pt=null;this.onde=9;this.fixe=document.createElement('canvas')
    surTaille(this.c,l=>{const d=Math.min(3,devicePixelRatio||1);this.c.width=this.fixe.width=Math.round(l*d);this.c.height=this.fixe.height=Math.round(l*d*R/cols);this.p=this.c.width/cols;const x=this.fixe.getContext('2d');x.fillStyle='#ece3d5';x.beginPath();for(let i=0;i<k;i++){const X=(i%cols+.5)*this.p,Y=((i/cols|0)+.5)*this.p;x.moveTo(X+this.p*.26,Y);x.arc(X,Y,this.p*.26,0,7)}x.fill();this.dessine(0)})
    const b=this.c.closest('section');b.addEventListener('pointermove',e=>this.pt=this.lieu(e));b.addEventListener('pointerleave',()=>this.pt=null);b.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')this.pt=null});b.addEventListener('pointerdown',e=>{this.pt=this.lieu(e);this.o=this.pt;this.onde=0})}
  lieu(e){const q=this.c.getBoundingClientRect(),k=this.n/q.width;return[(e.clientX-q.left)*k-.5,(e.clientY-q.top)*k-.5]}
  vide(){this.neuf=new Uint8Array(this.but.length)}
  met(x,y,c){if(x>=0&&x<this.n&&y>=0&&y<R)this.neuf[y*this.n+x]=c}
  texte(s,x=1,c=NOIR){for(const k of String(s)){const g=CH[k],l=g.length/7;for(let i=0;i<g.length;i++)if(g[i]==='1')this.met(x+i%l,i/l|0,c);x+=l+1}}
  fini(){for(let i=0;i<this.but.length;i++)if(this.but[i]!==this.neuf[i]){this.but[i]=this.neuf[i];this.att[i]=r()*.12}}
  dessine(d){const{x,p,n,co,but}=this;if(!p)return;x.clearRect(0,0,this.c.width,this.c.height);x.drawImage(this.fixe,0,0);this.onde+=d
    for(let i=0;i<but.length;i++){const j=i*3,g=COUL[but[i]];if(this.att[i]>0)this.att[i]-=d;else{const k=calme.matches?1:1-Math.exp(-this.vit[i]*d);for(let q=0;q<3;q++)co[j+q]+=(g[q]-co[j+q])*k}
      if(!but[i]&&Math.abs(co[j+2]-213)<4)continue
      let X=i%n,Y=i/n|0,s=.36;if(this.pt){const a=X-this.pt[0],b=Y-this.pt[1],q=a*a+b*b;if(q<14){const f=Math.exp(-q/3.4);s+=.17*f;X-=a*f*.14;Y-=b*f*.14}}
      if(this.onde<.8&&!calme.matches){const a=Math.hypot(X-this.o[0],Y-this.o[1])-this.onde*46;if(Math.abs(a)<3)s+=.13*(1-Math.abs(a)/3)*(1-this.onde/.8)}
      x.fillStyle=`rgb(${co[j]|0},${co[j+1]|0},${co[j+2]|0})`;x.beginPath();x.arc((X+.5)*p,(Y+.5)*p,s*p,0,7);x.fill()}}}
const A=new Cadran('c-pains',30),B=new Cadran('c-levain',30),D=new Cadran('c-four',30),E=new Cadran('c-pousse',68),F=new Cadran('c-vapeur',30),TOUS=[A,B,D,E,F]
/* ---- la matinée ---- */
let t=0,pains=131,cuits=131,prochain=5,nourri=0,porte=0,temp=233,chrono=975,fournee=3,gonfle=.2,jet=0,vapeur=64,histoT=0
const HEURES=[2,4,6,8,7,5,4,5,7],lev=[10,7.500,5.200,2.800],MAXL=[16.500,13.500,10.500,6.500],hist=new Array(30).fill(233)
const flou=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)}
function pas(d){t+=d
  if((prochain-=d)<0&&pains<180){pains++;prochain=5+r()*5}
  if(cuits<pains)cuits=Math.min(pains,cuits+d*9)
  lev.forEach((v,i)=>lev[i]=Math.min(MAXL[i],v+d*(.16-i*.025)*(nourri>0?2.500:1)));nourri=Math.max(0,nourri-d)
  if(porte>0)porte-=d;temp+=porte>0?-d*3.2:(233-temp)*d*.45
  if((histoT-=d)<0){histoT=.135;hist.shift();hist.push(temp+(r()-.5)*(porte>0?.8:2.400))}
  chrono=Math.max(0,chrono-d*8);const but=1-chrono/1080;gonfle+=(but-gonfle)*d*1.1
  jet=Math.max(0,jet-d);vapeur+=((jet>0?92:64+1.200*Math.sin(t*.4))-vapeur)*d*(jet>0?1.500:.35)}
const ecris=(id,s)=>{const e=$(id);if(e.textContent!==s)e.textContent=s}
function cible(){const n=Math.round(cuits),T=Math.round(hist[29]),V=Math.round(vapeur),s=Math.ceil(chrono),bat=t*12|0
  A.vide();A.texte(n);HEURES.forEach((h,i)=>{for(let y=0;y<h;y++)A.met(i*2+(i>>1),18-y,FEU)});for(let y=0;y<borne(Math.round((n-122)/4),1,10);y++)A.met(22,18-y,NOIR);A.fini()
  B.vide();lev.forEach((h,k)=>{const c=[FEU,NOIR,ROSE,PALE][k],x0=[1,9,16,24][k],p=h|0;for(let x=0;x<5;x++)for(let y=0;y<=p;y++)if(y<p||flou(x+k*9,bat>>2)<h-p)B.met(x0+x,18-y,c)});B.fini()
  D.vide();D.texte(T);hist.forEach((v,x)=>{const y=borne(Math.round(18-(v-217)/18*8),10,18);D.met(x,y,FEU);for(let q=y+1;q<R;q++)D.met(x,q,PALE)});D.fini()
  E.vide();E.texte(String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0'));const m=Math.ceil(s/60);for(let i=0;i<m;i++){const x=i%10*3+1,y=12+(i/10|0)*3,c=i===m-1&&s%60?bat%6<3?FEU:PALE:NOIR;for(let q=0;q<4;q++)E.met(x+q%2,y+(q>>1),c)}
  for(let x=35;x<67;x++)E.met(x,18,GRIS);const a=7+7.500*gonfle,h=3.500+6*gonfle;for(let y=0;y<11;y++)for(let x=-16;x<17;x++){const q=(x/a)**2+(y/h)**2;if(q<1){const f=Math.sin(x*.5+y*1.500+t*.55)+Math.sin(x*.21-y*.8-t*.3);E.met(51+x,17-y,q<.8&&q>.12&&f>1.250?FEU:NOIR)}}E.fini()
  F.vide();F.texte(V+'%');const force=jet>0?.86:.42;for(const[k,x0]of[[0,6],[1,15],[2,24]]){for(let i=-1;i<2;i++)F.met(x0+i,18,NOIR);for(let y=0;y<9;y++)for(let i=-2;i<3;i++){const der=Math.round(Math.sin(y*.55-t*2.200+k)*.9),v=flou(i+k*7,y-Math.floor(t*7)),d=force*(1-y/(jet>0?13:10.500))*(1-Math.abs(i)*.2);if(v<d)F.met(x0+i+der,17-y,y<3?GRIS:v<d*.4?ROSE:PALE)}}F.fini()
  ecris('p-pains',Math.round(n/1.800)+' %');ecris('s-levain',nourri>0?'nourri à l’instant':'nourri à 6 h 10');ecris('p-four',porte>0?'Ouvert':T<229?'Remonte':'Stable');$('p-four').classList.toggle('feu',porte>0);ecris('e-four','↑'+Math.round(Math.max(...hist))+' ↓'+Math.round(Math.min(...hist)))
  ecris('s-pousse','fournée '+fournee+' sur 5 · seigle');ecris('p-pousse',chrono?Math.ceil(chrono/60)+' min':'À enfourner');$('p-pousse').classList.toggle('feu',!chrono);ecris('e-vapeur',jet>0?'évents ouverts':'évents fermés');ecris('p-vapeur',jet>0?'En cours':'Croûte prise')}
/* ---- un geste par cadran ---- */
const dis=s=>$('dire').textContent=s,G={pains(){if(pains>=180)return dis('Les 180 pains sont sortis');pains=Math.min(180,pains+6);dis(pains+' pains sur 180')},levain(){lev.forEach((v,i)=>lev[i]=v*.38);nourri=8;dis('Levains nourris')},four(){porte=porte>0?0:5;dis(porte?'Porte du four ouverte':'Porte du four fermée')},
  pousse(){if(chrono){gonfle*=.35;dis('Pâte rabattue')}else{chrono=1080;gonfle=0;fournee=fournee%5+1;pains=Math.min(180,pains+12);dis('Fournée enfournée')}},vapeur(){jet=4;dis('Jet de vapeur')}}
for(const k in G)$('b-'+k).onclick=()=>{G[k]();if(calme.matches){if(k==='four')temp=porte?222:233,hist.fill(temp);gonfle=Math.max(gonfle,.15);cuits=pains;cible();TOUS.forEach(c=>c.dessine(1))}}
let avant=0,der=0,demande=0,horloge=0
function tour(m){const d=Math.min(.05,(m-avant)/1000);avant=m;pas(d);if(m-der>80){der=m;cible()}TOUS.forEach(c=>c.dessine(d));demande=requestAnimationFrame(tour)}
function allure(){cancelAnimationFrame(demande);clearInterval(horloge);for(let i=0;i<40;i++)pas(.05);cible();if(calme.matches){TOUS.forEach(c=>c.dessine(1));horloge=setInterval(()=>{for(let i=0;i<20;i++)pas(.05);cible();TOUS.forEach(c=>c.dessine(1))},1000)}else{avant=performance.now();demande=requestAnimationFrame(tour)}}
calme.addEventListener('change',allure);allure()
}
