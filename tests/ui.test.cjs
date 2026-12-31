const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {lisListe}=require('../labs/ui/cellules/lecture.js')
const racine=path.join(__dirname,'..'),enfant=(e,n)=>e.enfants.find(x=>x.nom===n)

test('Chaque carte UI mène à une page complète qui revient au Lab',()=>{
 const html=fs.readFileSync(path.join(racine,'index.html'),'utf8')
 const pages=[...html.matchAll(/href="(labs\/ui\/[^"]+)"/g)].map(m=>m[1])
 assert.equal(pages.length,84)
 for(const p of pages){
  const dossier=path.dirname(path.join(racine,p)),t=fs.readFileSync(path.join(racine,p),'utf8')
  assert.ok(fs.existsSync(path.join(dossier,'apercu.webp')),p)
  assert.match(t,/href="\.\.\/\.\.\/\.\.\/index\.html#ui"/)
  assert.match(t,/<p class=\"geste\">.*<a href=\"https:\/\/(x\.com\/\w+\/status\/\d+|github\.com\/[\w-]+\/[\w-]+|loading\.dev\/|samacquaviva\.com\/|jeantimex\.github\.io\/Intertidal\/\?scene=lighthouse|wattenberger\.com\/thoughts\/[\w-]+|arxiv\.org\/pdf\/[\d.]+|www\.motionpictures\.org\/20\d\d\/[\w\/-]+|territorystudio\.com\/project\/[\w-]+\/|vfxvoice\.com\/[\w-]+\/)\"/s,p+' cite sa source')
  for(const m of t.matchAll(/(?:src|href)="((?!http|#)[^"]+)"/g))assert.ok(fs.existsSync(path.join(dossier,m[1].split('#')[0])),p+' → '+m[1])
 }
})
test('du : le poids non détaillé devient des fichiers directs',()=>{
 const {racine:r}=lisListe('4.0K\t./a/b\n12K\t./a\n20K\t.')
 assert.equal(r.poids,20480)
 assert.equal(enfant(enfant(r,'a'),'b').poids,4096)
 assert.equal(enfant(r,'fichiers directs').poids,8192)
})
test('npm ls : sans taille, chaque paquet compte pour un',()=>{
 const {racine:r,tailles}=lisListe('site@1.0.0\n├── react@18.2.0\n├─┬ vite@5.0.0\n│ ├── esbuild@0.19.0\n│ └── rollup@4.0.0\n└── zod@3.0.0')
 assert.equal(tailles,false)
 assert.equal(r.poids,4)
 assert.equal(enfant(r,'vite@5.0.0').poids,2)
})
test('tree et « nom taille » lisent les unités',()=>{
 const t=lisListe('.\n├── [4.0K]  src\n│   └── [ 12K]  a.js\n└── [ 1.5M]  img.png\n\n1 directory, 2 files').racine
 assert.equal(enfant(t,'img.png').poids,1572864)
 assert.equal(enfant(t,'src').poids,12288)
 const n=lisListe('react 6,5 Mo\n@types/node: 2 MB').racine
 assert.equal(enfant(n,'@types/node').poids,2097152)
 assert.equal(enfant(n,'react').poids,6815744)
})

test('Le petit modèle de sens rapproche des phrases sans mot commun',()=>{
 const lis=f=>fs.readFileSync(path.join(racine,'labs/ui',f),'utf8')
 const S=new Function(lis('mots.js')+lis('sens.js').replace("'use strict'",'')+';return SENS')()
 const p=(a,b)=>S.cos(S.phrase(a).v,S.phrase(b).v)
 assert.ok(p('Un chien dort dans le jardin','Le chat se repose sous un arbre')>.5)
 assert.ok(p('Un chien dort dans le jardin','La bourse s’effondre')<.15)
 assert.equal(S.mots[S.trouve('chevaux')],'cheval')
 assert.equal(S.mots[S.trouve('l’amour')],'amour')
 assert.equal(S.trouve('xqzt'),-1)
})
