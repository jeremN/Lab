'use strict'
{ /* Nid : un éventail de cartes tenu par un seul ressort. Les œufs sont calculés, pas photographiés : une courbe qui tourne, une lumière, une coquille. */
const OEUFS=[['grive musicienne','Turdus philomelos'],['émeu','Dromaius novaehollandiae'],['guillemot','Uria aalge'],['caille','Coturnix japonica'],['grand tinamou','Tinamus major'],['faucon crécerelle','Falco tinnunculus'],['autruche','Struthio camelus']]
const NB=OEUFS.length,S=$('eventail'),LC=257,HC=383,deux=i=>String(i).padStart(2,'0')
const cartes=OEUFS.map(([nom,latin],i)=>{const e=document.createElement('div');e.className='fiche';e.innerHTML=`<canvas></canvas><span class="num">n° ${deux(i+1)}</span><b>${nom}</b><i lang="la">${latin}</i>`;S.append(e);return{e,c:e.firstChild,x:e.firstChild.getContext('2d'),tour:0,vt:0,vers:0,peint:NaN}})
/* ---- la coquille, au pixel ---- */
const SRC=`#version 300 es
precision highp float;out vec4 o;uniform vec2 taille;uniform float a;uniform int e;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
float fb(vec3 p){float s=0.,k=.5;for(int i=0;i<5;i++){s+=k*n3(p);p=p*2.03+7.1;k*=.5;}return s;}
float points(vec3 p,float part,float r0,float r1){vec3 i=floor(p),f=p-i;float m=0.;for(int z=-1;z<2;z++)for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec3 g=vec3(x,y,z),q=i+g;if(h3(q+5.)>part)continue;vec3 c=g+vec3(h3(q),h3(q+17.),h3(q+41.))*.8+.1;float r=mix(r0,r1,pow(h3(q+71.),2.));m=max(m,1.-smoothstep(r*.86,r,length(f-c)+.05*n3(p*6.)));}return m;}
void main(){vec2 q=vec2(gl_FragCoord.x/taille.x*257.,(1.-gl_FragCoord.y/taille.y)*383.);
float sol=smoothstep(186.,262.,q.y);vec3 fond=mix(mix(vec3(.788,.757,.718),vec3(.855,.827,.788),smoothstep(0.,215.,q.y)),vec3(.914,.906,.863),sol);
fond*=1.-.05*length((q-vec2(100,190))/vec2(257,383));
float A=87.,B=63.,k=-.07,inc=-.05,gl=.25;
if(e==0){A=85.;B=67.;k=-.13;inc=.06;}if(e==2){A=77.;B=60.;k=-.3;inc=-.03;}if(e==3){A=84.;B=68.;k=-.1;}if(e==4){A=87.;B=71.;k=-.04;gl=.8;}if(e==5){A=82.;B=69.;k=-.07;gl=.3;}if(e==6){A=85.;B=74.;k=-.03;gl=.45;}
vec2 c0=vec2(e==2?113.:119.,274.-B);vec2 d=q-c0;
/* ombre : un contact serré, puis une traînée qui file à droite */
vec2 s1=(q-vec2(c0.x+6.,272.))/vec2(A*.72,9.);float om=.55*exp(-dot(s1,s1)*1.3);
float l=(q.x-c0.x)/150.,ep=mix(B*.42,13.,clamp(l,0.,1.));float yy=(q.y-(262.-l*22.))/ep;om=max(om,.27*smoothstep(-.35,.25,l)*exp(-pow(abs(yy),2.6)));
fond*=mix(vec3(1),vec3(.38,.33,.32),om);
float ci=cos(inc),si=sin(inc);d=vec2(ci*d.x+si*d.y,-si*d.x+ci*d.y);float u=d.x/A,v2=max(1.-u*u,0.);float R=B*sqrt(v2)*(1.+k*u);
float dr=B/A*(-u/max(sqrt(v2),.02)*(1.+k*u)+sqrt(v2)*k);float bord=(abs(d.y)-R)/sqrt(1.+dr*dr);if(abs(u)>=1.)bord=(abs(u)-1.)*A+.6;
float px=257./taille.x;float al=1.-smoothstep(-px,px*.6,bord);vec3 col=fond;
if(al>0.){float y=d.y/max(R,.001);y=clamp(y,-1.,1.);float z=sqrt(max(1.-y*y,0.));vec3 n=normalize(vec3(-dr,y,z));
float g=atan(y,z)+a;vec3 P=vec3(d.x,R*sin(g),R*cos(g))/64.;vec3 b;float gros=smoothstep(.75,-.85,u);
if(e==0){b=mix(vec3(.40,.80,.90),vec3(.50,.87,.94),fb(P*3.));float m=points(P*2.6+3.,.16+.34*gros,.06,.34);m=max(m,points(P*6.+9.,.16*gros,.08,.3));b=mix(b,vec3(.05,.06,.08),m*.96);}
else if(e==1){float f=n3(P*34.),w=fb(P*5.);b=mix(vec3(.035,.13,.095),vec3(.07,.23,.16),w);b=mix(b,vec3(.27,.55,.40),smoothstep(.66,.86,f)*.75);b+=.05*n3(P*70.);}
else if(e==2){b=mix(vec3(.56,.83,.71),vec3(.70,.90,.80),fb(P*4.));vec3 W=P*3.2+1.6*vec3(fb(P*2.5),fb(P*2.5+9.),0.);float t=abs(n3(W*2.3)-.5);float tr=(1.-smoothstep(.012,.035,t))*smoothstep(.38,.56,n3(P*4.+3.));b=mix(b,vec3(.08,.10,.09),tr*.85);float m=smoothstep(.55,.575,fb(P*2.9+vec3(2.,1.,4.))+.11*gros-.065);b=mix(b,vec3(.05,.055,.05),m);b=mix(b,vec3(.12,.14,.12),points(P*9.,.22,.08,.3)*.8);}
else if(e==3){b=mix(vec3(.90,.84,.70),vec3(.96,.92,.81),fb(P*3.));float w=fb(P*4.6+2.);b=mix(b,vec3(.52,.42,.30),smoothstep(.5,.56,fb(P*5.+20.))*.45);b=mix(b,vec3(.13,.08,.06),smoothstep(.555,.58,w));b=mix(b,vec3(.17,.11,.08),points(P*8.,.3,.08,.32)*.9);}
else if(e==4){b=mix(vec3(.10,.60,.63),vec3(.19,.70,.71),fb(P*2.));}
else if(e==5){float w=fb(P*4.2),w2=fb(P*8.+11.);b=mix(vec3(.93,.78,.68),vec3(.70,.30,.22),smoothstep(.36,.5,w));b=mix(b,vec3(.40,.10,.08),smoothstep(.5,.6,w2*.6+w*.45));b=mix(b,vec3(.95,.83,.75),smoothstep(.62,.7,fb(P*7.+31.))*.7);}
else{b=mix(vec3(.90,.85,.72),vec3(.96,.93,.83),fb(P*2.5));b*=1.-.3*points(P*12.,.8,.08,.2);}
vec3 L=normalize(vec3(-.5,-.68,.62));float f=dot(n,L);float lum=mix(e==6?.47:.3,1.06,smoothstep(-.45,.95,f));lum*=1.-.34*smoothstep(.35,1.,n.y);
col=b*lum*mix(vec3(.93,.93,1.),vec3(1.04,1.01,.95),smoothstep(0.,.9,f));col+=b*vec3(.95,.92,.86)*.17*max(n.y,0.)*max(-n.x+.6,0.);
vec3 hv=normalize(L+vec3(0,0,1));float sp=max(dot(n,hv),0.);col+=gl*(.20*pow(sp,14.)+.5*gl*pow(sp,130.));col+=.05*pow(1.-n.z,3.);}
col=mix(fond,col,al);col+=(h3(vec3(gl_FragCoord.xy,3.))-.5)/160.;o=vec4(col,1);}`
let G=null
{const c=document.createElement('canvas'),g=c.getContext('webgl2',{antialias:false});if(g){const p=g.createProgram();for(const[ty,s]of[[g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.;gl_Position=vec4(p,0,1);}'],[g.FRAGMENT_SHADER,SRC]]){const o=g.createShader(ty);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.linkProgram(p);g.useProgram(p);const u=n=>g.getUniformLocation(p,n);G={c,g,taille:u('taille'),a:u('a'),e:u('e')};c.addEventListener('webglcontextlost',()=>G=null)}}
const UNI=['#6fd0e6','#123a2a','#9fd8bf','#e8dcc0','#2cb0b4','#a8503c','#efe6cc']
function peins(q,i,a){const{c,x}=q
  if(G){G.g.uniform2f(G.taille,c.width,c.height);G.g.uniform1f(G.a,a);G.g.uniform1i(G.e,i);G.g.drawArrays(G.g.TRIANGLES,0,3);x.drawImage(G.c,0,0)}
  else{const k=c.width/LC;x.fillStyle='#ded8ce';x.fillRect(0,0,c.width,c.height);const d=x.createRadialGradient(90*k,170*k,5*k,119*k,205*k,100*k);d.addColorStop(0,UNI[i]);d.addColorStop(1,'#222');x.fillStyle=d;x.beginPath();x.ellipse(119*k,206*k,86*k,66*k,0,0,7);x.fill()}
  q.peint=a}
/* ---- l'éventail ---- */
const PX=[0,137,222,277,310],PY=[0,41,88,142,190],PR=[0,4.6,9.200,14,18],PE=[1,.945,.9,.86,.83],PO=[1,1,1,.55,0]
const lis=(t,d)=>{const a=Math.min(Math.abs(d),4),i=Math.min(3,a|0);return melange(t[i],t[i+1],a-i)}
let p=1,vp=0,but=1,larg=1,ech=1,demande=0,avant=0,tire=null,dit8=-1
function pose(){cartes.forEach((q,i)=>{const d=i-p,s=Math.sign(d),o=lis(PO,d);q.e.style.visibility=o<.01?'hidden':'';if(o<.01)return
    q.e.style.transform=`translate(${s*lis(PX,d)*larg}px,${lis(PY,d)*ech}px) rotate(${s*lis(PR,d)}deg) scale(${lis(PE,d)})`;q.e.style.opacity=o;q.e.style.zIndex=100-Math.round(Math.abs(d)*10);q.e.style.setProperty('--voile',Math.min(.5,Math.abs(d)*.16))
    const a=d*1.700+q.tour;if(q.c.width&&!(Math.abs(a-q.peint)<.004))peins(q,i,a)})}
function tour(m){demande=0;const d=Math.min(.032,(m-avant)/1000);avant=m;let bouge=!!tire
  if(!tire){vp+=((but-p)*150-vp*21)*d;p+=vp*d;if(Math.abs(but-p)+Math.abs(vp)<.002){p=but;vp=0}else bouge=true}
  for(const q of cartes){q.vt+=((q.vers-q.tour)*26-q.vt*7)*d;q.tour+=q.vt*d;if(Math.abs(q.vers-q.tour)+Math.abs(q.vt)<.004){q.tour=q.vers;q.vt=0}else bouge=true}
  pose();if(bouge)lance()}
function lance(){if(!demande){demande=requestAnimationFrame(tour)}}
const reveille=()=>{if(!demande)avant=performance.now();lance()}
function legende(){if(dit8===but)return;const premiere=dit8<0;dit8=but;$('avant8').setAttribute('aria-disabled',but===0);$('apres8').setAttribute('aria-disabled',but===NB-1);const L=$('legende'),met=()=>{$('nom8').textContent=OEUFS[but][0];$('rang8').textContent=deux(but+1)+' / '+deux(NB)};if(premiere||calme.matches){met();L.classList.remove('part')}else{L.classList.add('part');clearTimeout(L.t);L.t=setTimeout(()=>{met();L.classList.remove('part')},230)}if(!premiere)$('dire').textContent=`${OEUFS[but][0]}, ${but+1} sur ${NB}`}
function va(i){but=borne(i,0,NB-1);legende();if(calme.matches){p=but;vp=0;pose()}else reveille()}
const roule8=()=>{const q=cartes[but];q.vers+=Math.PI*2;if(calme.matches){q.tour=q.vers;pose()}else reveille()}
$('avant8').onclick=()=>va(but-1);$('apres8').onclick=()=>va(but+1)
$('plateau').addEventListener('keydown',e=>{const k={ArrowLeft:but-1,ArrowRight:but+1,Home:0,End:NB-1}[e.key];if(k!==undefined){e.preventDefault();va(k)}else if(e.target===S&&(e.key==='Enter'||e.key===' ')){e.preventDefault();roule8()}})
S.onpointerdown=e=>{if(e.button)return;tire={x:e.clientX,p,der:e.clientX,t:e.timeStamp,v:0,fait:false,cible:cartes.findIndex(q=>q.e.contains(e.target))}}
S.onpointermove=e=>{if(!tire)return;const d=e.clientX-tire.x;if(!tire.fait){if(Math.abs(d)<6)return;tire.fait=true;S.setPointerCapture(e.pointerId);S.classList.add('tient')}
  let q=tire.p-d/(137*larg);if(q<0)q*=.3;if(q>NB-1)q=NB-1+(q-NB+1)*.3;const dt=Math.max(1,e.timeStamp-tire.t);tire.v=melange(tire.v,-(e.clientX-tire.der)/(137*larg)/dt*1000,.4);tire.der=e.clientX;tire.t=e.timeStamp;p=q;but=borne(Math.round(p),0,NB-1);legende();calme.matches?pose():reveille()}
const lache=e=>{if(!tire)return;const o=tire;tire=null;S.classList.remove('tient');if(o.fait){vp=e.timeStamp-o.t>90?0:o.v;va(Math.round(p+vp*.16))}else if(e.type==='pointerup'&&o.cible>=0)o.cible===but?roule8():va(o.cible)}
S.onpointerup=S.onpointercancel=lache
surTaille(S,l=>{larg=borne(l/690,.5,1);ech=cartes[0].e.offsetWidth/LC;const d=Math.min(2.500,devicePixelRatio||1);for(const q of cartes){q.c.width=Math.round(LC*ech*d);q.c.height=Math.round(HC*ech*d);q.peint=NaN}if(G){G.c.width=cartes[0].c.width;G.c.height=cartes[0].c.height;G.g.viewport(0,0,G.c.width,G.c.height)}pose()})
legende()
}
