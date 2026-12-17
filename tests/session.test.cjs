const {test}=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
const source=fs.readFileSync(__dirname+'/../labs/session.js','utf8')
function open(storage){
 const window={}
 const document={createElement:()=>({style:{},setAttribute(){}}),body:{append(){}}}
 vm.runInNewContext(source,{window,document,localStorage:storage,setTimeout(){},clearTimeout(){}})
 return window.LabSession
}
function memory(){
 return {getItem(key){return this[key]??null},setItem(key,value){this[key]=value},removeItem(key){delete this[key]}}
}
test('Une ancienne session ne remplace pas une partie plus récente',()=>{
 const db=memory(),a=open(db),b=open(db)
 a.read('partie');b.read('partie')
 assert.ok(a.write('partie','{"n":1}'))
 assert.equal(b.write('partie','{"n":2}'),false)
 assert.equal(JSON.parse(db.partie).n,1)
})
test('Reprise de la dernière copie valide après troncature du JSON',()=>{
 const db=memory(),a=open(db)
 a.write('jeu','{"n":1}');a.write('jeu','{"n":2}')
 db.jeu='{"n":'
 const b=open(db)
 assert.equal(b.read('jeu',s=>s.n>0).n,1)
 b.write('jeu','{"n":3}')
 assert.equal(JSON.parse(db['lab-previous:jeu']).n,1)
 assert.equal(JSON.parse(db.jeu).n,3)
})
test('Sauvegarde invalide isolée, aucune réapparition après suppression explicite',()=>{
 const db=memory(),a=open(db)
 db.jeu='{"n":-1}'
 assert.equal(a.read('jeu',s=>s.n>0),undefined)
 a.write('jeu','{"n":3}')
 assert.equal(db['lab-damaged:jeu'],'{"n":-1}')
 a.write('jeu','{"n":4}');db.removeItem('jeu')
 assert.equal(open(db).read('jeu'),undefined)
})
test('Stockage refusé et quota épuisé préservent les parties existantes',()=>{
 const db=memory()
 db.jeu='{"n":1}';db.autre='{"n":2}'
 db.setItem=()=>{throw Object.assign(Error(),{name:'QuotaExceededError'})}
 assert.equal(open(db).write('jeu','{"n":3}'),false)
 assert.equal(db.jeu,'{"n":1}');assert.equal(db.autre,'{"n":2}')
 db.getItem=()=>{throw Error()}
 const a=open(db)
 assert.equal(a.read('jeu'),undefined)
 assert.equal(a.write('jeu','{}'),false)
})
test('Le quota ne libère que la copie du jeu actif si sa partie est valide',()=>{
 const db=memory(),a=open(db)
 db.jeu='{"n":1}'
 db['lab-previous:jeu']=db['lab-previous:autre']='{"n":0}'
 const set=db.setItem
 db.setItem=function(k,v){
  if(this['lab-previous:jeu'])throw Object.assign(Error(),{name:'QuotaExceededError'})
  set.call(this,k,v)
 }
 a.read('jeu')
 assert.ok(a.write('jeu','{"n":2}'))
 assert.equal(db['lab-previous:autre'],'{"n":0}')
 db.jeu='{'
 const b=open(db)
 assert.equal(b.read('jeu').n,1)
 assert.equal(b.write('jeu','{"n":3}'),false)
 assert.equal(db['lab-previous:jeu'],'{"n":1}')
})
