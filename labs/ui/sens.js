'use strict'
/* Lit le petit modèle de mots.js : chaque mot est un point dans un espace de sens. Deux mots proches ont un cosinus élevé. */
const SENS=(()=>{
const octets=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),D=MOTS.dim,brut=new Int8Array(octets(MOTS.vecteurs).buffer),F=octets(MOTS.frequences),mots=[],index=new Map()
for(const l of MOTS.texte.split('|')){const[m,...f]=l.split(','),i=mots.push(m)-1;index.set(m,i);for(const x of f){const g=m.slice(0,parseInt(x[0],36))+x.slice(1);if(!index.has(g))index.set(g,i)}}
const N=mots.length,V=new Float32Array(N*D);for(let i=0;i<N;i++){let s=0;for(let k=0;k<D;k++)s+=brut[i*D+k]**2;s=Math.sqrt(s);for(let k=0;k<D;k++)V[i*D+k]=brut[i*D+k]/s}
const nu=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/æ/g,'ae'),sansAccent=new Map();for(const[f,i]of index)if(!sansAccent.has(nu(f)))sansAccent.set(nu(f),i)
/* une faute de frappe : une lettre changée, oubliée ou en trop */
const voisin=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++e>1)return false;if(a.length>b.length)i++;else if(a.length<b.length)j++;else{i++;j++}}return e+(a.length-i)+(b.length-j)<=1}
const trouve=m=>{m=m.toLowerCase().replace(/^(?:l|d|j|m|t|s|c|n|qu|jusqu|lorsqu|puisqu)['’]/,'');if(m.length<2)return-1;const i=index.get(m);if(i!==undefined)return i;const n=nu(m),j=sansAccent.get(n);if(j!==undefined)return j;if(n.length>4)for(const[f,k]of sansAccent)if(f[0]===n[0]&&voisin(f,n))return k;return-1}
const vec=i=>V.subarray(i*D,i*D+D),norme=v=>{let s=0;for(const x of v)s+=x*x;s=Math.sqrt(s)||1;return v.map(x=>x/s)},cos=(a,b)=>{let s=0;for(let k=0;k<D;k++)s+=a[k]*b[k];return s}
/* mots trop courants pour porter le sens d'une phrase */
const VIDES=new Set('être avoir faire aller pouvoir devoir vouloir falloir tout même autre plus très bien encore aussi quand comme chose fois petit grand là ici non oui jamais toujours alors'.split(' ')),decoupe=t=>t.match(/[\p{L}]+(?:-[\p{L}]+)*(?:['’](?=\p{L}))?/gu)||[]
function phrase(t){const v=new Float32Array(D),lus=[];for(const m of decoupe(t.replace(/([’'])/g,'$1 '))){const i=trouve(m.replace(/['’]$/,''));if(i<0||VIDES.has(mots[i]))continue;const p=1/(1+10**(F[i]/40+1.5-4.8));lus.push(m);for(let k=0;k<D;k++)v[k]+=V[i*D+k]*p}return{v:norme(v),lus}}
const proches=(v,n,max=N,sauf)=>{const r=[];for(let i=0;i<max;i++){if(sauf&&sauf.has(i))continue;const c=cos(v,vec(i));if(r.length<n||c>r[r.length-1][1]){let j=r.length;while(j&&r[j-1][1]<c)j--;r.splice(j,0,[i,c]);if(r.length>n)r.pop()}}return r}
return{D,N,M:MOTS.montres,mots,trouve,vec,cos,norme,phrase,proches,places:new Uint16Array(octets(MOTS.places).buffer)}
})()
