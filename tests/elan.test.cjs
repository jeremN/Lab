const test=require('node:test'),assert=require('node:assert/strict'),E=require('../labs/ui/elan/modele.js'),POIDS=require('../labs/ui/elan/poids.js')
const H=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},G=E.grille(6,4,112,14,0,0,46)
const mesure=(R,n,graine,plus)=>{const r=H(graine),S={survol:[0,0],vitesse:[0,0],modele:[0,0]};let c=0,juste=0,vus=0;while(c<n){const x=E.exemple(r,plus?E.main(r,plus):undefined,G);if(x.b<0)continue;c++;const M=new E.Mesure();x.film.forEach((e,i)=>{const{p}=R.juge(e,x.C);M.voit(x.ts[i],e,x.C,p);const q=x.fin-x.ts[i];if(q<=200&&q>184){vus++;juste+=p.indexOf(Math.max(...p))===x.b}});const b=M.bilan(x.fin,x.b);for(const m in b){S[m][0]+=b[m].attente/n;S[m][1]+=b[m].inutiles/n}}return{...S,juste:juste/vus}}
test('le modèle a la taille annoncée',()=>{assert.equal(E.NB,233);assert.equal(POIDS.length,233);assert.ok(POIDS.every(Number.isFinite));assert.equal(E.INDICES.length,E.TAILLES[0]);assert.equal(E.TAILLES.slice(1).reduce((a,b)=>a+b),21)})
test('il fait mieux que les deux méthodes simples sur des gestes jamais vus',()=>{
 const s=mesure(new E.Reseau(POIDS),400,2027);assert.ok(s.juste>.93,'juste 200 ms avant le clic : '+s.juste);assert.ok(s.modele[0]<s.vitesse[0]&&s.modele[0]<s.survol[0]*.5,JSON.stringify(s));assert.ok(s.modele[1]<s.vitesse[1]*.4&&s.modele[1]<s.survol[1]*1.3,JSON.stringify(s))
})
test('les probabilités tiennent debout, même à l’arrêt ou sur la cible',()=>{
 const R=new E.Reseau(POIDS),g=new E.Geste();assert.equal(g.etat(0),null);for(const[x,y,t]of[[10,10,0],[10,10,8],[500,300,16],[500,300,900],[56,56,1000]]){g.bouge(x,y,t);const{p}=R.juge(g.etat(t+5),G),s=p.reduce((a,b)=>a+b,0);assert.ok(p.every(v=>v>=0&&v<=1)&&s<=1.0001,'somme '+s)}
 const e=g.etat(1400);assert.equal(e.v<.01,true,'la vitesse retombe quand la main s’arrête')
})
test('la pente calculée est la bonne',()=>{
 const r=H(5),R=new E.Reseau(POIDS),x=E.exemple(r,undefined,G),e=x.film[8],b=3,f=()=>{R.g.fill(0);return R.pente(e,x.C,b)};f();const g=R.g.slice();R.g.fill(0);for(const i of[0,33,119,121,170,223,224,228,232]){const w=R.w[i],h=.004;R.w[i]=w+h;const a=f();R.w[i]=w-h;const c=f();R.w[i]=w;const n=(a-c)/2/h;assert.ok(Math.abs(n-g[i])<.02+.05*Math.abs(n),`${i} : ${n} et ${g[i]}`)}
})
test('il apprend d’une main inhabituelle sans oublier les autres',()=>{
 const z={courbe:.4,court:-.16,vite:.7,vise:.12,attente:70},R=new E.Reseau(POIDS),avant=mesure(R,250,98,z),r=H(3),r2=H(4);for(let i=0;i<40;i++){const x=E.exemple(r,E.main(r,z),G);if(x.b>=0)E.apprend(R,x.film,x.C,x.b,r2)}
 const apres=mesure(R,250,98,z);assert.ok(apres.modele[1]<avant.modele[1]*.9,`inutiles ${avant.modele[1]} puis ${apres.modele[1]}`);assert.ok(apres.modele[0]<avant.modele[0]+25);assert.ok(mesure(R,250,99).juste>.92);assert.equal(E.apprend(R,[],G,0,r2),false)
})
test('le bilan compte l’attente et les chargements inutiles',()=>{
 const M=new E.Mesure(),e=(x,y,v=0,u=[1,0])=>({x,y,v,u}),p=new Array(24).fill(0);M.voit(0,e(56,56),G,p);M.voit(40,e(56,56),G,p);assert.equal(M.debut.survol.size,0,'pas avant 65 ms');M.voit(70,e(56,56),G,p);M.voit(80,e(56,56,1.05),G,p);p[2]=.5;M.voit(100,e(56,56),G,p);const b=M.bilan(370,0);assert.deepEqual(b.survol,{attente:200,inutiles:0});assert.equal(b.vitesse.inutiles,1);assert.deepEqual(b.modele,{attente:500,inutiles:1});const N=new E.Mesure();N.voit(0,e(56,56),G,p,2);assert.equal(N.debut.modele.size,0,'l’album déjà ouvert ne compte pas')
})
