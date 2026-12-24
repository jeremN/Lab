/* Transforme une liste collée en arbre : sorties de du, tree, npm ls, chemins ou « nom taille ».
   Une branche : {nom, poids, enfants}. Sans aucune taille, chaque ligne sans enfant pèse 1. */
'use strict'
const UNITES={'':1,o:1,b:1,k:1024,m:1048576,g:1073741824,t:1099511627776}
function octets(v,u=''){return parseFloat(v.replace(',','.'))*UNITES[(u[0]||'').toLowerCase()]}
function lisListe(texte,racine='Ma liste'){
  const lignes=texte.split(/\r?\n/).filter(l=>l.trim()),tete={nom:racine,poids:0,enfants:[]}
  const U='([KMGTkmgt]i?[oOBb]?|[oOBb])',arbre=lignes.some(l=>/[├└]|^[|`+\\]--/.test(l))
  let tailles=false
  if(arbre){
    const pile=[tete]
    for(const l of lignes){
      const m=l.match(/^((?:[│|]\s{2,3}|[│|]\s|\s{2,4})*)(?:[├└+`\\][─-]+[┬]?[─-]*\s?)(.*)$/)
      if(!m){if(!/^\d+ (director|dossier|répertoire)/.test(l)&&pile.length===1&&!tete.enfants.length)tete.nom=l.trim().replace(/^\[.*?\]\s*/,'')||racine;continue}
      const niveau=(m[1].match(/[│|]\s*|\s{2,4}/g)||[]).length
      let nom=m[2].trim(),poids=null
      const t=nom.match(new RegExp('^\\[\\s*([\\d.,]+)\\s*'+U+'?\\s*\\]\\s*(.*)$'))||nom.match(new RegExp('^\\(\\s*([\\d.,]+)\\s*'+U+'\\s*\\)\\s*(.*)$'))
      if(t){poids=octets(t[1],t[2]);nom=t[3];tailles=true}
      else{const f=nom.match(new RegExp('^(.*?)\\s+\\(?([\\d.,]+)\\s*'+U+'\\)?$'));if(f){nom=f[1];poids=octets(f[2],f[3]);tailles=true}}
      nom=nom.replace(/\s+(deduped|invalid|extraneous).*$/,'').replace(/\/$/,'');if(!nom)continue
      const e={nom,poids,enfants:[]};pile.length=Math.min(pile.length,niveau+1);pile[pile.length-1].enfants.push(e);pile.push(e)
    }
  }else{
    /* du sans unité compte en kibioctets. */
    for(const l of lignes){
      let chemin,poids=null,m
      if(m=l.match(new RegExp('^\\s*([\\d.,]+)\\s*'+U+'?\\s+(\\S.*)$'))){chemin=m[3];poids=octets(m[1],m[2]||'k');tailles=true}
      else if(m=l.match(new RegExp('^\\s*(.*?\\S)[\\s:;]+([\\d.,]+)\\s*'+U+'\\s*$'))){chemin=m[1];poids=octets(m[2],m[3]);tailles=true}
      else chemin=l.trim().replace(/^[-*•]\s+/,'')
      const bouts=chemin.replace(/\\/g,'/').split('/').filter(x=>x&&x!=='.')
      if(!bouts.length){tete.poids=poids||0;continue}
      if(bouts[0][0]==='@'&&bouts.length>1)bouts.splice(0,2,bouts[0]+'/'+bouts[1])
      let e=tete;for(const b of bouts){let s=e.enfants.find(x=>x.nom===b);if(!s)e.enfants.push(s={nom:b,poids:null,enfants:[]});e=s}
      if(poids!=null)e.poids=poids
    }
    let e=tete;while(e.enfants.length===1&&e.enfants[0].enfants.length&&!e.poids)e=e.enfants[0]
    if(e!==tete)Object.assign(tete,e)
  }
  pese(tete,tailles);return{racine:tete,tailles}
}
/* Un dossier pèse au moins la somme de ses enfants ; le reste devient « fichiers directs ». */
function pese(e,tailles){
  if(!e.enfants.length){e.poids=e.poids??(tailles?0:1);return e.poids}
  const s=e.enfants.reduce((q,x)=>q+pese(x,tailles),0)
  if(tailles&&e.poids>s*1.001&&e.poids-s>1)e.enfants.push({nom:'fichiers directs',poids:e.poids-s,enfants:[]})
  e.poids=Math.max(e.poids||0,s)
  e.enfants=e.enfants.filter(x=>x.poids>0).sort((a,b)=>b.poids-a.poids);return e.poids
}
if(typeof module!=='undefined')module.exports={lisListe,pese}
