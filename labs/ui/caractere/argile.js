'use strict'
/* Caractère, l'orbe. Celle du Lab, mais en pâte : son contour passe par les huit réglages, et la lumière suit les creux et les bosses. */
const ARGILE=(()=>{
const OR=2.399963,TOUR=6.2832,ANGLES=Array.from({length:8},(_,k)=>(-112.5+45*k)*Math.PI/180),MINI=.26,RAYON=v=>MINI+(1-MINI)*v/20
const NUEES=new Map;function points(n){if(NUEES.has(n))return NUEES.get(n);const P=[];for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y);P.push([Math.cos(i*OR)*r,y,Math.sin(i*OR)*r,(i*.7548777)%1])}NUEES.set(n,P);return P}
/* le contour : à chaque réglage un sommet, entre deux une courbe douce. Rend le rayon et sa pente. */
function contour(V,a){const q=((a-ANGLES[0])/TOUR*8%8+8)%8,i=Math.floor(q),t=q-i,A=RAYON(V[i%8]),B=RAYON(V[(i+1)%8]),e=(1-Math.cos(t*Math.PI))/2;return[A+(B-A)*e,(B-A)*Math.sin(t*Math.PI)/2*Math.PI*8/TOUR]}
const LUM=[-.6,-.54,.59]
/* pour chaque point visible : x, y (en rayons), ton 0 ou 1, trait le plus proche */
function forme(V,n,t,ondes,out,frisson=0){const P=points(n),cs=Math.cos(t*.12),sn=Math.sin(t*.12),T=new Float32Array(514);let moy=0;for(let i=0;i<256;i++){const c=contour(V,i/256*TOUR);T[i*2]=c[0];T[i*2+1]=c[1];moy+=c[0]/256}T[512]=T[0];T[513]=T[1];const Z=moy*.92,va=Math.sin(t*.85)*1.35;let k=0
  for(const p of P){const x=p[0]*cs+p[2]*sn,y=p[1],z=p[2]*cs-p[0]*sn;if(z<-.04)continue;const ro=Math.hypot(x,y)||1e-6,ca=x/ro,sa=y/ro;let q=Math.atan2(sa,ca)/TOUR;if(q<0)q+=1;q*=256;const i=Math.floor(q),f=q-i,r=T[i*2]+(T[i*2+2]-T[i*2])*f,d=T[i*2+1]+(T[i*2+3]-T[i*2+1])*f
    /* la normale de la pâte, exacte : celle de la surface (|p|/r)² + (z/Z)² = 1 */
    let nx=ro/r*ca+ro*d/(r*r)*sa,ny=ro/r*sa-ro*d/(r*r)*ca,nz=Math.max(0,z)/Z;let X=x*r,Y=y*r;const nn=Math.hypot(nx,ny,nz)||1;nx/=nn;ny/=nn;nz/=nn
    const s=X*.84-Y*.5-va,e0=Math.sqrt(s*s+.002),h0=.05*Math.exp(-e0/.17),g0=-h0*s/(e0*.17);let h=h0,gx=g0*.84,gy=-g0*.5
    for(const o of ondes){const dx=X-o.x,dy=Y-o.y,l=Math.hypot(dx,dy)||1,u=l-o.t*1.5,e=Math.sqrt(u*u+.002),v=o.f*Math.exp(-e/.13-o.t*1.6),g=-v*u/(e*.13);h+=v;gx+=g*dx/l;gy+=g*dy/l}
    if(frisson){const w=Math.sin(t*17+p[3]*40)*frisson;X+=w*nx;Y+=w*ny}
    X+=nx*h*.8;Y+=ny*h*.8;nx-=gx;ny-=gy;const m=Math.hypot(nx,ny,nz)||1;out[k++]=X;out[k++]=Y;out[k++]=(nx*LUM[0]+ny*LUM[1]+nz*LUM[2])/m*.82-.02>p[3]?1:0;out[k++]=Math.round(((q/256*TOUR-ANGLES[0])/TOUR*8%8+8)%8)%8}return k}
return{ANGLES,RAYON,MINI,contour,forme,points}
})()
if(typeof module!=='undefined')module.exports=ARGILE
