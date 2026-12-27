'use strict'
/* Éphémère, la feuille. Une vraie feuille se froisse sans s'étirer : elle se plie. Ici, vingt-huit plis au hasard se succèdent ;
   chacun rabat ce qui dépasse d'un plan, comme une main qui serre. Dépliée, la feuille garde un peu de chaque pli. */
function Papier(canvas){
const NP=28,NX=108,NY=132,g=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});if(!g)return null
const PLI=`uniform vec4 plis[${NP}];uniform float serre[${NP}],mou,bombe,grain0;
/* des facettes : la somme de quelques ondes en triangle est plate par morceaux, avec des arêtes nettes */
float tri(float x){return abs(fract(x)-.5)*2.-.5;}
float facettes(vec2 q){float s=0.;q+=.05*sin(q.yx*7.+grain0);for(int i=0;i<7;i++){float a=float(i)*2.399963+grain0,f=1.15+.62*float(i);s+=tri(dot(q,vec2(cos(a),sin(a)))*f+fract(grain0*float(i+1)*.37))/f;}return s;}
vec3 plie(vec2 q){float w=facettes(q);vec3 p=vec3(q*(1.-.55*mou*smoothstep(.02,.12,mou)),w*mou*1.5+bombe*exp(-dot(q,q)*5.));for(int k=0;k<${NP};k++){float d=dot(p,plis[k].xyz)-plis[k].w;if(d>0.)p-=plis[k].xyz*d*2.*serre[k];}return p;}`
const VS=`#version 300 es
precision highp float;in vec2 a;uniform vec2 taille,demi,centre;uniform float u,ech,rayon;uniform mat3 tour;${PLI}out vec2 uv;out vec3 P,M;
void main(){uv=a*.5+.5;vec2 q=a*demi/u;vec3 p=plie(q);float l=length(p);if(rayon<8.)p*=l>rayon?(rayon+(l-rayon)*.12)/l:1.;M=p;P=tour*p*ech;vec2 s=centre+P.xy*u*(1./(1.-P.z*u/1900.));gl_Position=vec4(s/taille*2.-1.,-P.z/6.,1.);gl_Position.y*=-1.;}`
const FS=`#version 300 es
precision highp float;in vec2 uv;in vec3 P,M;out vec4 c;uniform sampler2D encre;uniform float boule,avecEncre,rayon;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec3 n=normalize(cross(dFdx(P),dFdy(P)));bool dos=(n.z<0.)!=(${'float(1)'}<0.);if(n.z<0.)n=-n;
 /* la face imprimée est celle dont l'orientation suit la feuille à plat */
 bool face=dot(cross(dFdx(vec3(uv,0.)),dFdy(vec3(uv,0.))),cross(dFdx(P),dFdy(P)))>0.;
 vec3 L=normalize(vec3(-.55,-.7,.95));float d=max(dot(n,L),0.),plat=L.z;
 float lum=mix(1.+(d-plat)*1.75,.60+.50*d,boule);
 float creux=mix(1.,smoothstep(.45,1.0,length(M)/max(min(rayon,.62),.01))*.34+.72,boule);
 vec3 papier=vec3(.975,.978,.985)*lum*creux+vec3(-.010,-.004,.016)*(1.-lum);
 papier+=(h(gl_FragCoord.xy)-.5)*.014;
 vec4 t=texture(encre,uv)*avecEncre;if(!face)t*=.10;
 c=vec4(clamp(papier,0.,1.)*(1.-t.a)+t.rgb*min(lum*creux,1.),1.);}`
const VO=`#version 300 es
in vec2 a;out vec2 q;uniform vec2 taille;void main(){q=(a*.5+.5)*taille;gl_Position=vec4(a.x,-a.y,0,1);}`
const FO=`#version 300 es
precision highp float;in vec2 q;out vec4 c;uniform vec2 centre,demi;uniform float rond,flou,force;
void main(){vec2 d=abs(q-centre)-demi+rond;float s=length(max(d,0.))+min(max(d.x,d.y),0.)-rond;float o=smoothstep(flou,-flou*.6,s);c=vec4(0,0,0,o*o*force);}`
const prog=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.bindAttribLocation(p,0,'a');g.linkProgram(p);const u={};return{p,u:n=>n in u?u[n]:u[n]=g.getUniformLocation(p,n)}}
let F,O,vF,vO,tex,nb
function monte(){F=prog(VS,FS);O=prog(VO,FO);const V=[],I=[];for(let y=0;y<=NY;y++)for(let x=0;x<=NX;x++)V.push(x/NX*2-1,y/NY*2-1);for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const i=y*(NX+1)+x;if((x+y)%2)I.push(i,i+1,i+NX+1,i+1,i+NX+2,i+NX+1);else I.push(i,i+1,i+NX+2,i,i+NX+2,i+NX+1)}nb=I.length
  const vao=(d,ix)=>{const v=g.createVertexArray();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(d),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);if(ix){g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),g.STATIC_DRAW)}g.bindVertexArray(null);return v};vF=vao(V,I);vO=vao([-1,-1,3,-1,-1,3])
  tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,tex);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA)}
