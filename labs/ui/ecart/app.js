'use strict'
{ /* Écart : la poignée transforme deux courbes superposées en avance de l'une sur l'autre. */
const N=108,A=[],B=[],D=[],r=hasard(41)
let bruit=0
for(let i=0;i<N;i++){
  bruit=bruit*.8+(r()-.5)*.09
  const depart=Math.min(1,i/5)
  D[i]=depart*(.17*Math.sin(i/9.5+3.4)+.1*Math.sin(i/3.6)+bruit+.62*(i/N)**5)
  B[i]=Math.exp(1.78*i/(N-1))*(1+depart*(.09*Math.sin(i/6)+.05*Math.sin(i/2.3)))
  A[i]=B[i]*(1+D[i])
}
const lis=(f,u)=>{const x=u*(N-1),i=Math.min(N-2,x|0);return melange(f[i],f[i+1],x-i)}
const haut=Math.max(...A,...B)*1.04,dMax=Math.max(...D)*1.08,dMin=Math.min(...D)*1.2
const date=i=>MOIS[i%12]+' '+(2018+(i/12|0)),M=12
const n=11000,g=new Grains($('grains'),n,1.5),U=new Float32Array(n),V=new Float32Array(n),fond=new Uint8Array(n),fait=new Uint8Array(n)
{const h=hasard(9),poids=u=>Math.abs(lis(D,u))*lis(B,u)/2+.12
 for(let i=0;i<n;i++){fond[i]=i%9>6?1:0;do U[i]=h();while(!fond[i]&&h()>poids(U[i]));V[i]=h()<.16?1:h()}}
let L=0,H=0,k=0
const X=u=>M+u*(L-2*M),Yh=v=>H-4-(v/haut)*(H-14),Yd=v=>8+(dMax-v)/(dMax-dMin)*(H-14)
function cible(i,apres,delai,duree,courbe){
  const u=U[i],a=lis(A,u),b=lis(B,u),d=lis(D,u),c=d>=0?VERT:BLANC,v=V[i]
  if(fond[i])return apres?g.va(i,X(u),H-2,GRIS,0,delai,duree,courbe):g.va(i,X(u),melange(H-2,Yh(Math.min(a,b)),Math.sqrt(v)),GRIS,.32,delai,duree,courbe)
  g.va(i,X(u),apres?Yd(d*v):melange(Yh(Math.min(a,b)),Yh(Math.max(a,b)),v),c,melange(.4,1,v**2),delai,duree,courbe)
}
function regle(neuf,tout){
  const vieux=k;k=neuf
  for(let i=0;i<n;i++){
    const apres=k>0&&U[i]*(N-1)<=k?1:0
    if(!tout&&apres===fait[i])continue
    const loin=Math.abs(U[i]*(N-1)-vieux)
    fait[i]=apres
    tout?cible(i,apres,tout===2?U[i]*700:0,tout===2?800:0,tout===2?30:0):cible(i,apres,Math.min(loin*6,650)+g.phase[i]*18,620,26)
  }
  textes()
}
function textes(){
  const fin=k||N-1,d=D[fin];let na=0
  for(let i=1;i<=fin;i++)if(D[i]>=0)na++
  roule($('va'),nombre(A[fin],1)+'×');roule($('vb'),nombre(B[fin],1)+'×')
  const pc=Math.round(Math.abs(d)*100),t=pc?(d>0?'Norda':'Velm')+' devance de '+pc+' %':'À égalité'
  dit('Janvier 2018 à '+date(fin),t)
  $('na').textContent='Norda en tête '+nombre(na/12,1)+' ans';$('nb').textContent='Velm '+nombre((fin-na)/12,1)+' ans'
  $('part').style.setProperty('--p',na/fin*100+'%');$('remettre').disabled=!k
  $('repere').style.left=X(k/(N-1))+'px';$('repere').hidden=!k
  $('poignee').setAttribute('aria-valuetext',date(k)+', '+t)
  const m=[]
  if(k>8){m.push([M,Yd(dMax)+8,'Norda devant','g vert'],[M,H-8,'Velm devant','g fort'])
    for(const v of[0,.2,.4])m.push([M,Yd(v)-9,v?nombre(v*100)+' %':'Égalité','g'])}
  else m.push([M,14,'La même somme dans les deux, depuis janvier 2018','g'])
  mots(m)
}
surTaille($('scene'),(l,h,premiere)=>{
  L=l;H=h;g.dimensionne(l,h)
  if(premiere)for(let i=0;i<n;i++)g.pose(i,X(U[i]),H)
  mots([[...Array(9)].map((_,i)=>[X((i*12+6)/(N-1)),10,l<480?'’'+(18+i):''+(2018+i)])].flat(),$('annees'))
  regle(k,premiere?2:1)
})
$('poignee').addEventListener('input',e=>{bulle();regle(+e.target.value)})
$('remettre').onclick=()=>{$('poignee').value=0;regle(0);$('poignee').focus()}
$('scene').addEventListener('pointermove',e=>{const[x,y]=point(e),i=Math.round(borne((x-M)/(L-2*M),0,1)*(N-1)),d=D[i]
  bulle(x,y,date(i),(d>=0?'Norda':'Velm')+' +'+nombre(Math.abs(d)*100)+' %')})
$('scene').addEventListener('pointerleave',()=>bulle())
}
