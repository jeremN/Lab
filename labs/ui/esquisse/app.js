'use strict'
{ /* Esquisse : une maison en volume, coloriée à l'aquarelle et cernée de traits de crayon. */
const C=$('toile'),S=$('scene'),g=C.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true})
const al=hasard(41),BLANC7=[.985,.975,.95],BLEU=[.29,.52,.77],NUIT=[.18,.37,.63],ORANGE=[.85,.45,.18],VERRE=[.44,.62,.62],OCRE=[.86,.66,.34],GRIS7=[.8,.79,.75]
const plein=[],traits=[]
/* La coque penche : le toit descend vers la droite. */
const W=([x,y,z])=>[x,y-Math.max(0,y-3)*(x+5)*.021,z]
function face(p,col){const[a,b,c]=p,u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;for(let i=1;i<p.length-1;i++)for(const q of[p[0],p[i],p[i+1]])plein.push(...q,...n.map(v=>v/l),...col)}
/* Un trait : deux passages de crayon, qui dépassent un peu et tremblent. */
let rang=0
function trait(a,b,{e=1,f=.8,dep=.2,fois=2}={}){const L=Math.hypot(...b.map((v,i)=>v-a[i]));if(L<.01)return;const ordre=al()*.7
  for(let k=0;k<fois;k++){const s=dep*(.3+al()*.9)/L,r=dep*(.3+al()*.9)/L,N=Math.max(2,Math.min(7,Math.ceil(L/.9))),J=.017+Math.min(.03,L*.003),pts=[];for(let i=0;i<=N;i++){const q=-s+(1+s+r)*i/N;pts.push(a.map((v,j)=>v+(b[j]-v)*q+(al()-.5)*2*J))}
    for(let i=0;i<N;i++)for(const[bout,cote]of[[0,-1],[1,-1],[1,1],[0,-1],[1,1],[0,1]])traits.push(...pts[i],...pts[i+1],bout,cote,e*(k?.65:1),f*(k?.55:1),ordre+.3*(i+bout)/N)}}
const suite=(p,o)=>{for(let i=0;i<p.length-1;i++)trait(p[i],p[i+1],{dep:.03,fois:1,...o})}
function boite(x0,x1,y0,y1,z0,z1,col,{haut=col,face7=col,vitres=0,e=1,f=.8,dep=.22}={}){const p=(x,y,z)=>[x,y,z]
  face([p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1)],face7);face([p(x1,y0,z0),p(x0,y0,z0),p(x0,y1,z0),p(x1,y1,z0)],col);face([p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),p(x0,y1,z0)],col);face([p(x1,y0,z1),p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1)],col);face([p(x0,y1,z1),p(x1,y1,z1),p(x1,y1,z0),p(x0,y1,z0)],haut);face([p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1)],col)
  const o={e,f,dep};for(const y of[y0,y1]){trait(p(x0,y,z1),p(x1,y,z1),o);trait(p(x0,y,z0),p(x1,y,z0),o);trait(p(x0,y,z0),p(x0,y,z1),o);trait(p(x1,y,z0),p(x1,y,z1),o)}for(const x of[x0,x1])for(const z of[z0,z1])trait(p(x,y0,z),p(x,y1,z),o)
  if(vitres){const m={e:.7,f:.7,dep:.04,fois:1};for(let x=x0+vitres;x<x1-.1;x+=vitres)for(const z of[z1+.01,z0-.01])trait(p(x,y0,z),p(x,y1,z),m);for(let z=z0+vitres;z<z1-.1;z+=vitres)for(const x of[x0-.01,x1+.01])trait(p(x,y0,z),p(x,y1,z),m)}}
