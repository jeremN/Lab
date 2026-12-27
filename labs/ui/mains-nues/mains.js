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
/* ---- le nuage ---- */
/* Comme l'orbe : une spirale d'or enroulée sur chaque doigt et sur la paume, donc des points à égale distance, chacun avec son seuil. La plupart tiennent à la peau, quelques-uns flottent autour, et l'avant-bras se défait en poussière. */
const TUBES=[[1,2,.17,.15],[2,3,.145,.13],[3,4,.125,.1,1]];for(const[k,r,q]of[[5,1],[9,1.03],[13,.97],[17,.84,1]])TUBES.push([k,k+1,.135*r,.115*r],[k+1,k+2,.115*r,.103*r],[k+2,k+3,.103*r,.084*r,1])
const OR=2.399963,LARGE=.47,MINCE=.17,BRAS=-.62,NUEES=new Map
/* la paume est un tube aplati : on avance le long de son bord à pas égal */
const TOURS=[0];for(let i=1;i<=240;i++){const f=(i-.5)/240*6.2832;TOURS.push(TOURS[i-1]+Math.hypot(LARGE*Math.sin(f),MINCE*Math.cos(f))/240*6.2832)}const bord=TOURS[240],angle=q=>{const v=q*bord;let a=0,b=240;while(b-a>1){const m=a+b>>1;TOURS[m]<=v?a=m:b=m}return(a+(v-TOURS[a])/(TOURS[b]-TOURS[a]))/240*6.2832}
function nuee(n){if(NUEES.has(n))return NUEES.get(n);let g=n*7919+13;const h=()=>(g=(g*16807)%2147483647)/2147483647,S=[],aires=TUBES.map(([a,b,ra,rb,bout])=>6.2832*(ra+rb)/2*(d3(O[a],O[b])+(bout?rb:0))),paume=bord*(1-BRAS)*.92,tout=aires.reduce((a,b)=>a+b)+paume
  const libre=()=>h()<.78?h()*.02:.03+.15*-Math.log(1-h()*.97);const ajoute=(o,i,f=0)=>S.push({...o,seuil:(i*.7548777)%1,flou:f||libre(),ph:h()*6.2832,vif:.55+h()*.45})
  TUBES.forEach(([a,b,ra,rb,bout],m)=>{const k=Math.round(n*aires[m]/tout),l=d3(O[a],O[b]);for(let i=0;i<k;i++){const q=(i+.5)/k*(l+(bout?rb:0));ajoute(q<l?{a,b,t:q/l,r:ra+(rb-ra)*q/l,th:i*OR,e:0}:{a,b,t:1,r:rb,th:i*OR,e:(q-l)/rb},i+m*37)}})
  const k=Math.round(n*paume/tout);for(let i=0;i<k;i++){const v=BRAS+(1-BRAS)*(i+.5)/k,f=angle(i*OR/6.2831853%1);if(v<0){const q=v/BRAS;if(h()<q*.85)continue;ajoute({p:1,v,co:Math.cos(f),si:Math.sin(f)},i,h()<q*1.1?.04+q*q*.5*h():libre())}else ajoute({p:1,v,co:Math.cos(f),si:Math.sin(f)},i)}
  NUEES.set(n,S);return S}
