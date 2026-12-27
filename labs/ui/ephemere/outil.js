'use strict'
/* Éphémère, le format des outils. Un modèle ne rend jamais de code : il décrit un outil en JSON, dans un vocabulaire fermé de treize blocs.
   Tout est vérifié ici, et les formules passent par ce petit calculateur, sans eval. */
const OUTIL=(()=>{
const TYPES=['nombre','choix','date','gens','parts','resultat','quantites','liste','minuteur','tirage','equipes','barres','heures']
const FONCTIONS={min:Math.min,max:Math.max,arrondi:Math.round,plafond:Math.ceil,plancher:Math.floor,abs:Math.abs,racine:Math.sqrt,si:(a,b,c)=>a?b:c}
/* ---- formules : + - * / % ( ) comparaisons, fonctions, noms ---- */
function lisFormule(s){s=String(s).replace(/;/g,',').replace(/[×·]/g,'*').replace(/[÷:]/g,'/').replace(/−/g,'-');const J=[];const r=/\s*(?:(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|(<=|>=|==|!=|[-+*/%(),<>]))/y;while(r.lastIndex<s.length){const m=r.exec(s);if(!m){if(/^\s*$/.test(s.slice(J.fin||0)))break;throw Error('formule')}J.fin=r.lastIndex;J.push(m[1]!==undefined?{n:+m[1]}:m[2]?{id:m[2]}:{o:m[3]})}
  let i=0;const vu=o=>J[i]&&J[i].o===o,prends=o=>{if(!vu(o))throw Error('formule');i++}
  const base=()=>{const j=J[i++];if(!j)throw Error('formule');if(j.n!==undefined)return j;if(j.id){if(!vu('('))return j;i++;const a=[];if(!vu(')'))do{a.push(comp())}while(vu(',')&&++i);prends(')');return{f:j.id,a}}if(j.o==='('){const e=comp();prends(')');return e}if(j.o==='-')return{o:'-',a:{n:0},b:base(),un:1};throw Error('formule')}
  const suite=(sous,ops)=>()=>{let a=sous();while(J[i]&&ops.includes(J[i].o)){const o=J[i++].o;a={o,a,b:sous()}}return a}
  const prod=suite(base,['*','/','%']),som=suite(prod,['+','-']),comp=suite(som,['<','>','<=','>=','==','!='])
  const e=comp();if(i<J.length)throw Error('formule');return e}
function calcule(e,env){if(e.n!==undefined)return e.n;if(e.id){const v=env(e.id);if(v===undefined)throw Error('inconnu '+e.id);return v}
  if(e.f){if(e.f==='total'){const v=env('total:'+e.a[0].id);if(v===undefined)throw Error('inconnu '+e.a[0].id);return v}if(!Object.hasOwn(FONCTIONS,e.f))throw Error('fonction '+e.f);return+FONCTIONS[e.f](...e.a.map(x=>calcule(x,env)))}
  const a=calcule(e.a,env),b=calcule(e.b,env);switch(e.o){case'+':return a+b;case'-':return a-b;case'*':return a*b;case'/':return b?a/b:0;case'%':return b?a%b:0;case'<':return+(a<b);case'>':return+(a>b);case'<=':return+(a<=b);case'>=':return+(a>=b);case'==':return+(a===b);default:return+(a!==b)}}
const FORCE={'+':1,'-':1,'*':2,'/':2,'%':2},SIGNE={'+':' + ','-':' − ','*':' × ','/':' ÷ ','%':' modulo ','<':' < ','>':' > ','<=':' ≤ ','>=':' ≥ ','==':' = ','!=':' ≠ '}
/* la formule en clair : dis(nom) donne ce qu'il faut écrire à la place d'un nom */
function raconte(e,dis,nb){if(e.n!==undefined)return nb(e.n);if(e.id)return dis(e.id);if(e.f){if(e.f==='total')return dis('total:'+e.a[0].id);if(e.f==='max'&&e.a.length===2&&e.a[0].n===1)return raconte(e.a[1],dis,nb);return e.f+'('+e.a.map(x=>raconte(x,dis,nb)).join(' ; ')+')'}
  const p=(x,d)=>{const t=raconte(x,dis,nb);return x.o&&!x.un&&((FORCE[x.o]||0)<(FORCE[e.o]||0)||d&&(e.o==='-'||e.o==='/')&&FORCE[x.o]===FORCE[e.o])?'('+t+')':t};return(e.un?'−':p(e.a)+SIGNE[e.o])+p(e.b,1)}
const noms=e=>e.id?[e.id]:e.f?e.a.flatMap(x=>e.f==='total'?['total:'+x.id]:noms(x)):e.o?[...noms(e.a),...noms(e.b)]:[]
/* ---- vérification : ce qui n'est pas correct est retiré, jamais deviné ---- */
const txt=(s,n=60)=>typeof s==='string'||typeof s==='number'?String(s).replace(/\s+/g,' ').trim().slice(0,n):'',num=(v,d)=>{v=typeof v==='string'?parseFloat(v.replace(',','.')):v;return Number.isFinite(v)?v:d},ident=s=>/^[A-Za-z_]\w{0,23}$/.test(s||'')&&!Object.hasOwn(FONCTIONS,s)?s:'',tab=a=>Array.isArray(a)?a:[]
const FUSEAU=f=>{try{new Intl.DateTimeFormat('fr',{timeZone:f});return typeof f==='string'&&!!f}catch{return false}}
function verifie(brut){const dit={titre:txt(brut&&brut.titre,60),note:txt(brut&&brut.note,160),lus:tab(brut&&brut.lus).map(x=>txt(x,24)).slice(0,12),blocs:[]};if(!brut||typeof brut!=='object')return dit;const connus=new Set,pris=new Set;let gens=null
  const B=tab(brut.blocs).filter(b=>b&&TYPES.includes(b.type)).slice(0,9)
  for(const b of B){let id=ident(b.id);if(id&&pris.has(id))id='';const o={type:b.type,id,nom:txt(b.nom,48)},U=()=>{o.unite=txt(b.unite,12)}
    if(['nombre','choix','date','gens'].includes(b.type)){if(!id)continue;connus.add(id);pris.add(id)}
    switch(b.type){
    case'nombre':{U();o.valeur=num(b.valeur,0);o.min=Math.min(num(b.min,0),o.valeur);o.max=Math.max(num(b.max,o.valeur*2||10),o.valeur,o.min+1);o.pas=num(b.pas,1)>0?num(b.pas,1):1;if((o.max-o.min)/o.pas>2000)o.pas=(o.max-o.min)/200;break}
    case'choix':{o.options=tab(b.options).map(x=>typeof x==='object'&&x?{nom:txt(x.nom,28),valeur:num(x.valeur,0)}:{nom:txt(x,28),valeur:0}).filter(x=>x.nom).slice(0,6);if(o.options.length<2){connus.delete(id);continue}o.choisi=Math.max(0,Math.min(o.options.length-1,Math.round(num(b.choisi,0))));break}
    case'date':{if(!/^\d{4}-\d\d-\d\d$/.test(b.valeur||'')||isNaN(new Date(b.valeur))){connus.delete(id);continue}o.valeur=b.valeur;break}
    case'gens':{o.noms=tab(b.noms).map(x=>txt(x,18)).filter(Boolean).slice(0,14);if(!o.noms.length){connus.delete(id);continue}o.traits=tab(b.traits||(b.trait&&[b.trait])).map(t=>t&&({id:ident(t.id),nom:txt(t.nom,22),oui:o.noms.map((_,i)=>tab(t.oui)[i]!==false&&tab(t.oui)[i]!==0)})).filter(t=>t&&t.id&&t.nom&&!connus.has(t.id)).slice(0,2);for(const t of o.traits)connus.add('total:'+t.id);gens=o;break}
    case'parts':U();o.gens=ident(b.gens);o.formule=txt(b.formule,240);break
    case'resultat':U();o.formule=txt(b.formule,240);break
    case'quantites':case'barres':U();o.lignes=tab(b.lignes).map(l=>l&&({nom:txt(l.nom,40),formule:txt(l.formule,200),unite:txt(l.unite,12)})).filter(l=>l&&l.nom&&l.formule).slice(0,14);if(b.type==='barres')o.mieux=b.mieux==='max'?'max':'min';break
    case'liste':o.items=tab(b.items).map(x=>typeof x==='object'&&x?{nom:txt(x.nom,60),formule:txt(x.formule,120)}:{nom:txt(x,60)}).filter(x=>x.nom).slice(0,24);if(!o.items.length)continue;break
    case'minuteur':o.etapes=tab(b.etapes).map(e=>e&&({nom:txt(e.nom,28),secondes:txt(e.secondes,120)})).filter(e=>e&&e.secondes).slice(0,6);o.tours=txt(b.tours,80)||'1';break
    case'tirage':o.options=tab(b.options).map(x=>txt(typeof x==='object'&&x?x.nom:x,24)).filter(Boolean).slice(0,10);if(o.options.length<2)continue;break
    case'equipes':o.noms=tab(b.noms).map(x=>txt(x,18)).filter(Boolean).slice(0,24);o.nombre=txt(b.nombre,60)||'2';if(o.noms.length<2)continue;break
    case'heures':o.villes=tab(b.villes).filter(v=>v&&FUSEAU(v.fuseau)).map(v=>({nom:txt(v.nom,24)||v.fuseau,fuseau:v.fuseau})).slice(0,5);if(!o.villes.length)continue;break}
    dit.blocs.push(o)}
  /* les formules ne parlent que de noms qui existent */
  const bon=(f,plus=[])=>{try{const e=lisFormule(f);return noms(e).every(n=>connus.has(n)||plus.includes(n))&&(calcule(e,()=>1),true)}catch{return false}}
  dit.blocs=dit.blocs.filter(b=>{if(b.type==='parts'){const g=dit.blocs.find(x=>x.type==='gens'&&x.id===b.gens)||gens;if(!g)return false;b.gens=g.id;return bon(b.formule,g.traits.map(t=>t.id))}if(b.type==='resultat')return bon(b.formule);if(b.lignes){b.lignes=b.lignes.filter(l=>bon(l.formule));return b.lignes.length>(b.type==='barres'?1:0)}if(b.type==='liste')b.items.forEach(i=>{if(i.formule&&!bon(i.formule))delete i.formule});if(b.type==='minuteur'){b.etapes=b.etapes.filter(e=>bon(e.secondes));if(!bon(b.tours))b.tours='1';return b.etapes.length>0}if(b.type==='equipes'&&!bon(b.nombre))b.nombre='2';return true})
  return dit}
/* ce qui est déjà lisible d'une réponse en cours d'écriture : le titre, et les blocs terminés */
function partiel(t){const i=t.indexOf('{');if(i<0)return null;t=t.slice(i);const titre=/"titre"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(t),k=/"blocs"\s*:\s*\[/.exec(t),r={titre:titre?JSON.parse('"'+titre[1]+'"'):'',blocs:[]};if(!k)return r;let p=0,d=-1,s=false;for(let j=k.index+k[0].length;j<t.length;j++){const c=t[j];if(s){if(c==='\\')j++;else if(c==='"')s=false;continue}if(c==='"')s=true;else if(c==='{'||c==='['){if(!p++)d=j}else if(c==='}'||c===']'){if(!p)break;if(!--p)try{r.blocs.push(JSON.parse(t.slice(d,j+1)))}catch{}}}return r}
function lisReponse(t){const i=t.indexOf('{'),j=t.lastIndexOf('}');try{return JSON.parse(t.slice(i,j+1))}catch{return partiel(t)}}
return{TYPES,lisFormule,calcule,raconte,noms,verifie,partiel,lisReponse}
})()
if(typeof module!=='undefined')module.exports=OUTIL
