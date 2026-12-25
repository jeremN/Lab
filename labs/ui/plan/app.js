'use strict'
{ /* Plan : un agent annonce ce qu'il va faire, combien ça coûte, puis le fait. Une seule fonction, rends(), place tout d'après l'état. */
const f=(chemin,t,plus,moins)=>({chemin,t,plus,moins})
const ETAPES=[
 {ic:'lire',nom:'Lire la page des factures',plan:'9 fichiers, rien ne change',fait:'9 lus, le tableau peut rester',s:50,e:.14,j:52,rs:46,re:.13,rj:48,f:[],dit:['Lit app/factures/page.tsx','Lit lib/factures/requete.ts','Lit composants/tableau.tsx']},
 {ic:'code',nom:'Ajouter la route d’export',plan:'1 nouveau fichier, 1 modifié',fait:'Mêmes filtres que la page',s:120,e:.19,j:70,rs:112,re:.18,rj:66,f:[f('api/factures/export/route.ts','c',68,0),f('lib/factures/requete.ts','m',24,9)]},
 {ic:'grille',nom:'Changer de grille',plan:'12 fichiers et une dépendance',fait:'12 fichiers sur la nouvelle grille',s:840,e:1.84,j:672,rs:792,re:1.76,rj:641,f:[['tableau.tsx',84,112],['tableau-ligne.tsx',31,46],['tableau-tete.tsx',28,39],['tableau-cellule.tsx',19,27],['tableau-pied.tsx',12,18],['tableau-tri.ts',44,61],['pagination.tsx',22,20],['squelette.tsx',9,14],['ligne-vide.tsx',6,8]].map(([n,p,m])=>f('composants/'+n,'m',p,m)).concat(f('styles/tableau.css','m',18,72),f('package.json','m',1,0),f('tests/tableau.test.tsx','m',37,22))},
 {ic:'csv',nom:'Convertir en CSV',plan:'1 fichier, sans dépendance',fait:'Guillemets protégés',s:90,e:.14,j:52,rs:71,re:.14,rj:50,f:[f('lib/csv.ts','c',41,0)]},
 {ic:'bouton',nom:'Bouton « Exporter »',plan:'2 modifiés, près des filtres',fait:'Placé près des filtres',s:80,e:.12,j:44,rs:76,re:.11,rj:41,f:[f('composants/barre.tsx','m',18,3),f('app/factures/page.tsx','m',6,2)]},
 {ic:'essai',nom:'Tester 2 000 factures',plan:'1 nouveau fichier, 14 tests',fait:'14 tests réussis',s:150,e:.21,j:77,rs:138,re:.20,rj:73,f:[f('tests/export.test.ts','c',57,0)],dit:['','Lance 14 tests']},
 {ic:'branche',nom:'Demander la fusion',plan:'À toi de la valider',fait:'Demande n° 482 ouverte',s:40,e:.07,j:28,rs:35,re:.07,rj:25,f:[],dit:['Pousse la branche export-csv','Rédige le résumé']}]
const LUS=['app/factures/page.tsx','lib/factures/requete.ts','composants/tableau.tsx','composants/barre.tsx','lib/dates.ts','lib/monnaie.ts','api/factures/route.ts','tests/factures.test.ts','package.json'],CREDIT=5
const MODELES={moineau:[.34,.6,1.120],heron:[1,1,1],condor:[2.6,1.450,.9]},N=ETAPES.length,VUS=6
const duree=(s,court)=>{s=Math.round(s);const m=s/60|0,r=s%60;return m?r?`${m} min ${String(r).padStart(2,'0')}`:`${m} min`:`${r} s`},euro=v=>nombre(v,2)+' €',ic=n=>`<svg class="ic8" viewBox="0 0 24 24" aria-hidden="true"><use href="#p-${n}"/></svg>`
const garde=new Set(ETAPES.keys());let phase='plan',modele='heron',k=0,p=0,ouvert=false,horloge=0,vol=0
const dis=s=>$('dire').textContent=s
/* Un texte qui change s'efface et revient ; un modèle de phrase ne se refait que si sa clé change. */
const fondu=e=>calme.matches||e.animate([{opacity:0,filter:'blur(3px)'},{opacity:1,filter:'none'}],{duration:300,easing:'ease-out'})
const mot=(e,s)=>{if(e.textContent!==s){const neuf=!e.textContent;e.textContent=s;if(!neuf)fondu(e)}}
const phrase=(e,html,...n)=>{if(e.cle!==html){const neuf=!e.cle;e.cle=html;e.innerHTML=html.replace(/#/g,'<span class="n8"></span>');if(!neuf)fondu(e)}e.querySelectorAll('.n8').forEach((q,i)=>defile(q,n[i]))}
/* ---- les étapes ---- */
const L=$('liste8');ETAPES.forEach((s,i)=>{const e=s.el=document.createElement('div');e.className='etape8';e.style.setProperty('--i',i);e.innerHTML=`<span class="marque8"><i class="num8"></i><i class="case8">${ic('coche')}</i><i class="points8">${'<u></u>'.repeat(25)}</i><i class="fait8">${ic('coche')}</i><i class="moins8"></i></span>${ic(s.ic)}<span class="mots8"><b>${s.nom}</b><small></small></span><span class="prix8"><b></b><small></small></span><button role="checkbox" aria-label="${s.nom}"></button>`;L.append(e);s.b=e.querySelector('button');s.d=e.querySelector('.mots8 small');[s.t,s.c]=e.querySelectorAll('.prix8>*')
  s.b.onclick=()=>{if(garde.has(i)){if(garde.size===1){if(!calme.matches)e.animate([{translate:'0'},{translate:'-5px'},{translate:'5px'},{translate:'0'}],{duration:260});return dis('Il faut garder au moins une étape')}garde.delete(i);dis(`${s.nom} : retirée, ${duree(s.s*MODELES[modele][1])} et ${euro(s.e*MODELES[modele][0])} gagnés`)}else{garde.add(i);dis(s.nom+' : remise')}rends()}})
/* ---- les fichiers ---- */
const F=$('fichiers8'),FI=[];ETAPES.forEach((s,i)=>s.f.forEach((x,q)=>FI.push({...x,i,q})));LUS.forEach((c,q)=>FI.push({chemin:c,t:'l',i:-1,q}))
for(const x of FI){const e=x.el=document.createElement('div'),c=x.chemin.lastIndexOf('/')+1;e.className='fichier8 cache8';e.innerHTML=`${ic(x.t==='c'?'neuf':x.t==='l'?'oeil':'crayon')}<span class="chemin8"><span>${x.chemin.slice(0,c)}</span><b>${x.chemin.slice(c)}</b></span><span class="puce8"></span><span class="bout8"><span class="ou8"></span><span class="delta8"><ins></ins><del></del><i>${'<u></u>'.repeat(5)}</i></span></span>`;F.firstChild.append(e);x.p=e.querySelector('.puce8');x.o=e.querySelector('.ou8');x.a=e.querySelector('ins');x.m=e.querySelector('del');x.u=[...e.querySelectorAll('u')]}
const VERBE={c:['Créer','Crée…','Créé'],m:['Modifier','Modifie…','Modifié'],l:['À lire','Lit…','Lu']}
/* ---- tout placer ---- */
function rends(){
  const [me,ms,mj]=MODELES[modele],ordre=[...ETAPES.keys()].filter(i=>garde.has(i)),n=ordre.length,hors=[...ETAPES.keys()].filter(i=>!garde.has(i)),edite=phase==='edite',lance=!['plan','edite'].includes(phase),fini=phase==='fini',ici=lance&&!fini?ordre[k]:-1
  const rang=edite?[...ETAPES.keys()]:[...ordre,...hors],R=$('plan8');R.dataset.phase=phase
  ETAPES.forEach((s,i)=>{const e=s.el,r=rang.indexOf(i),dedans=garde.has(i),q=ordre.indexOf(i),passe=lance&&dedans&&(fini||q<k);if(e.r!==undefined&&Math.abs(e.r-r)>1){e.classList.add('vole8');clearTimeout(e.v);e.v=setTimeout(()=>e.classList.remove('vole8'),620)}e.r=r;e.style.setProperty('--r',r)
    e.dataset.m=edite?'case':!dedans?'moins':passe?'fait':i===ici?'points':'num';e.classList.toggle('hors8',!dedans);e.classList.toggle('attend8',lance&&dedans&&!passe&&i!==ici);if(dedans)e.querySelector('.num8').textContent=q+1
    s.b.setAttribute('aria-checked',dedans);s.b.tabIndex=edite?0:-1;s.b.disabled=!edite
    const na=Math.max(s.f.length,s.dit?.length||1),a=Math.min(na-1,p*na|0),x=s.f[a];mot(s.d,!dedans?`Retirée · ${duree(s.s*ms)}, ${euro(s.e*me)}`:passe?s.fait:i===ici?s.dit?.[a]||(x.t==='c'?'Écrit ':'Modifie ')+x.chemin:s.plan)
    mot(s.t,dedans?duree((passe?s.rs:s.s)*ms):'');mot(s.c,dedans?euro((passe?s.re:s.e)*me):'')})
  $('trait8').style.setProperty('--r',n);$('trait8').classList.toggle('la',!edite&&hors.length>0)
  $('vise8').style.setProperty('--r',Math.max(0,ici<0?($('vise8').r||0):k));if(ici>=0)$('vise8').r=k;$('vise8').classList.toggle('la',ici>=0)
  if(edite)phrase($('ou8'),`# étape${n>1?'s':''} sur 7`,n+'');else if(phase==='court'||phase==='pause')phrase($('ou8'),(phase==='pause'?'En pause · étape':'Étape')+' # sur '+n,k+1+'');else phrase($('ou8'),(fini?'Terminé':'Plan')+` · # étape${n>1?'s':''}`,n+'')
  /* Les totaux : une estimation avant, la dépense pendant et après. */
  const som=c=>ordre.reduce((t,i)=>t+ETAPES[i][c],0),reel=c=>ordre.reduce((t,i,q)=>t+(fini||q<k?ETAPES[i][c]:q===k?ETAPES[i][c]*p:0),0),prevu=som('e')*me,cout=lance?reel('re')*me:prevu,sec=(lance?reel('rs'):som('s'))*ms,jet=(lance?reel('rj'):som('j'))*mj,env=lance?'':'~'
  mot($('titreE8'),fini?'Coût final':lance?'Dépensé jusqu’ici':'Estimation avant départ');mot($('sousE8'),'Agent Nacre · '+(phase==='court'?'au travail':phase==='pause'?'en pause':n+' étape'+(n>1?'s':'')))
  defile($('jetons8'),env+(jet>=1000?nombre(jet/1000,2)+' M':Math.round(jet)+' k'));defile($('cout8'),env+euro(cout));defile($('temps8'),env+duree(sec))
  const trop=prevu>CREDIT&&!lance;$('budget8').classList.toggle('trop',trop);if(trop)phrase($('credit8'),'Dépasse de <b>#</b>',euro(prevu-CREDIT));else phrase($('credit8'),(lance?'Dépensé':'Prend')+' <b>#</b> sur '+euro(CREDIT),euro(cout))
  $('prevu8').style.width=Math.min(100,prevu/CREDIT*100)+'%';$('paye8').style.width=lance?Math.max(1.200,cout/CREDIT*100)+'%':'0'
  /* Les fichiers du plan, dans l'ordre des étapes. */
  let plus=0,moins=0,faits=0,cours=-1;const vus=[];for(const x of FI){const q=ordre.indexOf(x.i);if(x.i>=0&&q<0){x.hors=true;continue}x.hors=false;let av=0;if(lance)if(x.i<0)av=ordre[0]===0?(k>0||fini?1:borne(p*LUS.length-x.q,0,1)):k>0||fini?1:0;else if(fini||q<k)av=1;else if(q===k){const s=ETAPES[x.i],na=Math.max(s.f.length,s.dit?.length||1);av=borne(p*na-x.q,0,1);if(phase!=='plan'&&Math.min(na-1,p*na|0)===x.q&&av<1)av=Math.max(av,.02)}
    x.av=av;if(x.i>=0){const a=Math.round(x.plus*av),b=Math.round(x.moins*av);plus+=a;moins+=b;faits+=av>=1;if(av>0&&av<1)cours=vus.length
      const et=av>=1?2:av>0?1:0;x.el.dataset.e=et;mot(x.p,VERBE[x.t][et]);mot(x.o,'Étape '+(q+1));x.el.classList.toggle('compte8',av>0);if(av>0){defile(x.a,'+'+a);defile(x.m,'−'+b);const t=borne(Math.round(Math.sqrt(a+b)/1.600),1,5),g=a+b?Math.max(1,Math.min(t-(b?1:0),Math.round(t*a/(a+b)))):0;x.u.forEach((u,z)=>u.className=z<g?'v':z<t?'g':'')}}
    else{const et=av>=1?2:0;x.el.dataset.e=et?3:0;mot(x.p,VERBE.l[et]);mot(x.o,'')}vus.push(x)}
  const chg=vus.filter(x=>x.i>=0).length,lus=vus.filter(x=>x.i<0&&x.av>=1).length;if(cours>=0)vol=cours;else if(!lance)vol=0;const deb=ouvert?0:borne(vol-3,0,Math.max(0,chg-VUS))
  for(const x of FI){const r=x.hors?-1:vus.indexOf(x)-deb,la=!x.hors&&(ouvert||(x.i>=0&&r>=0&&r<VUS));if(la&&x.el.classList.contains('cache8')){x.el.style.transition='none';x.el.style.setProperty('--r',r+.5);x.el.offsetWidth;x.el.style.transition=''}if(la||!x.hors)x.el.style.setProperty('--r',borne(r,-1,ouvert?99:VUS));x.el.classList.toggle('cache8',!la)}
  F.classList.toggle('defile8',ouvert);F.tabIndex=ouvert?0:-1;F.firstChild.style.setProperty('--n',ouvert?vus.length:VUS)
  mot($('titreF8'),lance?'Fichiers touchés':'Fichiers du plan');if(lance)phrase($('sousF8'),`# sur ${chg} modifié${chg>1?'s':''} · <ins>#</ins> <del>#</del> · # lus`,faits+'','+'+plus,'−'+moins,lus+'');else phrase($('sousF8'),`# fichier${chg>1?'s':''} ${chg>1?'vont':'va'} changer · 9 à lire`,chg+'')
  mot($('etat8'),fini?'Terminé':phase==='pause'?'En pause':lance?'En cours':'Prévu');phrase($('autres8'),ouvert?'<b>Réduire la liste</b>':chg>VUS?`<b># autres fichiers</b>`:'<b>9 fichiers lus</b> · non modifiés',chg-VUS+'');$('plus8').setAttribute('aria-expanded',ouvert)
  /* Le pied : le temps en grand, et deux boutons qui changent de rôle. */
  const reste=Math.max(1,Math.ceil((som('s')*ms-ordre.reduce((t,i,q)=>t+(q<k?ETAPES[i].s:q===k?ETAPES[i].s*p:0),0)*ms)/60));if(phase==='court'||phase==='pause')phrase($('grand8'),'Encore # min',reste+'');else phrase($('grand8'),(fini?'':'~')+'# min',Math.max(1,Math.round(sec/60))+'')
  if(lance)phrase($('petit8'),`# dépensés · # sur ${chg} modifié${chg>1?'s':''}`,euro(cout),faits+'');else phrase($('petit8'),`Environ # · # fichier${chg>1?'s':''}`,euro(cout),chg+'')
  const role={plan:[['crayon','Modifier',0],['fleche','Lancer',1]],edite:[['coche','Terminé',1],['fleche','Lancer',1]],court:[null,['stop','Arrêter',0]],pause:[['retour','Recommencer',0],['fleche','Reprendre',1]],fini:[null,['retour','Recommencer',0]]}[phase]
  for(const[b,r]of[[$('gauche8'),role[0]],[$('droite8'),role[1]]]){b.classList.toggle('absent8',!r);b.inert=!r;if(!r)continue;const c=r.join();if(b.cle!==c){const neuf=!b.cle;b.cle=c;b.innerHTML=`<span>${ic(r[0])}${r[1]}</span>`;b.classList.toggle('noir8',!!r[2]);if(!neuf)fondu(b.firstChild)}}
  $('droite8').setAttribute('aria-disabled',edite||trop);const E=$('esc8');E.classList.toggle('la',!fini);E.setAttribute('aria-label',edite?'Terminer les modifications':phase==='court'?'Mettre en pause':phase==='pause'?'Revenir au plan':'Remettre toutes les étapes');$('fin8').classList.toggle('la',fini)
  for(const b of $('modeles8').querySelectorAll('button'))b.setAttribute('aria-disabled',lance)}
/* ---- le déroulé ---- */
const rythme=s=>borne(s.rs/62,.9,4.5)
function bat(){const o=[...ETAPES.keys()].filter(i=>garde.has(i)),s=ETAPES[o[k]];p+=.33/rythme(s);if(p>=.999){k++;p=0;if(k>=o.length){clearInterval(horloge);phase='fini';dis('Plan terminé : '+$('cout8').dataset.v);rends();dis('Plan terminé');return}dis(`Étape ${k+1} : ${ETAPES[o[k]].nom}`)}rends()}
function marche(){clearInterval(horloge);phase='court';horloge=setInterval(bat,330);rends()}
function remise(){clearInterval(horloge);phase='plan';k=0;p=0;ouvert=false;F.scrollTop=0;rends()}
const pause=()=>{clearInterval(horloge);phase='pause';rends();dis('En pause')},fige=()=>{phase='plan';rends();dis(`Plan prêt, ${garde.size} étapes`)}
$('gauche8').onclick=()=>{if(phase==='plan'){phase='edite';rends();dis('Coche les étapes à garder')}else if(phase==='edite')fige();else if(phase==='pause'){remise();dis('Retour au plan')}}
$('droite8').onclick=()=>{if($('droite8').getAttribute('aria-disabled')==='true')return dis(phase==='edite'?'Termine d’abord les modifications':'Le plan dépasse les crédits : retire une étape ou change de modèle');if(phase==='plan'){k=0;p=0;marche();dis('Étape 1 : '+ETAPES[Math.min(...garde)].nom)}else if(phase==='court')pause();else if(phase==='pause')marche();else{ETAPES.forEach((_,i)=>garde.add(i));remise();dis('Retour au plan')}}
function echappe(){if($('sources8').classList.contains('la'))return sources(false);if(phase==='edite')fige();else if(phase==='court')pause();else if(phase==='pause')remise();else if(phase==='plan'&&garde.size<N){ETAPES.forEach((_,i)=>garde.add(i));rends();dis('Toutes les étapes sont remises')}}
$('esc8').onclick=echappe;document.addEventListener('keydown',e=>{if(e.key==='Escape')echappe()})
$('plus8').onclick=()=>{ouvert=!ouvert;rends();const n=FI.filter(x=>!x.hors&&x.i>=0).length;F.scrollTo({top:ouvert?Math.min(n,VUS)*F.firstChild.children[0].offsetHeight*.6:0,behavior:calme.matches?'auto':'smooth'})}
function sources(o){$('sources8').classList.toggle('la',o);$('sources8').inert=!o;$('ouvreS8').setAttribute('aria-expanded',o)}
$('ouvreS8').onclick=()=>sources(!$('sources8').classList.contains('la'));document.addEventListener('pointerdown',e=>{if(!e.target.closest('#sources8,#ouvreS8'))sources(false)})
/* ---- les modèles ---- */
const M=$('modeles8'),glisse=()=>{const b=M.querySelector('[aria-pressed=true]'),c=$('curseur8');c.style.width=b.offsetWidth+'px';c.style.transform=`translateX(${b.offsetLeft}px)`}
M.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.getAttribute('aria-disabled')==='true')return dis('Le modèle ne change pas en cours de route');for(const o of M.querySelectorAll('button'))o.setAttribute('aria-pressed',o===b);modele=b.value;glisse();rends();dis(b.textContent.trim()+' : '+$('cout8').dataset.v)}
/* ---- la petite matrice qui réfléchit ---- */
const FORMES=['1000101010001000101010001','0000001110011100111000000','0010000100111110010000100','0010001010100010101000100'],pts=ETAPES.map(s=>[...s.el.querySelectorAll('.points8 u')]);let forme=0
setInterval(()=>{if(phase!=='court'||calme.matches)return;forme++;const c=FORMES[forme%4];for(const u of pts)u.forEach((x,i)=>x.classList.toggle('v',c[i]==='1'))},380);pts.forEach(u=>u.forEach((x,i)=>x.classList.toggle('v',FORMES[0][i]==='1')))
rends();sources(false);new ResizeObserver(glisse).observe(M)
}
