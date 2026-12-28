/* Entraîne le réseau d'Élan sur des gestes simulés et écrit poids.js. Usage : node entraine.cjs [gestes] */
const fs=require('node:fs'),E=require('./modele.js'),H=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const N=+process.argv[2]||120000,LOT=24,r=H(5),R=new E.Reseau();let o=0;for(let c=1;c<4;c++)for(let j=0;j<E.TAILLES[c];j++){const n=E.TAILLES[c-1];for(let i=0;i<=n;i++)R.w[o++]=i<n?(r()*2-1)*Math.sqrt(3/n)*(c===3?.3:1):0}
const m=new Float32Array(E.NB),v=new Float32Array(E.NB);let k=0,perte=0,nb=0
for(let g=0;g<N;g+=LOT){for(let i=0;i<LOT;i++){const x=E.exemple(r,null,null,.5);for(let q=0;q<2;q++){const e=x.film[r()*x.film.length|0];perte+=R.pente(e,x.C,e.b,1/LOT/2);nb++}}
 k++;const a=.006*Math.min(1,k/80)*(.5+.5*Math.cos(Math.PI*g/N))+2e-5;for(let i=0;i<E.NB;i++){const d=R.g[i];m[i]=.9*m[i]+.1*d;v[i]=.999*v[i]+.001*d*d;R.w[i]-=a*(m[i]/(1-.9**k))/(Math.sqrt(v[i]/(1-.999**k))+1e-8);R.g[i]=0}
 if(k%1000===0){console.log(g+LOT,'gestes, erreur',(perte/nb).toFixed(3));perte=nb=0}}
fs.writeFileSync(__dirname+'/poids.js',"'use strict'\n/* Les 233 nombres du modèle, appris sur des gestes simulés par entraine.cjs. */\nconst POIDS=["+[...R.w].map(x=>+x.toFixed(4)).join()+"]\nif(typeof module!=='undefined')module.exports=POIDS\n")
