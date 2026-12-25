'use strict'
{ /* Gorgées : une carafe en gros pixels. La surface est une corde de cent ressorts ; tout le reste (jet, canard, tourbillon) ne fait que tirer dessus. */
const W=100,H=128,X0=79,BEC=30,C=$('eau'),x=C.getContext('2d'),P=document.createElement('canvas');P.width=W;P.height=H
const p=P.getContext('2d'),im=p.createImageData(W,H),px=new Uint32Array(im.data.buffer),r=hasard(11),NB=8
const rgb=s=>{const n=parseInt(s,16);return(255<<24|(n&255)<<16|(n>>8&255)<<8|n>>16)>>>0}
const EAU=['41d6b9','24ac9c','16808a','0d5167','0a3448'].map(rgb),ECUME=rgb('effff5'),NOIR=rgb('3a1713'),CREME=rgb('f6eee4'),OMBRE=rgb('b9aca2'),ROUGE8=rgb('c4452c'),JAUNE=rgb('ffd23c'),MIEL=rgb('f0a81e'),CLAIR=rgb('b5f5df')
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16)
/* Un nuage qui se répète, calculé une fois : l'eau en lit deux copies qui glissent l'une sur l'autre. */
const N=64,nuage=new Float32Array(N*N);for(const[k,a]of[[8,.6],[16,.3],[32,.1]]){const g=Array.from({length:k*k},r),d=N/k;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i/d,v=j/d,a0=u|0,b0=v|0,s=t=>t*t*(3-2*t),fu=s(u-a0),fv=s(v-b0),q=(m,n)=>g[(n%k)*k+m%k];nuage[j*N+i]+=a*melange(melange(q(a0,b0),q(a0+1,b0),fu),melange(q(a0,b0+1),q(a0+1,b0+1),fu),fv)}}
const doux=(a,b)=>{const i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,q=(m,n)=>nuage[(n&63)*N+(m&63)];return melange(melange(q(i,j),q(i+1,j),u),melange(q(i,j+1),q(i+1,j+1),u),v)}
const h=new Float32Array(W),v=new Float32Array(W),haut=new Int16Array(W)
let n=3,V=3,vu=-1,t=0,tete=-1,queue=-1,vt=0,vq=0,ouvert=false,depuis=0,gouttes=[],bulles=[],trou=0,trouT=9,trouX=31,canard=null,avant=0,reste=0,demande=0
const surface=()=>111-9.3*V
/* ---- physique, par pas fixes ---- */
function pas(d){
  let m=0;for(let i=0;i<W;i++){const g=h[i?i-1:0],q=h[i<W-1?i+1:i];v[i]+=(900*(g+q-2*h[i])-15*h[i]-1.150*v[i])*d}
  for(let i=0;i<W;i++){h[i]+=v[i]*d;m+=h[i]}m/=W;for(let i=0;i<W;i++)h[i]-=m*.02
  const y=surface()-h[X0]
  if(ouvert&&tete<0){tete=BEC;vt=45;queue=-1}
  if(tete>=0){vt+=250*d;tete=Math.min(tete+vt*d,y+3)
    if(!ouvert&&queue<0){queue=BEC;vq=45}if(queue>=0){vq+=250*d;queue+=vq*d}
    if(tete>=y){for(let i=-3;i<4;i++)v[borne(X0+i,0,W-1)]-=(520-Math.abs(i)*90)*d*(1+.5*Math.sin(t*31));if(r()<d*75)gouttes.push({x:X0+(r()-.5)*5,y:y-1,vx:(r()-.5)*46,vy:-28-r()*48});if(r()<d*70)bulles.push({x:X0+(r()-.5)*9,y:y+4,vy:26+r()*34,vie:.5+r()*.5})
      if(V<n)V=Math.min(n,V+d/.62)}
    if(queue>=y)tete=queue=-1}
  else if(V<n&&!ouvert)V=Math.min(n,V+d/.62)
  if(ouvert&&t-depuis>.4&&n-V<=.62)ouvert=false
  trouT+=d;const e=trouT<.28?trouT/.28:trouT<.62?1:Math.max(0,1-(trouT-.62)/.34);trou=e*e*(3-2*e)
  if(V>n){V=Math.max(n,V-d/.75);if(V===n)for(let i=-6;i<7;i++)v[borne(trouX+i,0,W-1)]+=70-Math.abs(i)*9}
  for(const g of gouttes){g.vy+=170*d;g.x+=g.vx*d;g.y+=g.vy*d}gouttes=gouttes.filter(g=>g.x>0&&g.x<W&&(g.vy<0||g.y<surface()-h[g.x|0]))
  for(const b of bulles){b.y+=b.vy*d;b.vie-=d}bulles=bulles.filter(b=>b.vie>0)
  if(n>=NB&&V>=NB&&!canard)canard={x:27,y:-10,vy:0,pose:false}
  if(canard){const c=canard;if(n<NB){c.part=true}
    if(c.part){c.vy-=190*d;c.y+=c.vy*d;c.x+=9*d;if(c.y<-14)canard=null}
    else{const s=surface()-h[borne(Math.round(c.x),0,W-1)]+2,sous=c.y-s;c.vy+=(sous>0?-sous*95-c.vy*5:150)*d
      if(sous>0&&!c.pose){c.pose=true;eclabousse(c.x,Math.min(1,c.vy/70))}if(sous<-3)c.pose=false
      c.y+=c.vy*d;const i=borne(Math.round(c.x),3,W-4);c.x=borne(c.x+((h[i-3]-h[i+3])*.9+3*Math.sin(t*.5))*d,20,62)}}
}
function eclabousse(X,f){const y=surface();for(let i=-7;i<8;i++){const k=Math.round(X)+i;if(k>=0&&k<W)v[k]-=f*(95-Math.abs(i)*12)}for(let i=0;i<14*f;i++)gouttes.push({x:X+(r()-.5)*8,y:y-2,vx:(r()-.5)*50,vy:-30-r()*45*f})}
/* ---- dessin ---- */
const met=(X,Y,c)=>{X|=0;Y|=0;if(X>=0&&X<W&&Y>=0&&Y<H)px[Y*W+X]=c},bloc=(X,Y,l,k,c)=>{for(let j=0;j<k;j++)for(let i=0;i<l;i++)met(X+i,Y+j,c)}
const CANARD=['......JJJJ...','.....JJJJJJ..','.....JJJJNJ..','.....JJJJJJOO','J.....JJJJJO.','JJ...JJJJJJ..','JJJJJJJJJJJJ.','JJJMMMMJJJJJ.','.JJJMMMMJJJ..','..JJJJJJJJJ..','...MMMMMMM...']
function dessine(){
  px.fill(0);const s=surface();for(let i=0;i<W;i++)haut[i]=Math.round(s-h[i]+trou*46*Math.exp(-Math.abs(i-trouX)/4.6)*(.94+.06*Math.sin(i*2+t*20)))
  const a=t*2.2|0,b=t*1.300|0
  for(let i=0;i<W;i++){const o=haut[i],bord=Math.max(o,Math.min(o+60,haut[i?i-1:0]-1,H),Math.min(haut[i<W-1?i+1:i]-1,H))
    for(let y=Math.max(0,o);y<H;y++){const d=y-o
      if(y<=bord){px[y*W+i]=ECUME;continue}
      let q=d/27+(doux((i+a)*.62,(y+b)*.62)+doux(i*1.300+b+20,y*1.300-a)*.3-.66)*4.8+.3
      if(trou>.02){const k=Math.abs(i-trouX);if(k<6)q-=trou*(6-k)*.55}
      if(tete>=0){const k=Math.abs(i-X0);if(k<9&&d<34)q-=(9-k)*.12*(1-d/34)}
      const k=borne(Math.floor(q+BAYER[(y&3)*4+(i&3)]),0,4);px[y*W+i]=EAU[k]}}
  for(let k=0;k<34;k++){const X=(k*37+11)%W,Y=(k*53+t*(1+k%3))%H|0;if(Y>haut[X]+4&&Math.sin(t*1.400+k*2.100)>.25)met(X,Y,CLAIR)}
  for(const u of bulles)if(u.y>haut[borne(u.x|0,0,W-1)])met(u.x,u.y,u.vie>.3?ECUME:CLAIR)
  for(let k=0;k<NB;k++){const Y=101-Math.round(k*9.4),plein=k<=Math.round(V)&&k>=Math.round(V)||k<Math.round(V);for(let j=0;j<6;j++)for(let i=0;i<6;i++){const bord=i===0||i===5||j===5,X=4+i,y=Y+j,dans=y>=haut[X];if(bord)met(X,y,dans?ECUME:ROUGE8);else if(plein&&j>0&&!dans)met(X,y,ROUGE8)}}
  if(tete>=0){const o=Math.max(BEC,queue);for(let y=o;y<tete;y++){const k=(y*7+(t*60|0)*3)%11,g=(y+(t*24|0))%13===0?1:0;met(X0-1+g,y,k<8?ECUME:CLAIR);met(X0+g,y,k%3?EAU[0]:CLAIR);if(k>3)met(X0+1+g,y,k%2?ECUME:EAU[0])}}
  bloc(75,20,25,7,NOIR);bloc(75,20,7,10,NOIR);bloc(76,21,24,3,CREME);bloc(76,24,24,2,OMBRE);bloc(76,24,5,5,CREME);bloc(79,25,2,4,OMBRE)
  const M=ouvert?90:86;bloc(M,14,2,6,NOIR);bloc(M,14,5,2,NOIR);bloc(M,13,5,1,ROUGE8)
  for(const g of gouttes)met(g.x,g.y,ECUME)
  if(canard)CANARD.forEach((l,j)=>{for(let i=0;i<l.length;i++)if(l[i]!=='.')met(Math.round(canard.x)-6+i,Math.round(canard.y)-9+j,{J:JAUNE,M:MIEL,N:NOIR,O:rgb('f2682a')}[l[i]])})
  p.putImageData(im,0,0);const k=C.width/W;x.clearRect(0,0,C.width,C.height);x.imageSmoothingEnabled=false;x.drawImage(P,0,0,C.width,C.height)
  /* Le chiffre est dessiné deux fois : sombre dans l'air, crème dans l'eau. */
  for(const eau of[0,1]){x.save();x.beginPath();for(let i=0;i<W;i++){const y=borne(haut[i],0,H);eau?x.rect(i*k,y*k,k+.5,(H-y)*k):x.rect(i*k,0,k+.5,y*k)}x.clip();x.fillStyle=eau?'#fff1e4':'#3a1512';x.font=`500 ${43*k}px Chiffres,Didot,"Bodoni 72",serif`;x.fillText(Math.round(V),12.500*k,90*k);x.globalAlpha=eau?.72:.5;x.font=`italic 500 ${12.500*k}px Chiffres,Didot,"Bodoni 72",serif`;x.fillText('/'+NB,36*k,90*k);x.restore()}
  const q=Math.round(V);if(q!==vu){vu=q;$('reste8').textContent=q>=NB?'Huit sur huit. Bravo.':'Encore '+pluriel(NB-q,'verre')}
}
function tour(m){demande=0;const d=Math.min(.05,(m-avant)/1000);avant=m;reste+=d;while(reste>=1/120){t+=1/120;pas(1/120);reste-=1/120}dessine();demande=requestAnimationFrame(tour)}
function pose(){V=n;h.fill(0);v.fill(0);gouttes=[];bulles=[];tete=queue=-1;ouvert=false;trouT=9;trou=0;canard=n>=NB?{x:36,y:surface()+2,vy:0,pose:true}:null;dessine()}
const annonce=()=>{$('dire').textContent=n+' verre'+(n>1?'s':'')+' sur '+NB;$('verre').setAttribute('aria-disabled',n>=NB);$('retire').setAttribute('aria-disabled',n<=0)}
function ajoute(){if(n>=NB){if(canard?.pose&&!calme.matches){canard.vy=-62;canard.pose=false}$('dire').textContent='Les huit verres sont bus';return}n++;annonce();if(calme.matches)return pose();ouvert=true;depuis=t}
function retire(){if(!n)return;n--;annonce();if(calme.matches)return pose();ouvert=false;trouX=canard?Math.round(borne(canard.x,24,44)):31;trouT=0}
$('verre').onclick=ajoute;$('retire').onclick=retire
/* ---- toucher l'eau ---- */
const ou=e=>{const q=C.getBoundingClientRect();return[(e.clientX-q.left)/q.width*W,(e.clientY-q.top)/q.height*H]}
let der=null
C.onpointerdown=e=>{if(calme.matches)return;const[a,b]=ou(e);der=[a,b];if(canard?.pose&&Math.abs(a-canard.x)<11&&Math.abs(b-canard.y+4)<11){canard.vy=-66;canard.pose=false}else if(b>surface()-8)eclabousse(a,.8)}
C.onpointermove=e=>{if(calme.matches)return;const[a,b]=ou(e);if(der&&b>surface()-6){const f=borne((b-der[1])*3+Math.abs(a-der[0])*2.500,-26,26);for(let i=-4;i<5;i++){const k=Math.round(a)+i;if(k>=0&&k<W)v[k]-=f*(1-Math.abs(i)/5)}}der=[a,b]}
C.onpointerleave=C.onpointercancel=()=>der=null
surTaille(C,(l,k)=>{const d=Math.min(3,devicePixelRatio||1);C.width=Math.round(l*d);C.height=Math.round(k*d);dessine()})
annonce();document.fonts.load('500 40px Chiffres','8').then(()=>document.fonts.load('italic 500 40px Chiffres','8')).then(dessine,()=>{})
const allure=()=>{cancelAnimationFrame(demande);if(calme.matches)pose();else{avant=performance.now();demande=requestAnimationFrame(tour)}};calme.addEventListener('change',allure);allure()
}
