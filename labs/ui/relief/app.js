'use strict'
{ /* Relief : une trame de points vue de dessus bascule et devient un champ de blocs. */
const N=152,n=N*N,g=$('grains').getContext('webgl2',{antialias:true,alpha:false}),b=(i,j)=>[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5][(j&3)*4+(i&3)]/16
if(!g)$('panne').hidden=false
else{
const VS=`#version 300 es
in vec3 p;in vec2 d;uniform vec2 taille,visee;uniform float ech,yaw,pit;out float haut;out float blanc;out float face;out float fond_;out vec2 ecran;
void main(){int k=gl_InstanceID;vec2 c=vec2(float(k%${N}),float(k/${N}))-${N/2}.;float s=d.x>0.?.94:0.;
vec3 w=vec3(c.x+p.x*s,p.y*max(d.x,0.),c.y+p.z*s);w.xz-=visee;float C=cos(yaw),S=sin(yaw);float x=C*w.x-S*w.z,z=S*w.x+C*w.z;
vec2 e=vec2(x,-z*sin(pit)+w.y*cos(pit))*ech;ecran=e/taille*2.;haut=p.y;blanc=d.y;fond_=d.x;face=p.y>.5&&gl_VertexID<6?0.:gl_VertexID<12?1.:2.;
gl_Position=vec4(ecran,-(z*cos(pit)+w.y*sin(pit))/300.,1.);}`
const FS=`#version 300 es
precision highp float;in float haut;in float blanc;in float face;in float fond_;in vec2 ecran;out vec4 o;uniform float dpr,plat;
float bay(vec2 q){ivec2 i=ivec2(q)&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return(float(m[i.y*4+i.x])+.5)/16.;}
void main(){float t=bay(gl_FragCoord.xy/max(1.,dpr));vec3 f=mix(vec3(.4,0.,.19),vec3(.155,0.,.065),clamp(ecran.y*.6+.55,0.,1.));
vec2 a=abs(ecran);float bord=smoothstep(1.02,.62,a.x)*smoothstep(1.05,.6,a.y);bord*=mix(1.,smoothstep(.86,.1,ecran.y),plat);
vec3 c=face<.5?vec3(1.,.04,.35):mix(f*.75,vec3(.55,.02,.21),haut*(face<1.5?.9:.6));
vec3 w=face<.5?vec3(1.,.965,.97):mix(vec3(.38,.16,.29),vec3(.86,.74,.82),haut*(face<1.5?1.:.72)+(t-.5)*.18);
if(blanc>.5&&face>.5&&haut<.3&&t>haut*3.3)discard;
c=mix(c,w,step(.5,blanc));o=vec4(mix(f,c,mix(.18,1.,bord)*(blanc>.5?1.:.93)),1.);}`
const FV='#version 300 es\nout vec2 e;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;e=p;gl_Position=vec4(p,.999,1.);}'
const FF='#version 300 es\nprecision highp float;in vec2 e;out vec4 o;void main(){o=vec4(mix(vec3(.4,0.,.19),vec3(.155,0.,.065),clamp(e.y*.6+.55,0.,1.)),1.);}'
const prog=(v,f)=>{const p=g.createProgram();for(const[k,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const q=g.createShader(k);g.shaderSource(q,s);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(q));g.attachShader(p,q)}g.bindAttribLocation(p,0,'p');g.bindAttribLocation(p,1,'d');g.linkProgram(p);return p}
let P,F,u,tampon,vao,vide
function prepare(){
  P=prog(VS,FS);F=prog(FV,FF);u={};for(const k of['taille','visee','ech','yaw','pit','dpr','plat'])u[k]=g.getUniformLocation(P,k)
  const h=.5,q=(a,b,c,d)=>[...a,...b,...c,...a,...c,...d]
  const v=new Float32Array([...q([-h,1,-h],[-h,1,h],[h,1,h],[h,1,-h]),...q([-h,0,h],[h,0,h],[h,1,h],[-h,1,h]),...q([h,0,h],[h,0,-h],[h,1,-h],[h,1,h])])
  vide=g.createVertexArray();vao=g.createVertexArray();g.bindVertexArray(vao)
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,v,g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,3,g.FLOAT,false,0,0)
  tampon=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,tampon);g.bufferData(g.ARRAY_BUFFER,D.byteLength,g.DYNAMIC_DRAW);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,2,g.FLOAT,false,0,0);g.vertexAttribDivisor(1,1)
  g.enable(g.DEPTH_TEST)
}
const D=new Float32Array(n*2),sol=new Float32Array(n),mont=new Float32Array(n),vers=new Float32Array(n),r=hasard(19)
{ /* Des rues denses autour d'îlots presque vides, tramés comme sur une image imprimée. */
  const ilot=[...Array(400)].map(()=>r())
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=i%8,c=j%8,rue=a<2||c<2,k=ilot[(j>>3)*19+(i>>3)],m=Math.hypot(i-N/2,j-N/2)/(N/2)*.8
    const dens=(rue?.8:a>3&&a<6&&c>3&&c<6?.5:.2+k*.35)*(1-borne(m-.72,0,1)*2.4)
    sol[j*N+i]=b(i,j)+r()*.22<dens?.35+r()*.55:0}}