/* ---- la coque ---- */
{const L=y=>-5.3+(8-y)*.4,R=5,EP=.27,anneau=(d)=>{const o=[],z=3-d,h=8-d,b=3+d,r=1.15-d*.7,s=.75-d*.6,arc=(cz,cy,ra,a0)=>{for(let i=0;i<=6;i++){const a=a0+i/6*Math.PI/2;o.push([cz+Math.cos(a)*ra,cy+Math.sin(a)*ra])}};arc(z-r,h-r,r,0);arc(-z+r,h-r,r,Math.PI/2);arc(-z+s,b+s,s,Math.PI);arc(z-s,b+s,s,Math.PI*1.5);return o}
 const ext=anneau(0),inn=anneau(EP),n=ext.length
 for(let i=0;i<n;i++){const j=(i+1)%n,a=ext[i],b=ext[j],c=inn[i],d=inn[j],avant=i===n-1,q=(p,x)=>W([x,p[1],p[0]]),bout=p=>L(p[1])
  face([q(a,bout(a)),q(b,bout(b)),q(d,bout(d)),q(c,bout(c))],GRIS7);if(!avant)face([q(b,R),q(a,R),q(c,R),q(d,R)],GRIS7)
  if(!avant){face([q(a,R),q(b,R),q(b,bout(b)),q(a,bout(a))],BLANC7);const nuit=c[1]>7||c[0]<-2;face([q(d,R),q(c,R),q(c,bout(c)),q(d,bout(d))],nuit?NUIT:BLEU)}
  trait(q(a,bout(a)),q(b,bout(b)),{dep:.05,e:1.25,f:.85});trait(q(c,bout(c)),q(d,bout(d)),{dep:.04,e:1,f:.8,fois:1});if(!avant){trait(q(a,R),q(b,R),{dep:.05,fois:1});trait(q(c,R),q(d,R),{dep:.03,fois:1,e:.8})}
  if(i===0||i===6||i===7||i===13||i===14||i===20||i===21)trait(q(a,bout(a)),q(a,R),{dep:.5,f:.75,e:1.1})}
 /* La façade avant, avec sa grande découpe penchée. */
 const y0=ext[n-1][1],y1=ext[0][1],K=20,cut=u=>.85-1.7*u+1.3*Math.max(0,(.2-u)/.2)**2+.95*Math.max(0,(u-.84)/.16)**2,Y=u=>y0+(y1-y0)*u,bord=[],bi=[]
 for(let i=0;i<=K;i++){const u=i/K;bord.push(W([cut(u),Y(u),3]));bi.push(W([cut(u),Y(u),3-EP]))}
 for(let i=0;i<K;i++){const u=i/K,v=(i+1)/K,a=W([L(Y(u)),Y(u),3]),b=W([L(Y(v)),Y(v),3]),c=W([L(Y(u)),Y(u),3-EP]),d=W([L(Y(v)),Y(v),3-EP]);face([a,bord[i],bord[i+1],b],BLANC7);face([bi[i],c,d,bi[i+1]],BLEU);face([bord[i],bi[i],bi[i+1],bord[i+1]],GRIS7)}
 suite(bord,{e:1.35,f:.9});suite(bi,{e:.8,f:.6});trait(W([cut(0),y0,3]),W([R,y0,3]),{e:1.2});trait(W([cut(1),y1,3]),W([R,y1,3]),{e:1.3});face([W([cut(0),y0,3]),W([R,y0,3]),W([R,y0,3-EP]),W([cut(0),y0,3-EP])],BLANC7)
 for(let i=0;i<30;i++){const x=-3+al()*2.6,y=4+al()*3,a=al()*.5;trait(W([x,y,3.02]),W([x+a*.3,y-.15-a*.6,3.02]),{e:1.5,f:-(.4+al()*.5),dep:0,fois:1})}
 for(let i=0;i<14;i++){const x=1+al()*3.8,y=3.15+al()*.5;trait(W([x,y,3.02]),W([x+.1+al()*.3,y-.05,3.02]),{e:1.2,f:-(.3+al()*.4),dep:0,fois:1})}
 trait([-1.2,3.1,3.02],[-1.2,7.6,3.02],{f:.35,fois:1});trait([-4.4,5.6,3.02],[.4,5.45,3.02],{f:.3,fois:1})}
