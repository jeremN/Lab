const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),K=require('../labs/ui/face-cachee/savoir.js')
const l=f=>fs.readFileSync(path.join(__dirname,'../labs/ui',f),'utf8'),S=new Function(l('mots.js')+l('sens.js').replace("'use strict'",'')+';return SENS')()
test('chaque question tombe où il faut',()=>{
 for(const[q,g,t]of[['Comment faire lever une pâte à pain ?','connu','la cuisine'],['Comment tresser un panier en osier ?','connu','les gestes'],['Qui était Napoléon ?','connu','l’histoire'],['Quelle est la capitale du Pérou ?','connu','les pays'],['Qu’est-ce qu’un opéra ?','connu','les arts'],['Où ma grand-mère cachait-elle ses clés ?','perso'],['À quoi pensait mon père ce matin ?','perso'],['Est-ce que je dois quitter mon travail ?','choix'],['Il fera beau demain ?','avenir'],['Qui a gagné le match hier soir ?','recent'],['Quel temps faisait-il à Oran en mai 1911 ?','precis'],['Comment soigner mon chat ?','connu'],['xqzt brlm','inconnu']]){const r=K.lis(q,S);assert.equal(r.genre,g,q);if(t)assert.equal(r.terrain,t,q);assert.ok(Math.abs(Math.hypot(...r.d)-1)<1e-6)}
})
test('elle calcule vraiment',()=>{for(const[q,r]of[['17 fois 23',391],['12,5 + 3',15.5],['9 - 14',-5],['10 divisé par 4',2.5],['3 x 4',12],['7 / 0',null],['bonjour',null]])assert.equal(K.calcul(q),r,q)})
test('le jour et la nuit ne se mélangent pas',()=>{
 const k=[.5,.38,.78],n=Math.hypot(...k),jour=d=>d.reduce((a,x,i)=>a+x*k[i]/n,0);for(const t of K.T)assert.ok(jour(t.d)>.45,t.nom+' '+jour(t.d));for(const o of Object.values(K.OMBRE))assert.ok(jour(o.d)<-.2,o.nom+' '+jour(o.d))
})
test('ce qu’on lui apprend se retrouve, sans confusion',()=>{
 const a=K.lis('Où ma grand-mère cachait-elle ses clés ?',S),A=[{q:a.q,v:a.v,lus:a.lus,texte:'Dans le four.'}];for(const q of['Où ma grand-mère cachait-elle ses clés ?','Tu sais où ma grand-mère cachait ses clés ?'])assert.ok(K.retrouve(K.lis(q,S),A,S),q);for(const q of['Où mon frère range-t-il son vélo ?','Comment allait ma grand-mère ?','Qui était Napoléon ?'])assert.equal(K.retrouve(K.lis(q,S),A,S),null,q)
})