const MOTIF=[1,1,0,1,1,0,1,1,1]
let L=0,H=0,dpr=1,angle=0,versAngle=0,viseX=0,viseZ=0,souris=null,demande=0,avant=0
const tours=[[-24,15],[30,-14],[9,34],[-40,20]].map(([x,z],i)=>({x,z,h:9+i*2,s:i*1.7}))
const vue=()=>{const e=melange(Math.max(L/150,H/130),Math.max(L/100,H/62),angle);return{ech:e,yaw:angle*Math.PI/4,pit:melange(Math.PI/2,.62,angle)}}
function auSol(x,y){const v=vue(),X=(x-L/2)/v.ech,Z=(y-H/2)/v.ech/Math.sin(v.pit),C=Math.cos(v.yaw),S=Math.sin(v.yaw);return[C*X+S*Z,-S*X+C*Z]}
function dresse(x,z,ray,h,graine){ /* Une grappe de blocs de 3 × 3, avec les trous de la trame. */
  const ci=Math.round((x+N/2)/3),cj=Math.round((z+N/2)/3)
  for(let dj=-ray;dj<=ray;dj++)for(let di=-ray;di<=ray;di++){
    const d=Math.hypot(di,dj),q=Math.sin((ci+di)*12.98+(cj+dj)*78.23+graine)*43758.5,f=q-Math.floor(q)
    if(d>ray*.5+f*ray*.75)continue
    const hh=h*(1-d/(ray+1)*.45)*(.75+f*.4)
    for(let k=0;k<9;k++){if(!MOTIF[k]&&f>.3)continue;const i=(ci+di)*3+k%3,j=(cj+dj)*3+(k/3|0);if(i>=0&&j>=0&&i<N&&j<N){const o=j*N+i;vers[o]=Math.max(vers[o],hh)}}
  }
}
function image(t){
  demande=0;if(!L)return
  const dt=Math.min(50,t-avant||16);avant=t
  const k=calme.matches?1:1-Math.exp(-dt/260);angle+=(versAngle-angle)*k;if(Math.abs(versAngle-angle)<.0005)angle=versAngle
  vers.fill(0);const T=calme.matches?0:t/1000
  for(const q of tours)dresse(q.x+Math.sin(T*.13+q.s)*16,q.z+Math.cos(T*.11+q.s)*14,1,q.h,q.s)
  const p=souris?auSol(...souris):[Math.sin(T*.4)*10-4,Math.cos(T*.31)*8]
  dresse(p[0],p[1],4,17,2+Math.floor(T*1.2))
  let max=0,nb=0
  for(let i=0;i<n;i++){const v=vers[i],m=mont[i]+=(v-mont[i])*(calme.matches?1:v>mont[i]?.16:.09),bl=m>.9;if(bl){nb++;if(m>max)max=m}
    D[i*2]=bl?m:sol[i];D[i*2+1]=bl?1:0}
  const v=vue();g.viewport(0,0,g.canvas.width,g.canvas.height);g.clear(g.DEPTH_BUFFER_BIT)
  g.useProgram(F);g.bindVertexArray(vide);g.disable(g.DEPTH_TEST);g.drawArrays(g.TRIANGLES,0,3);g.enable(g.DEPTH_TEST)
  g.useProgram(P);g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,tampon);g.bufferSubData(g.ARRAY_BUFFER,0,D)
  g.uniform2f(u.taille,L,H);g.uniform2f(u.visee,viseX,viseZ);g.uniform1f(u.ech,v.ech);g.uniform1f(u.yaw,v.yaw);g.uniform1f(u.pit,v.pit);g.uniform1f(u.dpr,dpr*1.5);g.uniform1f(u.plat,1-angle)
  g.drawArraysInstanced(g.TRIANGLES,0,18,n)
  $('largeur').textContent=nombre(nb/600,2);$('hauteur').textContent=nombre(max/18,2)
  const x=souris||[L*.5,H*.45];$('regleL').style.left=borne(x[0],70,L-(L>640?290:70))+'px';$('regleH').style.top=borne(x[1],L>640?120:160,H-60)+'px'
  if(!document.hidden&&(!calme.matches||angle!==versAngle))reveille()
}
const reveille=()=>{if(!demande)demande=requestAnimationFrame(image)}
prepare()
g.canvas.addEventListener('webglcontextlost',e=>e.preventDefault());g.canvas.addEventListener('webglcontextrestored',()=>{prepare();reveille()})
const S=$('scene'),bouge=e=>{souris=point(e);reveille()}
S.addEventListener('pointermove',bouge);S.addEventListener('pointerdown',bouge);S.addEventListener('pointerleave',()=>{souris=null;reveille()})
document.addEventListener('visibilitychange',reveille)
segment($('modes'),m=>{versAngle=m==='relief'?1:0;$('scene').dataset.vue=m;reveille()})
surTaille(S,(l,h)=>{L=l;H=h;dpr=Math.min(devicePixelRatio||1,2);g.canvas.width=l*dpr;g.canvas.height=h*dpr;reveille()})
}
}