/* ---- l'étage ---- */
boite(-3.7,-1.1,3.95,6.3,-1.4,2.1,VERRE,{vitres:.52});boite(-4.05,-.95,6.3,6.52,-1.7,2.35,BLANC7);boite(-4.1,-1,3.72,4.02,-1.7,2.4,ORANGE);boite(-3.9,-1.1,3.45,3.72,-1.5,2.2,GRIS7)
for(const y of[4.3,4.55,4.8]){trait([-4.15,y,2.45],[-1,y,2.45],{e:.8,dep:.05,fois:1});trait([-4.15,y,-1.7],[-4.15,y,2.45],{e:.8,dep:.05,fois:1})}for(let z=-1.7;z<2.6;z+=.83)trait([-4.15,4,z],[-4.15,4.85,z],{e:.8,dep:.03,fois:1});for(let x=-4.15;x<-1;x+=.78)trait([x,4,2.45],[x,4.85,2.45],{e:.8,dep:.03,fois:1})
boite(1.1,4.2,3.4,4.05,.7,2.25,GRIS7);boite(.95,4.3,4.05,4.85,.6,2.35,ORANGE);boite(1.1,4,4.85,5.85,-1.2,1.2,VERRE,{vitres:.6})
for(let i=0;i<6;i++){const o=[],x=1.35+i*.5;for(let a=0;a<=10;a++)o.push([x+Math.cos(a*.628)*.15,4.46+Math.sin(a*.628)*.17,2.37]);suite(o,{e:1.1,f:.9,J:0});face(o.slice(0,10),[.3,.34,.38])}
boite(1.7,4.6,6.08,6.2,.6,2.5,ORANGE,{dep:.4});boite(2.6,4,5.75,5.85,1.4,2.7,ORANGE);for(const x of[1.9,3.1,4.4])trait([x,6.2,1.6],[x,7.3,1.6],{e:.8,fois:1})
for(const y of[4.05,4.3,4.55])trait([2.8,y,2.95],[5.15,y-.03,2.95],{e:.9,dep:.1,fois:1});for(let x=2.9;x<5.2;x+=.55)trait([x,3.7,2.95],[x,4.6,2.95],{e:.8,dep:.03,fois:1})
/* ---- le rez-de-chaussée ---- */
boite(-2.3,1.9,0,3,-2.4,1.5,BLEU,{face7:BLEU});boite(-3.9,-2,.9,2.5,-.8,2.2,VERRE,{vitres:.47});boite(-4.3,-1.7,2.5,2.68,-1.1,2.7,ORANGE,{dep:.35});boite(-4.6,.1,0,.95,1.7,3.5,BLANC7);boite(-4.7,.2,.95,1.24,1.6,3.6,ORANGE)
boite(-4.2,2.9,2.93,3.08,-2.6,3.35,OCRE,{dep:.45});boite(.4,1.7,1,2.2,1.5,1.56,VERRE,{vitres:.42});boite(.3,1.8,.86,.98,1.5,1.9,BLANC7)
boite(2.4,4.7,.45,2.4,-1.4,1.9,VERRE,{vitres:.5});boite(2.3,4.8,.45,1.2,-1.5,2,BLANC7);boite(1.9,5.3,2.44,2.66,-2,3.1,ORANGE,{dep:.4});boite(1.7,5.7,0,.45,-2.1,3.3,BLEU,{haut:[.46,.65,.84]})
boite(2.6,3.1,.45,1.35,2.1,2.7,GRIS7);boite(2.55,3.15,1.35,1.5,2.05,2.75,ORANGE)
boite(.55,1.75,.98,1.05,2.7,3.15,GRIS7,{e:.8});for(let i=0;i<5;i++){const x=.45+i*.32,o=[];for(let a=0;a<=8;a++)o.push([x+Math.cos(a*.785)*.13,.68,3.55+Math.sin(a*.785)*.13]);face(o.slice(0,8).reverse(),[.55,.56,.55]);suite(o,{e:.9});trait([x,.66,3.55],[x,.04,3.55],{e:1.4,dep:0,fois:1});trait([x-.12,.03,3.55],[x+.12,.03,3.55],{dep:.02,fois:1})}
boite(-5.6,6.2,-.16,0,-3.4,4.3,[.93,.92,.89],{f:.5,dep:.8})
/* ---- le toit et les traits de construction ---- */
trait([2.1,7,.5],[2.1,9.1,.5],{e:1.4,dep:.05});boite(1.98,2.3,9.05,9.25,.42,.58,GRIS7,{dep:.05});{const o=[];for(let a=0;a<=12;a++)o.push([3.9+Math.cos(a*.5236)*.36,7.85+Math.sin(a*.5236)*.38,1.2]);face(o.slice(0,12),BLANC7);face(o.slice(0,12).reverse(),BLANC7);suite(o,{e:1.6});suite(o.map(([x,y,z])=>[3.9+(x-3.9)*.55,7.85+(y-7.85)*.55,z]),{e:1.2});trait([3.9,7.47,1.2],[3.9,6.9,1.2],{e:1.2,dep:.03})}
for(const[x,z,h]of[[-5.7,3,8.4],[-5.7,-3,8.8],[5.9,3.2,7.7],[6.1,-3,7.4],[7.4,2,9.6],[-6.6,1,6]])trait([x,-.1,z],[x+.04,h,z],{f:.42,dep:.6,e:.9});for(const[y,a,b]of[[8.1,-7.6,-3.5],[7.1,3.8,7],[3.05,-7,-3],[2.95,4.6,8],[0,-8,-4],[0,5,8.6],[5.4,-6.6,-4],[6.4,4.6,6.8]])trait([a,y,3],[b,y+.05,3],{f:.32,dep:.5,e:.8});for(const z of[-3,3])trait([-5.4,0,z*2.1],[-5.4,0,-z*.4],{f:.3,dep:.8})
for(let i=0;i<26;i++){const x=(al()<.5?-1:1)*(5.4+al()*1.6),y=al()*8,z=3-al()*3;trait([x,y,z],[x+(al()-.5)*.3,y+(al()-.5)*.3,z],{f:.5,dep:.02,fois:1})}
/* ---- le dessin ---- */
if(!g)C.classList.add('sans');else{
const TETE='#version 300 es\nprecision highp float;\nfloat h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}float fbm(vec2 p){return bruit(p)*.55+bruit(p*2.1+3.)*.28+bruit(p*4.3+7.)*.17;}\n'
const prog=(v,f)=>{const p=g.createProgram();for(const[ty,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(ty);g.shaderSource(o,TETE+s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.linkProgram(p);const u={};return{p,u:n=>u[n]??=g.getUniformLocation(p,n)}}
const A=prog('layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 k;uniform mat4 m;out vec3 P,N,K;void main(){P=p;N=n;K=k;gl_Position=m*vec4(p,1.);}',
`in vec3 P,N,K;out vec4 c;uniform float couleur,tour;void main(){vec3 n=normalize(N);vec2 q=abs(n.y)>.6?P.xz:abs(n.x)>.6?P.zy:P.xy;float a=fbm(q*1.15+n.xy*3.),b=fbm(q*vec2(7.,3.)+9.),sat=max(K.r,max(K.g,K.b))-min(K.r,min(K.g,K.b));
 float ct=cos(tour),st=sin(tour);vec3 w=vec3(n.x*ct+n.z*st,n.y,-n.x*st+n.z*ct);float l=.5+.5*dot(w,normalize(vec3(.35,.55,.75)));
 vec3 papier=vec3(.985,.972,.942);vec3 k=K*(.74+.36*l)*(.8+.42*a)+(b-.5)*.09*(.3+sat);k=mix(k,papier,smoothstep(.56,.86,a)*.3*step(.12,sat));
 float ha=smoothstep(.36,.0,abs(fract((P.x+P.y*1.4+P.z)*3.3+b*.5)-.5)-.02);if(sat<.12)k=mix(papier,k,.55+.45*(1.-l))-ha*.07*smoothstep(.62,.25,l);
 k=mix(k,k*.62,smoothstep(1.6,.0,P.y)*.18*step(.12,sat));float pr=smoothstep(-.12,.12,couleur*1.5-fbm(q*.6+2.)*.75-P.y*.05-.1);vec3 nu=papier-ha*.05*smoothstep(.7,.3,l);c=vec4(clamp(mix(nu,k,pr),0.,1.),1.);if(P.y<.001&&abs(P.x)>2.){float v=smoothstep(4.,6.1,abs(P.x))+smoothstep(2.6,4.2,abs(P.z));c*=1.-clamp(v,0.,1.)*.9;}}`)
const B=prog('layout(location=0)in vec3 a;layout(location=1)in vec3 b;layout(location=2)in vec4 o;layout(location=3)in float r;uniform mat4 m;uniform vec2 taille;uniform float gros,pas;out float al,co,or;out vec2 q;void main(){vec4 p=m*vec4(a,1.),s=m*vec4(b,1.);vec2 d=(s.xy/s.w-p.xy/p.w)*taille;d/=max(length(d),.001);vec4 e=o.x>.5?s:p;float w=(.62+o.z*.62)*gros*(.75+.5*h2(a.xy+o.x));vec2 t=vec2(h2(a.xy+pas),h2(a.yz+pas))-.5;e.xy+=(vec2(-d.y,d.x)*o.y*w+t*gros*.5)/taille*2.*e.w;e.z-=.0032*e.w;gl_Position=e;al=o.w;co=o.y;or=r;q=e.xy/e.w*taille*.5;}',
'in float al,co,or;in vec2 q;out vec4 c;uniform float trace,couleur;void main(){if(or>trace)discard;float g=.55+.65*bruit(q*.7)*(.7+.5*bruit(q*.06));float a=abs(al)*g*smoothstep(1.,.35,abs(co));vec3 k=vec3(.13,.13,.16);if(al<0.){k=mix(vec3(.45),vec3(.87,.44,.12),couleur);a*=mix(.4,1.,couleur);}a=clamp(a,0.,1.);c=vec4(k*a,a);}')
const vao=(v,tailles)=>{const a=g.createVertexArray();g.bindVertexArray(a);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(v),g.STATIC_DRAW);const n=tailles.reduce((x,y)=>x+y);let o=0;tailles.forEach((k,i)=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,k,g.FLOAT,false,n*4,o*4);o+=k});return[a,v.length/n]}
const VA=vao(plein,[3,3,3]),VB=vao(traits,[3,3,4,1]);g.enable(g.DEPTH_TEST);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA)
let angle=.88,vit=0,tenu=null,t=0,avant=0,vu=false,demande=0,couleur=0,but=1,trace7=0,libre=0
function image(x){demande=0;const dt=Math.min(.05,(x-avant)/1000);avant=x;t+=dt
  if(calme.matches){couleur=but;trace7=1.1}else{trace7=Math.min(1.1,trace7+dt*.75);if(trace7>.55)couleur+=(but-couleur)*(1-Math.exp(-dt*1.7))
    if(tenu==null){angle+=vit*dt;vit*=Math.exp(-dt*2.4);if((libre-=dt)<0)vit+=((.46+.42*Math.cos(t*.42)-((angle+Math.PI)%6.2832+6.2832)%6.2832+Math.PI)*.55-vit)*(1-Math.exp(-dt*1.6))}}
  const w=C.width,h=C.height,a=w/h,etroit=a<1.05,q=1/Math.tan(.24),D=etroit?Math.max(27.5,29/a):27.5,ca=Math.cos(angle),sa=Math.sin(angle),ty=4.1,inc=.055,ci=Math.cos(inc),si=Math.sin(inc),n=8,f=80,z1=-(f+n)/(f-n),z2=-2*f*n/(f-n)
  /* Vue = recul · inclinaison · rotation */
  const R=[ca,0,sa],U=[-si*-sa,ci,-si*ca],V=[-ci*sa,si,ci*ca],col=i=>[R[i]*q/a,U[i]*q,V[i]*z1,-V[i]],o=[0,-ci*ty,-si*ty-D],m=new Float32Array([...col(0),...col(1),...col(2),0,o[1]*q,o[2]*z1+z2,-o[2]])
  g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
  g.disable(g.BLEND);g.useProgram(A.p);g.uniformMatrix4fv(A.u('m'),false,m);g.uniform1f(A.u('couleur'),couleur);g.uniform1f(A.u('tour'),angle);g.bindVertexArray(VA[0]);g.drawArrays(g.TRIANGLES,0,VA[1])
  g.enable(g.BLEND);g.depthMask(false);g.useProgram(B.p);g.uniformMatrix4fv(B.u('m'),false,m);g.uniform2f(B.u('taille'),w,h);g.uniform1f(B.u('gros'),Math.min(2,devicePixelRatio||1)*Math.max(.62,Math.min(1.15,C.clientHeight/560)));g.uniform1f(B.u('pas'),calme.matches?0:Math.floor(t*5)%4);g.uniform1f(B.u('trace'),trace7);g.uniform1f(B.u('couleur'),couleur);g.bindVertexArray(VB[0]);g.drawArrays(g.TRIANGLES,0,VB[1]);g.depthMask(true)
  if(!calme.matches)lance()}
const lance=()=>{if(!demande&&vu)demande=requestAnimationFrame(image)}
C.addEventListener('pointerdown',e=>{tenu=e.clientX;vit=0;C.setPointerCapture(e.pointerId)});C.addEventListener('pointermove',e=>{if(tenu==null)return;const d=(e.clientX-tenu)*.0085;tenu=e.clientX;angle+=d;vit=melange(vit,d*60,.35);lance()})
for(const n of['pointerup','pointercancel'])C.addEventListener(n,()=>{tenu=null;libre=4})
C.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();if(calme.matches)angle+=d*.2;else vit=d*1.3;libre=4;lance()}})
$('plans').onclick=()=>{but=but?0:1;if(!but){trace7=calme.matches?1.1:.25}$('plans').firstChild.textContent=but?'Revenir au plan ':'Passer à la maison ';$('dire').textContent=but?'La maison est en couleur':'La maison est au trait';lance()}
surTaille(C,(l,h)=>{const d=Math.min(2,devicePixelRatio||1);C.width=l*d;C.height=h*d;lance()});new IntersectionObserver(e=>{vu=e[0].isIntersecting;avant=performance.now();lance()}).observe(C)
}}