const LUM=[-.615,-.515,-.597],AXE=[.8,-.56,-.2],COTE=.1,CASE=new Float32Array(64*64),PAS=6
/* remplit out, six valeurs par point : x, y, ton (-1 caché, 0 éteint, 1 allumé), part de la pince, flou, vivacité. ondes = [rayon, largeur, hauteur] autour de la pince, en paumes */
function habille(p,u,S,out,ondes=[],temps=0){const ex=[mel(p[5],p[17],-.12),p[9],p[13],mel(p[5],p[17],1.12)],b0=mel(p[1],p[2],.2),b1=mel(p[0],p[17],.22).map((v,i)=>v+(p[17][i]-p[5][i])*.16),c5=mel(p[5],p[17],.5),axe=[0,1,2].map(i=>(p[0][i]-c5[i])),w1=[0,1,2].map(i=>p[17][i]-p[0][i]),w2=[0,1,2].map(i=>p[5][i]-p[0][i]);let N=[w1[1]*w2[2]-w1[2]*w2[1],w1[2]*w2[0]-w1[0]*w2[2],w1[0]*w2[1]-w1[1]*w2[0]];const ln=Math.hypot(...N)||1;N=N.map(x=>x/ln);const W=[0,1,2].map(i=>p[17][i]-p[5][i]),lw=Math.hypot(...W)||1,M=milieu(p),va=Math.sin(temps*.8)*1.9,x0=p[9][0]-u*3.2,y0=p[9][1]-u*3.2;let n=0;CASE.fill(1e9)
  for(const s of S){let x,y,z,a,b,c;if(s.p){const w=(1-s.co)/2,q=w*3,i=Math.min(2,Math.floor(q)),g=mel(b0,b1,w),h=mel(ex[i],ex[i+1],q-i);let m;if(s.v<0){const k=-s.v,e=mel(mel(b0,b1,.5),g,1-.18*Math.min(1,k*2.5));m=[e[0]+axe[0]*k,e[1]+axe[1]*k,e[2]+axe[2]*k]}else m=mel(g,h,s.v);const e=MINCE*u*s.si*(s.v>.8?1-(s.v-.8)*1.4:1);x=m[0]+N[0]*e;y=m[1]+N[1]*e;z=m[2]+N[2]*e;const A=-s.co/LARGE,B=s.si/MINCE,l=Math.hypot(A,B);a=(W[0]/lw*A+N[0]*B)/l;b=(W[1]/lw*A+N[1]*B)/l;c=(W[2]/lw*A+N[2]*B)/l}
    else{const A=p[s.a],B=p[s.b],vx=B[0]-A[0],vy=B[1]-A[1],vz=B[2]-A[2],l=Math.hypot(vx,vy,vz)||1,tx=vx/l,ty=vy/l,tz=vz/l;let ax=-ty,ay=tx;const la=Math.hypot(ax,ay);if(la<.05){ax=1;ay=0}else{ax/=la;ay/=la}const bx=-tz*ay,by=tz*ax,bz=tx*ay-ty*ax,co=Math.cos(s.th),si=Math.sin(s.th),ce=Math.sqrt(Math.max(0,1-s.e*s.e));a=(ax*co+bx*si)*ce+tx*s.e;b=(ay*co+by*si)*ce+ty*s.e;c=bz*si*ce+tz*s.e;const r=s.r*u;x=A[0]+vx*s.t+a*r;y=A[1]+vy*s.t+b*r;z=A[2]+vz*s.t+c*r}
    /* les vagues : une lente qui traverse la main, et celles qui partent de la pince. Elles soulèvent la peau et inclinent sa lumière. */
    let ha=0,gx=0,gy=0,gz=0;const crete=(d,l,am,dx,dy,dz)=>{const e=Math.sqrt(d*d+.004),v=am*Math.exp(-e/l),k=-v*d/(e*l)*.9,t=dx*a+dy*b+dz*c;ha+=v;gx+=k*(dx-a*t);gy+=k*(dy-b*t);gz+=k*(dz-c*t)};crete(((x-p[9][0])*AXE[0]+(y-p[9][1])*AXE[1]+(z-p[9][2])*AXE[2])/u-va,.22,.085,...AXE);for(const o of ondes){const dx=x-M[0],dy=y-M[1],dz=z-M[2],d=Math.hypot(dx,dy,dz)||1;crete(d/u-o[0],o[1],o[2],dx/d,dy/d,dz/d)}
    const der=(ha+s.flou*(.75+.25*Math.sin(temps*.9+s.ph)))*u,fl=s.flou>.03?s.flou*u*.45:0;x+=a*der+fl*Math.sin(temps*.7+s.ph*3);y+=b*der+fl*Math.cos(temps*.6+s.ph*2)-fl*.3;z+=c*der;const cache=c>.12&&s.flou<.03;let nx=a-gx,ny=b-gy,nz=c-gz;const nn=Math.hypot(nx,ny,nz)||1;
    const i=(Math.floor((x-x0)/(COTE*u))),j=(Math.floor((y-y0)/(COTE*u)));if(!cache&&s.flou<.03&&i>=0&&j>=0&&i<64&&j<64&&z<CASE[j*64+i])CASE[j*64+i]=z
    out[n]=x;out[n+1]=y;out[n+2]=cache?-1:(nx*LUM[0]+ny*LUM[1]+nz*LUM[2])/nn*1.12-.05>s.seuil?1:0;out[n+3]=s.p?0:s.b===4||s.b===8?s.t:0;out[n+4]=s.flou;out[n+5]=z;n+=PAS}
  /* un doigt devant la paume la cache */
  for(let k=0;k<n;k+=PAS){const z=out[k+5];if(out[k+2]<0)continue;const i=Math.floor((out[k]-x0)/(COTE*u)),j=Math.floor((out[k+1]-y0)/(COTE*u));if(i>=0&&j>=0&&i<64&&j<64&&z-CASE[j*64+i]>.2*u)out[k+2]=-1}return n}
return{modele,lit,Suivi,Euro,habille,nuee,PAS,milieu,OUVERTE:O,PINCE:P,POING:F}
})()
if(typeof module!=='undefined')module.exports=MAINS
