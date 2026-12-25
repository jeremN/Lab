/* Moteur commun des expériences UI : des milliers de grains qui vont d'une forme à une autre.
   Chaque grain part de sa position du moment, donc un geste peut interrompre le précédent. */
'use strict'
const $=id=>document.getElementById(id)
const calme=matchMedia('(prefers-reduced-motion: reduce)')
const BLANC=[232,232,232],VERT=[95,212,155],ROUGE=[238,90,95],GRIS=[120,120,120]
const borne=(v,a,b)=>v<a?a:v>b?b:v
const melange=(a,b,t)=>a+(b-a)*t
const teinte=(a,b,t)=>a.map((v,i)=>melange(v,b[i],t))
const nombre=(v,d=0)=>v.toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d})
const signe=(v,d=0)=>{const s=nombre(Math.abs(v),d);return(/[1-9]/.test(s)?v>0?'+':'−':'')+s}
const pluriel=(n,mot)=>nombre(n)+' '+mot+(Math.abs(n)>=2?'s':'')
/* Hasard reproductible : les données simulées ne changent pas d'une visite à l'autre. */
function hasard(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const cloche=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283185*r())

class Grains{
  constructor(canvas,n,taille=1.7){
    this.canvas=canvas;this.n=n;this.fin=1;this.taille=taille;this.proj=null
    const f=k=>new Float32Array(n*k)
    this.p=f(2);this.s=f(2);this.t=f(2)
    this.c=f(4);this.cs=f(4);this.ct=f(4)
    this.debut=new Float64Array(n);this.duree=f(1);this.ecart=f(1)
    this.phase=f(1);this.bouge=new Uint8Array(n);this.groupe=new Uint8Array(n)
    this.lum=new Float32Array(256).fill(1);this.lumVers=new Float32Array(256).fill(1)
    this.xy=f(2);this.rgba=new Uint8Array(n*4)
    const r=hasard(7);for(let i=0;i<n;i++)this.phase[i]=r()*6.2832
    this.tour=t=>this.image(t);this.demande=0
    const o={alpha:true,premultipliedAlpha:true,antialias:false}
    this.gl=canvas.getContext('webgl',o)
    if(this.gl){
      this.prepare()
      canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.perdu=true})
      canvas.addEventListener('webglcontextrestored',()=>{this.perdu=false;this.prepare();this.reveille()})
    }else this.c2=canvas.getContext('2d')
  }
  prepare(){
    const g=this.gl,p=g.createProgram()
    const sh=(k,src)=>{const s=g.createShader(k);g.shaderSource(s,src);g.compileShader(s);g.attachShader(p,s)}
    sh(g.VERTEX_SHADER,'attribute vec2 p;attribute vec4 c;uniform vec2 t;uniform float s,k;varying vec4 v;void main(){v=vec4(c.rgb*c.a,c.a)*k;gl_Position=vec4(p.x/t.x*2.-1.,1.-p.y/t.y*2.,0.,1.);gl_PointSize=s;}')
    sh(g.FRAGMENT_SHADER,'precision mediump float;varying vec4 v;void main(){gl_FragColor=v;}')
    g.bindAttribLocation(p,0,'p');g.bindAttribLocation(p,1,'c');g.linkProgram(p);g.useProgram(p)
    this.u={t:g.getUniformLocation(p,'t'),s:g.getUniformLocation(p,'s'),k:g.getUniformLocation(p,'k')}
    this.b=[g.createBuffer(),g.createBuffer()]
    g.enableVertexAttribArray(0);g.enableVertexAttribArray(1)
    g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA)
  }
  dimensionne(l,h){
    this.l=l;this.h=h;this.fin=borne(Math.sqrt(l/640),.7,1);this.dpr=Math.min(devicePixelRatio||1,3)
    this.canvas.width=Math.round(l*this.dpr);this.canvas.height=Math.round(h*this.dpr);this.reveille()
  }
  /* Envoie le grain i en (x,y). La courbure écarte le trajet de la ligne droite. */
  va(i,x,y,c,a=1,delai=0,duree=700,courbe=0){
    const j=i*2,k=i*4
    this.s[j]=this.p[j];this.s[j+1]=this.p[j+1];this.t[j]=x;this.t[j+1]=y
    for(let q=0;q<4;q++)this.cs[k+q]=this.c[k+q]
    this.ct[k]=c[0];this.ct[k+1]=c[1];this.ct[k+2]=c[2];this.ct[k+3]=a
    if(calme.matches)delai=duree=0
    this.debut[i]=performance.now()+delai;this.duree[i]=duree;this.ecart[i]=courbe;this.bouge[i]=1
    if(!this.demande)this.reveille()
  }
  pose(i,x,y,c=BLANC,a=0){const j=i*2,k=i*4;this.p[j]=x;this.p[j+1]=y;this.c[k]=c[0];this.c[k+1]=c[1];this.c[k+2]=c[2];this.c[k+3]=a}
  eclaire(f){for(let g=0;g<256;g++)this.lumVers[g]=f?f(g):1;this.reveille()}
  reveille(){if(!this.demande)this.demande=requestAnimationFrame(this.tour)}
  image(t){
    this.demande=0;if(!this.l||this.perdu)return
    let actif=false
    const{p,s,t:v,c,cs,ct,xy,rgba,lum,lumVers}=this
    for(let g=0;g<256;g++){const d=lumVers[g]-lum[g];if(Math.abs(d)>.01&&!calme.matches){lum[g]+=d*.2;actif=true}else lum[g]=lumVers[g]}
    for(let i=0;i<this.n;i++){
      const j=i*2,k=i*4
      if(this.bouge[i]){
        const d=this.duree[i],q=d?(t-this.debut[i])/d:1
        if(q>=1){p[j]=v[j];p[j+1]=v[j+1];for(let m=0;m<4;m++)c[k+m]=ct[k+m];this.bouge[i]=0}
        else{actif=true;if(q>0){
          const e=q<.5?4*q*q*q:1-(-2*q+2)**3/2,w=Math.sin(q*3.14159)*this.ecart[i],f=this.phase[i]
          p[j]=s[j]+(v[j]-s[j])*e+Math.cos(f)*w;p[j+1]=s[j+1]+(v[j+1]-s[j+1])*e+Math.sin(f)*w
          for(let m=0;m<4;m++)c[k+m]=cs[k+m]+(ct[k+m]-cs[k+m])*e
        }}
      }
      if(this.proj)this.proj(p[j],p[j+1],xy,j);else{xy[j]=p[j];xy[j+1]=p[j+1]}
      rgba[k]=c[k];rgba[k+1]=c[k+1];rgba[k+2]=c[k+2];rgba[k+3]=borne(c[k+3]*lum[this.groupe[i]],0,1)*255
    }
    this.dessine();if(actif)this.reveille()
  }
  dessine(){
    const g=this.gl
    if(g){
      g.viewport(0,0,this.canvas.width,this.canvas.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT)
      g.uniform2f(this.u.t,this.l,this.h);
      g.bindBuffer(g.ARRAY_BUFFER,this.b[0]);g.bufferData(g.ARRAY_BUFFER,this.xy,g.DYNAMIC_DRAW);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0)
      g.bindBuffer(g.ARRAY_BUFFER,this.b[1]);g.bufferData(g.ARRAY_BUFFER,this.rgba,g.DYNAMIC_DRAW);g.vertexAttribPointer(1,4,g.UNSIGNED_BYTE,true,0,0)
      // Un premier passage large et faible fait le halo, le second dessine les grains.
      for(const[t,k]of[[2.8,.07],[1,1]]){g.uniform1f(this.u.s,Math.max(1,this.taille*this.fin*this.dpr*t));g.uniform1f(this.u.k,k);g.drawArrays(g.POINTS,0,this.n)}
      return
    }
    const c=this.c2,m=this.taille*this.fin,q=this.rgba
    c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,this.l,this.h)
    for(let i=0;i<this.n;i++){const k=i*4;if(q[k+3]<4)continue
      c.fillStyle=`rgba(${q[k]},${q[k+1]},${q[k+2]},${q[k+3]/255})`;c.fillRect(this.xy[i*2]-m/2,this.xy[i*2+1]-m/2,m,m)}
  }
}