monte();canvas.addEventListener('webglcontextlost',e=>e.preventDefault());canvas.addEventListener('webglcontextrestored',()=>{monte();o.apres&&o.apres()})
const R=.25 /* rayon de la boule, en demi-diagonales */
function plis(graine){const r=hasard(graine),a=new Float32Array(NP*4);for(let k=0;k<NP;k++){const q=k/(NP-1);let z=(r()*2-1)*(k<5?.55:1),f=(k*2.399963+r()*1.1),s=Math.sqrt(1-z*z);a[k*4]=s*Math.cos(f);a[k*4+1]=s*Math.sin(f);a[k*4+2]=z;a[k*4+3]=melange(.52,R*.8,Math.min(1,q*1.35))*(.86+.28*r())}a.graine=(graine*1.618)%6.283;return a}
const serre=new Float32Array(NP)
const o={canvas,R,
 taille(l,h){const d=Math.min(devicePixelRatio||1,2);this.l=l;this.h=h;this.d=d;canvas.width=Math.round(l*d);canvas.height=Math.round(h*d)},
 plis,
 encre(c){g.bindTexture(g.TEXTURE_2D,tex);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c)},
 /* e : x,y (centre), l,h (feuille), p (0 à plat, 1 en boule), plis, use (froissements passés), tour, ech, haut (hauteur au-dessus du bureau), encre */
 dessine(L){g.viewport(0,0,canvas.width,canvas.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);for(const e of Array.isArray(L)?L:[L]){const u=Math.hypot(e.l,e.h)/2,p=e.p,W=9,reste=e.use?.0015+.0015*Math.min(e.use,4):.0008,mou=Math.max(e.use?(.0042+.0022*Math.min(e.use,4))*(1-p):0,.42*borne(p*2.2,0,1)**1.3)
  for(let k=0;k<NP;k++){const x=borne((p*(NP+W)-k)/W,0,1);serre[k]=Math.max(reste*(1-p),x*x*(3-2*x))}
  const b=borne(p/.62,0,1),sh=1-.3*Math.min(1,p*5)*(1-b),dx=melange(e.l/2,u*R*1.05*e.ech,b),dy=melange(e.h/2,u*R*1.05*e.ech,b),ha=e.haut||0
  g.disable(g.DEPTH_TEST);g.useProgram(O.p);g.bindVertexArray(vO);g.uniform2f(O.u('taille'),this.l,this.h);for(const[f,fo,dd]of[[26+ha*.5+18*b,.30,1],[5+ha*.25,.34,.25]]){g.uniform2f(O.u('centre'),e.x+(8+ha*.35)*dd,e.y+(14+ha*.7+b*u*R*.35*e.ech)*dd);g.uniform2f(O.u('demi'),Math.max(dx*sh-f*.3,2),Math.max(dy*sh-f*.3,2));g.uniform1f(O.u('rond'),melange(3,Math.min(dx,dy)-f*.3,b));g.uniform1f(O.u('flou'),f);g.uniform1f(O.u('force'),fo/(1+ha*.004));g.drawArrays(g.TRIANGLES,0,3)}
  g.enable(g.DEPTH_TEST);g.useProgram(F.p);g.bindVertexArray(vF);g.uniform2f(F.u('taille'),this.l,this.h);g.uniform2f(F.u('demi'),e.l/2,e.h/2);g.uniform2f(F.u('centre'),e.x,e.y);g.uniform1f(F.u('u'),u);g.uniform1f(F.u('ech'),e.ech);g.uniform1f(F.u('boule'),borne(p/.07,0,1));g.uniform1f(F.u('rayon'),p<.45?9:melange(.75,R*1.06,borne((p-.45)/.5,0,1)));g.uniform1f(F.u('avecEncre'),e.encre?1:0);g.uniform1f(F.u('mou'),mou);g.uniform1f(F.u('bombe'),R*1.5*borne(p*1.6,0,1));g.uniform1f(F.u('grain0'),e.plis.graine);g.uniform4fv(F.u('plis[0]'),e.plis);g.uniform1fv(F.u('serre[0]'),serre)
  const[a,B]=e.tour||[0,0],ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(B),sb=Math.sin(B);g.uniformMatrix3fv(F.u('tour'),false,[ca,sa*cb,sa*sb,-sa,ca*cb,ca*sb,0,-sb,cb]);g.uniform1i(F.u('encre'),0);g.drawElements(g.TRIANGLES,nb,g.UNSIGNED_SHORT,0)}
  g.bindVertexArray(null)}}
