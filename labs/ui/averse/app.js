'use strict'
{ /* Averse : chaque grain est un jour. On cadre les pires, ils se rangent dans le temps. */
const ANS=26,JOURS=ANS*252,n=JOURS,CASES=50,LIM=5,TRIM=ANS*4
const val=new Float32Array(n),caisse=new Uint8Array(n),rang=new Uint16Array(n),trim=new Uint8Array(n)
{const r=hasard(77);for(let i=0;i<n;i++){const a=i/252|0,agite=[1.3,1.2,1.5,1,.7,.65,.65,1,2.2,1.6,1.1,1.3,.8,.7,.75,.95,.8,.5,1,.8,1.9,.85,1.4,.85,.8,1][a]
  val[i]=borne(-Math.sign(r()-.53)*-Math.log(1-r()*.9999)*.72*agite+.03,-9,9);trim[i]=Math.min(TRIM-1,i/63|0)
  caisse[i]=borne(Math.floor((val[i]+LIM)/(2*LIM)*CASES),0,CASES-1)}}
const pile=new Uint16Array(CASES);for(let i=0;i<n;i++)rang[i]=pile[caisse[i]]++
const sommet=Math.max(...pile),g=new Grains($('grains'),n,2)
let L=0,H=0,larg=0,etat='pile',seuil=null,choisis=n
const base=()=>H-28,seuilDe=c=>c/CASES*2*LIM-LIM
const dedans=i=>seuil==null||(seuil<0?val[i]<seuil:val[i]>seuil)
/* Place d'un jour dans une colonne de grains serrés. */
function case_(x,w,r,parLigne,pas,bas){const l=r/parLigne|0;return[x+w*.06+(r%parLigne+.5)*(w*.88/parLigne),bas-pas*(l+.5)]}
function pose(entree,duree=700){
  larg=L/CASES
  const pl=Math.max(2,Math.floor(larg/2.9)),lignes=Math.ceil(sommet/pl),pas=Math.min(2.9,(base()-12)/lignes)
  g.taille=Math.max(1.3,Math.min(larg*.88/pl,pas)*.8)
  const range=etat==='temps',reduit=range?.33:1,compte=new Uint16Array(TRIM),wt=L/TRIM,plt=Math.max(1,Math.floor(wt/2.9))
  for(let i=0;i<n;i++){
    const ok=dedans(i)
    if(range&&ok){
      const t=trim[i],[x,y]=case_(t*wt,wt,compte[t]++,plt,Math.min(3.1,(H*.46)/(63/plt)),H*.56)
      g.va(i,x,y,ROUGE,1,t/TRIM*520+g.phase[i]*24,950,46);continue
    }
    const[x,y]=case_(caisse[i]*larg,larg,rang[i],pl,pas*reduit,base())
    g.va(i,x,y,ok&&seuil!=null?ROUGE:BLANC,seuil==null?.5:ok?1:range?.4:.17,entree?rang[i]/sommet*1300+g.phase[i]*60:0,entree?750:duree,0)
  }
  const m=[];for(const v of[-4,-2,0,2,4])m.push([(v+LIM)/(2*LIM)*L,H-10,signe(v)+' %'])
  if(range)for(let a=0;a<ANS;a+=5)m.push([Math.max(16,a/ANS*L),H*.56+16,''+(2000+a),'fort'])
  mots(m)
}
function textes(){
  let s=0,c=0;const par=new Uint16Array(ANS)
  for(let i=0;i<n;i++)if(dedans(i)){c++;s+=val[i];par[i/252|0]++}
  choisis=c;const pire=par.indexOf(Math.max(...par)),sens=seuil<0?'baissé':'monté'
  $('remettre').disabled=seuil==null
  if(etat==='temps'){const v=c/ANS;dit('Quand l’indice a-t-il '+sens+' de plus de '+nombre(Math.abs(seuil),seuil%1?1:0)+' % ?',v>=1?'Chaque année, environ '+Math.round(v)+' fois':c+' fois en '+ANS+' ans')}
  else if(seuil==null)dit('Glisse sur la pile pour cadrer ces jours-là, ou pires','Quand sont-ils arrivés ?')
  chiffres([['Jours',nombre(c)],['Fréquence',seuil==null?'Tous':c?'1 sur '+nombre(Math.round(n/c)):'Jamais'],['Moyenne',c?signe(s/c,2)+' %':'–'],seuil==null?['Années','2000–2025']:['Pire année',c?(2000+pire)+' : '+par[pire]+' j':'–']])
}
let geste=null
function cadre(x){
  const c=borne(Math.round(x/larg),1,CASES-1),v=Math.round(seuilDe(c)*10)/10
  const s=geste.gauche?Math.min(v,-.2):Math.max(v,.2);if(s===seuil)return;seuil=s
  const q=$('cadre'),px=(s+LIM)/(2*LIM)*L,pl=Math.max(2,Math.floor(larg/2.9)),hh=pile[borne(geste.gauche?c-1:c,0,CASES-1)]/pl*Math.min(2.9,(base()-12)/Math.ceil(sommet/pl))+20
  q.hidden=false;q.style.cssText+=`;left:${geste.gauche?0:px}px;width:${geste.gauche?px:L-px}px;height:${Math.min(hh,base())}px;bottom:${H-base()-3}px`
  textes();$('mesure').textContent=(s<0?'Pire que ':'Mieux que ')+signe(s,1)+' % · '+nombre(choisis)+' jours';$('mesure').classList.toggle('bord',!geste.gauche)
  pose(false,160)
}
function range(){$('cadre').hidden=true;etat='temps';bulle();pose();textes()}
const S=$('scene')
S.addEventListener('pointerdown',e=>{if(e.button||etat==='temps')return;const[x]=point(e);geste={x,gauche:x<L/2,bouge:false};S.setPointerCapture(e.pointerId)})
S.addEventListener('pointermove',e=>{
  const[x,y]=point(e)
  if(geste){if(Math.abs(x-geste.x)>5)geste.bouge=true;if(geste.bouge){bulle();cadre(x)}return}
  if(etat==='temps'&&y<H*.58){const a=borne(x/L*ANS|0,0,ANS-1);let c=0;for(let i=a*252;i<a*252+252;i++)if(dedans(i))c++;bulle(x,y,''+(2000+a),pluriel(c,'jour'));return}
  const c=borne(x/larg|0,0,CASES-1);bulle(x,y,signe(seuilDe(c),1)+' à '+signe(seuilDe(c+1),1)+' %',pluriel(pile[c],'jour'))
})
S.addEventListener('pointerup',()=>{const q=geste;geste=null;if(q?.bouge&&seuil!=null)choisis?range():remets()})
S.addEventListener('pointercancel',()=>{if(geste?.bouge)remets();geste=null})
S.addEventListener('pointerleave',()=>{if(!geste)bulle()})
function remets(){seuil=null;etat='pile';$('cadre').hidden=true;pose();textes()}
$('remettre').onclick=remets
$('raccourcis').addEventListener('click',e=>{const v=e.target.value;if(!v)return;seuil=+v;range()})
surTaille(S,(l,h,premiere)=>{L=l;H=h;g.dimensionne(l,h)
  if(premiere)for(let i=0;i<n;i++)g.pose(i,(caisse[i]+.5)/CASES*l+Math.cos(g.phase[i])*l*.05,-20-g.phase[i]*8,BLANC,.9)
  pose(premiere,0);textes()})
}
