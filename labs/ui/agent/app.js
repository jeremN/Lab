'use strict'
{ /* Agent : une orbe branchée sur un agent simulé. Chaque étape du travail change l'état, et l'état change la façon de bouger. */
const NOMS=orbe.libelles,SENS={veille:'Elle respire, t’attend, et cligne parfois.',ecoute:'Des rides rentrent vers le centre à chaque touche.',reflexion:'Le motif se creuse, et des pensées le parcourent.',cherche:'Son regard saute d’un endroit à l’autre.',outil:'La lumière fait le tour, le motif accélère.',navigue:'Un curseur en points se déplace et clique.',equipe:'Quatre comètes tournent, une par sous-agent.',compacte:'Un front la traverse et la resserre.',reessaie:'Elle rembobine, puis repart.',accord:'Deux battements, un silence : à toi de décider.',parole:'Chaque mot fait bouger la surface.',fini:'Une vague la traverse, puis elle se lisse.',pause:'Tout se fige et s’éteint à moitié.',erreur:'Elle rougit et tremble.'}
const CLES=Object.keys(orbe.orbes),lit=()=>{const k=location.hash.slice(1);return CLES.includes(k)?k:'vortex'},O=orbe($('orbe'),{nom:lit()}),J=$('journal'),B=$('etats'),F=$('saisie'),T=$('demande'),A=$('agir'),STOP={}
let jeton=0,actif=false,pause=false,courant='veille',choix=null
/* ---- une seule porte pour changer d'état ---- */
/* Vortex a ses propres gestes : son œil suit le regard, devient un trou noir, se remonte comme un ressort */
const VORTEX={reflexion:'Il s’enroule, hésite, et des pensées glissent vers son œil.',cherche:'Son œil saute d’un endroit à l’autre.',outil:'Son œil devient un trou noir, la lumière tourne autour.',accord:'Il se remonte comme un ressort et retient son souffle.',fini:'La spirale se déroule, puis s’efface.',erreur:'Ses bras se brisent.',reessaie:'Il se déroule à l’envers, puis repart.'}
const raconte=e=>$('sens').textContent=O.nom==='vortex'&&VORTEX[e]||SENS[e]
function montre(e){O.etat(e);raconte(e);document.body.dataset.etat=e;for(const b of B.children){const o=b.value===e;if(o&&b.getAttribute('aria-pressed')!=='true'){const z=B.getBoundingClientRect(),r=b.getBoundingClientRect();if(r.left<z.left||r.right>z.right)B.scrollTo({left:b.offsetLeft-B.clientWidth/2+b.offsetWidth/2,behavior:calme.matches?'auto':'smooth'})}b.setAttribute('aria-pressed',o)}}
function met(e){courant=e;if(!pause)montre(e)}
/* ---- quelle orbe porte l'agent ---- */
function porte(k,ecrit){O.nomme(k);raconte(O.nomEtat);$('nom').textContent=orbe.orbes[k].nom;if(ecrit)history.replaceState(null,'','#'+k)}
const passe=d=>{const k=CLES[(CLES.indexOf(O.nom)+d+CLES.length)%CLES.length];porte(k,true);$('dire').textContent='Orbe '+orbe.orbes[k].nom};$('avant').onclick=()=>passe(-1);$('apres').onclick=()=>passe(1);addEventListener('hashchange',()=>porte(lit()));porte(O.nom)
/* ---- le journal ---- */
const bas=()=>J.scrollTo({top:J.scrollHeight,behavior:calme.matches?'auto':'smooth'}),ajoute=(c,t='')=>{const e=document.createElement('div');e.className=c;e.textContent=t;J.append(e);bas();return e}
const attend=(ms,j)=>new Promise((ok,non)=>{let r=ms,a=performance.now();(function f(){if(j!==jeton)return non(STOP);const n=performance.now();if(!pause)r-=n-a;a=n;r<=0?ok():setTimeout(f,Math.min(40,Math.max(8,r)))})()})
const demande=(j,liste)=>new Promise((ok,non)=>{const d=ajoute('choix');d.setAttribute('role','group');d.setAttribute('aria-label','Ta décision');for(const[v,t]of liste){const b=document.createElement('button');b.type='button';b.textContent=t;b.dataset.v=v;b.onclick=()=>{choix=null;d.remove();O.onde();ok(v)};d.append(b)}bas();choix=()=>{d.remove();choix=null;non(STOP)};if(document.activeElement===A||document.activeElement===T||document.activeElement===document.body){d.tabIndex=-1;d.focus({preventScroll:true})}})
/* ---- les gestes de l'agent ---- */
const agent=j=>({
  async pense(ms){met('reflexion');const e=ajoute('pense','Réfléchit');try{await attend(ms,j)}finally{e.remove()}},
  async outil(t,ms,r,rate,etat='outil'){met(etat);const e=ajoute('outil encours',t);try{await attend(ms,j)}catch(x){e.className='outil arrete';throw x}e.className='outil '+(rate?'rate':'ok');const s=document.createElement('span');s.textContent=r;e.append(s);bas()},
  async accord(q){met('accord');ajoute('question',q);$('dire').textContent=q;return await demande(j,[['oui','Autoriser'],['non','Refuser']])==='oui'},
  async erreur(t){met('erreur');ajoute('question',t);$('dire').textContent=t;return await demande(j,[['oui','Réessayer'],['non','Abandonner']])==='oui'},
  async dit(t){met('parole');const e=ajoute('dite');for(const m of t.split(' ')){e.textContent+=(e.textContent?' ':'')+m;O.niveau(borne(.35+m.length*.07,0,1));bas();await attend(/[.!?:]$/.test(m)?300:58+m.length*9,j)}$('dire').textContent=t}})
/* ---- les scénarios ---- */
const SCENES=[
{t:'Prépare ma réunion de 14 h',async f(a){await a.pense(1900);await a.outil('Lit l’agenda',1700,'4 participants');await a.outil('Cherche les notes de mardi',3400,'3 points ouverts',false,'cherche');await a.pense(1200);if(await a.accord('Envoyer l’ordre du jour aux 4 participants ?')){await a.outil('Envoie l’ordre du jour',1500,'4 envois');await a.dit('C’est prêt. L’ordre du jour est parti, et j’ai mis le budget en premier : c’est le point qui bloquait mardi.')}else await a.dit('D’accord, rien n’est parti. L’ordre du jour reste en brouillon, tu pourras l’envoyer toi-même.')}},
{t:'Range mes factures de juin',async f(a){await a.pense(1400);await a.outil('Ouvre le dossier Factures',1300,'18 fichiers');let ok=false,n=0;while(!ok){await a.outil('Renomme et classe',n?1900:1500,n?'18 sur 18':'arrêt à 11 sur 18',!n);if(n)ok=true;else if(!await a.erreur('Le disque ne répond plus. Sept fichiers attendent.')){await a.dit('Je m’arrête là. Onze factures sont classées, les sept autres n’ont pas bougé.');return}else await a.outil('Reprend au douzième',2100,'reconnecté',false,'reessaie');n++}await a.dit('Tout est rangé : dix-huit factures, classées par fournisseur puis par date.')}},
{t:'Compare ces deux offres',async f(a){await a.outil('Quatre sous-agents lisent les offres',4200,'62 pages',false,'equipe');await a.outil('Compacte les notes',3300,'62 pages en 2',false,'compacte');await a.pense(2200);await a.dit('La première coûte moins cher la première année. La seconde devient plus avantageuse au bout de quatorze mois, car la maintenance est comprise. Si tu restes deux ans, prends la seconde.')}},
{t:'Réserve le train de 8 h',async f(a){await a.pense(1300);await a.outil('Remplit le formulaire',5200,'place 42, fenêtre',false,'navigue');if(await a.accord('Payer 38 € avec la carte enregistrée ?')){await a.outil('Valide le paiement',3400,'payé',false,'navigue');await a.dit('C’est réservé : départ à 8 h 04, voiture 6, place 42, côté fenêtre.')}else await a.dit('Je n’ai rien payé. La place reste retenue dix minutes, si tu changes d’avis.')}}]
const libre=async a=>{await a.pense(1700);await a.dit('Je suis un agent de démonstration : je ne comprends pas vraiment ce que tu écris. Mais mon orbe, elle, passe bien par les mêmes états qu’avec un vrai modèle.')}
/* ---- lancer, suspendre, arrêter ---- */
function bouton(){A.dataset.mode=actif?pause?'reprendre':'pause':'envoyer';A.setAttribute('aria-label',actif?pause?'Reprendre':'Mettre en pause':'Envoyer');A.disabled=!actif&&!T.value.trim();$('idees').hidden=actif;T.disabled=actif;T.placeholder=actif?pause?'En pause':'L’agent travaille':'Demande quelque chose'}
function arrete(){jeton++;if(choix)choix();actif=pause=false}
async function lance(t){arrete();const j=jeton;actif=true;T.value='';ajoute('toi',t);bouton();if(matchMedia('(hover:none)').matches)document.activeElement?.blur();const s=SCENES.find(s=>s.t===t);try{await(s?s.f:libre)(agent(j));met('fini');actif=false;bouton();await attend(2600,j);met('veille')}catch(e){if(e!==STOP)throw e}}
F.addEventListener('submit',e=>{e.preventDefault();if(actif){pause=!pause;montre(pause?'pause':courant);$('dire').textContent=pause?'En pause':'Reprise';bouton()}else if(T.value.trim())lance(T.value.trim())})
/* écrire, c'est parler à l'orbe : chaque touche pousse une ride */
let silence=0;T.addEventListener('input',()=>{jeton++;if(courant!=='ecoute')met('ecoute');O.niveau(.85);bouton();clearTimeout(silence);silence=setTimeout(()=>{if(!actif&&courant==='ecoute')met('veille')},T.value?6000:900)})
for(const s of SCENES){const b=document.createElement('button');b.type='button';b.textContent=s.t;b.onclick=()=>lance(s.t);$('idees').append(b)}
/* ---- un état choisi à la main tient jusqu'au prochain geste ---- */
for(const e of orbe.etats){const b=document.createElement('button');b.type='button';b.value=e;b.textContent=NOMS[e];b.onclick=()=>{const c=actif;arrete();if(c)ajoute('note','Démonstration arrêtée');bouton();met(e);$('dire').textContent=NOMS[e]+'. '+$('sens').textContent};B.append(b)}
met('veille');bouton()
}
