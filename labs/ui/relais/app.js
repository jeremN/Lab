'use strict'
{ /* Relais : les pistes d'une équipe se fondent en une seule, puis chaque étape avance. */
const ETAPES=[['Lire le brouillon','Version 3, 6 pages, 41 chiffres',1.1],['Lire le rapport source','Trimestre clos fin novembre, 4 tableaux',1.6],['Relier chaque chiffre à sa ligne','41 chiffres sur 41 ont une source',2.4],['Recalculer les ratios','Marge, croissance et résultat par action',.9],['Comparer brouillon et rapport','40 concordent, un écart sur la marge',1.3],['Rédiger la note','Une page, un point à vérifier',.8]]
const PISTES=[['Lecture',0,.165],['Calcul',.17,.41],['Veille',.42,.58],['Pointage',.67,1]],TOTAL=ETAPES.reduce((s,e)=>s+e[2],0)
const n=2600,g=new Grains($('grains'),n,1.6),U=new Float32Array(n),V=new Float32Array(n),P=new Uint8Array(n),cache=new Uint8Array(n)
{const h=hasard(6);for(let i=0;i<n;i++){P[i]=i%3;U[i]=h();V[i]=h()}}
let L=0,H=0,phase='vue',t0=0,boucle=0,vus=-1,tete=0,arret=0
const HT=30,yP=k=>38+k*(HT+7),yC=()=>H/2+14,GA=36,xT=t=>GA+t/TOTAL*(L-GA)
const heure=s=>'09:08:'+String(1+Math.floor(s)).padStart(2,'0')
function poseVue(sec){g.taille=1.6;cache.fill(0)
  for(let i=0;i<n;i++){const p=PISTES[P[i]];g.va(i,(p[1]+U[i]*(p[2]-p[1]))*L+2,yP(P[i])+3+V[i]*(HT-6),BLANC,.5,0,sec?0:600,20)}
  pistes()}
function pistes(){
  const zoom=phase!=='vue'
  $('pistes').innerHTML||($('pistes').innerHTML=PISTES.map((p,k)=>`<div class="piste"><span></span></div>`).join(''))
  ;[...$('pistes').children].forEach((d,k)=>{const der=k===3;d.style.top=(zoom&&der?yC()-HT/2:yP(k))+'px';d.style.opacity=zoom&&!der?0:1
    d.firstChild.textContent=zoom?'':PISTES[k][0]+(der?' · maintenant':'');d.firstChild.style.left=(der?PISTES[k][1]*100:PISTES[k][2]*100)+'%'})
  mots(zoom?[1,3,5,7].map(s=>[xT(s),12,heure(s)]):[['09:00',.04],['09:04',.35],['09:08',.67],['09:12',.95]].map(([t,x])=>[x*L,12,t]))
  $('jeton').style.opacity=zoom?1:0;$('jeton').style.top=yC()-HT/2+'px'
}
function fond(){
  phase='fond';const cols=Math.ceil(n/7);g.taille=1.3
  for(let i=0;i<n;i++){const c=i/7|0;g.va(i,GA+4+(c+.5)/cols*(L-GA-8),yC()-HT/2+4+(i%7+.5)*(HT-8)/7,BLANC,.28,g.phase[i]*30+P[i]*90,850,26)}
  pistes()
}
function segments(s){
  let a=0,h='';tete=0
  for(let k=0;k<ETAPES.length;k++){const d=ETAPES[k][2],b=Math.min(s,a+d);if(b<=a)break;tete=k
    h+=`<i class="${s<a+d?'vif':''}" style="left:${xT(a)}px;width:${Math.max(2,xT(b)-xT(a)-3)}px;top:${yC()-HT/2}px"></i>`;a+=d}
  $('segments').innerHTML=h;return a-ETAPES[tete][2]
}
function etapes(finies){
  if(vus===finies)return;vus=finies
  const fin=finies===ETAPES.length,d=Math.min(finies,ETAPES.length-1),l=ETAPES.slice(Math.max(0,d-2),d+1)
  $('avancee').textContent=pluriel(finies,'étape')+' sur '+ETAPES.length
  $('etapes').innerHTML=l.map(e=>{const k=ETAPES.indexOf(e),ok=k<finies;return`<li><b class="${ok?'fait':''}">${ok?'✓':''}</b><div>${e[0]}<small>${e[1]}</small></div>${ok?`<span>${nombre(e[2],1)} s</span>`:phase==='arret'?'<span>Arrêtée</span>':'<em class="etat">En cours</em>'}</li>`}).join('')
  $('dire').textContent=fin?'Terminé':ETAPES[d][0]
}
function statut(t,c=''){$('etat').textContent=t;$('etat').className='etat '+c}
function tourne(t){
  const s=(t-t0)/1000
  if(phase==='vue'&&s>1.5)fond()
  if(phase==='fond'&&s>2.7){phase='marche';t0=t}
  if(phase==='marche'){
    const u=Math.min((t-t0)/1000,TOTAL),a=segments(u),x=xT(u);arret=u
    $('curseur').hidden=false;$('curseur').style.left=x+'px';$('curseur').style.top=yC()-HT/2-4+'px'
    const m=$('legende');m.hidden=false;m.firstChild.textContent=ETAPES[tete][0];m.style.top=yC()-HT/2-28+'px';m.style.left=borne(xT(a),0,Math.max(0,L-m.offsetWidth))+'px'
    for(let i=0;i<n;i++)if(!cache[i]&&g.t[i*2]<x){cache[i]=1;g.va(i,g.t[i*2],g.t[i*2+1],BLANC,0,0,160)}
    $('heure').textContent=heure(u);etapes(u>=TOTAL?ETAPES.length:tete)
    if(u>=TOTAL){phase='fini';statut('Terminé','ok');$('agit').textContent='Rejouer';$('curseur').hidden=m.hidden=true;return}
  }
  boucle=requestAnimationFrame(tourne)
}
function lance(){cancelAnimationFrame(boucle);phase='vue';vus=-1;arret=0;t0=performance.now();$('segments').innerHTML='';$('curseur').hidden=$('legende').hidden=true;$('heure').textContent=heure(0)
  statut('En cours');$('agit').textContent='Arrêter';$('etapes').innerHTML='';$('avancee').textContent='0 étape sur '+ETAPES.length;poseVue();boucle=requestAnimationFrame(tourne)}
$('agit').onclick=()=>{if(phase==='fini'||phase==='arret')return lance()
  cancelAnimationFrame(boucle);const f=tete;phase='arret';vus=-1;etapes(arret?f:0);statut('Arrêté','non');$('agit').textContent='Rejouer';$('curseur').hidden=$('legende').hidden=true}
surTaille($('scene'),(l,h,premiere)=>{L=l;H=h;g.dimensionne(l,h)
  if(premiere){for(let i=0;i<n;i++)g.pose(i,U[i]*l,yP(P[i])+V[i]*HT);lance()}
  else if(phase==='vue')poseVue(true)
  else{const p=phase;fond();phase=p;g.duree.fill(0);cache.fill(0);if(arret){segments(arret);for(let i=0;i<n;i++)if(g.t[i*2]<xT(arret)){cache[i]=1;g.ct[i*4+3]=0}}}})
}
