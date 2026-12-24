/* Petit moteur commun aux fonds dessinés au pixel : un décor fixe, calculé une fois,
   puis une image par rafraîchissement. Se met en pause hors de l'écran. */
'use strict'
const BRUIT=`
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*bruit(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
/* Le décor garde ses proportions et déborde du cadre, comme object-fit: cover. */
vec2 cadre(vec2 f,vec2 r,float asp){vec2 u=f/r;float a=r.x/r.y;if(a<asp)u.x=(u.x-.5)*a/asp+.5;else u.y=(u.y-.5)*asp/a+.5;return u;}
`
function nuanceur(canvas,{image,fond,signes,fin=1.5,chaque}){
  const g=canvas.getContext('webgl2',{antialias:false});if(!g){canvas.classList.add('sans');return null}
  const TETE='#version 300 es\nprecision highp float;out vec4 c;uniform vec2 taille;uniform float t;uniform sampler2D decor,signes;'+BRUIT
  const prog=src=>{const p=g.createProgram();for(const[ty,s]of[[g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.;gl_Position=vec4(p,0,1);}'],[g.FRAGMENT_SHADER,TETE+src]]){const o=g.createShader(ty);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.linkProgram(p);const u={};return{p,u:n=>n in u?u[n]:u[n]=g.getUniformLocation(p,n)}}
  const P=prog(image),F=fond&&prog(fond),texture=(unite)=>{const x=g.createTexture();g.activeTexture(g.TEXTURE0+unite);g.bindTexture(g.TEXTURE_2D,x);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);return x}
  let L=0,H=0,vu=false,demande=0,avant=0,t=0,decor,cible
  if(fond){decor=texture(0);cible=g.createFramebuffer()}
  if(signes){texture(1);const k=48,d=document.createElement('canvas');d.width=k*signes.length;d.height=k;const x=d.getContext('2d');x.fillStyle='#fff';x.font='500 38px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';x.textAlign='center';x.textBaseline='middle';[...signes].forEach((s,i)=>x.fillText(s,(i+.5)*k,k/2+1));g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,d);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)}
  const passe=(q,b)=>{g.bindFramebuffer(g.FRAMEBUFFER,b);g.viewport(0,0,canvas.width,canvas.height);g.useProgram(q.p);g.uniform2f(q.u('taille'),canvas.width,canvas.height);g.uniform1f(q.u('t'),t);g.uniform1i(q.u('decor'),0);g.uniform1i(q.u('signes'),1)}
  const o={g,dt:0,get t(){return t},
    met(n,...v){g['uniform'+v.length+'f'](P.u(n),...v)},metListe(n,k,v){g['uniform'+k+'fv'](P.u(n),v)},
    lance(){if(!demande&&vu&&L)demande=requestAnimationFrame(tour)}}
  function tour(x){demande=0;o.dt=Math.min(.05,(x-avant)/1000);avant=x;t+=o.dt;passe(P,null);chaque?.(o);g.drawArrays(g.TRIANGLES,0,3);if(!calme.matches)o.lance()}
  surTaille(canvas,(l,h)=>{const d=Math.min(fin,devicePixelRatio||1);L=l;H=h;canvas.width=Math.round(l*d);canvas.height=Math.round(h*d)
    if(fond){g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,decor);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,canvas.width,canvas.height,0,g.RGBA,g.UNSIGNED_BYTE,null);g.bindFramebuffer(g.FRAMEBUFFER,cible);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,decor,0);passe(F,cible);g.drawArrays(g.TRIANGLES,0,3)}
    o.lance()})
  new IntersectionObserver(e=>{vu=e[0].isIntersecting;avant=performance.now();o.lance()}).observe(canvas)
  if(calme.matches)t=3
  return o
}
/* Position d'un pointeur dans un élément, en fractions, y vers le haut. */
const fraction=(e,el)=>{const r=el.getBoundingClientRect();return[(e.clientX-r.left)/r.width,1-(e.clientY-r.top)/r.height]}
