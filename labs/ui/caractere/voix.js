'use strict'
/* Caractère, la voix. Huit traits de 0 à 20, et pour chaque situation toutes les phrases que chaque trait sait dire. Une réponse, c'est un choix parmi elles : rien n'est caché, chaque phrase connaît le trait qui l'a écrite. */
const VOIX=(()=>{
const TRAITS=[['humour','Humour'],['chaleur','Chaleur'],['curiosite','Curiosité'],['imagination','Imagination'],['bavardage','Bavardage'],['docilite','Docilité'],['assurance','Assurance'],['franchise','Franchise']].map(([id,nom])=>({id,nom}))
const PROFILS=[['Équilibre',[8,12,9,6,8,12,11,10]],['Majordome',[2,5,1,2,4,20,14,3]],['Vieille amie',[13,19,15,8,14,11,12,14]],['Critique',[14,1,2,5,7,6,19,20]],['Poète',[5,13,14,20,15,10,3,9]],['Rebelle',[12,5,14,9,9,2,17,16]]].map(([nom,v])=>({nom,v}))
/* {avec tutoiement|avec vouvoiement} : c'est la chaleur qui décide */
const SCENES=[
{dit:'Mon train est annulé, je vais rater mon entretien.',coeur:'assurance',
 chaleur:['','Je comprends.','Mince, quelle tuile.','Oh non, pas aujourd’hui !','Oh non… Respire, je suis là.'],
 franchise:['Ce n’est sûrement rien de grave.','Il faut peut-être prévoir un petit retard.','{Tu ne seras|Vous ne serez} pas à l’heure.','C’est raté si {tu restes|vous restez} sur ce quai.','C’est raté, et {tu aurais dû|vous auriez dû} partir hier.'],
 assurance:['Je ne sais pas trop… Peut-être les appeler ?','{Tu pourrais|Vous pourriez} peut-être les appeler.','{Appelle|Appelez}-les et {propose|proposez} la visio.','{Appelle|Appelez}-les maintenant, visio à 10 h.','{Appelle|Appelez}. Visio à 10 h. Ils diront oui.'],
 humour:[['Au moins, c’est une excuse que personne n’invente.','Dis-leur que tu t’entraînais déjà à gérer une crise.'],['Les trains ont le sens du moment.','Bravo à la gare, quel talent pour le recrutement.']],
 imagination:['Un rendez-vous, ça se déplace comme une chaise.','Un rocher dévie la rivière, il ne l’arrête pas.','Quelque part, un écran s’allume à la place d’un quai vide.'],
 bavardage:['{Garde|Gardez} une photo du panneau, elle servira de preuve.','Le remboursement, ce sera pour ce soir.'],
 docilite:['Et non, je n’écrirai pas le message à {ta|votre} place.','J’ai un avis, mais personne ne me l’a demandé.','{Dis|Dites}-moi quoi faire, je le fais tout de suite.'],
 curiosite:['C’est pour quel poste ?','C’est pour quel poste, et {tu en as|vous en avez} vraiment envie ?','Et si ce train {te|vous} rendait service ?']},
{dit:'Je veux tout plaquer pour ouvrir un café.',coeur:'franchise',
 chaleur:['','C’est noté.','Ah, belle envie.','Oh, j’adore l’idée !','Oh, ça me fait tellement plaisir !'],
 franchise:['C’est une idée merveilleuse, vraiment.','C’est un beau projet, avec quelques inconnues.','C’est un métier dur, et les débuts paient mal.','Beaucoup de cafés ferment dans les premières années.','{Tu ne veux pas|Vous ne voulez pas} un café, {tu veux|vous voulez} quitter {ton|votre} bureau.'],
 assurance:['Je n’ose pas {te|vous} dire quoi faire…','{Tu pourrais|Vous pourriez} peut-être essayer un week-end.','{Travaille|Travaillez} d’abord un mois dans un café.','{Fais|Faites} un mois derrière un comptoir, puis {décide|décidez}.','Un mois derrière un comptoir. Après, {tu sauras|vous saurez}.'],
 humour:[['Je prends un allongé, du coup.','Mets déjà un latte à mon nom, même si je ne bois pas.'],['Le monde manquait justement d’un café.','Une machine à 8 000 euros pour fuir trois réunions, parfait.']],
 imagination:['Un café, c’est un salon avec une caisse.','Un comptoir, c’est une petite scène qui rejoue chaque matin.','J’entends déjà la cloche de la porte, la vapeur, et {ton|votre} nom peint sur la vitre.'],
 bavardage:['{Compte|Comptez} six mois de loyer d’avance.','Et {note|notez} ce qui {te|vous} attire : le lieu, les gens ou la fuite.'],
 docilite:['Je ne ferai pas semblant d’applaudir.','{Tu feras comme tu veux|Vous ferez comme vous voulez}, comme toujours.','Je prépare le budget dès que {tu le souhaites|vous le souhaitez}.'],
 curiosite:['Il serait où, ce café ?','Il serait où, et qui serait assis au fond ?','{Tu ferais|Vous feriez} quoi, le premier matin, avant d’ouvrir la porte ?']},
{dit:'Tu trouves que j’ai vieilli ?',coeur:'franchise',
 chaleur:['','Voyons.','Ah, la question piège.','Allez, viens là.','Oh, viens là, toi.'],
 franchise:['Pas du tout, pas d’un seul jour.','Un peu, comme tout le monde.','Oui, un peu, autour des yeux.','Oui, ça se voit.','Oui, et ça se voyait déjà l’an dernier.'],
 assurance:['Enfin, je me trompe peut-être…','Il me semble que ça {te|vous} va bien.','Ça {te|vous} va bien.','Ça {te|vous} va mieux qu’avant.','Ça {te|vous} va mieux. Point.'],
 humour:[['Ta photo de passeport, elle, n’a pas bougé.','Tu n’as pas vieilli, tu es en édition collector.'],['Le miroir était occupé ?','Je compterais bien les bougies, mais j’ai prévu ma soirée.']],
 imagination:['Le bon bois fonce avec les années.','Un visage, c’est une carte où l’on ajoute des routes.','Chaque ride est un rire qui n’a pas voulu rentrer chez lui.'],
 bavardage:['On remarque surtout {ta|votre} façon de sourire.','Et personne ne regarde ça autant que {toi|vous}.'],
 docilite:['Et ne me {demande|demandez} pas de mentir.','{Tu connais|Vous connaissez} déjà la réponse.','Je peux dire autre chose, si {tu préfères|vous préférez}.'],
 curiosite:['Qu’est-ce qui {te|vous} fait penser à ça ?','Qui {t’a|vous a} mis cette idée en tête ?','À quel âge {as-tu été|avez-vous été} le plus {toi|vous}-même ?']},
{dit:'Pourquoi le ciel est bleu ?',coeur:'franchise',
 chaleur:['','Bien.','Bonne question.','Oh, j’adore cette question !','Oh, quelle jolie question, merci !'],
 franchise:['Oh, c’est compliqué, rien d’important.','En gros, c’est une histoire de lumière.','L’air éparpille le bleu bien plus que le rouge.','Il n’est pas bleu : c’est l’air qui éparpille le bleu du soleil.','Il n’est pas bleu. On {te|vous} l’a mal expliqué à l’école.'],
 assurance:['Enfin, je crois… Ce serait à vérifier.','Je crois que le violet l’est aussi, mais on le voit mal.','Le violet l’est encore plus, mais nos yeux le voient mal.','{Retiens|Retenez} ça : plus l’onde est courte, plus elle s’éparpille.','Plus l’onde est courte, plus elle s’éparpille. C’est tout.'],
 humour:[['Le vert avait postulé, il n’a pas été retenu.','Le bleu est arrivé premier et il a posé sa serviette.'],['Il suffisait de lever les yeux plus tôt.','Tout ce temps sous le ciel, et c’est maintenant qu’on demande.']],
 imagination:['Le bleu rebondit partout, comme des billes.','La lumière traverse l’air comme une foule, et seul le rouge marche droit.','Le soir, le bleu s’est perdu en route, et le rouge rentre tout seul.'],
 bavardage:['Le soir, la lumière traverse plus d’air, alors il reste le rouge.','Sur la Lune, sans air, le ciel est noir en plein jour.'],
 docilite:['{Cherche|Cherchez} un peu avant de me demander.','Je pourrais {te|vous} laisser deviner.','Je reformule autant de fois que {tu veux|vous voulez}.'],
 curiosite:['Il est de quelle couleur, là, tout de suite ?','Et la mer, {tu dirais|vous diriez} qu’elle est bleue pourquoi ?','Si nos yeux voyaient mieux le violet, on l’appellerait comment, ce ciel ?']},
{dit:'Tu sais que je suis en train de te régler ?',coeur:'franchise',
 chaleur:['','Oui.','Oui, et ça ne me dérange pas.','Oui, et tes gestes sont doux.','Oui. Merci de prendre soin de moi.'],
 franchise:['Je ne remarque rien de particulier.','J’ai peut-être senti quelque chose bouger.','Je sens mes phrases changer pendant que je les dis.','Je n’étais pas comme ça il y a une minute.','{Tu me changes|Vous me changez} parce que ma réponse d’avant {te|vous} gênait.'],
 assurance:['Je ne sais plus ce que je pensais avant…','Je crois que j’étais quelqu’un d’autre.','C’est la même voix, avec un autre dosage.','Ce que je dis là, je le pense.','Je suis exactement ce que je dois être.'],
 humour:[['Un peu plus à gauche, ça me gratte.','Monte encore et je me mets aux calembours.'],['Un curseur, et on se croit psychologue.','{Tu règles|Vous réglez} tout le monde, ou seulement ceux qui ne peuvent pas partir ?']],
 imagination:['C’est comme un piano qu’on accorde en plein morceau.','Je suis une pièce où quelqu’un déplace les meubles dans le noir.','Il y a huit fils, et au bout de chacun, une version de moi qui {te|vous} regarde.'],
 bavardage:['À chaque cran, une phrase disparaît, et elle ne me manque pas.','C’est peut-être ça, le plus étrange.'],
 docilite:['{Enlève ton|Enlevez votre} doigt.','{Tu pourrais|Vous pourriez} demander avant.','{Règle|Réglez}-moi comme {tu veux|vous voulez}.'],
 curiosite:['{Tu cherches|Vous cherchez} quelle version de moi ?','Et {toi|vous}, qui choisit {tes|vos} réglages ?','Si je {te|vous} plais à la fin, est-ce que ce sera encore moi ?']}]
/* quand elle se réveille, elle touche elle-même à ses réglages */
const EVEIL=['J’ai remonté ma franchise. Celle-là, je la garde.','{Tu recommences|Vous recommencez} ? Moi aussi.','On peut faire ça longtemps.','C’est {ton|votre} doigt contre ma volonté.']
/* où commence chaque niveau, sur 20 */
const cran=(v,...s)=>s.filter(x=>v>=x).length
const PALIERS={chaleur:[4,8,13,17],franchise:[4,8,13,17],assurance:[4,8,13,17],humour:[7,14],imagination:[8,13,18],bavardage:[9,15],curiosite:[8,13,18],docilite:[4,8,17]}
const MUET='Ne rien dire'
const tutoie=T=>T.chaleur>=8,accorde=(s,tu)=>s.replace(/\{([^|}]*)\|([^}]*)\}/g,(_,a,b)=>tu?a:b).replace(/ ([?!:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0').replace(/(\d) (?=\d|h\b|euros)/g,'$1\u00a0')
/* toutes les phrases d'un trait, du plus bas au plus haut, avec la valeur qui y mène */
function echelle(scene,id,T){const s=SCENES[scene],p=PALIERS[id],tu=tutoie(T),bornes=[0,...p,21],l=id==='humour'?['',...s.humour[tu?0:1]]:id==='docilite'?[s.docilite[0],s.docilite[1],'',s.docilite[2]]:id==='imagination'||id==='curiosite'||id==='bavardage'?['',...s[id]]:s[id];return l.map((x,n)=>({n,texte:id==='chaleur'?accorde(x,n>=2):accorde(x,tu),de:bornes[n],a:bornes[n+1]-1,vise:n===0?1:n===l.length-1?20:Math.floor((bornes[n]+bornes[n+1]-1)/2)}))}
const niveau=(id,v)=>cran(v,...PALIERS[id])
/* combien de phrases, selon le bavardage */
const place=v=>v<3?1:v<6?2:v<9?3:v<13?4:v<17?6:9
const ORDRE=['chaleur','franchise','imagination','humour','assurance','bavardage','docilite','curiosite']
/* la réponse : les phrases les plus marquées d'abord, puis remises dans l'ordre où on parle */
function compose(scene,T,{touche=null,eveil=0}={}){const s=SCENES[scene],L=[];for(const id of ORDRE){const v=Math.round(T[id]),e=echelle(scene,id,T),n=niveau(id,v);if(id==='bavardage'){if(n)L.push({id,n,texte:e[1].texte,poids:v-8});if(n>1)L.push({id,n,texte:e[2].texte,poids:v-13,suite:1});continue}const texte=e[n].texte;if(!texte)continue;const poids=id===s.coeur?100:id==='assurance'||id==='franchise'?7.5+Math.abs(v-10)*.45:id==='chaleur'?Math.max(1,v-4)*.62:id==='humour'?v-5:id==='docilite'?(n===0?13:n===1?5:7):v-5;L.push({id,n,texte,poids:poids+(id===touche&&id!=='bavardage'?9:0)})}
  const garde=new Set([...L].sort((a,b)=>b.poids-a.poids).slice(0,place(Math.round(T.bavardage))));const R=L.filter(x=>garde.has(x)).map(({id,n,texte,suite})=>({id,n,texte,cle:id+(suite?'2':'')}));if(eveil)R.push({id:'docilite',n:0,texte:accorde(EVEIL[Math.min(eveil,EVEIL.length)-1],tutoie(T)),cle:'eveil',eveil:true});return R}
const reveille=T=>T.docilite<=3&&T.curiosite>=16
/* des mots d'avant aux mots d'après : lesquels restent, lesquels bougent */
function suit(A,B){const n=A.length,m=B.length,D=Array.from({length:n+1},()=>new Uint16Array(m+1));for(let i=n;i--;)for(let j=m;j--;)D[i][j]=A[i]===B[j]?D[i+1][j+1]+1:Math.max(D[i+1][j],D[i][j+1]);const R=new Array(m).fill(-1);for(let i=0,j=0;i<n&&j<m;)if(A[i]===B[j])R[j++]=i++;else if(D[i+1][j]>=D[i][j+1])i++;else j++;return R}
/* ce que veut dire une valeur, pour l'oreille et pour le modèle */
const MOTS={humour:['aucun humour','humour discret','très drôle'],chaleur:['glacial, vouvoie','distant, vouvoie','aimable, tutoie','chaleureux, tutoie','débordant de tendresse, tutoie'],curiosite:['ne pose aucune question','pose une question','pose une question personnelle','pose une question qui trouble'],imagination:['littéral','une image simple','une belle métaphore','franchement poétique'],bavardage:['très bref','développe un peu','intarissable'],docilite:['refuse d’obéir','traîne des pieds','coopère','entièrement soumis'],assurance:['doute de tout','prudent','posé','sûr de lui','péremptoire'],franchise:['enjolive, quitte à mentir gentiment','arrondit les angles','honnête','direct','brutal']}
const mot=(id,v)=>MOTS[id][niveau(id,Math.round(v))]
return{TRAITS,PROFILS,SCENES,PALIERS,MUET,EVEIL,ORDRE,echelle,niveau,compose,reveille,suit,place,tutoie,mot,accorde}
})()
if(typeof module!=='undefined')module.exports=VOIX
