const test=require('node:test'),assert=require('node:assert/strict'),F=require('../labs/ui/premier-contact/franc.js')
const N=s=>s.replace(/\u00a0/g,' '),r=(o={})=>({etat:'rustine',cout:'lent',besoin:['systeme','mvp'],nom:'Mina',mail:'m@b.fr',quand:'mois',...o})
test('la réponse reprend ce qui a été dit',()=>{
 assert.equal(F.echo(r()),'C’est devenu un patchwork. Ça vous ralentit. Il te faut donc un design system et un MVP.')
 assert.match(N(F.echo(r({cout:'autre',autre:' les  retours. '}))),/Et il y a ça : « les retours »\. Il te/);assert.match(F.echo(r({besoin:['saispas']})),/ensemble\.$/)
 assert.equal(F.dit('besoin',r({besoin:['cle','neuf','audit']})),'Une fonction clé, un coup de neuf et un audit UX')
})
test('le verdict est franc, et change avec les réponses',()=>{
 const v=o=>F.avis(r(o));assert.equal(v({etat:'solide',cout:'rien'}).v,'non');assert.equal(v().v,'oui');assert.match(v().texte,/trois mois/);assert.equal(v({quand:'semaine'}).titre,'Pas cette semaine');assert.equal(v({quand:'semaine',besoin:['audit']}).v,'oui');assert.match(v({besoin:['audit']}).texte,/environ une semaine/);assert.equal(v({besoin:['systeme','mvp','cle','neuf']}).titre,'Trop pour une personne');assert.equal(v({besoin:['saispas']}).duree,'une heure')
})
test('toutes les combinaisons donnent des phrases complètes',()=>{
 const [E,C,B]=F.QUESTIONS.map(q=>q.o.map(o=>o[0])),b5=B.filter(x=>x!=='saispas'),B2=[['saispas']];for(let m=1;m<32;m++)B2.push(b5.filter((_,i)=>m>>i&1));let n=0
 for(const etat of E)for(const cout of C)for(const besoin of B2)for(const quand of['semaine','mois','calme']){const x=r({etat,cout,besoin,quand,autre:'ceci'}),t=F.echo(x)+F.avis(x).texte+F.avis(x).titre+F.avis(x).duree+F.resume(x);assert.doesNotMatch(t,/undefined|null|NaN|\s\s/,JSON.stringify(x));assert.ok(F.avis(x).texte.includes('Mina'));n++}assert.equal(n,5*5*32*3)
})
test('les adresses',()=>{for(const m of['a@b.fr',' a.b+c@d.co.uk '])assert.ok(F.mail(m),m);for(const m of['a@b','a b@c.fr','@b.fr','a@b.','a@.fr',''])assert.ok(!F.mail(m),m)})
