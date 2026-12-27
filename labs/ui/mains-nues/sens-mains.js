'use strict'
/* Mains nues, l'arithmétique des mots : fondre deux mots en un troisième, ouvrir un mot en deux. Tout vient du petit modèle de sens, rien n'est écrit d'avance. */
const ALCHIMIE=(()=>{
const rac=m=>m.normalize('NFD').replace(/[^a-z]/g,'').slice(0,4),proche=(S,a,b)=>rac(S.mots[a])===rac(S.mots[b])
/* le mot qui ressemble aux deux à la fois, pas à un seul */
function entre(S,a,b,n,sauf=new Set){const va=S.vec(a),vb=S.vec(b),R=[];for(let i=0;i<S.M;i++){if(i===a||i===b||sauf.has(i)||proche(S,i,a)||proche(S,i,b))continue;const v=S.vec(i),p=S.cos(v,va),q=S.cos(v,vb);R.push({i,p,q,s:Math.min(p,q)+.2*(p+q)})}return R.sort((x,y)=>y.s-x.s).slice(0,n)}
const fond=(S,a,b,sauf)=>entre(S,a,b,1,sauf)[0].i
/* deux mots dont la somme redonne celui-ci, et qui se ressemblent le moins possible */
function ouvre(S,w,sauf=new Set){const v=S.vec(w),P=S.proches(v,46,S.M,new Set([w,...sauf])).map(x=>x[0]).filter(i=>!proche(S,i,w));let m=-9,r=null;for(let x=0;x<P.length;x++)for(let y=x+1;y<P.length;y++){const i=P[x],j=P[y];if(proche(S,i,j))continue;const a=S.vec(i),b=S.vec(j),q=S.cos(S.norme(a.map((t,k)=>t+b[k])),v)-.42*S.cos(a,b);if(q>m){m=q;r=[i,j]}}return r}
return{entre,fond,ouvre}
})()
if(typeof module!=='undefined')module.exports=ALCHIMIE
