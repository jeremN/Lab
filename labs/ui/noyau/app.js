'use strict'
{ /* Noyau : l'Orbe refaite avec les loaders pixel de loading.dev. Le même motif tourne sur les six faces d'un cube gonflé en boule ;
   un pixel allumé sort de la surface, puis retombe en laissant une braise. */
const S=$('scene'),C=$('noyau'),N=23,NC=N*N*6,ETATS={reflexion:['Réflexion','vortex'],recherche:['Recherche','lenticular'],ecoute:['Écoute','vault'],parole:['Parole','tide'],fini:['Fini','coche'],erreur:['Erreur','croix']},FORMES=['orbe','cube','loader']
const FACES=[[[0,0,1],[1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]]
/* ---- les motifs : une planche devient des images de 23 sur 23 ; −1 marque l'espace entre deux gros pixels ---- */
const M={};const range=(nb,co,ms,lit)=>{const im=[];for(let k=0;k<nb;k++){const f=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){let v;if(co===5||co===7){const p=co===5?4:3,m=N-(co*p-1)>>1,x=i-m,y=j-m;v=x<0||y<0||x>co*p-2||y>co*p-2||x%p===p-1||y%p===p-1?-1:lit(k,x/p|0,y/p|0)}else{const m=N-co>>1,x=i-m,y=j-m;v=x<0||y<0||x>=co||y>=co?0:lit(k,x,y)}f[j*N+i]=v}im.push(f)}return{im,ms,co}}
const dessin=t=>range(1,11,1e9,(k,x,y)=>t[y][x]==='#'?1:.17)
M.coche=dessin(['...........','...........','..........#','.........##','........###','#......###.','##....###..','###..###...','.######....','..####.....','...##......']);M.croix=dessin(['...........','.##.....##.','.###...###.','..###.###..','...#####...','....###....','...#####...','..###.###..','.###...###.','.##.....##.','...........'])
/* les petites marques gardent leurs gros pixels : on double leur taille */
for(const k of['coche','croix']){const f=M[k].im[0],g=new Float32Array(N*N).fill(0);for(let j=0;j<22;j++)for(let i=0;i<22;i++)g[j*N+i]=f[((j>>1)+6)*N+(i>>1)+6];M[k].im[0]=g}
const charge=([nb,co,ms,d])=>new Promise(ok=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=co;c.height=co*nb;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const o=x.getImageData(0,0,co,co*nb).data;ok(range(nb,co,ms,(k,a,b)=>o[((k*co+b)*co+a)*4+3]/255))};i.src='data:image/png;base64,'+d})
/* ---- la géométrie ---- */
const cel=new Float32Array(NC*3),dir=new Float32Array(NC*3),haut=new Float32Array(NC),lum=new Float32Array(NC),dyn=new Float32Array(NC*2),grain=new Float32Array(NC);{const r=hasard(3);let q=0;for(let f=0;f<6;f++)for(let j=0;j<N;j++)for(let i=0;i<N;i++,q++){const a=(i+.5)/N*2-1,b=1-(j+.5)/N*2,[n,u,v]=FACES[f],x=Math.tan(a*.7854),y=Math.tan(b*.7854),d=n.map((k,z)=>k+u[z]*x+v[z]*y),l=Math.hypot(...d);cel.set([a,b,f],q*3);dir.set(d.map(k=>k/l),q*3);grain[q]=r()}}
const SOM=`#version 300 es
precision highp float;layout(location=0)in vec3 c;layout(location=1)in vec3 cel;layout(location=2)in vec2 dyn;
uniform mat3 R;uniform vec2 ec;uniform float ta,q,am;uniform int de,ve;out vec3 vP;out float vC,vH;
const vec3 NO[6]=vec3[6](vec3(0,0,1),vec3(1,0,0),vec3(0,0,-1),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0));const vec3 UU[6]=vec3[6](vec3(1,0,0),vec3(0,0,-1),vec3(-1,0,0),vec3(0,0,1),vec3(1,0,0),vec3(1,0,0));const vec3 VV[6]=vec3[6](vec3(0,1,0),vec3(0,1,0),vec3(0,1,0),vec3(0,1,0),vec3(0,0,-1),vec3(0,0,1));
void surf(vec2 p,int f,int k,out vec3 P,out vec3 n){if(k==0){vec2 t=tan(p*.7853982);n=normalize(NO[f]+UU[f]*t.x+VV[f]*t.y);P=n;}else if(k==1){n=NO[f];P=(n+UU[f]*p.x+VV[f]*p.y)*.735;}else{n=vec3(0,0,1);P=vec3(p*.9,-.012*float(f));}}
void main(){int f=int(cel.z+.5);float v=dyn.x,s=v<-.5?0.:mix(.34,.84,smoothstep(0.,.3,v));vec2 p=cel.xy+c.xy*s/${N}.;vec3 A,B,a,b;surf(p,f,de,A,a);surf(p,f,ve,B,b);
float d=length(cel.xy)*.5,l=clamp(q*1.6-d*.6,0.,1.);l=l*l*(3.-2.*l);vec3 P=mix(A,B,l),n=normalize(mix(a,b,l)+1e-4);P+=n*sin(l*3.1416)*.16;
float h=c.z*(.018+dyn.y*am);P+=n*h;vec3 W=R*P,rn=R*n;vP=W;vC=max(v,0.);vH=c.z;
vec3 C1,C2,c1,c2;surf(cel.xy,f,de,C1,c1);surf(cel.xy,f,ve,C2,c2);vec3 K=R*mix(C1,C2,l),kn=R*normalize(mix(c1,c2,l)+1e-4);float cam=4.6,z=cam-W.z;if(dot(kn,normalize(vec3(0,0,cam)-K))<-.12||s==0.){gl_Position=vec4(2,2,2,1);return;}
gl_Position=vec4(W.xy*ta/ec*cam/z,(z-cam)/3.*.5,1.);}`
const FRA=`#version 300 es
precision highp float;in vec3 vP;in float vC,vH;uniform vec3 cl,br,no;out vec4 o;
void main(){vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));float d=max(dot(n,normalize(vec3(-.5,.62,.72))),0.),r=pow(1.-abs(n.z),2.);
vec3 k=vC<.45?mix(no,br,smoothstep(.12,.45,vC)*.9):mix(br,cl,smoothstep(.45,.82,vC));float e=smoothstep(.2,.9,vC);
vec3 x=k*(mix(.42,.72,e)+mix(.62,.38,e)*d)*mix(.45,1.,vH)+r*.05*k;o=vec4(x,1.);}`
let gl,P,U,bd,ko=false
function prepare(){gl=C.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});if(!gl)return false;P=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,SOM],[gl.FRAGMENT_SHADER,FRA]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost()){console.error(gl.getShaderInfoLog(h));return false}gl.attachShader(P,h)}gl.linkProgram(P);gl.useProgram(P);U={};for(const n of['R','ec','ta','q','am','de','ve','cl','br','no'])U[n]=gl.getUniformLocation(P,n)
  const b=[],f=(a,b2,c,d)=>b.push(...a,...b2,...c,...a,...c,...d),z=1;f([-1,-1,z],[1,-1,z],[1,1,z],[-1,1,z]);f([-1,-1,0],[1,-1,0],[1,-1,z],[-1,-1,z]);f([1,-1,0],[1,1,0],[1,1,z],[1,-1,z]);f([1,1,0],[-1,1,0],[-1,1,z],[1,1,z]);f([-1,1,0],[-1,-1,0],[-1,-1,z],[-1,1,z])
  const bu=(d,l,n,div,us)=>{const k=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,k);gl.bufferData(gl.ARRAY_BUFFER,d,us||gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(l,div);return k};bu(new Float32Array(b),0,3,0);bu(cel,1,3,1);bd=bu(dyn,2,2,1,gl.DYNAMIC_DRAW);gl.enable(gl.DEPTH_TEST);return true}
