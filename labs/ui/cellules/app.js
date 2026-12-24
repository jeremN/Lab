'use strict'
{ /* Cellules : chaque dossier est une cellule, son aire suit son poids. La toucher la divise. */
const MAX=14,DEMO=`840M .
412M ./node_modules
126M ./node_modules/moteur-rendu
74M ./node_modules/compilateur
61M ./node_modules/icones-lune
38M ./node_modules/outils-date
27M ./node_modules/graphes
19M ./node_modules/@atelier/boutons
11M ./node_modules/@atelier/formes
196M ./medias
118M ./medias/videos
52M ./medias/photos
17M ./medias/sons
94M ./.git
71M ./.git/objects
12M ./.git/logs
58M ./src
21M ./src/pages
16M ./src/composants
9M ./src/styles
7M ./src/donnees
36M ./tests
22M ./tests/captures
9M ./tests/scenarios
27M ./docs
14M ./docs/guides
8M ./docs/schemas`
let {racine,tailles}=lisListe(DEMO,'atelier-lumen');racine.nom='atelier-lumen'
let chemin=[racine],cellules=[],L=0,H=0,dpr=1,eveil=1,versEveil=1,demande=0,avant=0,sur=null,tenu=null,cadre={x:0,y:0,r:1}
const ici=()=>chemin[chemin.length-1]
const poids=v=>{if(!tailles)return pluriel(Math.round(v),'élément');let u=0;while(v>=1000&&u<4){v/=1024;u++}return nombre(v,v<10&&u?1:0)+' '+['o','Ko','Mo','Go','To'][u]}
function montre(e){const l=e.enfants.slice(0,MAX-1),r=e.enfants.slice(MAX-1);if(r.length===1)l.push(r[0])
  else if(r.length)l.push({nom:r.length+' autres',poids:r.reduce((s,x)=>s+x.poids,0),enfants:r});return l}

const g=$('grains').getContext('webgl',{alpha:false,antialias:false})
const FS=`precision highp float;uniform vec2 t;uniform float d,eveil;uniform vec4 c[${MAX*2}];uniform float n;uniform vec2 zone;
float smx(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
float smn(float a,float b,float k){return -smx(-a,-b,k);}
void main(){
 vec2 p=vec2(gl_FragCoord.x,t.y*d-gl_FragCoord.y)/d;float y=p.y/t.y;
 vec3 haut=vec3(0.),bas=vec3(.69,.58,.59),mil=vec3(.27,.19,.2);
 vec3 fond=mix(haut,mil,smoothstep(.34,.66,y));fond=mix(fond,bas,smoothstep(.62,1.06,y));fond=mix(fond*.45,fond,eveil);
 float peau=1e5,mp=1e9;vec4 a=vec4(0.);
 for(int i=0;i<${MAX*2};i++){if(float(i)>=n)break;vec4 q=c[i];if(q.z<1.)continue;vec2 v=p-q.xy;float s=length(v)-q.z;peau=smn(peau,s,46.);float w=dot(v,v)-q.z*q.z;if(w<mp){mp=w;a=q;}}
 vec3 o=fond;peau-=5.;float px=1./d;
 if(peau<14.){
  float in_=length(p-a.xy)-a.z;
  for(int i=0;i<${MAX*2};i++){if(float(i)>=n)break;vec4 q=c[i];vec2 v=q.xy-a.xy;float l=length(v);if(q.z<1.||l<.01)continue;
   float m=(dot(p-a.xy,v)-(l*l+a.z*a.z-q.z*q.z)*.5)/l;in_=smx(in_,m+1.6,min(16.,min(a.z,q.z)*.6));}
  float lum=smoothstep(.12,.95,y);
  /* La membrane : un film sombre, plus clair sur son bord. */
  float dans=smoothstep(px,-px,peau);
  vec3 film=mix(fond*.55+vec3(.035,.04,.035),fond*.8,.35);
  film+=mix(vec3(.28,.25,.25),vec3(.95,.84,.85),lum)*exp(-abs(peau+1.)*.55)*mix(.35,.8,eveil);
  o=mix(o,film,dans);o+=vec3(.7,.6,.62)*exp(-max(peau,0.)*.38)*(1.-dans)*.13*eveil;
  /* La cellule : cœur presque noir, lumière rose qui entre par le haut et par les bords. */
  float prof=clamp(-in_/a.z,0.,1.),r=clamp((p.y-a.y)/a.z,-1.,1.);
  vec3 coeur=mix(vec3(.045,.042,.03),vec3(.27,.17,.155),lum);
  vec3 bord=mix(vec3(.27,.13,.12),vec3(.74,.47,.46),lum);
  float jour=exp(-prof*5.2)*(.5+.5*smoothstep(.5,-1.,r))+smoothstep(.1,-1.,r)*.32*exp(-prof*1.6);
  vec3 vif=mix(coeur,bord,clamp(jour,0.,1.));
  vif+=vec3(.55,.4,.4)*exp(in_*.5)*.32*(.4+lum);
  vec3 repos=vec3(.028)+vec3(.3)*exp(in_*.75)*.35;
  vec3 k=mix(repos,vif,eveil);
  k=mix(k,mix(vec3(.96,.93,.93),vec3(.7,.62,.63),exp(-prof*4.)),a.w);
  o=mix(o,k,smoothstep(px,-px,in_));
 }
 float gr=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);o+=(gr-.5)*.016;
 gl_FragColor=vec4(o,1.);}`
let u=null
function prepare(){
  const p=g.createProgram();for(const[k,s]of[[g.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],[g.FRAGMENT_SHADER,FS]]){const q=g.createShader(k);g.shaderSource(q,s);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(q));g.attachShader(p,q)}
  g.linkProgram(p);g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW)
  const a=g.getAttribLocation(p,'p');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0)
  u={};for(const k of['t','d','eveil','c','n'])u[k]=g.getUniformLocation(p,k)
}
const donnees=new Float32Array(MAX*8)
function vise(){ /* Rayon de chaque cellule : la somme des aires remplit la zone libre. */
  const m=L<700?{x:L/2,y:H*.45,w:L-24,h:H*.6}:{x:L*.5,y:H*.5,w:L*.48,h:H*.8};cadre={x:m.x,y:m.y}
  const l=cellules.filter(c=>!c.part),s=l.reduce((q,c)=>q+c.e.poids,0)||1,base=Math.min(m.w*m.h*.5,Math.min(m.w,m.h)**2*.72)
  let k=1;const rayons=l.map(c=>Math.sqrt(base*c.e.poids/s/Math.PI)),mini=Math.min(L,H)*.036
  l.forEach((c,i)=>c.vers=Math.max(mini,Math.min(rayons[i],Math.min(m.w,m.h)*.4))*k)
}
function peuple(depuis,vieux){
  for(const c of cellules)if(!c.part){c.part=true;c.vers=0;c.b.remove()}
  /* Pendant une division, les anciennes et les nouvelles cellules coexistent. */
  cellules=cellules.filter(c=>c.r>2).slice(0,MAX)
  const l=montre(ici()),x=depuis?.x??L/2,y=depuis?.y??H*.45,r=depuis?.r??20
  l.forEach((e,i)=>{const a=i*2.39996,f=Math.sqrt((i+.5)/l.length)*r*.62,b=document.createElement('button')
    b.className='cellule';b.innerHTML='<span></span><small></small>';b.firstChild.textContent=e.nom;b.lastChild.textContent=poids(e.poids)
    b.setAttribute('aria-label',e.nom+', '+poids(e.poids)+(e.enfants.length?', ouvrir':''));$('boutons').append(b)
    const c={e,b,x:x+Math.cos(a)*f,y:y+Math.sin(a)*f,vx:0,vy:0,r:Math.max(3,r/Math.sqrt(l.length)*.6),vers:0,w:0,s:i*1.9};b.cellule=c;cellules.push(c)})
  vise();textes();reveille()
  if(calme.matches)for(let i=0;i<500;i++)avance(16,0)
}
function avance(dt,t){
  const f=dt/16,souffle=calme.matches?0:1
  for(const c of cellules){
    c.r+=(c.vers-c.r)*(1-Math.exp(-dt/(c.part?110:330)))
    c.w+=((c===sur?1:0)-c.w)*(1-Math.exp(-dt/90))
    if(c.part)continue
    const k=.0022*(1+18/(c.r+10))*(L<700&&H>L?.75:1)
    c.vx+=((cadre.x-c.x)*k*(L<H?1.5:.8)+Math.sin(t*.0006+c.s)*.018*souffle)*f;c.vy+=((cadre.y-c.y)*k*(L<H?.7:1.2)+Math.cos(t*.0005+c.s*1.7)*.018*souffle)*f
    if(tenu?.c===c){c.vx+=(tenu.x-c.x)*.09*f;c.vy+=(tenu.y-c.y)*.09*f}
  }
  for(let i=0;i<cellules.length;i++)for(let j=i+1;j<cellules.length;j++){
    const a=cellules[i],b=cellules[j];if(a.part||b.part)continue
    /* Un léger chevauchement aplatit la paroi commune. */
    let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01;const o=a.r+b.r-Math.min(a.r,b.r)*.3-d;if(o<=0)continue
    dx/=d;dy/=d;const q=o*.09*f,ma=b.r*b.r/(a.r*a.r+b.r*b.r);a.vx-=dx*q*ma;a.vy-=dy*q*ma;b.vx+=dx*q*(1-ma);b.vy+=dy*q*(1-ma)
  }
  const am=Math.pow(.84,f);let vif=0
  for(const c of cellules){c.vx*=am;c.vy*=am;c.x+=c.vx*f;c.y+=c.vy*f;{const g=L<700?8:20,d=L<700?8:Math.min(280,L*.23)+44;c.x=borne(c.x,c.r+g,Math.max(c.r+g,L-c.r-d))};c.y=borne(c.y,c.r+60,Math.max(c.r+60,H-c.r-8));vif+=Math.abs(c.vx)+Math.abs(c.vy)+Math.abs(c.vers-c.r)}
  cellules=cellules.filter(c=>!c.part||c.r>1);return vif
}
function image(t){
  demande=0;if(!L)return
  const dt=Math.min(40,t-avant||16);avant=t
  const vif=avance(dt,t);eveil+=(versEveil-eveil)*(calme.matches?1:1-Math.exp(-dt/380))
  const l=[...cellules].sort((a,b)=>(a.part?1:0)-(b.part?1:0)).slice(0,MAX*2)
  l.forEach((c,i)=>donnees.set([c.x,c.y,c.r,c.w],i*4))
  if(g){g.viewport(0,0,g.canvas.width,g.canvas.height);g.uniform2f(u.t,L,H);g.uniform1f(u.d,dpr);g.uniform1f(u.eveil,eveil);g.uniform1f(u.n,l.length);g.uniform4fv(u.c,donnees);g.drawArrays(g.TRIANGLES,0,3)}
  for(const c of cellules)if(!c.part){const s=c.b.style,q=c.r*2;s.width=s.height=q+'px';s.transform=`translate(${c.x-c.r}px,${c.y-c.r}px)`;s.fontSize=borne(c.r*.17,12,17)+'px';c.b.classList.toggle('muet',c.r<33);c.b.classList.toggle('clair',c.w>.5)}
  if(!document.hidden&&(!calme.matches||vif>.05||Math.abs(versEveil-eveil)>.005||tenu))reveille()
}
const reveille=()=>{if(!demande)demande=requestAnimationFrame(image)}
function textes(){
  const e=ici(),l=montre(e)
  $('fil').innerHTML='';chemin.forEach((x,i)=>{const b=document.createElement('button');b.textContent=x.nom;b.disabled=i===chemin.length-1;b.onclick=()=>remonte(i);$('fil').append(b)})
  $('nom').textContent=e.nom;$('total').textContent=poids(e.poids)+' · '+pluriel(e.enfants.length,'cellule')
  $('liste').innerHTML='';l.forEach((x,i)=>{const b=document.createElement('button'),p=e.poids?x.poids/e.poids*100:0
    b.innerHTML='<span></span><small></small>';b.firstChild.textContent=x.nom;b.lastChild.textContent=poids(x.poids);b.style.setProperty('--p',p+'%')
    const c=()=>cellules.find(q=>q.e===x&&!q.part);b.onclick=()=>entre(c());b.onpointerenter=b.onfocus=()=>{sur=c();reveille()};b.onpointerleave=b.onblur=()=>{sur=null;reveille()};b.disabled=!x.enfants.length;$('liste').append(b)})
  $('dire').textContent=e.nom+', '+poids(e.poids)+', '+pluriel(l.length,'cellule')
}
function entre(c){if(!c)return;if(!c.e.enfants.length){c.vx+=(Math.random()-.5)*9;c.vy-=6;reveille();return}
  sur=null;chemin.push(c.e);const clavier=document.activeElement===c.b;peuple({x:c.x,y:c.y,r:c.r});if(clavier)$('boutons').lastChild?.parentNode.querySelector('.cellule').focus()}
