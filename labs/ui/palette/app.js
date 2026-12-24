'use strict'
{ /* Palette : la même surface passe de la recherche au réglage, puis à l'avancement. */
const S=[['Casier','Les fichiers d’un dossier partagé','#3b82f6',4212],['Boîte à lettres','Les messages d’un dossier','#2563eb',1840],['Le Fil','Les échanges d’une équipe','#7c5cff',960],['Nuage','Un dossier et ses documents','#f97316',3105],['Pli','Les messages d’une recherche','#10b981',2210],['Boîtier','Les fichiers d’un classeur','#0ea5e9',1284],['Coffre','Les pièces d’un coffre','#ef4444',412],['Dossier local','Un dossier et ses sous-dossiers','#6b7280',780],['Carnet','Les pages d’un carnet','#eab308',356],['Agenda','Les rendez-vous d’un calendrier','#ec4899',620],['Registre','Les lignes d’un tableau','#14b8a6',5030],['Atelier','Les fiches d’un projet','#a855f7',274]]
let vue='cherche',q='',actif=0,source=null,dossier=0,rythme=1,minuteur=0
const sans=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const trouves=()=>S.filter(s=>sans(s[0]).includes(sans(q)))
const gras=t=>{const i=q?sans(t).indexOf(sans(q)):-1;return i<0?t:t.slice(0,i)+'<b>'+t.slice(i,i+q.length)+'</b>'+t.slice(i+q.length)}
const icone=s=>`<i class="icone" style="background:${s[2]}">${s[0][0]}</i>`
const touche=t=>`<kbd>${t}</kbd>`
const dossiers=()=>[['Tous les fichiers',source[3]],['Contrats',Math.round(source[3]*.3)],['Archives',Math.round(source[3]*.48)]]
function liste(){
  const l=trouves();actif=borne(actif,0,Math.max(0,l.length-1))
  $('liste').innerHTML=l.map((s,i)=>`<div class="rang" role="option" id="o${i}" data-i="${i}" aria-selected="${i===actif}">${icone(s)}<span>${gras(s[0])}</span><small>${s[1]}</small></div>`).join('')||'<p class="vide">Aucune source de ce nom</p>'
  $('nb').textContent=l.length;$('bilan').textContent=q?l.length+' sur '+S.length+' sources':S.length+' sources'
  l.length?$('champ').setAttribute('aria-activedescendant','o'+actif):$('champ').removeAttribute('aria-activedescendant')
  $('efface').hidden=!q;$('esc').hidden=!!q
  $('o'+actif)?.scrollIntoView({block:'nearest'})
}
function detail(){
  $('nomSource').innerHTML=icone(source)+'<span>Relier '+source[0]+'</span>'
  $('choix').innerHTML=dossiers().map((d,i)=>`<button class="rang" role="radio" aria-checked="${i===dossier}" tabindex="${i===dossier?0:-1}" data-i="${i}"><svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg><span>${d[0]}</span><small>${nombre(d[1])} fichiers</small><em>✓</em></button>`).join('')
  $('relier').textContent='Relier '+source[0]
}
function va(v){
  clearTimeout(minuteur);vue=v
  for(const k of['cherche','detail','avance'])$(k).hidden=k!==v
  if(v==='cherche'){liste();$('champ').focus({preventScroll:true})}
  if(v==='detail'){detail();$('choix').children[dossier].focus({preventScroll:true})}
  if(v==='avance')avance()
}
function avance(){
  const d=dossiers()[dossier],t0=performance.now(),etapes=['Connexion au compte de démonstration','Lecture de « '+d[0]+' », sans rien modifier','Classement des passages par page']
  $('suivi').innerHTML=icone(source)+'<span>Relier '+source[0]+'</span>';$('quoi').textContent=d[0];$('fini').hidden=true;$('etat').textContent='Connexion';$('etat').className='etat'
  $('retour2').focus({preventScroll:true})
  const pas=()=>{
    if(vue!=='avance')return
    const s=(performance.now()-t0)/1000,p=borne((s-.9)/2.4,0,1),e=p<1?s<.9?0:1:s<4?2:3
    $('barre').style.setProperty('--p',Math.round(p*60)/60*100+'%');$('barre').setAttribute('aria-valuenow',Math.round(p*100))
    $('lus').textContent=nombre(Math.round(p*d[1]))+' sur '+nombre(d[1])+' fichiers';$('pc').textContent=Math.round(p*100)+' %'
    if(e<3){if($('phase').textContent!==etapes[e])$('phase').textContent=etapes[e];minuteur=setTimeout(pas,50)}
    else{$('phase').textContent=nombre(d[1])+' fichiers prêts';$('etat').textContent='Reliée';$('etat').className='etat ok';$('fini').hidden=false}
  };pas()
}
const prend=i=>{const s=trouves()[i];if(s){source=s;dossier=0;va('detail')}}
$('champ').addEventListener('input',e=>{q=e.target.value.trim();actif=0;liste()})
$('champ').addEventListener('keydown',e=>{
  const d={ArrowDown:1,ArrowUp:-1}[e.key],n=trouves().length
  if(d&&n){actif=(actif+d+n)%n;liste();e.preventDefault()}
  else if(e.key==='Enter'){prend(actif);e.preventDefault()}
  else if(e.key==='Escape'&&q){q=$('champ').value='';liste()}
})
$('efface').onclick=()=>{q=$('champ').value='';actif=0;va('cherche')}
$('liste').addEventListener('pointermove',e=>{const r=e.target.closest('.rang');if(r&&+r.dataset.i!==actif){actif=+r.dataset.i;for(const o of $('liste').children)o.setAttribute('aria-selected',o===r);$('champ').setAttribute('aria-activedescendant',r.id)}})
$('liste').addEventListener('click',e=>{const r=e.target.closest('.rang');if(r)prend(+r.dataset.i)})
$('choix').addEventListener('click',e=>{const r=e.target.closest('.rang');if(r){dossier=+r.dataset.i;detail();$('choix').children[dossier].focus()}})
segment($('rythme'),v=>rythme=+v)
$('detail').addEventListener('keydown',e=>{
  const d={ArrowDown:1,ArrowUp:-1}[e.key],h={ArrowRight:1,ArrowLeft:-1}[e.key]
  if(d){dossier=(dossier+d+3)%3;detail();$('choix').children[dossier].focus();e.preventDefault()}
  if(h){$('rythme').children[borne(rythme+h,0,2)].click();e.preventDefault()}
  if(e.key==='Enter'&&e.target.closest('#choix')){va('avance');e.preventDefault()}
})
addEventListener('keydown',e=>{if(e.key==='Escape'&&vue!=='cherche'){va(vue==='avance'?'detail':'cherche');e.preventDefault()}})
$('relier').onclick=()=>va('avance');$('retour1').onclick=()=>va('cherche');$('retour2').onclick=()=>va('detail')
$('fini').onclick=()=>{q=$('champ').value='';actif=0;va('cherche')}
new ResizeObserver(()=>$('morphe').style.height=$('dedans').offsetHeight+'px').observe($('dedans'))
liste()
}
