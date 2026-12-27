'use strict'
/* Mains nues, les mains. Vingt et un repères par main, qu'ils viennent de la caméra ou d'un modèle ; ce fichier dit ce qu'elles font et les habille de points. Unité : la paume, du poignet à la base du majeur. */
const MAINS=(()=>{
const borne=(v,a,b)=>v<a?a:v>b?b:v
const O=[[0,0,0],[-.28,-.12,-.05],[-.53,-.36,-.08],[-.74,-.57,-.09],[-.92,-.75,-.1],[-.3,-.92,0],[-.38,-1.32,-.05],[-.42,-1.58,-.08],[-.44,-1.8,-.1],[-.04,-1,0],[-.06,-1.45,-.05],[-.07,-1.74,-.08],[-.07,-1.98,-.1],[.19,-.93,0],[.24,-1.34,-.05],[.27,-1.61,-.08],[.29,-1.83,-.1],[.39,-.79,0],[.5,-1.08,-.04],[.57,-1.28,-.06],[.63,-1.46,-.08]]
const P=[[0,0,0],[-.25,-.15,-.1],[-.46,-.4,-.22],[-.57,-.71,-.32],[-.55,-1,-.38],[-.3,-.92,0],[-.47,-1.24,-.2],[-.6,-1.24,-.36],[-.6,-1.05,-.4],[-.04,-1,0],[-.08,-1.38,-.16],[-.12,-1.62,-.27],[-.15,-1.82,-.36],[.19,-.93,0],[.22,-1.31,-.12],[.22,-1.57,-.2],[.21,-1.78,-.27],[.39,-.79,0],[.49,-1.09,-.08],[.54,-1.3,-.13],[.58,-1.49,-.18]]
const F=[[0,0,0],[-.25,-.15,-.12],[-.42,-.42,-.28],[-.36,-.68,-.44],[-.12,-.74,-.52],[-.3,-.92,0],[-.36,-1.12,-.34],[-.31,-.86,-.46],[-.27,-.68,-.34],[-.04,-1,0],[-.07,-1.19,-.36],[-.04,-.88,-.5],[-.02,-.68,-.36],[.19,-.93,0],[.2,-1.1,-.35],[.19,-.82,-.47],[.17,-.64,-.34],[.39,-.79,0],[.43,-.94,-.3],[.39,-.72,-.41],[.35,-.57,-.3]]
const d3=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),mel=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k],milieu=p=>mel(p[4],p[8],.5)
/* une main imaginaire : c'est la pince, entre pouce et index, qui se pose au point demandé */
function modele({x,y,u,pince=0,poing=0,cote=1,angle=0,souffle=0}){const s=cote<0?-1:1,ca=Math.cos(angle*s),sa=Math.sin(angle*s),p=O.map((o,i)=>{let q=mel(mel(o,P[i],pince),F[i],poing);if(i>4&&!poing){const k=((i-5)%4)*.012*Math.sin(souffle+i*.35);q=[q[0]+k,q[1]+k*.6,q[2]-k]}return[(q[0]*ca-q[1]*sa)*s,q[0]*sa+q[1]*ca,q[2]]}),m=milieu(p);return p.map(q=>[x+(q[0]-m[0])*u,y+(q[1]-m[1])*u,q[2]*u])}
/* ce que fait une main vue par la caméra ; l'image est retournée, comme dans un miroir */
function lit(brut,aspect){const p=brut.map(([x,y,z])=>[(1-x)*aspect,y,z*aspect]),t=Math.max(d3(p[0],p[9]),d3(p[5],p[17])*1.3,1e-4),/* le repère est le point de pincement : deux mains qui se touchent se touchent aussi à l'écran */c=milieu(p);return{x:c[0]/aspect,y:c[1],t,pts:p.map(q=>[(q[0]-c[0])/t,(q[1]-c[1])/t,(q[2]-c[2])/t]),pince:d3(p[4],p[8])/t,poing:[8,12,16,20].reduce((s,i)=>s+d3(p[i],p[0]),0)/4/t}}
/* filtre « un euro » : calme quand la main est lente, vif quand elle file */
class Euro{constructor(min=1.4,b=5){this.min=min;this.b=b;this.v=null;this.d=0}passe(x,dt){if(this.v===null){this.v=x;return x}const al=f=>{const r=2*Math.PI*f*dt;return r/(r+1)};this.d+=((x-this.v)/dt-this.d)*al(1.2);this.v+=(x-this.v)*al(this.min+this.b*Math.abs(this.d));return this.v}}
/* d'une image à l'autre : garder la même main, lisser, pardonner une image perdue */
class Suivi{constructor(){this.mains=[];this.n=0}
  passe(vues,t,aspect=4/3){const L=vues.map(v=>({...lit(v.pts,aspect),cote:v.cote})),libres=new Set(L),D=[];for(const m of this.mains)for(const l of L)D.push([Math.hypot(l.x-m.x,l.y-m.y)+(l.cote===m.cote?0:.06),m,l]);const pris=new Set;for(const[d,m,l]of D.sort((a,b)=>a[0]-b[0]))if(d<.4&&!pris.has(m)&&libres.has(l)){pris.add(m);libres.delete(l);this.suit(m,l,t)}
    for(const l of libres)if(this.mains.length<2||this.mains.some(m=>!pris.has(m))){if(this.mains.length>1)this.mains=this.mains.filter(m=>pris.has(m));const m={id:'c'+this.n++,cote:l.cote,fx:new Euro,fy:new Euro,ft:new Euro(.8,2),pts:l.pts,vu:t,ne:t,serre:0,poing:false,t:0};pris.add(m);this.mains.push(m);this.suit(m,l,t)}
    this.mains=this.mains.filter(m=>t-m.vu<320);return this.mains}
  suit(m,l,t){const dt=borne((t-m.vu)/1000,.008,.2);m.vu=t;m.x=m.fx.passe(l.x,dt);m.y=m.fy.passe(l.y,dt);m.t=m.ft.passe(l.t,dt);const k=1-Math.exp(-dt*26);m.pts=m.pts.map((p,i)=>mel(p,l.pts[i],k));m.poing=l.poing<(m.poing?1.05:.92);
    /* pincer demande de vraiment serrer, lâcher demande de vraiment ouvrir : sinon le mot tremble entre les deux */
    const serre=m.serre?l.pince<.44:l.pince<.27&&!m.poing;m.hesite=serre!==!!m.serre?(m.hesite||0)+1:0;if(m.hesite>1){m.serre=serre?1:0;m.hesite=0}m.ecart=l.pince}}
