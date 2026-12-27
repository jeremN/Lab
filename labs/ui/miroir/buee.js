'use strict'
/* Miroir, la buée. Un masque dessiné à plat dit où le doigt est passé : rouge pour les mots tracés, vert pour la buée essuyée, bleu pour l'eau qui coule.
   Le nuanceur en fait une vitre : là où c'est net on voit la pièce et ta silhouette, ailleurs la lumière se perd dans les gouttes. */
function Buee(C){
const M=document.createElement('canvas'),X=M.getContext('2d'),W=document.createElement('canvas'),V=W.getContext('2d'),mots=new Map,gouttes=[],E=1.5
let l=0,h=0,sx=0,sy=0,cx=0,cy=0,uni=null,tex=null,souffle=0,vSouffle=0,liens=[],kLien=0,essuye=0,age=0,o=null
const image=`uniform sampler2D masque;uniform vec2 tete;uniform float souffle,haut_;
float boite(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float corps(vec2 p){float t=length(p/vec2(.118,.158))-1.;t*=.13;float c=boite(p-vec2(0.,-.2),vec2(.035,.1))-.03;float e=length((p-vec2(0.,-.66))/vec2(.4,.42))-1.;e*=.38;float k=.07,a=clamp(.5+.5*(c-t)/k,0.,1.);float d=mix(c,t,a)-k*a*(1.-a);a=clamp(.5+.5*(e-d)/.09,0.,1.);return mix(e,d,a)-.09*a*(1.-a);}
/* la pièce : une fenêtre au crépuscule à gauche, une lampe à droite, et quelqu'un devant */
vec3 piece(vec2 p,float b){float r=taille.x/taille.y,g=min(r*.5,.95);vec3 q=mix(vec3(.052,.05,.056),vec3(.082,.07,.064),smoothstep(-.5,.9,p.x+p.y*.3));
 vec2 f=p-vec2(-g*.68,.13);float w=boite(f,vec2(.2,.27));float vit=smoothstep(b+.004,-b-.004,w);float croix=max(smoothstep(.011+b,.004-b*.2,abs(f.x)),smoothstep(.011+b,.004-b*.2,abs(f.y+.04)));vec3 ciel=mix(vec3(.30,.20,.20),vec3(.07,.12,.22),smoothstep(-.3,.22,f.y));q=mix(q,ciel*(1.-croix*.85*step(b,.2)),vit);q+=vec3(.05,.08,.14)*exp(-max(w,0.)*3.6);
 vec2 m=p-vec2(g*.72,.03);float a=boite(m,vec2(.075-.05*m.y*3.,.06));q+=vec3(.95,.55,.24)*(smoothstep(b+.006,-b-.006,a)*.62+.2*exp(-max(length(m),0.)*4.2));q=mix(q,vec3(.03),smoothstep(b+.003,-b-.003,boite(m-vec2(0.,-.24),vec2(.006,.17)))*.9);
 vec2 s=p-tete-vec2(0.,.12);float d=corps(s),n=smoothstep(b*.55+.004,-b*.55-.004,d);vec2 e=vec2(.004,0.);float dx=corps(s+e.xy)-corps(s-e.xy);float bord=exp(-abs(d)*(16./(1.+b*20.)))*n*(1.-min(1.,b*7.));q=mix(q,vec3(.020,.019,.024),n*.94);q+=bord*(vec3(.12,.19,.33)*max(-dx*120.,0.)+vec3(.62,.34,.14)*max(dx*120.,0.))*.75;return q;}
void main(){vec2 f=gl_FragCoord.xy,uv=f/taille,p=(f-.5*taille)/taille.y,px=1./taille;float e=haut_/taille.y;
 vec4 m=texture(masque,uv);vec2 gr=vec2(texture(masque,uv+vec2(px.x*2.,0.)).r-texture(masque,uv-vec2(px.x*2.,0.)).r,texture(masque,uv+vec2(0.,px.y*2.)).r-texture(masque,uv-vec2(0.,px.y*2.)).r);vec2 ge=vec2(texture(masque,uv+vec2(px.x*3.,0.)).b-texture(masque,uv-vec2(px.x*3.,0.)).b,texture(masque,uv+vec2(0.,px.y*3.)).b-texture(masque,uv-vec2(0.,px.y*3.)).b);
 vec2 q=f*e;float fin=h2(floor(q*1.1)),moy=bruit(q*.42),gro=bruit(q*.085+7.),voile=fbm(p*2.3+vec2(t*.012,-t*.008));
 /* la buée revient par petites gouttes : une croyance mal assurée se recouvre par endroits, sans disparaître */
 float seuil=.15+.62*(.62*moy+.38*fin),net=smoothstep(seuil-.13,seuil+.13,m.r);float s2=.12+.42*moy+.2*gro;net=max(net,smoothstep(s2-.16,s2+.16,m.g*1.2));net=max(net,smoothstep(.2,.6,m.b));
 float bordM=length(gr);
 vec3 flou=piece(p,.2),clair=piece(p+gr*.012-ge*.05,.0);
 /* devant la lampe, un mot resterait clair sur clair : on garde sa couleur, pas son éclat */
 float lu=dot(clair,vec3(.3,.59,.11));clair*=mix(1.,.10/max(lu,.10),smoothstep(.1,.4,m.r));
 float dens=.80+.16*(voile-.5)*2.+.05*(gro-.5)+souffle*.12;dens*=1.-.10*smoothstep(.25,-.5,p.y);
 vec3 lait=vec3(.555,.585,.60)*dens+flou*.74-.05;lait*=.955+.09*fin*moy+.03*moy;
 /* l'eau s'amasse au bord du trait */
 lait+=.075*smoothstep(.05,.5,bordM)*(gr.y<0.?1.2:-.5);
 vec3 r=mix(lait,clair,net*(1.-souffle*.55));
 r+=vec3(.75,.82,.9)*smoothstep(.25,.7,m.b)*pow(max(0.,dot(normalize(vec3(-ge*2.,.35)),normalize(vec3(-.5,.62,.6)))),18.)*.9;
 r+=.018*(h2(f+fract(t))-.5);c=vec4(r,1.);}`
/* ---- ce qui vit sur la vitre ---- */
function dessine(dt){X.setTransform(1,0,0,1,0,0);X.globalCompositeOperation='source-over';X.globalAlpha=1;X.fillStyle='#000';X.fillRect(0,0,M.width,M.height);X.globalCompositeOperation='lighter';X.drawImage(W,0,0)
  for(const m of mots.values()){const c=m.im;if(m.p<=0||m.a<=.01)continue;const w=c.width,av=m.p*(w+60)-30,x=m.x*E-w/2,y=m.y*E-c.height/2,n=10;X.globalAlpha=m.a;if(av>=w)X.drawImage(c,x,y);else{const s=Math.max(0,av-30);if(s>0)X.drawImage(c,0,0,s,c.height,x,y,s,c.height);for(let i=0;i<n;i++){const x0=s+i*6,ww=Math.min(6,w-x0);if(ww<=0||x0>=av+30)break;X.globalAlpha=m.a*(1-(i+1)/n);X.drawImage(c,x0,0,ww,c.height,x+x0,y,ww,c.height)}}}
  if(kLien>.01){X.strokeStyle='#e00';X.lineWidth=3.4*E;X.lineCap='round';for(const[a,b]of liens){X.globalAlpha=.8*Math.min(1,kLien*1.6);const mx=(a[0]+b[0])/2+(b[1]-a[1])*.14,my=(a[1]+b[1])/2-(b[0]-a[0])*.14,L=Math.hypot(b[0]-a[0],b[1]-a[1])*1.1*E;X.setLineDash([L*kLien,L*2]);X.beginPath();X.moveTo(a[0]*E,a[1]*E);X.quadraticCurveTo(mx*E,my*E,b[0]*E,b[1]*E);X.stroke();X.setLineDash([])}}
  for(const g of gouttes){const a=Math.min(1,g.vie/1.8);X.globalAlpha=a;X.lineCap='round';X.strokeStyle='#d00';X.lineWidth=g.r*1.25*E;X.beginPath();X.moveTo(g.x*E,g.y0*E);for(const[x,y]of g.tr)X.lineTo(x*E,y*E);X.lineTo(g.x*E,g.y*E);X.stroke();const d=X.createRadialGradient(g.x*E,g.y*E,0,g.x*E,g.y*E,g.r*1.7*E);d.addColorStop(0,'#f0f');d.addColorStop(.55,'#d0c');d.addColorStop(1,'#000');X.fillStyle=d;X.beginPath();X.arc(g.x*E,g.y*E,g.r*1.7*E,0,7);X.fill()}
  X.globalAlpha=1}
function avance(dt){for(const m of mots.values()){if(m.attend>0){m.attend-=dt;continue}m.p=calme.matches?1:Math.min(1,m.p+dt/m.duree);const k=calme.matches?1:1-Math.exp(-dt*(m.part?3.2:6));m.a+=((m.part?0:m.veut)-m.a)*k;m.x+=(m.vx-m.x)*k;m.y+=(m.vy-m.y)*k;if(m.part&&m.a<.02)mots.delete(m.id)}
  for(let i=gouttes.length;i--;){const g=gouttes[i];if(g.y<g.fin){g.t+=dt;const v=g.v*(.25+Math.max(0,Math.sin(g.t*g.f)+.45));g.y+=v*dt;g.x+=Math.sin(g.y*.06+g.f*9)*v*dt*.07;if(!g.tr.length||g.y-g.tr[g.tr.length-1][1]>7)g.tr.push([g.x,g.y])}else g.vie-=dt;if(g.vie<=0||g.y>h+20)gouttes.splice(i,1)}
  age+=dt;if(essuye>0&&age>.12){age=0;essuye-=.12;V.globalCompositeOperation='destination-out';V.globalAlpha=essuye<1.4?.14:.03;V.fillRect(0,0,W.width,W.height);if(essuye<=0){V.globalAlpha=1;V.clearRect(0,0,W.width,W.height)}}
  kLien=liens.length?Math.min(1,kLien+dt*2.4):0;vSouffle+=((soufflera?.5+.35*Math.sin(performance.now()/420):0)-souffle)*dt*20;vSouffle*=Math.exp(-dt*9);souffle=Math.max(0,souffle+vSouffle*dt*5);sx+=(cx-sx)*(1-Math.exp(-dt*2.6));sy+=(cy-sy)*(1-Math.exp(-dt*2.6))}
let soufflera=false,sec=0
o=nuanceur(C,{image,fin:1.5,chaque(n){const g=n.g,dt=n.dt||.016;avance(dt);dessine(dt);if(!tex){tex=g.createTexture();g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,tex);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);uni=g.getUniformLocation(g.getParameter(g.CURRENT_PROGRAM),'masque')}
  g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,tex);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);if(M.width)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,M);g.uniform1i(uni,2);n.met('tete',sx*.05,sy*.02);n.met('souffle',souffle);n.met('haut_',h)}})