C.addEventListener('webglcontextlost',e=>{e.preventDefault();ko=true});C.addEventListener('webglcontextrestored',()=>{ko=!prepare();dessine()})
/* ---- l'orientation : un quaternion, qu'on tire du doigt et qui garde son élan ---- */
let Q=[.13,-.3,0,1],vx=.0,vy=.22,tient=false,vise=null;const nq=q=>{const l=Math.hypot(...q);return q.map(v=>v/l)},mq=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],autour=(x,y,z,a)=>{const s=Math.sin(a/2);return[x*s,y*s,z*s,Math.cos(a/2)]},tourne=(ax,ay)=>{Q=nq(mq(mq(autour(1,0,0,ax),autour(0,1,0,ay)),Q))};Q=nq(Q)
const mat=([x,y,z,w])=>[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)]
const vers=(b,k)=>{const d=Q.reduce((s,v,i)=>s+v*b[i],0),s=d<0?-1:1;Q=nq(Q.map((v,i)=>v+(b[i]*s-v)*k))}
/* ---- l'état ---- */
let L=0,H=0,D=1,temps=0,etat='reflexion',nom='vortex',avantNom=null,bascule=9,pole=[0,0,1],de=0,ve=0,q=1,suite=null,ondes=[],voix=0,sec=0,ta=1,vta=0,rouge=0,vert=0,px=0,py=0,tourneB=false,av=0,vu=true,pret=false
const choix={};for(const k in ETATS)choix[k]=ETATS[k][1]
const image=(m,t)=>{const x=M[m];return x.im[Math.floor(t*1e3/x.ms*x.im.length)%x.im.length]}
const motif=()=>nom==='coche'||nom==='croix'?0:temps
function avance(dt,sec_){temps+=dt;bascule+=dt;q=Math.min(1,q+dt/(calme.matches?.01:.95));if(q>=1&&de!==ve){de=ve;if(suite!=null&&suite!==ve){ve=suite;q=0}suite=null}
  const A=image(nom,nom==='coche'||nom==='croix'?0:temps),B=avantNom?image(avantNom,temps):null,parle=etat==='parole',ecoute=etat==='ecoute';voix=parle?Math.pow(Math.abs(Math.sin(temps*3.1)*Math.sin(temps*1.27+.6)),.7):ecoute?.35+.4*Math.abs(Math.sin(temps*2.3)*Math.sin(temps*3.7+1)):.62
  sec*=Math.exp(-dt*4.4);rouge+=((etat==='erreur')-rouge)*(1-Math.exp(-dt*8));vert+=((etat==='fini')-vert)*(1-Math.exp(-dt*8))
  for(const o of ondes)o.t+=dt;ondes=ondes.filter(o=>o.t<1.7);const mo=1-Math.exp(-dt*26),de_=1-Math.exp(-dt*7),n2=N*N;let encore=false
  for(let i=0;i<NC;i++){const x=dir[i*3],y=dir[i*3+1],z=dir[i*3+2],k=i%n2;let v=A[k],b=0;if(B){const d=(1-(x*pole[0]+y*pole[1]+z*pole[2]))*.42+grain[i]*.12,r=bascule-d;if(r<0){v=B[k];encore=true}else if(r<.3)b=(1-r/.3)*.7}
    for(const o of ondes){const d=Math.acos(borne(x*o.p[0]+y*o.p[1]+z*o.p[2],-1,1))-o.t*2.3,e=Math.exp(-d*d*42)*Math.exp(-o.t*1.5);b+=e}
    const g=v<0;let c=Math.max(v,0);if(parle)c*=.35+.75*voix;if(ecoute)c*=.6+.5*voix;const t=Math.min(1.15,c+b);if(g&&b<.08){dyn[i*2]=-1;lum[i]*=.7;haut[i]*=.7;dyn[i*2+1]=haut[i];continue}
    if(sec_){lum[i]=t;haut[i]=t}else{lum[i]+=(t-lum[i])*(t>lum[i]?mo:de_);const but=Math.max(0,t-.16)*(parle?.5+.9*voix:.8);haut[i]+=(but-haut[i])*(but>haut[i]?1-Math.exp(-dt*19):1-Math.exp(-dt*9))}
    dyn[i*2]=Math.max(.001,lum[i]);dyn[i*2+1]=haut[i]}
  if(B&&!encore)avantNom=null
  /* la taille suit un ressort ; la boule regarde devant elle quand elle a quelque chose à montrer */
  const but=(parle?1+.035*voix:1)*(ve===2?.92:1);vta+=((but-ta)*170-vta*15)*dt;ta+=vta*dt;const face=ve===2||nom==='coche'||nom==='croix';if(!tient){if(face){const inc=nq(mq(autour(1,0,0,(ve===2?.0:.1)+py*.35),autour(0,1,0,(ve===2?0:Math.sin(temps*.7)*.16)+px*.45)));vers(inc,1-Math.exp(-dt*5));vx=vy=0}else{const f=Math.exp(-dt*1.6);vy=.26+(vy-.26)*f;vx=.05*Math.sin(temps*.35)+(vx-.05*Math.sin(temps*.35))*f;tourne(vx*dt,vy*dt);const m=mat(Q);if(Math.abs(m[4])>.15){const a=Math.atan2(m[3],Math.abs(m[4]))*Math.sign(m[4]);Q=nq(mq(autour(0,0,1,a*(1-Math.exp(-dt*1.1))),Q))}}}}
