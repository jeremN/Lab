'use strict'
{ /* Salle : on déplace ses places sur le plan, puis on vérifie la vue depuis le fauteuil. */
const S=$('scene'),C=$('vue'),PLAN=$('plan'),G=$('groupe'),RANGS='ABCDEFGH',N=12,PRIX=12
const alea=hasard(23),pris=Array.from({length:8},(_,r)=>Array.from({length:N},()=>alea()<.4))
for(const[r,a,b]of[[6,8,9],[4,4,5],[2,2,3],[5,3,5],[3,7,9],[1,8,10]])for(let i=a;i<=b;i++)pris[r][i]=false
let n=2,r=6,s=8,apercu=false,k=0,vers=0,lacet=0,tang=0,lacetV=0,tangV=0,tire=null,regarde=null,demande=0,avant=0,vu=true,salle3d=null
/* Position d'un siège sur le plan, en pas de siège ; l'allée sépare 6 et 7. */
const colonne=i=>i+(i>5?1.7:0)
const libre=(r,s,q=n)=>s>=0&&s+q<=N&&!(s<6&&s+q>6)&&!pris[r].slice(s,s+q).some(Boolean)
function proche(x,y,q=n){let m=1e9,o=null;for(let a=0;a<8;a++)for(let b=0;b<=N-q;b++)if(libre(a,b,q)){const d=(colonne(b)-x)**2+((a-y)*1.25)**2;if(d<m){m=d;o=[a,b]}}return o}
const nom=()=>n>1?`${s+1}–${s+n}`:`${s+1}`
/* ---------- le plan ---------- */
const rangs=[...RANGS].map((l,a)=>{const e=document.createElement('div');e.className='rang7';e.style.setProperty('--r',a);for(const x of[-1,colonne(N)]){const t=document.createElement('i');t.textContent=l;t.style.setProperty('--c',x);e.append(t)}
  for(let i=0;i<N;i++){const b=document.createElement('span');b.className='siege'+(pris[a][i]?' pris':'');b.style.setProperty('--c',colonne(i));e.append(b)}PLAN.insertBefore(e,G);return e})
function pose(x,y){G.style.setProperty('--x',x);G.style.setProperty('--y',y)}
function maj(){
  while(G.children.length>n+1)G.lastChild.remove();while(G.children.length<n+1)G.append(document.createElement('b'));for(let i=0;i<n;i++)G.children[i+1].textContent=s+i+1
  G.style.setProperty('--n',n);if(!tire)pose(colonne(s),r)
  rangs.forEach((e,a)=>{e.dataset.loin=Math.min(3,Math.abs(a-r));[...e.querySelectorAll('.siege')].forEach((b,i)=>b.classList.toggle('mien',a===r&&i>=s&&i<s+n))})
  PLAN.style.setProperty('--rang',r);const p=n>1?'Places':'Place'
  $('ou').innerHTML=`<b>Rangée ${RANGS[r]}</b> · ${p} ${nom()}`;$('prix').textContent=`${n} × ${PRIX},00 €`;$('total').textContent=`Réserver · ${n*PRIX},00 €`;$('billets').textContent=pluriel(n,'billet');$('bulle7').textContent=`Rangée ${RANGS[r]} · ${nom()}`
  G.setAttribute('aria-label',`Tes places : rangée ${RANGS[r]}, ${p.toLowerCase()} ${nom()}. Flèches pour les déplacer.`);$('moins').disabled=n<2;$('plus').disabled=n>3;$('dire').textContent=`Rangée ${RANGS[r]}, ${p.toLowerCase()} ${nom()}`
  salle3d?.places();lance()
}
const va=o=>{if(o&&(o[0]!==r||o[1]!==s)){[r,s]=o;maj()}}
const pas=()=>G.children[1].offsetWidth
const surPlan=e=>{const q=PLAN.getBoundingClientRect(),z=q.width/PLAN.offsetWidth;return[(e.clientX-q.left)/z/pas(),(e.clientY-q.top)/z/(pas()*1.22)]}
PLAN.addEventListener('pointerdown',e=>{const[x,y]=surPlan(e),surMoi=e.target.closest('#groupe');if(surMoi)tire=[x-colonne(s),y-r];else{const l=e.target.closest('.siege');if(!l||l.classList.contains('pris'))return;va(proche(x-n/2,y-.5));return}PLAN.setPointerCapture(e.pointerId);G.classList.add('tenu');e.stopPropagation()})
PLAN.addEventListener('pointermove',e=>{if(!tire)return;const[x,y]=surPlan(e),gx=borne(x-tire[0],0,colonne(N-n)),gy=apercu?r:borne(y-tire[1],0,7);pose(gx,gy);const o=proche(gx,gy);if(!apercu||o[0]===r)va(o)})
for(const v of['pointerup','pointercancel'])PLAN.addEventListener(v,()=>{if(tire){tire=null;G.classList.remove('tenu');maj()}})
G.addEventListener('keydown',e=>{const d={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];if(!d)return;e.preventDefault()
  if(d[1]){for(let x=s+d[1];x>=0&&x<=N-n;x+=d[1])if(libre(r,x))return va([r,x])}else for(let a=r+d[0];a>=0&&a<8;a+=d[0]){let m=null;for(let b=0;b<=N-n;b++)if(libre(a,b)&&(m==null||Math.abs(b-s)<Math.abs(m-s)))m=b;if(m!=null)return va([a,m])}})
const billets=q=>{const o=proche(colonne(s),r,q);if(!o)return;n=q;[r,s]=o;maj()}
$('moins').onclick=()=>billets(n-1);$('plus').onclick=()=>billets(n+1)
$('total').onclick=()=>{const b=$('total');b.classList.add('ok');b.textContent='Places gardées, bon film !';$('dire').textContent='Places gardées';setTimeout(()=>{b.classList.remove('ok');maj()},2200)}
$('apercu').onclick=()=>{apercu=!apercu;vers=apercu?1:0;S.classList.toggle('dedans',apercu);$('apercu').querySelector('span').textContent=apercu?'Le plan':'La vue';C.tabIndex=apercu?0:-1;if(apercu)lacetV=tangV=0;lance()}
/* ---------- la salle en relief ---------- */
salle3d=(()=>{
  const g=C.getContext('webgl2',{antialias:true,alpha:false});if(!g)return null
  const COMMUN=`#version 300 es
precision highp float;uniform float t;uniform sampler2D titre;const vec3 CHAUD=vec3(1.,.83,.62);
float h1(float n){return fract(sin(n*91.7)*43758.5);}float h2(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
vec3 film(vec2 u){
  float hz=.4,y=u.y-hz;vec2 l=vec2((u.x-.5)*2.25,y-.24);float d=length(l);
  vec3 c=mix(vec3(.55,.3,.17),vec3(.02,.09,.12),smoothstep(-.02,.42,y+.05*bruit(u*vec2(3.,9.)+t*.03)));
  c+=vec3(1.,.72,.42)*(smoothstep(.172,.166,d)*(.78+.22*bruit(l*14.))+.3*exp(-d*4.2));
  c=mix(c,vec3(.03,.09,.1),smoothstep(.52,.72,bruit(vec2(u.x*3.+t*.02,u.y*13.)))*smoothstep(0.,.1,y)*.6);
  if(y<0.){float p=-y+.015;vec2 q=vec2((u.x-.5)/p*.55,1./p*.6);float v=bruit(q*vec2(2.4,5.)+vec2(0.,t*.9))+.5*bruit(q*vec2(6.,11.)-vec2(t*.4,t*1.5));
    c=mix(vec3(.01,.07,.085),vec3(.06,.26,.27),v*.62);c+=vec3(1.,.66,.36)*exp(-pow((u.x-.5)*(7.-p*8.),2.))*smoothstep(.62,1.08,v)*1.15;}
  float cr=.06*sin(u.x*17.)+.05*sin(u.x*41.+1.)+.16*abs(u.x-.5);c=mix(c,vec3(.006,.022,.028),smoothstep(.004,-.004,u.y-.09-cr*1.4+.05*bruit(u*vec2(60.,1.))));
  vec4 w=texture(titre,vec2(u.x,1.-u.y));return mix(c,w.rgb,w.a);}
vec3 ecran(vec3 P,vec3 N){vec3 v=vec3(0.,3.2,.2)-P;float d=length(v);return vec3(.3,.47,.45)*(.25+.75*max(dot(N,v/d),0.))*9./(d*d+12.);}
vec3 bandes(vec3 P,vec3 N){float a=exp(-(7.-P.x)*.42)*(.35+.65*max(N.x,0.)),b=exp(-(7.+P.x)*.42)*(.35+.65*max(-N.x,0.));return CHAUD*(a+b)*.5;}
vec3 sortie(vec3 c){c=c*1.12/(1.+c*.35);return pow(max(c,0.),vec3(.86))+(h2(gl_FragCoord.xy+fract(t))-.5)*.012;}
`
  const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 q;layout(location=2)in vec4 o;uniform mat4 m;uniform bool fauteuil;out vec3 P,N,L;out float B;
void main(){L=p;N=q;P=p;B=0.;if(fauteuil){P=p*(o.w>1.5?0.:1.)+o.xyz;B=o.w;}gl_Position=m*vec4(P,1.);}`
  const FS=COMMUN+`in vec3 P,N,L;in float B;out vec4 c;uniform bool fauteuil;uniform vec3 oeil;
void main(){if(!fauteuil&&P.y>6.95&&oeil.y>6.9)discard;vec3 n=normalize(N),v=normalize(oeil-P),k=vec3(0.);
 if(fauteuil){float g=h2(floor(L.xy*150.)+floor(L.z*150.));vec3 m=mix(vec3(.3,.27,.235),vec3(.06,.36,1.),step(.5,B));float bas=smoothstep(.05,1.05,L.y);
  k=m*(ecran(P,n)*2.1+bandes(P,n)*1.5+vec3(.24,.215,.18)*(.35+.65*max(n.y,0.)))*(.3+.9*bas)*(.88+.24*g);k+=m*pow(1.-max(dot(n,v),0.),3.)*(ecran(P,vec3(0,0,-1))*2.2+.16)*bas;if(B>.5)k+=vec3(.01,.12,.36)*bas;}
 else if(abs(P.z-.2)<.002&&abs(P.x)<5.3&&P.y>.95&&P.y<5.45){vec2 u=vec2((P.x+5.3)/10.6,(P.y-.95)/4.5);k=film(u)*1.12;}
 else if(abs(n.x)>.9&&abs(P.x)>6.9){float z=P.z/.56,i=floor(z),d=abs(fract(z)-.5)*.56,on=step(.2,h1(i+(P.x>0.?40.:3.)))*smoothstep(.1,.5,P.y)*smoothstep(6.6,6.2,P.y),fin=fwidth(P.z)*.8;
  float halo=0.;for(float j=-1.;j<2.;j++){float a=step(.2,h1(i+j+(P.x>0.?40.:3.)));float e=abs(fract(z)-.5-j)*.56;halo+=a*.012/(e*e+.014);}
  vec3 tissu=vec3(.115,.1,.085)*(.8+.3*bruit(P.zy*vec2(90.,30.)))*(.75+.25*smoothstep(.0,.05,d));k=tissu*(CHAUD*halo*smoothstep(.0,.6,P.y)*smoothstep(6.8,6.,P.y)*.85+ecran(P,n)*.6+.12);k+=(CHAUD*1.25+.1)*smoothstep(.022+fin,.012,d)*on*min(1.,.03/max(fin,.03)*1.);}
 else if(P.y>6.95){vec2 q=vec2(P.x,P.z)/vec2(2.7,2.4);vec2 f=fract(q)-.5;float d=length(f*vec2(2.7,2.4));k=vec3(.012,.012,.011)+vec3(1.,.9,.74)*(smoothstep(.13,.09,d)*1.1+.006/(d*d+.03));}
 else if(P.z<.3)k=vec3(.004);
 else{float m=.75+.35*bruit(P.xz*vec2(26.,9.));vec3 s=vec3(.33,.29,.245)*m;k=s*(ecran(P,n)*1.1+bandes(P,vec3(sign(P.x),0.,0.))*1.2+.06);float a=0.;for(float i=-1.;i<2.;i++)a+=exp(-pow(P.x-i*3.4,2.)*.55);k+=s*CHAUD*a*.6*exp(-abs(P.z-3.)*.7);if(abs(n.z)>.5)k*=.5;}
 c=vec4(sortie(k),1.);}`
  const prog=g.createProgram();for(const[ty,src]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const o=g.createShader(ty);g.shaderSource(o,src);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));g.attachShader(prog,o)}g.linkProgram(prog);g.useProgram(prog)
  const u=n=>g.getUniformLocation(prog,n),U={m:u('m'),t:u('t'),f:u('fauteuil'),oeil:u('oeil')}
  const quad=(o,a,b,q)=>{const p=(i,j)=>o.map((v,x)=>v+a[x]*i+b[x]*j);return[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]].flatMap(([i,j])=>[...p(i,j),...q])}
  /* Une boîte aux arêtes rondes, assez subdivisée pour que la lumière glisse dessus. */
  function boite(cx,cy,cz,l,h,p,ray,creux=0){const D=6,o=[],v=(ax,s,i,j)=>{const e=[0,0,0];e[ax]=s;e[(ax+1)%3]=i;e[(ax+2)%3]=j;const d=[l/2,h/2,p/2],a=e.map((x,q)=>x*d[q]),n=a.map((x,q)=>borne(x,-d[q]+ray,d[q]-ray)),w=a.map((x,q)=>x-n[q]),t=Math.hypot(...w)||1,N=w.map(x=>x/t),P=n.map((x,q)=>x+N[q]*ray);P[2]+=creux*P[0]*P[0];return[P[0]+cx,P[1]+cy,P[2]+cz,...N]}
    for(let ax=0;ax<3;ax++)for(const s of[-1,1])for(let i=0;i<D;i++)for(let j=0;j<D;j++){const c=x=>Math.sin((x/D*2-1)*1.5708),q=[[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]];for(const[a,b]of q)o.push(...v(ax,s,c(a),c(b)))}return o}
  const PENTE=.2,sol=z=>Math.max(0,z-6.4)*PENTE
  const piece=[...quad([-7,0,0],[14,0,0],[0,0,6.4],[0,1,0]),...quad([-7,0,6.4],[14,0,0],[0,14*PENTE,14],[0,1,0]),...quad([-7,7,0],[14,0,0],[0,0,21],[0,-1,0]),...quad([-7,0,0],[0,7,0],[0,0,21],[1,0,0]),...quad([7,0,0],[0,7,0],[0,0,21],[-1,0,0]),...quad([-7,0,0],[14,0,0],[0,7,0],[0,0,1]),...quad([-5.3,.95,.2],[10.6,0,0],[0,4.5,0],[0,0,1]),
    ...quad([-6.1,.5,.02],[12.2,0,0],[0,0,3],[0,1,0]),...quad([-6.1,.26,3.02],[12.2,0,0],[0,.24,0],[0,0,1]),...quad([-6.4,.25,.02],[12.8,0,0],[0,0,3.5],[0,1,0]),...quad([-6.4,0,3.52],[12.8,0,0],[0,.25,0],[0,0,1])]
  const siege=[...boite(0,.82,.3,.62,.72,.2,.095,-.18),...boite(0,.45,-.02,.56,.2,.56,.09),...boite(-.34,.5,.02,.1,.46,.52,.045),...boite(.34,.5,.02,.1,.46,.52,.045)]
  const tampon=(v,usage=g.STATIC_DRAW)=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,v,usage);return b}
  const inst=new Float32Array(96*4),X=i=>(colonne(i)-6.35)*.74,Z=a=>7.3+a*1.2;let instB
  const vao=(v,i)=>{const a=g.createVertexArray();g.bindVertexArray(a);tampon(new Float32Array(v));for(const l of[0,1]){g.enableVertexAttribArray(l);g.vertexAttribPointer(l,3,g.FLOAT,false,24,l*12)}if(i){instB=tampon(inst,g.DYNAMIC_DRAW);g.enableVertexAttribArray(2);g.vertexAttribPointer(2,4,g.FLOAT,false,16,0);g.vertexAttribDivisor(2,1)}return[a,v.length/6]}
  const PIECE=vao(piece),SIEGE=vao(siege,true)
  const places=()=>{for(let a=0;a<8;a++)for(let i=0;i<N;i++)inst.set([X(i),sol(Z(a)),Z(a),a===r&&i>=s&&i<s+n?(k>.8?2:1):0],(a*N+i)*4);g.bindBuffer(g.ARRAY_BUFFER,instB);g.bufferSubData(g.ARRAY_BUFFER,0,inst)}
  const tx=g.createTexture(),affiche=()=>{const c=document.createElement('canvas');c.width=1024;c.height=436;const x=c.getContext('2d');x.textAlign='center';x.fillStyle='#fff7e8';x.shadowColor='#0009';x.shadowBlur=18;x.font='600 88px Geist,sans-serif';x.letterSpacing='22px';x.fillText('MARÉE HAUTE',523,250)
    g.bindTexture(g.TEXTURE_2D,tx);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);lance()}
  affiche();document.fonts?.load('600 88px Geist').then(affiche);g.enable(g.DEPTH_TEST);g.clearColor(0,0,0,1)
  let cx=null,cy,cz
  function matrice(o,la,ta,f,asp){const c=Math.cos(la),d=Math.sin(la),e=Math.cos(ta),h=Math.sin(ta),R=[c,0,d],A=[d*e,h,-c*e],H=[-d*h,e,c*h],pr=.05,lo=60,q=1/Math.tan(f/2),D=(a)=>-(a[0]*o[0]+a[1]*o[1]+a[2]*o[2]),z1=-(lo+pr)/(lo-pr),z2=-2*lo*pr/(lo-pr),V=A.map(x=>-x)
    return new Float32Array([R[0]*q/asp,H[0]*q,V[0]*z1,-V[0],R[1]*q/asp,H[1]*q,V[1]*z1,-V[1],R[2]*q/asp,H[2]*q,V[2]*z1,-V[2],D(R)*q/asp,D(H)*q,D(V)*z1+z2,-D(V)])}
  return{places,taille(l,h){const d=Math.min(1.6,devicePixelRatio||1);C.width=l*d;C.height=h*d;g.viewport(0,0,C.width,C.height)},
    dessine(t,dt){
      const m=(s+(n-1)/2),bx=(X(Math.floor(m))+X(Math.ceil(m)))/2,bz=Z(r),by=sol(bz)+1.24,d=calme.matches?1:1-Math.exp(-dt*7);if(cx==null){cx=bx;cy=by;cz=bz}cx+=(bx-cx)*d;cy+=(by-cy)*d;cz+=(bz-cz)*d
      /* De la vue de dessus au fauteuil : on descend d'abord, on relève la tête ensuite. */
      const e=k*k*(3-2*k),f=Math.pow(e,1.5),asp=C.width/C.height,oeil=[cx*e,melange(20,cy,e)-Math.sin(e*3.14)*1.2,melange(11.8,cz-.02,e)+Math.sin(e*3.14)*2.6],regardX=Math.atan2(cx,-(0-cz))*-.55
      const la=(regardX+lacet)*f,ta=melange(-1.5,.02+tang,f),fov=melange(.86,asp<1?1.42:1.12,e)
      g.uniformMatrix4fv(U.m,false,matrice(oeil,la,ta,fov,asp));g.uniform3fv(U.oeil,oeil);g.uniform1f(U.t,calme.matches?4:t);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
      g.uniform1i(U.f,0);g.bindVertexArray(PIECE[0]);g.drawArrays(g.TRIANGLES,0,PIECE[1]);g.uniform1i(U.f,1);g.bindVertexArray(SIEGE[0]);g.drawArraysInstanced(g.TRIANGLES,0,SIEGE[1],96)
    }}
})()
if(!salle3d){$('apercu').disabled=true;$('apercu').title='Ton navigateur ne sait pas afficher la salle en relief'}
function image(x){demande=0;const dt=Math.min(.05,(x-avant)/1000);avant=x;const a=k
  k=calme.matches?vers:k<vers?Math.min(vers,k+dt/1.9):Math.max(vers,k-dt/1.5);if((a>.8)!==(k>.8))salle3d.places()
  lacet+=(lacetV-lacet)*(calme.matches?1:1-Math.exp(-dt*9));tang+=(tangV-tang)*(calme.matches?1:1-Math.exp(-dt*9))
  C.style.opacity=borne(k*7,0,1);if(k>0)salle3d.dessine(x/1000,dt);if(k>0&&vu&&(!calme.matches||k!==vers))lance()}
function lance(){if(!demande&&salle3d&&vu&&(k>0||vers>0)){demande=requestAnimationFrame(image)}}
/* Regarder autour de soi */
const tourne=(a,b)=>{lacetV=borne(lacetV+a,-1.5,1.5);tangV=borne(tangV+b,-.6,.5);lance()}
C.addEventListener('pointerdown',e=>{if(!apercu)return;regarde=[e.clientX,e.clientY];C.setPointerCapture(e.pointerId);C.classList.add('tenu')})
C.addEventListener('pointermove',e=>{if(!regarde)return;tourne(-(e.clientX-regarde[0])*.0042,(e.clientY-regarde[1])*.0034);regarde=[e.clientX,e.clientY]})
for(const v of['pointerup','pointercancel'])C.addEventListener(v,()=>{regarde=null;C.classList.remove('tenu')})
C.addEventListener('dblclick',()=>{lacetV=tangV=0;lance()})
C.addEventListener('keydown',e=>{const d={ArrowLeft:[-.14,0],ArrowRight:[.14,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(d&&apercu){e.preventDefault();tourne(...d)}})
new IntersectionObserver(e=>{vu=e[0].isIntersecting;lance()}).observe(S)
surTaille(S,(l,h)=>{salle3d?.taille(l,h);lance()});maj()
}
