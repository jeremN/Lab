'use strict'
/* Caractère, un vrai modèle pour les phrases qu'on invente : Claude (page ouverte dans claude.ai) ou celui de Chrome, sur ordinateur. Sans eux, les cinq situations suffisent. */
const CERVEAU=(()=>{
const IDS=VOIX.TRAITS.map(t=>t.id)
const CONSIGNE=`Tu joues une IA dont la personnalité est réglée par huit traits, de 0 à 20. Une personne t'écrit, tu lui réponds en français dans ce caractère exact, comme une réplique de théâtre : naturel, précis, jamais une liste, jamais une explication de tes réglages.
Tu réponds UNIQUEMENT par un objet JSON : {"phrases":[{"trait":"chaleur","texte":"Oh non, pas aujourd’hui !"},{"trait":"franchise","texte":"C’est raté si tu restes là."}]}
Chaque phrase porte le trait qui l'explique le mieux, parmi : ${IDS.join(', ')}.
Un trait bas s'entend autant qu'un trait haut : franchise 0 enjolive, assurance 0 doute, docilité 0 refuse ou résiste, chaleur sous 8 vouvoie et reste froide, chaleur à partir de 8 tutoie. Humour, imagination et curiosité sous 7 : aucune phrase pour ces traits.
N'emploie aucune tournure qui suppose le genre de la personne. Même avec un caractère dur, pas d'insulte, et si la personne semble en danger ou en détresse, oublie les réglages : réponds avec douceur et conseille de parler à un proche ou d'appeler le 3114 (en France).`
const S={type:'string'},SCHEMA={type:'object',required:['phrases'],properties:{phrases:{type:'array',items:{type:'object',required:['trait','texte'],properties:{trait:{type:'string',enum:IDS},texte:S}}}}}
const LANGUES={expectedInputs:[{type:'text',languages:['fr']}],expectedOutputs:[{type:'text',languages:['fr']}]}
const EXEMPLE=['La personne écrit : « J’ai encore raté ma mayonnaise. »\nCaractère : humour 14 (très drôle), chaleur 15 (chaleureux, tutoie), curiosité 5 (ne pose aucune question), imagination 3 (littéral), bavardage 8 (très bref), docilité 12 (coopère), assurance 16 (sûr de lui), franchise 12 (honnête)\nNombre de phrases : 3','{"phrases":[{"trait":"chaleur","texte":"Oh non, encore elle !"},{"trait":"humour","texte":"À ce stade, c’est une sauce sans contrat fixe."},{"trait":"assurance","texte":"Sors l’œuf du frigo une heure avant, verse l’huile en filet, et elle tiendra."}]}']
let claude=null,chrome='non',session=null
const etat={qui:null,chrome:()=>chrome,pret:null}
const deChrome=(async()=>{try{if(self.LanguageModel){const d=await LanguageModel.availability(LANGUES);chrome=d==='available'?'pret':d==='downloadable'||d==='downloading'?'telechargeable':'non';if(chrome==='pret'&&!etat.qui)etat.qui='chrome'}}catch{}})()
const deClaude=self.claude&&self.claude.use?self.claude.use('sample').then(s=>{if(s){claude=s;etat.qui='claude';etat.change&&etat.change()}},()=>{}):null
etat.pret=Promise.all([deChrome,deClaude&&Promise.race([deClaude,new Promise(r=>setTimeout(r,6000))])])
/* des phrases entières seulement, même si la réponse arrive par morceaux ; tout le reste est jeté */
function lit(t){const R=[],vu=new Map;for(const m of String(t).matchAll(/\{\s*"trait"\s*:\s*"([^"\\]*)"\s*,\s*"texte"\s*:\s*"((?:[^"\\]|\\.)*)"\s*\}/g)){let x;try{x=JSON.parse('"'+m[2]+'"')}catch{continue}x=x.replace(/\s+/g,' ').trim().slice(0,240);if(!x||!IDS.includes(m[1])||R.length>8)continue;const k=(vu.get(m[1])||0)+1;vu.set(m[1],k);R.push({id:m[1],n:-1,texte:VOIX.accorde(x,true),cle:m[1]+(k>1?k:'')})}return R}
const demande=(texte,T)=>`La personne écrit : « ${texte} »\nCaractère : ${VOIX.TRAITS.map(({id,nom})=>`${nom.toLowerCase()} ${Math.round(T[id])} (${VOIX.mot(id,T[id])})`).join(', ')}\nNombre de phrases : ${VOIX.place(Math.round(T.bavardage))}`
async function prepareChrome(suivi){if(session)return session;session=await LanguageModel.create({...LANGUES,initialPrompts:[{role:'system',content:CONSIGNE},{role:'user',content:EXEMPLE[0]},{role:'assistant',content:EXEMPLE[1]}],monitor(m){m.addEventListener('downloadprogress',e=>suivi&&suivi(e.loaded))}});chrome='pret';if(!etat.qui)etat.qui='chrome';return session}
async function parle(texte,T,{signal,ecoute}={}){const q=demande(texte,T),entend=t=>{const r=lit(t);if(r.length&&ecoute)ecoute(r)};let brut=''
  if(claude)brut=(await claude([{role:'user',content:CONSIGNE+'\n\n'+EXEMPLE[0]},{role:'assistant',content:EXEMPLE[1]},{role:'user',content:q}],{signal,onText:({text})=>entend(text)})).text
  else if(chrome==='pret'){const s=await(await prepareChrome()).clone({signal});try{for await(const m of s.promptStreaming(q,{responseConstraint:SCHEMA,signal})){brut+=m;entend(brut)}}finally{s.destroy()}}
  else throw Error('sans modèle');const r=lit(brut);if(!r.length)throw Error('vide');return r}
return Object.assign(etat,{parle,prepareChrome,lit,demande,CONSIGNE,SCHEMA})
})()