const relance=()=>{if(o&&calme.matches){o.lance()}}
return{actif:!!o,mots,gouttes,
 taille(L,H){if(L===l&&H===h)return;l=L;h=H;for(const c of[M,W]){c.width=Math.round(L*E);c.height=Math.round(H*E)}relance()},
 /* un mot tracé : on le peint une fois, le masque le réutilise */
 trace({id,lignes,corps,x,y,a,attend=0,tourne=0}){let m=mots.get(id);const cle=lignes.join('|')+corps;if(!m||m.cle!==cle||m.part){const c=document.createElement('canvas'),k=c.getContext('2d'),f=`700 ${corps*E}px Main`;k.font=f;const w=Math.max(...lignes.map(t=>k.measureText(t).width)),lh=corps*.92*E,b=corps*.5*E;c.width=Math.ceil(w+b*2);c.height=Math.ceil(lh*lignes.length+b*1.6);k.translate(c.width/2,c.height/2);k.rotate(tourne);k.font=f;k.textAlign='center';k.textBaseline='middle';k.fillStyle=k.strokeStyle='#f00';k.lineWidth=corps*.062*E;k.lineJoin='round';lignes.forEach((t,i)=>{const Y=(i-(lignes.length-1)/2)*lh;k.strokeText(t,0,Y);k.fillText(t,0,Y)});m={id,cle,im:c,x,y,p:0,a:0,attend:calme.matches?0:attend,duree:.35+lignes.join('').length*.028,w:w/E};if(mots.has(id))mots.delete(id);mots.set(id,m)}m.vx=x;m.vy=y;m.veut=a;relance()},
 vise(id,a){const m=mots.get(id);if(m){m.veut=a;relance()}},
 /* une croyance qui tombe : ses lettres se vident et coulent */
 coule(id,n){const m=mots.get(id);if(!m)return;m.part=true;if(calme.matches){mots.delete(id);return relance()}const k=n||Math.max(3,Math.round(m.w/34));for(let i=0;i<k&&gouttes.length<60;i++){const x=m.x+(i+.5-k/2)/k*m.w*.94+(Math.random()-.5)*12,y=m.y+(Math.random()-.3)*12,L=30+Math.random()**2*190;gouttes.push({x,y,y0:y,fin:y+L,v:40+Math.random()*90,f:2+Math.random()*3,t:Math.random()*3,r:1.7+Math.random()*1.5,vie:3.4,tr:[]})}},
 efface(id){const m=mots.get(id);if(m){m.part=true;if(calme.matches)mots.delete(id);relance()}},
 essuie(x0,y0,x1,y1,r){V.globalCompositeOperation='source-over';V.globalAlpha=1;const d=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(d/(r*.22)));for(let i=1;i<=n;i++){const x=melange(x0,x1,i/n)*E,y=melange(y0,y1,i/n)*E,g=V.createRadialGradient(x,y,r*.55*E,x,y,r*E);g.addColorStop(0,'rgba(0,255,0,.75)');g.addColorStop(1,'rgba(0,255,0,0)');V.fillStyle=g;V.beginPath();V.arc(x,y,r*E,0,7);V.fill()}V.fillStyle='#000';essuye=4.6;if(calme.matches){clearTimeout(sec);sec=setTimeout(()=>{V.clearRect(0,0,W.width,W.height);relance()},1200)}relance()},
 lie(L){liens=L;kLien=calme.matches?1:0;relance()},souffle(v){soufflera=v&&!calme.matches},penche(x,y){cx=x;cy=y;relance()},pret(){relance()}}
}