const co=(a,b,c)=>a.map((v,i)=>melange(melange(v,b[i],rouge),c[i],vert)/255)
function dessine(){if(!gl||ko||!L)return;gl.viewport(0,0,C.width,C.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bindBuffer(gl.ARRAY_BUFFER,bd);gl.bufferSubData(gl.ARRAY_BUFFER,0,dyn);gl.uniformMatrix3fv(U.R,false,mat(Q));const r=Math.min(L*.39,H*.4)*ta;gl.uniform2f(U.ec,L/2,H/2);gl.uniform1f(U.ta,r);gl.uniform1f(U.q,q);gl.uniform1f(U.am,ve===2?.09:.17);gl.uniform1i(U.de,de);gl.uniform1i(U.ve,ve);gl.uniform3fv(U.cl,co([255,250,244],[255,206,200],[214,255,232]));gl.uniform3fv(U.br,co([226,92,42],[214,40,44],[34,164,104]));gl.uniform3fv(U.no,co([52,51,54],[60,38,40],[38,54,47]));C.style.transform=sec>.01?`translateX(${Math.sin(temps*48)*sec*9}px)`:'';gl.drawArraysInstanced(gl.TRIANGLES,0,30,NC)}
/* ---- les vignettes : les mêmes motifs, à plat ---- */
const V=[];function vignettes(force){for(const v of V){const x=M[v.k];if(!x)continue;const i=Math.floor((calme.matches?.35*x.ms/1e3:temps)*1e3/x.ms*x.im.length)%x.im.length;if(i===v.i&&!force)continue;v.i=i;const c=v.c.getContext('2d'),f=x.im[i],T=v.c.width/N,p=Math.max(1,Math.round(T*.2));c.clearRect(0,0,v.c.width,v.c.height);c.fillStyle='#fff';for(let j=0;j<N*N;j++){const a=f[j];if(a<=0)continue;c.globalAlpha=a;const X=Math.round(j%N*T),Y=Math.round((j/N|0)*T);c.fillRect(X,Y,Math.round((j%N+1)*T)-X-p,Math.round(((j/N|0)+1)*T)-Y-p)}}}
function boucle(n){if(!vu||calme.matches||document.hidden){tourneB=false;av=0;return}const dt=av?borne((n-av)/1e3,0,.05):.016;av=n;avance(dt);dessine();vignettes();requestAnimationFrame(boucle)}
const fige=()=>{avantNom=null;q=1;de=ve;ondes=[];sec=0;rouge=+(etat==='erreur');vert=+(etat==='fini');if(M[nom]){temps=nom==='coche'||nom==='croix'?temps:.35*M[nom].ms/1e3;const g=tient;tient=true;if(ve===2||nom==='coche'||nom==='croix')Q=nq(ve===2?[0,0,0,1]:autour(1,0,0,.1));ta=ve===2?.92:1;avance(0,true);tient=g}dessine();vignettes(true)}
const lance=()=>{if(!pret)return;if(calme.matches)fige();else if(!tourneB&&vu){tourneB=true;requestAnimationFrame(boucle)}}
/* ---- les commandes ---- */
const glisse=(z)=>{const p=z.firstElementChild,b=z.querySelector('[aria-pressed=true]');p.style.cssText=`width:${b.offsetWidth}px;height:${b.offsetHeight}px;transform:translate(${b.offsetLeft}px,${b.offsetTop}px)`}
const rail=$('rail');function met(k,p){if(k===nom)return;avantNom=nom;nom=k;bascule=0;pole=p||[...inverse([0,0,1])];vta-=.8;coche();if(calme.matches)fige()}
function coche(){for(const b of rail.children){const o=b.value===nom;b.setAttribute('aria-pressed',o);if(o){const z=rail.getBoundingClientRect(),r=b.getBoundingClientRect();if(r.left<z.left||r.right>z.right)rail.scrollTo({left:b.offsetLeft-rail.clientWidth/2+b.offsetWidth/2,behavior:calme.matches||!coche.pret?'auto':'smooth'})}}$('nom').textContent=nom==='coche'?'Coche':nom==='croix'?'Croix':nom[0].toUpperCase()+nom.slice(1)}
for(const k of[...Object.keys(MOTIFS),'coche','croix']){const b=document.createElement('button');b.value=k;const n=k==='coche'?'Coche':k==='croix'?'Croix':k[0].toUpperCase()+k.slice(1);b.title=n;b.setAttribute('aria-label','Motif '+n);b.innerHTML='<canvas width="69" height="69" aria-hidden="true"></canvas>';b.onclick=()=>{choix[etat]=k;met(k);$('dire').textContent=`${n}, pour l’état ${ETATS[etat][0]}`};rail.append(b);V.push({k,c:b.firstChild,i:-1})}
segment($('etats'),e=>{etat=e;glisse($('etats'));if(e==='erreur')sec=1;met(choix[e]);if(e==='fini'&&!calme.matches)ondes.push({p:inverse([0,0,1]),t:0});$('dire').textContent=ETATS[e][0];if(calme.matches)fige()})
segment($('formes'),f=>{glisse($('formes'));const i=FORMES.indexOf(f);if(de!==ve)suite=i;else if(i!==ve){ve=i;q=0;vta-=.6}if(calme.matches){de=ve=i;suite=null;fige()}$('dire').textContent=f})
/* ---- le doigt : tirer tourne, toucher envoie une onde ---- */
function inverse(v){const m=mat(Q);return[0,1,2].map(i=>m[i*3]*v[0]+m[i*3+1]*v[1]+m[i*3+2]*v[2])}
const touche=(X,Y)=>{const r=Math.min(L*.39,H*.4),a=(X-L/2)/r,b=(H/2-Y)/r,d=a*a+b*b;if(d>1.35)return null;return inverse(d<1?[a,b,Math.sqrt(1-d)]:[a/Math.sqrt(d),b/Math.sqrt(d),0])}
let g=null;C.addEventListener('pointerdown',e=>{if(e.button)return;const[X,Y]=point(e);g={X,Y,x:X,y:Y,t:performance.now(),m:0,id:e.pointerId};C.setPointerCapture(e.pointerId);vx=vy=0})
C.addEventListener('pointermove',e=>{const[X,Y]=point(e);px=borne((X-L/2)/L*2,-1,1);py=borne((Y-H/2)/H*2,-1,1);if(!g||g.id!==e.pointerId)return;const n=performance.now(),dx=X-g.x,dy=Y-g.y;g.m+=Math.hypot(dx,dy);if(g.m<5)return;tient=true;C.classList.add('tient');const k=2.6/Math.min(L,H),dt=Math.max(8,n-g.t)/1e3;tourne(dy*k,dx*k);vy=melange(vy,dx*k/dt,.4);vx=melange(vx,dy*k/dt,.4);g.x=X;g.y=Y;g.t=n;if(calme.matches)dessine()})
const lache=e=>{if(!g||g.id!==e.pointerId)return;if(tient&&performance.now()-g.t>90)vx=vy=0;vx=borne(vx,-7,7);vy=borne(vy,-7,7);if(g.m<5&&e.type==='pointerup')onde(touche(g.X,g.Y));g=null;tient=false;C.classList.remove('tient')}
C.addEventListener('pointerup',lache);C.addEventListener('pointercancel',lache);C.addEventListener('pointerleave',()=>{if(!g)px=py=0})
function onde(p){if(!p||calme.matches)return;if(ondes.length>4)ondes.shift();ondes.push({p,t:0});vta-=.5}
C.addEventListener('keydown',e=>{const d={ArrowLeft:[0,-.3],ArrowRight:[0,.3],ArrowUp:[-.3,0],ArrowDown:[.3,0]}[e.key];if(d){e.preventDefault();if(calme.matches){tourne(...d);dessine()}else{vx+=d[0]*5;vy+=d[1]*5}}else if(e.key==='Enter'||e.key===' '){e.preventDefault();onde(inverse([0,0,1]))}})
/* ---- départ ---- */
new IntersectionObserver(e=>{vu=e[0].isIntersecting;lance()}).observe(S);document.addEventListener('visibilitychange',lance);calme.addEventListener('change',lance)
if(!prepare()){ko=true;$('sans').hidden=false}
surTaille(S,(l,h)=>{L=l;H=h;D=Math.min(2,devicePixelRatio||1);C.width=l*D;C.height=h*D;dessine();glisse($('etats'));glisse($('formes'));lance()});document.fonts.ready.then(()=>{glisse($('etats'));glisse($('formes'))})
Promise.all(Object.entries(MOTIFS).map(async([k,v])=>{M[k]=await charge(v)})).then(()=>{pret=true;coche();coche.pret=true;C.dataset.pret='1';lance()})
}
