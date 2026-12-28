process.env.TZ='Europe/Paris'
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),S=require('../labs/tournesols/soleil.js')
const L=(nom,lat,lon)=>({nom,lat,lon}),PARIS=S.lieu('Europe/Paris'),pres=(a,b,e,m)=>assert.ok(Math.abs(a-b)<=e,`${m} : ${a} au lieu de ${b}`)
test('le lever et le coucher à Paris tombent à la bonne minute',()=>{
 // valeurs d'éphéméride, heure légale : solstices et équinoxe 2026
 for(const[m,d,l,c]of[[5,21,5*60+47,21*60+58],[11,21,8*60+41,16*60+56],[2,20,6*60+55,19*60+3]]){const j=S.jour(new Date(2026,m,d),PARIS);pres(j.lever,l,4,'lever');pres(j.coucher,c,4,'coucher')}
})
test('le soleil est à la bonne hauteur',()=>{
 pres(S.soleil(new Date('2026-06-21T11:52:00Z'),PARIS).el,64.6,.4,'midi d’été');pres(S.soleil(new Date('2026-12-21T11:49:00Z'),PARIS).el,17.7,.4,'midi d’hiver');const s=S.soleil(new Date('2026-06-21T11:52:00Z'),PARIS);pres(s.az,180,2,'plein sud');assert.ok(S.soleil(new Date('2026-06-21T06:00:00Z'),PARIS).az<100)
 const y=S.soleil(new Date('2026-12-21T02:00:00Z'),S.lieu('Australia/Sydney'));assert.ok(y.el>75&&(y.az<40||y.az>320),'à Sydney, le soleil de midi est au nord')
})
test('la lune a la bonne phase',()=>{
 pres(S.lune(new Date('2026-08-12T17:37:00Z'),PARIS).age%1,0,.02,'nouvelle lune, éclipse du 12 août 2026');pres(S.lune(new Date('2026-08-28T04:18:00Z'),PARIS).age,.5,.02,'pleine lune');pres(S.lune(new Date('2026-08-28T04:18:00Z'),PARIS).part,1,.01,'éclairée')
})
test('nuit polaire et jour sans fin',()=>{
 const T=L('Tromsø',69.65,18.96);assert.equal(S.jour(new Date(2026,11,21),T).toujours,'nuit');assert.equal(S.jour(new Date(2026,5,21),T).toujours,'jour');for(const x of[-65,69,90])assert.ok(S.regard(800,700,400,300,-9,150,S.jour(new Date(2026,5,21),L('',x,0)).H0,false).every(Number.isFinite))
})
test('chaque fuseau donne un lieu, même hors liste',()=>{for(const z of Intl.supportedValuesOf('timeZone').concat('','UTC','Etc/GMT+3')){const l=S.lieu(z);assert.ok(Math.abs(l.lat)<=90&&Number.isFinite(l.lon),z)}assert.equal(S.lieu('Europe/Paris').nom,'Paris')})
test('les fleurs vont d’est en ouest le jour, et reviennent la nuit',()=>{
 const r=(sx,sy,el,H)=>S.regard(800,750,sx,sy,el,H,70,false);const m=r(200,500,3,-65),z=r(800,200,40,0),s=r(1400,500,3,65);assert.ok(m[0]<-.4&&Math.abs(z[0])<.01&&z[1]<-.4&&s[0]>.4)
 const soir=r(1500,700,-12,90),aube=r(100,700,-12,-90);assert.ok(soir[0]>.2&&soir[1]>.4);assert.ok(aube[0]<-.2&&aube[1]>.4);assert.ok(S.regard(800,750,1500,700,-12,90,70,true)[0]<0);for(const v of[m,z,s,soir,aube]){pres(Math.hypot(...v),1,1e-9,'longueur');assert.ok(v[2]>0,'elle nous montre toujours sa face')}
})
test('la page est complète et reliée',()=>{
 const lit=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),h=lit('labs/tournesols/index.html');for(const[,f]of h.matchAll(/(?:src="|url\()([^")]+)/g))assert.ok(fs.existsSync(path.join(__dirname,'../labs/tournesols',f)),f);assert.match(lit('index.html'),/labs\/tournesols\//);assert.match(lit('labs/ui/tournesols/index.html'),/fleurs\.js[\s\S]*app\.js/);assert.equal(S.heure(1439.8),'0\u00a0h\u00a000');assert.equal(S.heure(545),'9\u00a0h\u00a005')
})