function remonte(i){if(i>=chemin.length-1)return;sur=null;const sorti=chemin[i+1];chemin.length=i+1;const m=cellules.filter(c=>!c.part),x=m.reduce((s,c)=>s+c.x,0)/m.length,y=m.reduce((s,c)=>s+c.y,0)/m.length;peuple({x,y,r:Math.min(L,H)*.3})
  const c=cellules.find(c=>c.e===sorti&&!c.part);if(c)c.r=Math.min(L,H)*.2}
function charge(o){racine=o.racine;tailles=o.tailles;$('exemple').hidden=true;chemin=[racine];peuple()}
const S=$('scene'),B=$('boutons')
B.addEventListener('pointerdown',e=>{const c=e.target.closest('.cellule')?.cellule;if(!c||e.button)return;const[x,y]=point(e);tenu={c,x,y,x0:x,y0:y,bouge:false};c.b.setPointerCapture(e.pointerId);reveille()})
B.addEventListener('pointermove',e=>{const c=e.target.closest('.cellule')?.cellule;if(tenu){const[x,y]=point(e);if(Math.hypot(x-tenu.x0,y-tenu.y0)>7)tenu.bouge=true;if(tenu.bouge){tenu.x=x;tenu.y=y}else{tenu.x=tenu.c.x;tenu.y=tenu.c.y}}
  else if(e.pointerType==='mouse'&&sur!==c){sur=c||null;reveille()}})
