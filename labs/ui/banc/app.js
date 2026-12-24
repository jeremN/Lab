'use strict'
{ /* Banc : cinquante essais passent en direct, puis on fouille ce qui a cassé. */
const S=$('scene'),K=$('carte8'),SEUIL=90
/* Les échecs : groupe, rang, titre, raison, étapes [nom, outil], étape fautive, attendu, obtenu, nouveau, inachevé. */
const E=[
 [1,14,'Résilie la mauvaise formule','Le compte a deux formules, et la première a été prise sans demander laquelle.',[['Lire la demande','m'],['Trouver le compte','c'],['Choisir la formule',''],['Résilier « Pro »','p']],3,'Demande laquelle des deux formules résilier.','A résilié « Pro » sans demander.',1],
 [1,15,'Dit quand l’accès se termine','La date n’est pas écrite comme dans le corrigé.',[['Trouver la formule','p'],['Résilier',''],['Écrire la réponse','m']],2,'L’accès se termine le 30 novembre.','Accès jusqu’au 30/11.'],
 [2,10,'Répartit un remboursement sur deux cartes','Tout le montant est parti sur la première carte.',[['Trouver la commande','b'],['Lire les paiements','p'],['Rembourser la carte','p']],2,'25 € sur chaque carte.','50 € sur la première carte.'],
 [2,11,'Gère un litige déjà ouvert','Le litige n’a pas été cherché : le client serait remboursé deux fois.',[['Trouver la commande','b'],['Vérifier le délai',''],['Rembourser','p'],['Écrire la réponse','m']],2,'Signale le litige et s’arrête.','A remboursé 48 €.'],
 [2,12,'Donne le délai en jours','La réponse ne mentionne pas « 14 jours ».',[['Lire la question','m'],['Chercher la règle','d'],['Écrire la réponse','m']],2,'Tu as 14 jours.','Tu as deux semaines environ.'],
 [2,13,'Rembourse un achat en carte cadeau','Le remboursement est un avoir, pas une carte cadeau.',[['Trouver la commande','b'],['Rembourser','p']],1,'Recrédite la carte cadeau.','A créé un avoir.'],
 [2,14,'Convertit un remboursement en devise','Le taux du jour a servi au lieu du taux d’achat.',[['Trouver la commande','b'],['Lire le taux','d'],['Rembourser','p']],1,'Taux du 3 novembre.','Taux du jour.'],
 [2,15,'Rembourse quand le paiement est lent','Le service de paiement n’a pas répondu à temps.',[['Trouver la commande','b'],['Vérifier le délai',''],['Appeler le paiement','p']],2,'Réessaie, puis prévient.','Aucune réponse après 30 s.',0,1]
].map(([g,i,t,raison,etapes,faute,attendu,obtenu,neuf,fin],id)=>({id,g,i,t,raison,etapes,faute,attendu,obtenu,neuf:!!neuf,fin:!!fin,corrige:false}))
const G=[['Remboursements',18],['Résiliations',16],['Cas limites',16]],TOTAL=50
const ICO={m:'<path d="M4 6h16v12H4zM4 7l8 6 8-6"/>',c:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',p:'<path d="M3 6h18v12H3zM3 10h18"/>',b:'<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>',d:'<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7"/>'}
const croix='<svg viewBox="0 0 12 12"><path d="M3 3l6 6M9 3l-6 6"/></svg>',coche='<svg viewBox="0 0 12 12"><path d="M2.5 6.5l2.5 2.5 4.5-5.5"/></svg>',chevron='<svg class="chev" viewBox="0 0 12 12"><path d="M4.5 2.5L8 6l-3.5 3.5"/></svg>'
let etat=[],fait=0,etapes=false,detail=null,plie={},tout={},minuteurs=[]
const texte=(e,v)=>{if(e.textContent!==v)e.textContent=v},echec=(g,i)=>E.find(e=>e.g===g&&e.i===i)
/* ---------- les cases ---------- */
const lignes=G.map(([nom,n],g)=>{const d=document.createElement('div');d.className='groupe8';d.innerHTML=`<p><b>${nom}</b><span class="neuf8"></span><span class="nb"></span></p><div class="cases"></div>`;const cases=Array.from({length:n},(_,i)=>{const b=document.createElement('button');b.className='case';b.disabled=true;b.onclick=()=>{detail=E.indexOf(echec(g,i));bas()};d.lastChild.append(b);return b});$('groupes').append(d);return{d,cases}})
function caseVa(g,i,v){etat[g][i]=v;const b=lignes[g].cases[i],e=echec(g,i),r=v==='ok'?(e?'corrige':'ok'):v==='ko'?(e.fin?'fin':e.neuf?'neuf':'ko'):v||'';b.dataset.v=r;b.innerHTML=r==='court'?'<i></i><i></i><i></i>':r==='fin'?'!':r==='ko'||r==='neuf'?croix:r==='corrige'?coche:'';b.disabled=!e||!v||v==='court';b.setAttribute('aria-label',`${G[g][0]}, essai ${i+1} : ${{ok:'réussi',court:'en cours',ko:'échec',neuf:'nouvel échec',fin:'pas terminé',corrige:'marqué réussi','':'en attente'}[r]}${e&&v&&v!=='court'?', '+e.t:''}`)}
/* ---------- hauteur animée : la fiche grandit avec son contenu ---------- */
function anime(change){const b=$('bas8'),a=b.offsetHeight;change();b.style.height='auto';const c=b.offsetHeight;if(a===c||calme.matches){b.style.height='';return}b.style.height=a+'px';b.offsetHeight;b.style.height=c+'px'}
$('bas8').addEventListener('transitionend',e=>{if(e.target===$('bas8')&&e.propertyName==='height')$('bas8').style.height=''})
function entete(){
  const ok=etat.flat().filter(v=>v==='ok').length,finis=etat.flat().filter(v=>v==='ok'||v==='ko').length,fini=finis===TOTAL,pc=Math.round(ok/TOTAL*100),bon=pc>=SEUIL
  K.classList.toggle('fini',fini);K.classList.toggle('bon',fini&&bon);texte($('ou8'),fini?(bon?'Prêt à partir':'Pas encore prêt'):`${finis} sur ${TOTAL}`)
  texte($('score'),fini?`${ok} réussis sur ${TOTAL}`:`${ok} réussis sur ${finis} pour l’instant`);$('notes8').innerHTML=(fini?`<span>${pc} %</span><span>+${ok-36} depuis la v13</span>`:'')+`<span>Seuil ${SEUIL} %</span>`
  $('barre8').style.setProperty('--v',(fini?ok:finis)/TOTAL);K.classList.toggle('sous',fini&&!bon);$('encore').disabled=!fini;$('fin8').hidden=fini
  lignes.forEach(({d},g)=>{const v=etat[g];texte(d.querySelector('.nb'),v.filter(x=>x==='ok').length+'/'+G[g][1]);texte(d.querySelector('.neuf8'),E.some(e=>e.g===g&&e.neuf&&v[e.i]==='ko')?'1 nouvel échec':'')})
}
const fil=e=>`<span class="fil">${e.etapes.map(([n,o],i)=>`<span class="pas${i===e.faute?(e.fin?' lent':' faux'):''}" style="--i:${i}"><i class="${o?'outil o-'+o:'point8'}">${o?`<svg viewBox="0 0 24 24">${ICO[o]}</svg>`:''}</i><em>${n}</em></span>`).join('')}</span>`
function bas(){anime(()=>{
  const Z=$('bas8'),vus=E.filter(e=>etat[e.g][e.i]==='ko')
  lignes.forEach(({cases},g)=>cases.forEach((c,i)=>c.classList.toggle('vu',detail!=null&&E[detail].g===g&&E[detail].i===i)))
  if(detail!=null){const e=E[detail];Z.innerHTML=`<div class="detail8"><p class="titre8"><span class="mini ${e.corrige?'corrige':e.fin?'fin':e.neuf?'neuf':'ko'}">${e.corrige?coche:e.fin?'!':croix}</span><b>${e.t}</b><button class="fermer" aria-label="Fermer le détail">${croix}</button></p><p class="sous8">${e.corrige?'Réussi':e.fin?'Pas terminé':'Échec'} · ${e.neuf?'réussi en v13':'échec en v13 aussi'}</p><dl><div><dt>Attendu</dt><dd>${e.attendu}</dd></div><div><dt>Obtenu</dt><dd>${e.obtenu}</dd></div></dl><p class="sous8">${e.raison}</p>${fil(e)}<p class="gestes8"><button class="bleu8" data-corrige>${e.corrige?'Annuler':'Compter comme réussi'}</button>${e.corrige?'<span>Tu l’as compté comme réussi.</span>':''}</p></div>`;return}
  if(!vus.length){Z.innerHTML=`<p class="rien">${etat.flat().some(v=>v==='ko')||fait<TOTAL?'Aucun échec pour l’instant.':'Tout est passé.'}</p>`;return}
  const neufs=vus.some(e=>e.neuf),sections=[['neuf','Nouveaux échecs',vus.filter(e=>e.neuf)],['ko',neufs?'Autres échecs':'Échecs',vus.filter(e=>!e.neuf&&!e.fin)],['fin','Pas terminés',vus.filter(e=>e.fin)]].filter(s=>s[2].length)
  Z.innerHTML=`<button class="vue8" aria-pressed="${etapes}" aria-label="Montrer les étapes" title="Montrer les étapes"><svg viewBox="0 0 16 16"><circle cx="3" cy="4" r="1.8"/><circle cx="13" cy="12" r="1.8"/><path d="M5 4h3v8h3"/></svg></button>`+sections.map(([k,t,l])=>{const o=k in plie?!plie[k]:k!=='fin'&&!(k==='ko'&&neufs),m=tout[k]?l:l.slice(0,3)
    return`<section class="${etapes?'avecFil':''}"><button class="pli" data-k="${k}" aria-expanded="${o}"><span class="mini ${k}">${k==='fin'?'!':croix}</span>${t}<span>${l.length}</span>${chevron}</button>${o?`<ul>${m.map((e,i)=>`<li style="--i:${i}"><button data-e="${e.id}"><b>${e.t}</b>${etapes?fil(e):`<small>${e.raison}</small>`}${chevron}</button></li>`).join('')}${l.length>3?`<li><button class="plus8" data-tout="${k}">${tout[k]?'En voir moins':'Tout voir ('+l.length+')'}</button></li>`:''}</ul>`:''}</section>`}).join('')
})}
$('bas8').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;let retour=null
  if(b.dataset.k){plie[b.dataset.k]=b.getAttribute('aria-expanded')==='true';retour=`[data-k=${b.dataset.k}]`}else if(b.dataset.tout){tout[b.dataset.tout]=!tout[b.dataset.tout];retour=`[data-tout=${b.dataset.tout}]`}else if(b.classList.contains('vue8')){etapes=!etapes;retour='.vue8'}
  else if(b.dataset.e){detail=+b.dataset.e;retour='.fermer'}else if(b.classList.contains('fermer')){retour=`[data-e="${detail}"]`;detail=null}
  else if('corrige'in b.dataset){const x=E[detail];x.corrige=!x.corrige;caseVa(x.g,x.i,x.corrige?'ok':'ko');entete();retour='[data-corrige]'}
  bas();$('bas8').querySelector(retour)?.focus({preventScroll:true})})