return o}
/* ---- photographier la feuille : le texte, les traits et les fonds passent dans une image, sans bibliothèque ---- */
function photographie(el,ech=2){const R=el.getBoundingClientRect(),c=document.createElement('canvas');c.width=Math.min(2048,Math.round(R.width*ech));c.height=Math.min(4096,Math.round(R.height*ech));const x=c.getContext('2d');x.scale(c.width/R.width,c.height/R.height);x.translate(-R.left,-R.top)
  const ecris=(t,r,cs)=>{x.font=`${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;if('letterSpacing'in x)x.letterSpacing=cs.letterSpacing==='normal'?'0px':cs.letterSpacing;x.fillStyle=cs.color;x.textBaseline='alphabetic';const m=x.measureText(t),a=m.fontBoundingBoxAscent||parseFloat(cs.fontSize)*.8,d=m.fontBoundingBoxDescent||parseFloat(cs.fontSize)*.2;x.fillText(t,r.left,r.top+(r.height-a-d)/2+a)}
  const va=(e,o)=>{const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||e.classList.contains('invisible'))return;o*=+cs.opacity;if(o<.02)return;const r=e.getBoundingClientRect();x.globalAlpha=o
    if(e.tagName==='path'){const m=e.getScreenCTM();if(!m)return;x.save();x.transform(m.a,m.b,m.c,m.d,m.e,m.f);const p=new Path2D(e.getAttribute('d'));if(cs.fill!=='none'){x.fillStyle=cs.fill;x.fill(p)}if(cs.stroke!=='none'){x.strokeStyle=cs.stroke;x.lineWidth=parseFloat(cs.strokeWidth);x.lineCap='round';x.lineJoin='round';if(e.pathLength&&e.style.strokeDashoffset===''){}x.stroke(p)}x.restore();return}
    if(cs.backgroundColor!=='rgba(0, 0, 0, 0)'&&r.width){x.fillStyle=cs.backgroundColor;x.beginPath();x.roundRect(r.left,r.top,r.width,r.height,Math.min(parseFloat(cs.borderTopLeftRadius)||0,r.height/2));x.fill()}
    for(const[c,y]of[['Top',r.top],['Bottom',r.bottom]]){const w=parseFloat(cs['border'+c+'Width']);if(w&&cs['border'+c+'Style']!=='none'){x.fillStyle=cs['border'+c+'Color'];x.fillRect(r.left,c==='Top'?y:y-w,r.width,w)}}
    if(e.tagName==='INPUT'||e.tagName==='TEXTAREA'){if(e.type==='range')return;const t=e.value;if(t){const pl=parseFloat(cs.paddingLeft)+parseFloat(cs.borderLeftWidth),pt=parseFloat(cs.paddingTop);if(e.tagName==='INPUT'){x.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;const w=x.measureText(t).width;ecris(e.type==='date'?t.split('-').reverse().join('/'):t,{left:cs.textAlign==='right'?r.right-w-parseFloat(cs.paddingRight):r.left+pl,top:r.top,height:r.height},cs)}else{x.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;const lh=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.2;let l='',y=r.top+pt;for(const m of t.split(' ')){const q=l?l+' '+m:m;if(x.measureText(q).width>r.width-pl*2&&l){ecris(l,{left:r.left+pl,top:y,height:lh},cs);y+=lh;l=m}else l=q}ecris(l,{left:r.left+pl,top:y,height:lh},cs)}}return}
    for(const n of e.childNodes){if(n.nodeType===1)va(n,o);else if(n.nodeType===3&&n.data.trim()){x.globalAlpha=o;for(const m of n.data.matchAll(/\S+/g)){const g=document.createRange();g.setStart(n,m.index);g.setEnd(n,m.index+m[0].length);const q=g.getClientRects()[0];if(q)ecris(m[0],q,cs)}}}}
  for(const n of el.children)va(n,1);return c}