B.addEventListener('pointerup',()=>{const q=tenu;tenu=null;if(q&&!q.bouge)entre(q.c)})
B.addEventListener('pointercancel',()=>tenu=null)
B.addEventListener('pointerout',()=>{if(!tenu){sur=null;reveille()}})
B.addEventListener('click',e=>{if(e.detail===0)entre(e.target.closest('.cellule')?.cellule)})
B.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')){sur=e.target.cellule;reveille()}});B.addEventListener('focusout',()=>{sur=null;reveille()})
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('importe').open)remonte(chemin.length-2)})
segment($('modes'),m=>{versEveil=m==='eveil'?1:0;document.body.classList.toggle('repos',!versEveil);reveille()})
document.addEventListener('visibilitychange',reveille)
$('ouvre').onclick=()=>$('importe').showModal()
$('texte').addEventListener('input',()=>$('erreur').textContent='')
$('voir').onclick=()=>{const o=lisListe($('texte').value);if(!o.racine.enfants.length){$('erreur').textContent='Aucune ligne reconnue. Colle par exemple la sortie de « du -h ».';return}charge(o);$('importe').close()}
$('dossier').addEventListener('change',e=>{const f=[...e.target.files];if(!f.length)return
  const tete={nom:f[0].webkitRelativePath.split('/')[0]||'Dossier',poids:null,enfants:[]},index=new Map([['',tete]])
  for(const x of f){const b=x.webkitRelativePath.split('/').slice(1);let k='',p=tete;b.forEach((n,i)=>{k+='/'+n;let q=index.get(k);if(!q){q={nom:n,poids:i===b.length-1?x.size:null,enfants:[]};index.set(k,q);p.enfants.push(q)}p=q})}
  pese(tete,true);e.target.value='';if(tete.enfants.length){charge({racine:tete,tailles:true});$('importe').close()}else $('erreur').textContent='Ce dossier ne contient que des fichiers vides.'})
if(g){prepare();g.canvas.addEventListener('webglcontextlost',e=>e.preventDefault());g.canvas.addEventListener('webglcontextrestored',()=>{prepare();reveille()})}
surTaille(S,(l,h,premiere)=>{L=l;H=h;dpr=Math.min(devicePixelRatio||1,1.75)
  if(g){g.canvas.width=l*dpr;g.canvas.height=h*dpr}premiere?peuple():(vise(),reveille())})
}