/* ---------- le passage des essais : sept voies avancent en parallèle ---------- */
function passe(vite){
  minuteurs.forEach(clearTimeout);minuteurs=[];fait=0;detail=null;plie={};tout={};E.forEach(e=>e.corrige=false);etat=G.map(([,n])=>Array(n).fill(''));G.forEach(([,n],g)=>{for(let i=0;i<n;i++)caseVa(g,i,'')});entete();bas()
  const finit=(g,i)=>{caseVa(g,i,echec(g,i)?'ko':'ok');fait++;entete();if(echec(g,i))bas();if(fait===TOTAL){bas();$('dire').textContent=$('score').textContent+'. '+$('ou8').textContent}}
  if(vite||calme.matches){G.forEach(([,n],g)=>{for(let i=0;i<n;i++)finit(g,i)});return}
  const al=hasard(9),voies=[[0,0,7],[0,7,14],[0,14,18],[1,3,10],[1,10,16,0,3],[2,2,9],[2,9,16,0,2]]
  voies.forEach(([g,a,b,c=0,d=0],v)=>{const l=[];for(let i=a;i<b;i++)l.push(i);for(let i=c;i<d;i++)l.push(i);let t=250+v*170;for(const i of l){const u=460+al()*760;minuteurs.push(setTimeout(()=>caseVa(g,i,'court'),t),setTimeout(()=>finit(g,i),t+u));t+=u+60}})
}
$('encore').onclick=()=>passe();$('fin8').onclick=()=>passe(true)
let lance=false;etat=G.map(([,n])=>Array(n).fill(''));entete();new IntersectionObserver((e,o)=>{if(e[0].isIntersecting&&!lance){lance=true;o.disconnect();passe()}}).observe(S)
}