/* Appelle dessine(l,h,premiere) au départ, puis à chaque changement de taille. */
function surTaille(el,dessine){
  let l=0,h=0
  new ResizeObserver(()=>{const a=el.clientWidth,b=el.clientHeight;if(!a||!b||a===l&&b===h)return
    const premiere=!l;l=a;h=b;dessine(l,h,premiere)}).observe(el)
}
/* Pose les étiquettes [x, y, texte, classe] sans reconstruire celles qui restent. */
function mots(liste,el=$('calque')){
  const avant=new Map([...el.querySelectorAll('.mot')].map(e=>[e.dataset.k,e]))
  for(const[x,y,t,c='']of liste){
    const k=t+'|'+c;let e=avant.get(k);avant.delete(k)
    if(!e){e=document.createElement('span');e.className='mot '+c;e.dataset.k=k;e.textContent=t;el.append(e)}
    e.style.left=x+'px';e.style.top=y+'px'
  }
  avant.forEach(e=>e.remove())
}
/* Les chiffres défilent puis se fixent de gauche à droite. */
const roulements=new WeakMap()
function roule(el,texte){
  if(el.dataset.v===texte)return
  const neuf=!('v'in el.dataset);el.dataset.v=texte;cancelAnimationFrame(roulements.get(el))
  if(neuf||calme.matches){el.textContent=texte;return}
  const t0=performance.now(),pas=t=>{
    const q=(t-t0)/420;if(q>=1){el.textContent=texte;return}
    let s='';for(let i=0;i<texte.length;i++)s+=/\d/.test(texte[i])&&i/texte.length>q*1.3-.3?Math.random()*10|0:texte[i]
    el.textContent=s;roulements.set(el,requestAnimationFrame(pas))}
  roulements.set(el,requestAnimationFrame(pas))
}
function chiffres(liste){
  const el=$('chiffres')
  while(el.children.length<liste.length){const d=document.createElement('div');d.append(document.createElement('dt'),document.createElement('dd'));el.append(d)}
  liste.forEach(([a,b],i)=>{const d=el.children[i];d.firstChild.textContent=a;roule(d.lastChild,b)})
}
let annonce=0
function dit(question,reponse){
  $('question').textContent=question;$('reponse').textContent=reponse
  clearTimeout(annonce);annonce=setTimeout(()=>$('dire').textContent=reponse,500)
}
function bulle(x,y,titre,valeur){
  const b=$('bulle');if(titre==null){b.hidden=true;return}
  b.hidden=false;b.textContent=titre;const v=document.createElement('b');v.textContent=valeur;b.append(v)
  const s=b.parentElement;x=x+14+b.offsetWidth>s.clientWidth?x-b.offsetWidth-12:x+14
  b.style.transform=`translate(${Math.max(0,x)}px,${borne(y-b.offsetHeight-10,0,s.clientHeight-b.offsetHeight)}px)`
}
const point=e=>{const r=$('scene').getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
function segment(el,choisit){
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.getAttribute('aria-pressed')==='true')return
    for(const o of el.querySelectorAll('button'))o.setAttribute('aria-pressed',o===b);choisit(b.value)})
}
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre']
const INITIALES='JFMAMJJASOND'
/* Un nombre dont chaque chiffre roule à sa place, comme un compteur. Le texte entier reste lisible par un lecteur d'écran. */
function defile(e,texte){if(e.dataset.v===texte)return;e.dataset.v=texte;if(!e.querySelector('.compteur'))e.innerHTML='<span class="invisible"></span><span class="compteur" aria-hidden="true"></span>'
  const v=e.lastChild,c=[...texte],n=c.length;e.firstChild.textContent=texte;while(v.children.length>n)v.firstChild.remove();while(v.children.length<n)v.prepend(document.createElement('span'))
  c.forEach((k,i)=>{const s=v.children[i];if(k<'0'||k>'9'){s.className='';s.textContent=k;return}if(s.className!=='rouleau'){s.className='rouleau';s.innerHTML='<u>'+[...'0123456789'].map(q=>`<em>${q}</em>`).join('')+'</u>'}s.firstChild.style.transitionDelay=(n-i)*18+'ms';s.firstChild.style.transform=`translateY(${-k*10}%)`})}