/* ---- l'habit de points ---- */
const PEAU=[];{const os=(a,b,ra,rb,n,k,bout)=>{for(let i=0;i<n;i++)for(let j=0;j<k;j++)PEAU.push({a,b,t:i/n,r:ra+(rb-ra)*i/n,th:(j+(i%2)/2)/k*6.283,e:0});if(bout)for(const[e,q]of[[.55,k-2],[.95,4]])for(let j=0;j<q;j++)PEAU.push({a,b,t:1,r:rb,th:j/q*6.283,e})}
  const N=[[1,2,.16,.145,4,11],[2,3,.14,.125,4,10],[3,4,.12,.1,4,9,1]];for(const[k,r]of[[5,1],[9,1.03],[13,.96],[17,.82]])N.push([k,k+1,.128*r,.112*r,k===17?5:6,9],[k+1,k+2,.11*r,.1*r,4,9],[k+2,k+3,.098*r,.08*r,4,8,1]);for(const o of N)os(...o);
  for(let i=0;i<13;i++)for(let j=0;j<15;j++)for(const c of[-1,1])PEAU.push({u:(j+(i%2)/2)/14.5,v:i/12.5,c})}
/* remplit out de x, y, éclat (0 à 1), près des doigts qui pincent (0 à 1) */
function habille(p,u,out){const ex=[mel(p[5],p[17],-.17),p[9],p[13],mel(p[5],p[17],1.15)],bas=[mel(p[1],p[2],.25),mel(p[0],p[17],.2).map((v,i)=>v+(p[17][i]-p[5][i])*.2)],dx=p[17][0]-p[5][0],dy=p[17][1]-p[5][1];/* de quel côté regarde la paume */const nz=(p[5][0]-p[0][0])*(p[17][1]-p[0][1])-(p[5][1]-p[0][1])*(p[17][0]-p[0][0]),sens=nz<0?-1:1;let n=0;const w1=[(p[17][0]-p[0][0]),(p[17][1]-p[0][1]),(p[17][2]-p[0][2])],w2=[(p[5][0]-p[0][0]),(p[5][1]-p[0][1]),(p[5][2]-p[0][2])];let N=[w1[1]*w2[2]-w1[2]*w2[1],w1[2]*w2[0]-w1[0]*w2[2],w1[0]*w2[1]-w1[1]*w2[0]];const ln=Math.hypot(...N)||1;N=N.map(x=>x/ln)
  for(const s of PEAU){let x,y,z,a,b,c;if(s.c){const q=s.u*3,i=Math.min(2,Math.floor(q)),h=mel(ex[i],ex[i+1],q-i),g=mel(bas[0],bas[1],s.u),m=mel(g,h,s.v),k=Math.sqrt(Math.max(0,1-(2*s.u-1)**2)),e=.15*u*k*s.c;x=m[0]+N[0]*e;y=m[1]+N[1]*e;z=m[2]+N[2]*e;const l=(2*s.u-1)*.8,ld=Math.hypot(dx,dy)||1;a=N[0]*k*s.c+dx/ld*l;b=N[1]*k*s.c+dy/ld*l;c=N[2]*k*s.c}
    else{const A=p[s.a],B=p[s.b],vx=B[0]-A[0],vy=B[1]-A[1],vz=B[2]-A[2],l=Math.hypot(vx,vy,vz)||1,tx=vx/l,ty=vy/l,tz=vz/l;let ax=-ty,ay=tx,az=0;const la=Math.hypot(ax,ay);if(la<.05){ax=1;ay=0}else{ax/=la;ay/=la}const bx=ty*az-tz*ay,by=tz*ax-tx*az,bz=tx*ay-ty*ax,co=Math.cos(s.th),si=Math.sin(s.th),ce=Math.sqrt(1-s.e*s.e);a=(ax*co+bx*si)*ce+tx*s.e;b=(ay*co+by*si)*ce+ty*s.e;c=(az*co+bz*si)*ce+tz*s.e;const r=s.r*u;x=A[0]+vx*s.t+a*r;y=A[1]+vy*s.t+b*r;z=A[2]+vz*s.t+c*r}
    /* éclairé d'en haut à gauche ; le dos de la main reste visible, en veilleuse, comme l'orbe */
    const lum=c>0?.1:.2+.8*Math.max(0,-.42*a-.55*b-.72*c)**1.4;out[n++]=x;out[n++]=y;out[n++]=borne(lum*(1-borne(z/u,-.6,.6)*.35),.06,1);out[n++]=s.c?0:(s.b===4||s.b===8)?s.t:0}return n}
return{modele,lit,Suivi,Euro,habille,PEAU,milieu,OUVERTE:O,PINCE:P,POING:F}
})()
if(typeof module!=='undefined')module.exports=MAINS
