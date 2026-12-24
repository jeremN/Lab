'use strict'
{ /* Tracé : la courbe se disperse puis se reforme à la nouvelle échelle. */
const J=71,VENTE=39,cours=[],r=hasard(612)
{let x=512;for(let i=0;i<J;i++){x+=i<VENTE?cloche(r)*5.5+.7:cloche(r)*5-3.3;cours[i]=x}cours[VENTE-2]+=16;cours[VENTE]=545.2;cours[J-1]=441.6;for(let k=2;k<7;k++)cours[J-k]=[0,0,457.9,449.2,462.5,478.4,466.1][k]}
const jour=i=>{const d=new Date(2026,9,1+i);return(d.getDate()===1?'1er':d.getDate())+' '+MOIS[d.getMonth()]}
const EV=[[VENTE+4,'La Dépêche fictive','Les livraisons de Velm prennent du retard'],[VENTE+11,'Le Courrier inventé','Un concurrent dévoile une offre moins chère'],[J-5,'Rapport trimestriel','Velm confirme ses prévisions annuelles'],[J-1,'La Dépêche fictive','Le marché recule, les investisseurs patientent']]
const eur=(v,d=2)=>nombre(v,d)+' €',GARDE=24000,VENDU=8000
const nl=5200,na=5200,n=nl+na,g=new Grains($('grains'),n,1.5),T=new Float32Array(n),V=new Float32Array(n)
{const h=hasard(4);for(let i=0;i<n;i++){T[i]=i<nl?(i%10<3?h()*VENTE:VENTE+h()*(J-1-VENTE)):VENTE+h()*(J-1-VENTE);V[i]=h()}}
let L=0,H=0,mode='tout',choix=EV.length-1
const G=()=>L<480?46:58,D=()=>L<480?66:78
const lis=t=>{const i=Math.min(J-2,t|0);return melange(cours[i],cours[i+1],t-i)}
const t0=()=>mode==='tout'?0:VENTE,haut=()=>mode==='tout'?Math.max(...cours)+6:553,bas=434
const X=t=>G()+(t-t0())/(J-1-t0())*(L-G()-D()),Y=v=>26+(haut()-v)/(haut()-bas)*(H-60)
function pose(sec){
  const ref=Y(cours[VENTE])
  for(let i=0;i<n;i++){
    const t=T[i],cache=t<t0(),x=X(t),y=Y(lis(t)),d=sec?0:g.phase[i]*34+(t-t0())/J*160,du=sec?0:900
    if(i<nl)g.va(i,cache?G()-6:x,(cache?Y(lis(VENTE)):y)+(V[i]-.5)*1.1,t<VENTE?GRIS:ROUGE,cache?0:t<VENTE?.85:1,d,du,30)
    else g.va(i,x,melange(ref,y,V[i]),ROUGE,.3,d,du,24)
  }
  const m=[];for(const v of[440,480,520,560])if(v<haut()+2)m.push([G()-10,Y(v),nombre(v)+' €','d'])
  if(mode==='tout')m.push([X(4),H-10,'octobre'],[X(31),H-10,'novembre'],[X(61),H-10,'décembre'])
  else for(let i=VENTE;i<J;i+=L<480?14:7)m.push([X(i),H-10,jour(i).replace('novembre','nov.').replace('décembre','déc.')])
  m.push([L-D()+12,Y(cours[J-1]),signe((cours[J-1]/cours[VENTE]-1)*100,1)+' %','g rouge'],[X(VENTE)+6,ref-13,'Vendu à '+eur(cours[VENTE]),'g'])
  mots(m)
  $('vente').style.cssText=`left:${X(VENTE)}px;top:${ref-20}px;bottom:26px`
  $('plancher').style.cssText=`left:${X(VENTE)}px;width:${L-D()-X(VENTE)}px;top:${Y(cours[J-1])}px`
  reperes.forEach((b,k)=>{const t=EV[k][0];b.style.left=X(t)+'px';b.style.top=Y(cours[t])-30-(k===2&&X(J-1)-X(t)<40?26:0)+'px'})
}
function textes(){
  const tout=mode==='tout',d=(cours[J-1]/cours[t0()]-1)*100
  $('periode').textContent=`Clôture, du ${jour(t0())} au ${jour(J-1)}`
  roule($('prix'),eur(cours[J-1]));roule($('var'),signe((cours[J-1]/cours[J-2]-1)*100,2)+' %')
  chiffres([[tout?'Depuis le 1er octobre':'Depuis la vente',signe(d,2)+' %'],['Évité sur 8 000 vendues',eur((cours[VENTE]-cours[J-1])*VENDU,0)],['24 000 encore détenues','−'+eur((cours[VENTE]-cours[J-1])*GARDE,0)]])
  $('dire').textContent=signe(d,2)+' %'
}
function nouvelle(k){choix=k;reperes.forEach((b,i)=>b.setAttribute('aria-pressed',i===k));$('info').hidden=k<0
  if(k>=0){$('source').textContent=EV[k][1]+' · '+jour(EV[k][0]);$('titre').textContent=EV[k][2]}}
const reperes=EV.map((e,k)=>{const b=document.createElement('button');b.className='repere';b.setAttribute('aria-label',jour(e[0])+' : '+e[2]);b.innerHTML=k===2?'<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6zM9 12h6M9 16h6"/></svg>':'<svg viewBox="0 0 24 24"><path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7"/></svg>'
  b.onclick=()=>nouvelle(k);$('boutons').append(b);return b})
$('ferme').onclick=()=>nouvelle(-1)
segment($('modes'),m=>{mode=m;bulle();pose();textes()})
$('scene').addEventListener('pointermove',e=>{const[x,y]=point(e);if(x<G()||x>L-D()+8||e.target.closest('.repere')){bulle();return}
  const i=Math.round(borne((x-G())/(L-G()-D()),0,1)*(J-1-t0())+t0());bulle(x,y,jour(i),eur(cours[i]))})
$('scene').addEventListener('pointerleave',()=>bulle())
nouvelle(choix)
surTaille($('scene'),(l,h,premiere)=>{L=l;H=h;g.dimensionne(l,h);if(premiere)for(let i=0;i<n;i++)g.pose(i,X(T[i]),Y(lis(T[i]))+Math.sin(g.phase[i])*40,ROUGE,0);pose(!premiere);textes()})
}
