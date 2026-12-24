'use strict'
{ /* Couronne : une part de l'anneau se vide au centre et se répartit par saison. */
const PARTS=[['Halo',48,[31,22,20,27]],['Services',24,[26,25,24,25]],['Bracelets',12,[38,19,18,25]],['Écrans',9,[22,24,23,31]],['Tablettes',7,[30,23,26,21]]]
const T=['Décembre','Mars','Juin','Septembre'],COURT=['Déc.','Mars','Juin','Sept.'],MONTANT=1684
const TAU=Math.PI*2,n=13000,JEU=.016
const g=new Grains($('grains'),n,1.6),part=new Uint8Array(n),tri=new Uint8Array(n),U=new Float32Array(n),V=new Float32Array(n),coeur=new Uint8Array(n)
const debut=[];{let s=0;for(const p of PARTS){debut.push(s/100);s+=p[1]}}
{const h=hasard(3);let i=0
 PARTS.forEach((p,k)=>{const fin=k===4?n:i+Math.round(n*p[1]/100);for(;i<fin;i++){
  part[i]=k;U[i]=h();V[i]=h()<.12?1:h();coeur[i]=h()<.72?1:0
  let t=h()*100,q=0;while(q<3&&(t-=p[2][q])>0)q++;tri[i]=q}})}
let L=0,H=0,cx=0,cy=0,R=0,ouvert=-1
/* Les grains vivent en polaire : (rayon, angle). */
g.proj=(rayon,a,xy,j)=>{xy[j]=cx+Math.sin(a)*rayon;xy[j+1]=cy-Math.cos(a)*rayon}
const rTri=s=>R*.56*Math.sqrt(s/25)*.86
function pose(entree){
  for(let i=0;i<n;i++){
    const k=part[i],o=k===ouvert,larg=PARTS[k][1]/100
    const a=(debut[k]+JEU/2/2+U[i]*(larg-JEU/2))*TAU
    if(o&&coeur[i]){
      const q=tri[i],rr=rTri(PARTS[k][2][q])*Math.sqrt(V[i]),ouv=Math.PI/2-.0,marge=Math.min(.7,5/Math.max(rr,6))
      const b=q*Math.PI/2+(U[i]-.5)*(ouv-2*marge)
      g.groupe[i]=100+q
      let d=b-g.p[i*2+1];d-=Math.round(d/TAU)*TAU
      g.va(i,Math.max(rr,5),g.p[i*2+1]+d,VERT,melange(.45,1,V[i]**3),g.phase[i]*45,900,10)
      continue
    }
    g.groupe[i]=k
    const ri=ouvert<0?R*.5:R*.9,rr=Math.sqrt(melange(ri*ri,R*R,V[i]))
    let d=a-g.p[i*2+1];if(!entree)d-=Math.round(d/TAU)*TAU
    g.va(i,rr,g.p[i*2+1]+d,o?VERT:BLANC,melange(.35,1,V[i]**2),entree?a/TAU*700:g.phase[i]*40,entree?700:850,entree?6:4)
  }
  dessous();textes()
}
function dessous(){
  const c=(r,s)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s}"/>`
  let s=c(R+4,'#ffffff10')
  if(ouvert<0)s+=c(R*.5-4,'#ffffff10')
  else{s+=c(R*.86,'#ffffff12')+c(rTri(25),'#ffffff55');for(let q=0;q<4;q++){const a=q*Math.PI/2,f=(t,r)=>`${cx+Math.sin(a+t)*r} ${cy-Math.cos(a+t)*r}`;s+=`<path d="M${f(-.7,R*.1)}L${f(-.7,R*.6)}A${R*.6} ${R*.6} 0 0 1 ${f(.7,R*.6)}L${f(.7,R*.1)}Z" fill="#050505" stroke="#ffffff0c" stroke-linejoin="round"/>`}}
  $('dessous').innerHTML=s
  const m=[]
  if(ouvert<0)PARTS.forEach((p,k)=>{const a=(debut[k]+p[1]/200)*TAU,x=cx+Math.sin(a)*(R+18),y=cy-Math.cos(a)*(R+18);m.push([x,y,p[0],Math.sin(a)>.2?'g':Math.sin(a)<-.2?'d':''])})
  else COURT.forEach((t,q)=>{const a=q*Math.PI/2;m.push([cx+Math.sin(a)*R*.73,cy-Math.cos(a)*R*.73,t,PARTS[ouvert][2][q]===Math.max(...PARTS[ouvert][2])?'fort':''])})
  mots(m)
}
function textes(){
  $('remettre').disabled=ouvert<0
  if(ouvert<0)dit('Touche une part de l’anneau','Quand se vend-elle ?')
  else{const s=PARTS[ouvert][2],q=s.indexOf(Math.max(...s));dit('Quand se vend '+PARTS[ouvert][0]+' ?',s[q]+' % au trimestre de '+T[q].toLowerCase())}
  boutons.forEach((b,k)=>{b.setAttribute('aria-pressed',k===ouvert);b.style.opacity=ouvert<0||k===ouvert?1:.62})
}
function ouvre(k){ouvert=k===ouvert?-1:k;bulle();g.eclaire();pose()}
const boutons=PARTS.map((p,k)=>{const b=document.createElement('button'),s=document.createElement('span'),v=document.createElement('b')
  s.textContent=p[0];v.textContent=p[1]+' %';b.append(s,v);b.onclick=()=>ouvre(k);$('chiffres').append(b);return b})
function vise(e){
  const[x,y]=point(e),dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy),a=(Math.atan2(dx,-dy)+TAU)%TAU
  if(ouvert>=0&&d<R*.62)return{q:Math.round(a/(Math.PI/2))%4,x,y}
  if(d>R*(ouvert<0?.46:.84)&&d<R+10){let k=4;while(debut[k]*TAU>a)k--;return{k,x,y}}
  return{x,y,d}
}
let tenu=null
$('scene').addEventListener('pointerdown',e=>{const v=vise(e);if(v.k!=null)tenu=v.k})
$('scene').addEventListener('pointerup',e=>{const v=vise(e);if(tenu!=null&&(v.k===tenu||v.d<R*.5||v.q!=null))ouvre(tenu);tenu=null})
$('scene').addEventListener('pointercancel',()=>tenu=null)
$('scene').addEventListener('pointermove',e=>{
  const v=vise(e);$('scene').style.cursor=v.k!=null?'pointer':''
  if(v.q!=null){const s=PARTS[ouvert][2][v.q];bulle(v.x,v.y,'Trimestre de '+T[v.q].toLowerCase(),nombre(MONTANT*PARTS[ouvert][1]/100*s/100,1)+' M · '+s+' %');g.eclaire(q=>q===100+v.q?1.3:q>=100?.55:1)}
  else if(v.k!=null){bulle(v.x,v.y,PARTS[v.k][0],nombre(MONTANT*PARTS[v.k][1]/100,1)+' M · '+PARTS[v.k][1]+' %');g.eclaire(q=>q===v.k||q>=100?1:.55)}
  else{bulle();g.eclaire()}
})
$('scene').addEventListener('pointerleave',()=>{bulle();g.eclaire()})
$('remettre').onclick=()=>ouvre(ouvert)
surTaille($('scene'),(l,h,premiere)=>{
  L=l;H=h;cx=l/2+(l<480?16:0);cy=h/2;R=Math.min(h/2-24,l/2-(l<480?62:100));g.dimensionne(l,h)
  if(premiere){for(let i=0;i<n;i++)g.pose(i,R*.6,0);pose(true)}
  else{pose();for(let i=0;i<n;i++)g.duree[i]=0}
})
}
