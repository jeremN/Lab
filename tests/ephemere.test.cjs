const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path')
const D=path.join(__dirname,'../labs/ui/ephemere'),O=require(path.join(D,'outil.js')),L=require(path.join(D,'lecteur.js')),jour=new Date(2026,11,27)
const lis=t=>{const r=L.lis(t,{jour});if(!r)return null;const v=O.verifie(r);assert.equal(v.blocs.length,r.blocs.length,t+' : aucun bloc perdu');return{...v,besoin:r.besoin}}
const calc=(f,e={})=>O.calcule(O.lisFormule(f),i=>e[i])
test('Le calculateur respecte les priorités et refuse le code',()=>{
 assert.equal(calc('2+3*4'),14);assert.equal(calc('(2+3)*4'),20);assert.equal(calc('10-3-2'),5);assert.equal(calc('-x*2',{x:3}),-6);assert.equal(calc('5/0'),0);assert.equal(calc('max(1,2)'),2)
 assert.equal(calc('max(1,arrondi(2.6))'),3);assert.equal(calc('si(x>3,10,20)',{x:4}),10);assert.equal(calc('total(b)*2',{'total:b':3}),6)
 for(const f of['alert(1)','x;y','constructor(1)','a.b','`x`','2+','(1','"a"'])assert.throws(()=>calc(f,{x:1,y:1,a:1}),f)
})
test('Un outil mal décrit perd ses blocs faux, jamais ses blocs justes',()=>{
 const v=O.verifie({titre:'T',blocs:[{type:'nombre',id:'a',valeur:'12,5',max:3},{type:'script',id:'x'},{type:'resultat',formule:'a*2'},{type:'resultat',formule:'b*2'},{type:'resultat',formule:'fetch(a)'},{type:'heures',villes:[{nom:'?',fuseau:'Nulle/Part'}]},{type:'parts',gens:'rien',formule:'a'},{type:'choix',id:'c',options:['seul']},null,3]})
 assert.deepEqual(v.blocs.map(b=>b.type),['nombre','resultat']);assert.equal(v.blocs[0].valeur,12.5);assert.ok(v.blocs[0].max>=12.5)
 assert.deepEqual(O.verifie(null).blocs,[]);assert.deepEqual(O.verifie({blocs:'non'}).blocs,[])
})
test('Une réponse en cours d’écriture montre ses blocs terminés',()=>{
 const t='Voici : {"titre":"À deux","blocs":[{"type":"nombre","id":"a","nom":"un } piège","valeur":2},{"type":"resu'
 assert.equal(O.partiel(t).titre,'À deux');assert.equal(O.partiel(t).blocs.length,1);assert.equal(O.partiel('rien'),null);assert.equal(O.lisReponse('```json\n{"titre":"x","blocs":[]}\n```').titre,'x')
})
test('Le lecteur maison trouve l’outil, les nombres et les prénoms',()=>{
 const p=lis('Partager l’addition de 87 € à 5, Léa n’a pas bu. Tom non plus'),g=p.blocs.find(b=>b.type==='gens');assert.equal(p.besoin,'partage');assert.equal(p.blocs[0].valeur,87);assert.equal(g.noms.length,5);assert.deepEqual(g.noms.slice(0,3),['Toi','Léa','Tom']);assert.deepEqual(g.traits[0].oui,[true,false,false,true,true])
 const e=x=>({total:87,poste:p.blocs[1].valeur,tous:5,'total:boit':3,boit:x}),f=O.lisFormule(p.blocs.find(b=>b.type==='parts').formule),v=x=>O.calcule(f,i=>e(x)[i]);assert.ok(Math.abs(v(1)*3+v(0)*2-87)<1e-9,'la somme des parts fait l’addition')
 for(const[t,b]of[['resto 60 € on est 4','partage'],['Le loyer de 1350 € à 3','partage'],['Une pâte à crêpes pour 7','recette'],['200 g de farine et 3 œufs pour 4, on est 7','recette'],['3 équipes avec Léa, Tom, Inès et Paul','equipes'],['Appeler Tokyo et Montréal','heures'],['25 min de travail, 5 de pause, 4 fois','minuteur'],['Un œuf mollet','minuteur'],['350 °F en °C','conversion'],['Train à 45 € ou voiture, 320 km à 3','transport'],['500 g à 3,20 € ou 750 g à 4,50 €','format'],['Économiser 1 200 € avant juin','epargne'],['Combien de dodos avant Noël','rebours'],['-30 % sur 89 €','remise'],['Valise pour 6 jours à la mer','valise'],['Pizza, sushi ou tacos ce soir ?','tirage']])assert.equal(lis(t)?.besoin,b,t)
 for(const x of['Un poème sur la mer','Préparer un gâteau','Combien de temps dure la grossesse','Raconte une blague'])assert.equal(L.lis(x,{jour}),null,x)
 assert.equal(lis('Combien de dodos avant Noël').blocs[0].valeur,'2027-12-25');assert.equal(lis('Économiser 1 200 € avant juin').blocs[2].valeur,6);assert.equal(lis('200 g de farine et 3 œufs pour 4, on est 7').blocs[0].valeur,7)
})
