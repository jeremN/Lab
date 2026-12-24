'use strict'
{ /* Mosaïque : les mêmes grains rangés par année, du meilleur au pire, ou en moyenne. */
const ANS=36,PAR=26,n=12*ANS*PAR,v=[],r=hasard(1991),pente=[1,.1,1.2,1.9,1,.2,1.5,-.2,-.9,1.4,1.9,1.1]
for(let m=0;m<12;m++)v[m]=[...Array(ANS)].map(()=>Math.round((pente[m]+cloche(r)*3.9)*10)/10)
const moyenne=v.map(c=>c.reduce((a,b)=>a+b)/ANS)
const ordre=v.map(c=>{const o=c.map((x,i)=>i).sort((a,b)=>c[b]-c[a]),q=[];o.forEach((a,i)=>q[a]=i);return q})
const mx=Math.max(...moyenne,2)*1.05,mn=Math.min(...moyenne)*1.6
const g=new Grains($('grains'),n,1.7);let L=0,H=0,mode='annee',G=44
const couleur=x=>teinte([52,52,52],x>=0?VERT:ROUGE,borne(Math.abs(x)/8,.22,1)**.6)
const bas=()=>H-24,Ym=x=>6+(mx-x)/(mx-mn)*(bas()-6)
function pose(entree,sec){
  const w=(L-G)/12,h=(bas()-6)/ANS;let i=0
  g.taille=Math.max(1.2,Math.min(1.9,h/3.4))
  for(let m=0;m<12;m++)for(let a=0;a<ANS;a++)for(let k=0;k<PAR;k++,i++){
    const x0=G+m*w+2,ww=w-4;let x,y,c,al=1
    if(mode==='moyenne'){
      const f=(a*PAR+k)/(ANS*PAR),b=moyenne[m],cols=[26,18,13,12,9,6].find(c=>c*2.4<=ww)||6,rangs=Math.ceil(ANS*PAR/cols),q=a*PAR+k
      x=x0+(q%cols+.5)*ww/cols;y=Ym(b*((q/cols|0)+.5)/rangs);c=b>=0?VERT:ROUGE;al=.35+.65*f
    }else{
      const l=mode==='annee'?a:ordre[m][a]
      x=x0+(k%13+.5)*ww/13;y=6+l*h+h*((k/13|0)?.68:.3);c=couleur(v[m][a])
    }
    g.va(i,x,y,c,al,sec?0:m*60+g.phase[i]*50,sec?0:950,sec?0:entree?60:52)
  }
  const e=[];for(let m=0;m<12;m++)e.push([G+(m+.5)*w,H-8,INITIALES[m]+'\u200b'.repeat(m)])
  if(mode==='annee')for(let a=4;a<ANS;a+=5)e.push([G-8,6+(a+.5)*h,''+(1990+a),'d'])
  else if(mode==='tri')e.push([G-8,12,'Mieux','d'],[G-8,bas()-6,'Pire','d'])
  else for(const q of[0,1,2])e.push([G-8,Ym(q),signe(q)+' %','d'])
  mots(e);$('zero').hidden=mode!=='moyenne';$('zero').style.cssText=`top:${Ym(0)}px;left:${G}px`
}
function textes(){
  const tous=v.flat(),h=Math.round(tous.filter(x=>x>0).length/tous.length*100)+' %',max=Math.max(...tous),min=Math.min(...tous)
  const ou=x=>{const m=v.findIndex(c=>c.includes(x));return MOIS[m]+' '+(1990+v[m].indexOf(x))}
  const hausses=v.map(c=>c.filter(x=>x>0).length),f=hausses.indexOf(Math.min(...hausses)),fort=moyenne.indexOf(Math.max(...moyenne)),faible=moyenne.indexOf(Math.min(...moyenne)),moy=tous.reduce((a,b)=>a+b)/tous.length
  if(mode==='annee')dit('Croissance par an',signe((Math.exp(tous.reduce((s,x)=>s+Math.log(1+x/100),0)/ANS)-1)*100,1)+' %')
  if(mode==='tri')dit('Le mois qui monte le moins souvent',MOIS[f][0].toUpperCase()+MOIS[f].slice(1)+', '+hausses[f]+' années sur '+ANS)
  if(mode==='moyenne')dit('Un mois moyen',signe(moy,1)+' %')
  $('echelle').style.visibility=mode==='moyenne'?'hidden':''
  chiffres(mode==='moyenne'?[['Mois en hausse',h],['Le plus fort, '+MOIS[fort],signe(moyenne[fort],1)+' %'],['Le plus faible, '+MOIS[faible],signe(moyenne[faible],1)+' %'],['Écart',nombre(moyenne[fort]-moyenne[faible],1)+' pts']]
    :[['Mois en hausse',h],['Meilleur, '+ou(max),signe(max,1)+' %'],['Pire, '+ou(min),signe(min,1)+' %'],['Mois observés',nombre(tous.length)]])
}
segment($('modes'),m=>{mode=m;bulle();pose();textes()})
$('scene').addEventListener('pointermove',e=>{const[x,y]=point(e);if(x<G||y>bas()){bulle();return}
  const m=borne((x-G)/(L-G)*12|0,0,11),l=borne((y-6)/(bas()-6)*ANS|0,0,ANS-1)
  if(mode==='moyenne')return bulle(x,y,MOIS[m]+', en moyenne',signe(moyenne[m],1)+' %')
  const a=mode==='annee'?l:ordre[m].indexOf(l);bulle(x,y,MOIS[m]+' '+(1990+a),signe(v[m][a],1)+' %')})
$('scene').addEventListener('pointerleave',()=>bulle())
surTaille($('scene'),(l,h,premiere)=>{L=l;H=h;G=l<480?40:48;g.dimensionne(l,h)
  if(premiere){const q=hasard(8);for(let i=0;i<n;i++)g.pose(i,G+q()*(l-G),q()*h,q()<.6?VERT:ROUGE,0)}
  pose(premiere,!premiere);textes()})
}
