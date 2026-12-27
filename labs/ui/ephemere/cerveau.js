'use strict'
/* Éphémère, qui lit la phrase. Trois lecteurs possibles, du plus capable au plus simple :
   Claude (page ouverte dans claude.ai), le modèle intégré à Chrome (sur l'ordinateur, sans serveur), sinon le lecteur maison. */
const CERVEAU=(()=>{
const CONSIGNE=`Tu fabriques un petit outil jetable à partir d'une phrase en français. Tu réponds UNIQUEMENT par un objet JSON, sans texte autour.
Forme : {"titre":"court","blocs":[...],"note":"facultatif, une phrase utile"}. De 2 à 6 blocs, dans l'ordre d'usage : d'abord ce qu'on règle, puis ce qu'on obtient.
Blocs possibles :
{"type":"nombre","id":"total","nom":"Addition","valeur":87,"min":0,"max":200,"pas":1,"unite":"€"}
{"type":"choix","id":"cuisson","nom":"Cuisson","options":[{"nom":"mollet","valeur":360},{"nom":"dur","valeur":600}],"choisi":0}
{"type":"date","id":"jours","nom":"Départ","valeur":"2027-07-14"} (dans une formule, son id vaut le nombre de jours restants)
{"type":"gens","id":"tous","nom":"Chacun paie","noms":["Toi","Léa"],"traits":[{"id":"boit","nom":"a bu","oui":[true,false]}]} (dans une formule, son id vaut le nombre de personnes)
{"type":"parts","gens":"tous","formule":"(total-vin)/tous+boit*vin/max(1,total(boit))","unite":"€"} (un résultat par personne ; un trait y vaut 1 ou 0, total(trait) compte les personnes qui l'ont)
{"type":"resultat","nom":"Chaque mois","formule":"but/mois","unite":"€"}
{"type":"quantites","nom":"Il te faut","lignes":[{"nom":"farine","formule":"62.5*tous","unite":"g"}]}
{"type":"liste","nom":"À emporter","items":[{"nom":"t-shirts","formule":"jours"},"passeport"]}
{"type":"minuteur","nom":"","etapes":[{"nom":"Travail","secondes":"25*60"}],"tours":"4"}
{"type":"tirage","nom":"","options":["pizza","sushi"]} (un stylo tourne et désigne)
{"type":"equipes","nom":"","noms":["Léa","Tom"],"nombre":"2"}
{"type":"barres","nom":"Coût total","lignes":[{"nom":"Train","formule":"billet*n"},{"nom":"Voiture","formule":"km*0.11"}],"unite":"€","mieux":"min"}
{"type":"heures","nom":"","villes":[{"nom":"Tokyo","fuseau":"Asia/Tokyo"}]} (fuseaux IANA)
Règles : les id sont en lettres sans accent. Les formules n'utilisent que des id déclarés, + - * / ( ), min, max, arrondi, plafond, plancher, si(condition,a,b), total(trait). Reprends exactement les nombres et les noms de la phrase. Si un nombre manque, propose une valeur plausible. S'il manque des noms, utilise "Toi", "Ami 1", "Ami 2". Tutoie. Pas d'emoji, pas de point final dans les noms. Si la demande n'est pas un outil, réponds {"titre":"","blocs":[],"note":"une phrase qui dit pourquoi et propose un outil proche"}.`
const EXEMPLES=[['Partager l’addition de 87 € à 3, Léa n’a pas bu','{"titre":"L’addition, à 3","blocs":[{"type":"nombre","id":"total","nom":"Addition","valeur":87,"min":0,"max":200,"pas":1,"unite":"€"},{"type":"nombre","id":"vin","nom":"Vin et alcool","valeur":26,"min":0,"max":87,"pas":1,"unite":"€"},{"type":"gens","id":"tous","nom":"Chacun paie","noms":["Toi","Léa","Ami 1"],"traits":[{"id":"boit","nom":"a bu","oui":[true,false,true]}]},{"type":"parts","gens":"tous","formule":"(total-vin)/tous+boit*vin/max(1,total(boit))","unite":"€"}]}'],
['Marinade pour 2 kg de poulet','{"titre":"Marinade","blocs":[{"type":"nombre","id":"kilos","nom":"Poulet","valeur":2,"min":0.5,"max":5,"pas":0.1,"unite":"kg"},{"type":"quantites","nom":"Il te faut","lignes":[{"nom":"huile d’olive","formule":"60*kilos","unite":"ml"},{"nom":"citron","formule":"1*kilos","unite":""},{"nom":"ail","formule":"3*kilos","unite":"gousses"},{"nom":"sel","formule":"10*kilos","unite":"g"}]}]}']]
const S={type:'string'},T=x=>({type:'array',items:x}),O=p=>({type:'object',properties:p}),ligne=O({nom:S,formule:S,unite:S})
const SCHEMA={type:'object',required:['titre','blocs'],properties:{titre:S,note:S,blocs:T({type:'object',required:['type'],properties:{type:{type:'string',enum:OUTIL.TYPES},id:S,nom:S,unite:S,valeur:{type:['number','string']},min:{type:'number'},max:{type:'number'},pas:{type:'number'},formule:S,gens:S,noms:T(S),traits:T(O({id:S,nom:S,oui:T({type:'boolean'})})),options:T({type:['object','string'],properties:{nom:S,valeur:{type:'number'}}}),choisi:{type:'number'},lignes:T(ligne),items:T({type:['object','string'],properties:{nom:S,formule:S}}),etapes:T(O({nom:S,secondes:S})),tours:S,nombre:S,mieux:S,villes:T(O({nom:S,fuseau:S}))}})}}
const LANGUES={expectedInputs:[{type:'text',languages:['fr']}],expectedOutputs:[{type:'text',languages:['fr']}]}
let claude=null,chrome='non',session=null
const etat={qui:'maison',chrome:()=>chrome,pret:null}
const deChrome=(async()=>{try{if(self.LanguageModel){const d=await LanguageModel.availability(LANGUES);chrome=d==='available'?'pret':d==='downloadable'||d==='downloading'?'telechargeable':'non';if(chrome==='pret')etat.qui='chrome'}}catch{}})()
/* la page peut attendre longtemps cette réponse hors de claude.ai : on lui laisse six secondes, puis le lecteur suivant prend la main */
const deClaude=self.claude&&self.claude.use?self.claude.use('sample').then(s=>{if(s){claude=s;etat.qui='claude';etat.change&&etat.change()}},()=>{}):null
etat.pret=Promise.all([deChrome,deClaude&&Promise.race([deClaude,new Promise(r=>setTimeout(r,6000))])])
const demande=(phrases,avant)=>{const j=new Date();return`Nous sommes le ${j.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}.\n`+(avant?`Outil actuel : ${JSON.stringify(avant)}\nPhrase de départ : « ${phrases[0]} »\nChangement demandé : « ${phrases[phrases.length-1]} »\nRends l'outil complet, modifié, en gardant les mêmes id et les mêmes valeurs quand le changement ne les touche pas.`:`Phrase : « ${phrases[0]} »`)}
async function prepareChrome(suivi){if(session)return session;session=await LanguageModel.create({...LANGUES,initialPrompts:[{role:'system',content:CONSIGNE},...EXEMPLES.flatMap(([u,a])=>[{role:'user',content:`Phrase : « ${u} »`},{role:'assistant',content:a}])],monitor(m){m.addEventListener('downloadprogress',e=>suivi&&suivi(e.loaded))}});chrome='pret';if(etat.qui!=='claude')etat.qui='chrome';return session}
/* rend {outil, qui} ; ecoute(outil partiel) est appelée pendant l'écriture. L'échec d'un modèle laisse la main au suivant. */
async function lis(phrases,{avant,ecoute,signal,sens}={}){let panne='';const essaie=async(qui,f)=>{try{const brut=await f(),v=OUTIL.verifie(brut);if(v.blocs.length||v.note)return{outil:v,qui};panne='vide'}catch(e){if(signal&&signal.aborted)throw e;panne=e&&e.code||e&&e.name||'panne'}return null}
  if(claude){const r=await essaie('claude',async()=>{const m=[{role:'user',content:CONSIGNE+'\n\nExemple. Phrase : « '+EXEMPLES[0][0]+' »'},{role:'assistant',content:EXEMPLES[0][1]},{role:'user',content:demande(phrases,avant)}],t=await claude(m,{signal,onText:({text})=>ecoute&&ecoute(OUTIL.partiel(text))});return OUTIL.lisReponse(t.text)});if(r)return r}
  if(chrome==='pret'){const r=await essaie('chrome',async()=>{const base=await prepareChrome(),s=await base.clone({signal});try{let t='';for await(const m of s.promptStreaming(demande(phrases,avant),{responseConstraint:SCHEMA,signal})){t+=m;ecoute&&ecoute(OUTIL.partiel(t))}return OUTIL.lisReponse(t)}finally{s.destroy()}});if(r)return r}
  const o=LECTEUR.lis(phrases.join('. '),{sens});return{outil:o?OUTIL.verifie(o):null,qui:'maison',panne}}
return Object.assign(etat,{lis,prepareChrome,CONSIGNE,SCHEMA})
})()
