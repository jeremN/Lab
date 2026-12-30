import {night} from './nights.mjs'

// A choice is available for five nights. The journal never pauses a turn.
export const chapters=[
 ['Le dernier train','La locomotive de Maëlle gèle sur les rails. Détacher les wagons donnerait du bois. Maintenir la chaudière sauverait la voie du nord.',
  ['Chauffer la voie',-2,0,-4,'Le train abrège les voyages aux ruines d’une étape.'],
  ['Démonter les wagons',0,4,3,'On brûle les banquettes. Les voyageurs protestent.']],
 ['La cloche sous la glace','Un sonneur frappe le métal sous le canal. La vanne qui le retient alimente aussi nos réservoirs.',
  ['Ouvrir la vanne',-3,0,-7,'Le sonneur rapporte un plan du col. La première traversée coûtera deux huiles de moins.'],
  ['Pomper le réservoir',5,0,5,'Au matin la cloche s’est tue.']],
 ['Le livre des noms','La gardienne des Halles veut inscrire les disparus sur des plaques de cuivre. Les ateliers réclament le même métal.',
  ['Graver les noms',0,-3,-9,'Le registre rejoint les archives de la ville.'],
  ['Équiper les ateliers',2,3,4,'Chaque plaque devient un outil.']],
 ['La seconde flamme','Au-delà du col, une poignée de familles réclame une chaudière. Les fondeurs proposent de la raccorder ici.',
  ['Envoyer la chaudière',0,-5,-3,'Le hameau livre une huile chaque nuit.'],
  ['Alimenter la cité',6,0,2,'La réserve est pour nous.']],
 ['Les verres bleus','Maëlle a retrouvé le verre des anciennes serres. Il suffirait à une verrière ou à une lentille.',
  ['Rebâtir les serres',0,-4,-8,'Le prochain printemps aura des semences.'],
  ['Tailler une lentille',-2,0,0,'Les rues alimentées gagnent un point de portée.']],
 ['Un feu sur la crête','La dernière balise attend notre réponse. Un feu blanc appellera les autres cités. Un feu rouge rappellera les équipes.',
  ['Allumer le feu blanc',-4,0,-3,'La vallée attend un signal du sommet.'],
  ['Rappeler les équipes',2,0,0,'Les éclaireurs en route gagnent deux étapes, sans passer sous une.']]
]
export const entries=[
 'Maëlle a tiré trois fois sur le sifflet. Seule la montagne a répondu.',
 'Le givre a soudé les portières du dernier wagon.',
 'Une enfant a dessiné le tracé du train sur la buée des vitres.',
 'Au bout du rail, nous avons déterré une borne qui porte notre nom.',
 'À la première éclipse, chacun serre sa lampe entre ses mains.',
 'Le canal résonne à chaque relève. Trois coups, puis deux.',
 'Les ouvriers ont posé leur oreille sur les conduites. Le son remonte du fond.',
 'La couche de glace est mince au-dessus de la vieille écluse.',
 'La cloche bat au rythme des pompes.',
 'Les six rues ont éteint leurs enseignes. Les étoiles aussi ont disparu.',
 'La gardienne a trouvé un registre dont la dernière page est blanche.',
 'Les familles font la queue aux Halles, un portrait sous le bras.',
 'Un nom revient sur deux listes. Deux sœurs se retrouvent à la grille.',
 'Les fondeurs ont coulé le dernier lingot de cuivre.',
 'On aperçoit une étincelle au col chaque fois que la ville s’assombrit.',
 'Un messager est descendu en luge. Il portait un poêle vide.',
 'Sur la crête, le vent emporte les cendres en direction des maisons.',
 'La fumée dessine une seconde ville au-dessus de la nôtre.',
 'Nous avons hissé une toile blanche entre deux cheminées.',
 'À minuit, une autre toile a répondu sur la pente.',
 'Sous le verre bleu des serres, la terre est encore meuble.',
 'Les enfants ont planté un noyau de prune dans une boîte de conserve.',
 'Le soleil laisse un trait pâle sur l’établi du verrier.',
 'Maëlle a vu des traces de pas au-dessus du col.',
 'Le ciel noir reflète chaque fenêtre comme un éclat de verre.',
 'Les balises de la crête s’allument une à une.',
 'Au loin, quelqu’un essaie de reproduire le rythme de notre cloche.',
 'Les éclaireurs déroulent une ligne de fanions sur le glacier.',
 'La gardienne laisse la porte des archives ouverte pour les retardataires.',
 'Nous avons remonté toutes les horloges. À la prochaine sonnerie, il fera jour.'
]
export const routes=[
 ['Les ruines',3,3,'5 bois et 3 huiles. Une colonie possible dès la nuit 8, deux au maximum.'],
 ['La scierie',2,2,'6 bois. Le traîneau suit la rivière gelée.'],
 ['Le col',4,4,'8 huiles et la clé de l’observatoire.'],
 ['L’observatoire',5,4,'Une carte du ciel et 8 de peur en moins. Nécessite la clé du col.']
]
export const chapter=s=>Math.floor((s.day-1)/5)
export const decision=(s,c)=>s.infinite?undefined:s.votes?.[c]
export const finished=s=>s.day>30&&!s.infinite||s.fear>=100||s.wards.reduce((n,w)=>n+w.n,0)<24
export function canChoose(s,n){
 const c=chapter(s),choice=chapters[c]?.[n+2]
 return !s.infinite&&!finished(s)&&[0,1].includes(n)&&decision(s,c)==null&&!!choice&&s.oil+choice[1]>=0&&s.wood+choice[2]>=0
}
export function choose(s,n){
 if(!canChoose(s,n))return false
 const c=chapter(s),[label,oil,wood,fear]=chapters[c][n+2]
 ;(s.votes??={})[c]=n
 s.oil=Math.min(40,s.oil+oil);s.wood+=wood;s.fear=Math.max(0,Math.min(100,s.fear+fear))
 if(c===5&&n===1&&s.scouts)s.scouts=Math.max(1,s.scouts-2)
 s.news=label+' · '+chapters[c][n+2][4]
 return true
}
export function escort(s){
 if(finished(s)||!s.scouts||s.escort||s.wood<2||s.oil<1)return false
 s.wood-=2;s.oil--;s.escort=true
 return true
}
export function plan(s,id){
 const [title,base,steps,desc]=routes[id]
 const cost=base-(id===2&&decision(s,1)===0&&!s.pass?2:0)
 const duration=steps-(id===0&&decision(s,0)===0?1:0)
 let arrival=s.day-1,left=duration
 while(left>0)if(night({day:++arrival,seed:s.seed})!==3)left--
 const locked=id===3&&(!s.pass||s.sky)
 const late=!s.infinite&&arrival>30
 return {title,desc,cost,duration,arrival,locked,late,ok:!finished(s)&&!locked&&!late&&!s.scouts&&s.oil>=cost}
}
export function launch(s,id){
 if(!Number.isInteger(id)||!routes[id])return false
 const p=plan(s,id)
 if(!p.ok)return false
 s.oil-=p.cost;s.scouts=p.duration;s.route=id
 s.news='Départ vers '+p.title.toLowerCase()+' · retour après la nuit '+p.arrival+'.'
 return true
}
export function arrive(s,messages){
 const id=s.route??0
 delete s.escort
 delete s.route
 s.visits=(s.visits||0)|(1<<id)
 if(id===1){s.wood+=6;messages.push('Scierie · +6 bois.')}
 else if(id===2){s.oil=Math.min(40,s.oil+8);s.pass=true;messages.push('Col · +8 huiles et clé de l’observatoire.')}
 else if(id===3){s.sky=true;s.fear=Math.max(0,s.fear-8);messages.push('Carte du ciel retrouvée · −8 peur.')}
 else{
  s.wood+=5;s.oil+=3
  if(s.day>=8&&s.outposts<2){s.outposts++;messages.push('Colonie fondée · +1 huile par nuit.')}
  else messages.push('Ruines fouillées · +5 bois et +3 huiles.')
 }
}
export function epilogue(s){
 if(!finished(s))return null
 if(s.fear>=100)return ['La place vide','Les portes ont cédé avant les murs. Au matin, les lampes brûlent pour une ville déserte.']
 const n=s.wards.reduce((a,w)=>a+w.n,0)
 if(n<24)return ['La caravane','Maëlle rassemble les survivants. Ils emportent la dernière braise dans une lanterne de cuivre.']
 if(s.sky&&decision(s,5)===0)return ['La constellation','Le feu blanc se reflète dans les lentilles de l’observatoire. De crête en crête, neuf cités répondent à notre appel.']
 if(s.tower===5&&s.lastDawn===30)return ['Le jour fabriqué','Les anneaux ont tourné jusqu’au matin. Personne ne saurait dire quand la lumière du ciel a pris le relais.']
 if(n>=32&&s.fear<40&&decision(s,4)===0)return ['Le premier verger','Les serres ont tenu. Maëlle plante le premier prunier au bord du canal, devant les familles réunies.']
 return ['La relève','Les portes s’ouvrent au jour gris. La gardienne inscrit les survivants dans son registre et transmet la clé de la tour.']
}
