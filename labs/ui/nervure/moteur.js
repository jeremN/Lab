'use strict'
/* Nervure, le moteur : une petite infrastructure où chaque requête suit vraiment les liens et lit vraiment les options.
   Rien n'est tiré au sort dans les pannes : une règle à qui il manque une action refuse, un port faux ne répond pas, un serveur plein déborde. */
const NERVURE=(()=>{
const TYPES={diffusion:{nom:'diffusion'},certificat:{nom:'certificat'},cible:{nom:'cible'},repartiteur:{nom:'répartiteur'},conteneur:{nom:'conteneur'},regle:{nom:'règle'},fichiers:{nom:'fichiers'},base:{nom:'base'}}
/* [id, type, x, y, options, x et y du rond d'option, x et y du texte] : les places suivent l'image d'origine */
const DEPART=[
['travail','conteneur',408,549,{nom:'atelier'},342,556,238,569],
['r-travail','regle',491,528,{actions:['ListObjects','GetObject','PutObject']},434,497,322,414],
['fichiers','fichiers',584,519,{nom:'photos'},533,485,490,447],
['r1','regle',658,466,{actions:['GET','PUT']},603,432,556,397],
['s1','conteneur',747,440,{nom:'serveur'},694,406,652,370],
['r-base','regle',805,375,{actions:['GetItem','PutItem','UpdateItem']},754,335,676,232],
['base','base',883,347,{nom:'donnees'},948,337,1024,318],
['c1','cible',815,496,{port:8080},876,479,934,454],
['lb','repartiteur',868,565,{strategie:'round-robin'},916,603,960,645],
['c2','cible',796,614,{port:8080},836,660,852,703],
['s2','conteneur',711,622,{nom:'serveur'},666,664,640,705],
['r2','regle',633,589,{actions:['GET','PUT']},577,622,526,655],
['c0','cible',960,558,{},1013,592,1046,624],
['site','diffusion',1044,535,{https:true},1089,492,1122,454],
['cert','certificat',1128,547,{domaines:['exemple.fr','*.exemple.fr']},1194,550,1292,556]]
/* source → destination, comme les flèches dessinées */
const LIENS=[['travail','r-travail'],['fichiers','r-travail'],['fichiers','r1'],['s1','r1'],['fichiers','r2'],['s2','r2'],['s1','r-base'],['base','r-base'],['s1','c1'],['lb','c1'],['s2','c2'],['lb','c2'],['lb','c0'],['site','c0'],['site','cert']]
const PORT=8080,PLACES=6,FILE=10
function monde({hasard=Math.random}={}){
 const N=new Map,L=[],R=[],m={N,L,R,t:0,debit:6,faits:[],soucis:new Map,evts:[],vitesse:430}
 const mets=(id,type,x,y,opt,ox,oy,tx,ty)=>{const n={id,type,x,y,opt,ox:ox-x,oy:oy-y,tx:tx-ox,ty:ty-oy,on:true,pris:0,file:[],sain:true,tour:0,flux:0,faute:0};N.set(id,n);return n}
 for(const d of DEPART)mets(...structuredClone(d));for(const[a,b]of LIENS)L.push({a,b,flux:0})
 const lie=(id,type)=>L.filter(l=>l.a===id||l.b===id).map(l=>N.get(l.a===id?l.b:l.a)).filter(n=>n&&n.type===type)
 Object.assign(m,{mets,lie})
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),lien=(a,b)=>L.find(l=>l.a===a.id&&l.b===b.id||l.a===b.id&&l.b===a.id)
 const va=(r,n)=>{r.de=r.a;r.a=n;r.d=Math.max(dist(r.de,n),30);r.p=0;const l=lien(r.de,n);if(l)l.flux+=1;r.att=0},note=(n,code,txt)=>{n.faute=1;const k=n.id+code+txt,s=m.soucis.get(k)||{n,code,txt,nb:0};s.nb++;s.t=m.t;m.soucis.set(k,s)}
 /* la réponse refait le chemin à l'envers, vite */
 const repond=(r,ok,code)=>{r.ok=ok;r.code=code;r.retour=true;const s=r.piste;s.pop();r.piste=s;s.length?va(r,s[s.length-1]):finit(r)}
 const rate=(r,n,code,txt)=>{note(n,code,txt);if(r.serveur)libere(r);repond(r,false,code)}
 const finit=r=>{r.mort=true;if(!r.atelier){m.faits.push({t:m.t,ok:r.ok,ms:(m.t-r.t0)*100,code:r.code})}else r.atelier.jobs=0}
 const libere=r=>{const s=r.serveur;r.serveur=null;s.pris=Math.max(0,s.pris-1);if(s.file.length&&s.on)prend(s,s.file.shift())}
 const prend=(s,r)=>{r.serveur=s;s.pris++;r.enfile=false;r.att=.22;r.suite=()=>travaille(r,s)}
 function travaille(r,s){const M=lie(s.id,'regle').map(g=>({g,d:[...lie(g.id,'fichiers'),...lie(g.id,'base')][0]})).filter(x=>x.d);if(!M.length){libere(r);return repond(r,true,200)}const c=M[Math.floor(hasard()*M.length)],q=hasard();r.action=c.d.type==='base'?(q<.6?'GetItem':q<.8?'PutItem':'UpdateItem'):q<.7?'GET':'PUT';r.but=c.d;r.piste.push(c.g);va(r,c.g)}
 function choisis(lb){const C=lie(lb.id,'cible').map(c=>({c,s:lie(c.id,'conteneur')[0]})).filter(x=>x.s&&x.s.sain);if(!C.length)return null;const k=String(lb.opt.strategie||'round-robin');if(k==='least-conn')return C.reduce((a,b)=>b.s.pris+b.s.file.length+(b.c.enroute||0)<a.s.pris+a.s.file.length+(a.c.enroute||0)?b:a);if(k==='random')return C[Math.floor(hasard()*C.length)];return C[lb.tour++%C.length]}
 function arrive(r){const n=r.a;if(r.retour){if(r.piste.length>1){r.piste.pop();return va(r,r.piste[r.piste.length-1])}return finit(r)}
  switch(n.type){
  case'diffusion':{if(!n.on)return rate(r,n,503,'La diffusion est coupée : personne n’entre');if(n.opt.https){const c=lie(n.id,'certificat')[0];if(!c||!c.on)return rate(r,c||n,526,'Pas de certificat : le navigateur refuse la page');const D=[].concat(c.opt.domaines||[]);if(!D.includes('exemple.fr'))return rate(r,c,526,'Le certificat ne couvre pas exemple.fr')}const c=lie(n.id,'cible')[0];if(!c)return rate(r,n,502,'La diffusion ne mène nulle part');r.piste.push(c);return va(r,c)}
  case'cible':{const de=r.piste[r.piste.length-2],s=de.type==='diffusion'?lie(n.id,'repartiteur')[0]:lie(n.id,'conteneur')[0];if(!n.on||!s)return rate(r,n,502,'Une cible ne mène nulle part');if(s.type==='conteneur'){n.enroute=Math.max(0,(n.enroute||0)-1);if(+n.opt.port!==PORT)return rate(r,n,502,`La cible frappe au port ${n.opt.port===undefined?'?':n.opt.port}, le serveur écoute au ${PORT}`)}r.piste.push(s);return va(r,s)}
  case'repartiteur':{if(!n.on)return rate(r,n,503,'Le répartiteur est coupé');const x=choisis(n);if(!x)return rate(r,n,503,'Plus aucun serveur debout');x.c.enroute=(x.c.enroute||0)+1;r.piste.push(x.c);return va(r,x.c)}
  case'conteneur':{if(!n.on)return rate(r,n,502,'Un serveur est tombé, le répartiteur ne le sait pas encore');if(n.pris<PLACES)return prend(n,r);if(n.file.length<FILE){r.enfile=true;n.file.push(r);return}return rate(r,n,503,'Un serveur déborde : trop de monde à la fois')}
  case'regle':{const A=[].concat(n.opt.actions||[]).map(String),q=r.piste[r.piste.length-2];if(!n.on||!A.includes(r.action))return rate(r,n,403,`Une règle interdit ${r.action} à « ${q.opt.nom||'serveur'} »`);r.piste.push(r.but);return va(r,r.but)}
  default:{if(!n.on)return rate(r,n,500,n.type==='base'?'La base ne répond plus':'Le dépôt de fichiers ne répond plus');n.pris++;r.att=(n.type==='base'?.16:.1)*(1+n.pris/7);r.suite=()=>{n.pris--;if(r.serveur)libere(r);r.ecrit=/P/.test(r.action);repond(r,true,200)}}}}
 m.entre=()=>{const s=[...N.values()].find(n=>n.type==='diffusion');if(!s)return;const r={t0:m.t,a:{x:s.x+150,y:s.y-120,id:'dehors',type:'dehors'},piste:[s],ok:true};r.de=r.a;va(r,s);r.d=120;R.push(r);return r}
 let reste=0,sante=0,atelier=0
 m.pas=dt=>{m.t+=dt;reste+=dt*m.debit;while(reste>=1){reste--;if(R.length<700)m.entre()}
  if((sante+=dt)>2){sante=0;for(const n of N.values())if(n.type==='conteneur')n.sain=n.on}
  if((atelier+=dt)>1.5){atelier=0;for(const n of N.values())if(n.type==='conteneur'&&n.on&&!lie(n.id,'cible').length){const g=lie(n.id,'regle')[0],d=g&&lie(g.id,'fichiers')[0];if(d){n.tour++;const r={t0:m.t,a:n,de:n,piste:[n,g],ok:true,atelier:n,action:['ListObjects','GetObject','PutObject'][n.tour%3],but:d};va(r,g);R.push(r)}}}
  for(const r of[...R]){if(r.enfile){if(!r.a.on){r.enfile=false;r.a.file=r.a.file.filter(x=>x!==r);rate(r,r.a,502,'Un serveur est tombé, le répartiteur ne le sait pas encore')}continue}if(r.att>0){r.att-=dt;if(r.att<=0){r.att=0;const s=r.suite;r.suite=null;s&&s()}continue}r.p+=dt*m.vitesse*(r.retour?1.5:1)/r.d;if(r.p>=1){r.p=1;arrive(r)}}
  for(let i=R.length;i--;)if(R[i].mort)R.splice(i,1)
  for(const l of L)l.flux*=Math.exp(-dt*1.6);for(const n of N.values())n.faute*=Math.exp(-dt*1.3);while(m.faits.length&&m.faits[0].t<m.t-10)m.faits.shift();for(const[k,s]of m.soucis)if(m.t-s.t>4)m.soucis.delete(k)}
 m.bilan=()=>{const F=m.faits.filter(f=>f.t>m.t-6);if(!F.length)return{n:0,ok:1,ms:0};const M=F.filter(f=>f.ok).map(f=>f.ms).sort((a,b)=>a-b);return{n:F.length/Math.min(6,Math.max(1,m.t)),ok:F.filter(f=>f.ok).length/F.length,ms:M.length?M[Math.min(M.length-1,Math.floor(M.length*.95))]:0}}
 m.souci=()=>[...m.soucis.values()].sort((a,b)=>b.nb*(m.t-b.t<1.5)-a.nb*(m.t-a.t<1.5))[0]||null
 m.coupe=id=>{const n=N.get(id);n.on=!n.on;if(!n.on&&n.type==='conteneur')for(const r of R)if(r.serveur===n&&r.att>0){r.att=0;r.suite=null;rate(r,n,502,'Un serveur est tombé, le répartiteur ne le sait pas encore')}return n.on}
 let nb=2;m.double=id=>{const s=N.get(id),lb=[...N.values()].find(n=>n.type==='repartiteur');if(!s||s.type!=='conteneur'||!lb||!lie(id,'cible').length)return null;nb++;const neufs=[],n=mets('s'+nb,'conteneur',s.x,s.y,structuredClone(s.opt),0,0,0,0),c=mets('c'+nb,'cible',s.x,s.y,structuredClone(lie(id,'cible')[0].opt),0,0,0,0);neufs.push(n,c);L.push({a:n.id,b:c.id,flux:0},{a:lb.id,b:c.id,flux:0});lie(id,'regle').forEach((g,i)=>{const d=[...lie(g.id,'fichiers'),...lie(g.id,'base')][0],k=mets('r'+nb+'-'+i,'regle',s.x,s.y,structuredClone(g.opt),0,0,0,0);neufs.push(k);L.push({a:n.id,b:k.id,flux:0});if(d)L.push({a:d.id,b:k.id,flux:0})});for(const x of neufs)x.ajout=nb;return neufs}
 m.retire=k=>{for(const n of[...N.values()])if(n.ajout===k){N.delete(n.id);for(let i=L.length;i--;)if(L[i].a===n.id||L[i].b===n.id)L.splice(i,1);for(const r of R)if(!r.mort&&(r.a===n||r.de===n||r.serveur===n||r.piste.includes(n))){r.mort=true;if(r.serveur&&r.serveur!==n)r.serveur.pris--}}for(const n of N.values())n.enroute=0}
 m.fichier=()=>JSON.stringify({infra:'nervure',noeuds:Object.fromEntries([...N.values()].map(n=>[n.id,{type:n.type,opt:n.opt,x:Math.round(n.x),y:Math.round(n.y)}])),liens:L.map(l=>[l.a,l.b])},null,1)
 return m}
return{monde,TYPES,PORT,PLACES}
})()
if(typeof module!=='undefined')module.exports=NERVURE
