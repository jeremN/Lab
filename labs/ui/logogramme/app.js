'use strict'
{ /* Logogramme : le sens d'une phrase est un point dans un espace à 72 nombres. Les 40 premiers dessinent le cercle, donc deux sens proches donnent deux dessins proches,
     et tirer sur le dessin déplace vraiment le point. */
const K=40,FORCE=3.4,E=$('encre'),B=$('brume'),R0=.56,LONG=.33
const coef=v=>{const k=new Float32Array(K);for(let i=0;i<K;i++)k[i]=borne(v[i]*FORCE,-1.15,1.15);return k}
let v=new Float32Array(SENS.D),base=v,but=coef(v),k=coef(v),vit=new Float32Array(K),onde=0,choix=1,part=0,vif=-1,grille=new Float32Array(12)
const o=nuanceur(E,{fin:1.5,image:`
uniform float k[40];uniform float onde,vif;
const float PI=3.14159265;
float ecart(float a){return mod(a+PI,2.*PI)-PI;}
void main(){vec2 p=(gl_FragCoord.xy*2.-taille)/min(taille.x,taille.y);
 float n1=fbm(p*2.6+t*.06),n2=fbm(p*2.6+vec2(9.,3.)-t*.05),n3=bruit(p*17.+t*.12),n4=fbm(p*8.-t*.05);
 vec2 q=p+(vec2(n1,n2)-.48)*(.10+.05*onde);
 float a=atan(q.y,q.x),r=length(q)+.012*onde*sin(length(p)*34.-t*9.);
 float R=${R0}+.055*(k[36]*cos(2.*a)+k[37]*sin(2.*a)+k[38]*cos(3.*a)+k[39]*sin(3.*a));
 float h=0.;for(int i=0;i<6;i++){float f=float(i+1);h+=(k[12+2*i]*cos(f*a)+k[13+2*i]*sin(f*a))/(1.+.18*f);}
 float T=.013+.042*exp(clamp(h*1.15,-2.2,1.25));
 float d=abs(r-R)-T,grain=(n4-.5)*.075+(n3-.5)*.012;
 float e=smoothstep(.012,-.014,d+grain),halo=exp(-max(d,0.)*15.);
 for(int j=0;j<12;j++){float l=k[j],s=l<0.?-1.:1.,m=abs(l),L=.03+${LONG}*m,aj=float(j)*PI/6.,u=(r-R)*s/L;
  if(u>-.4&&u<1.5){float c=aj+k[24+j]*.62*u*u*s,da=ecart(a-c)*r,w=((.006+.046*m)*pow(clamp(1.-u*.95,0.,1.),1.7)+.05*(.3+m)*exp(-max(u,0.)*9.))*smoothstep(-.16,.02,u);
   float f=abs(da)-w+grain*(.45+u*.6);e=max(e,smoothstep(.010,-.010,f+smoothstep(.03,-.16,u)*.05)*smoothstep(1.08,.9,u));halo=max(halo,exp(-max(f,0.)*17.)*smoothstep(1.45,.6,u)*smoothstep(-.3,.15,u)*.8);
   /* deux fils plus fins partent de chaque branche */
   for(int g=0;g<2;g++){float z=g==0?1.:-1.,cc=c+z*(.10+.16*m)*u*u;float ff=abs(ecart(a-cc)*r)-.006*(1.2-u)*smoothstep(.1,.5,m)+grain*.35;e=max(e,smoothstep(.007,-.006,ff)*smoothstep(.86,.6,u)*smoothstep(.12,.4,m)*smoothstep(.0,.12,u));}}
  float ab=aj+k[24+j]*.62*s,rb=R+s*L*1.17;vec2 b=vec2(cos(ab),sin(ab))*rb;float g=length(q-b)-(.003+.017*m*m);e=max(e,smoothstep(.009,-.009,g+grain*.45)*smoothstep(.25,.5,m)*step(.35,h2(vec2(float(j),2.))));
  if(vif>=0.&&abs(vif-float(j))<.5)halo+=.16*exp(-pow(ecart(a-aj)*3.2,2.))*smoothstep(.45,.0,abs(r-R));}
 /* éclaboussures : de fines gouttes, seulement là où l'encre a couru */
 for(int z=0;z<2;z++){float f=z==0?15.:31.;vec2 i=floor(q*f),w=fract(q*f)-.5;float x=h2(i+float(z)*7.);vec2 b=(vec2(h2(i+3.),h2(i+5.))-.5)*.7;e=max(e,smoothstep(.16*x,.05*x,length(w-b))*step(.80,x)*smoothstep(.30,.62,halo));}
 float brume=.5+.5*fbm(p*1.1+vec2(t*.03,0.)),jour=smoothstep(1.7,-.2,length(p-vec2(-.25,.5)));
 vec3 fond=mix(vec3(.60,.665,.68),vec3(.925,.945,.935),clamp(jour*.8+brume*.28,0.,1.));
 float encre=clamp(e*(.88+.2*n4)+halo*(.06+.42*n1*n1*1.6)*(1.-e),0.,1.);
 vec3 noir=mix(vec3(.035,.05,.058),vec3(.16,.20,.215),n4*.55*(1.-e*.4));
 vec3 x=mix(fond,noir,encre);x+=(h2(gl_FragCoord.xy+t)-.5)*.022;c=vec4(x,1);}`,
chaque(o){const dt=Math.min(.04,o.dt||.016);if(calme.matches)k.set(but);else for(let i=0;i<K;i++){const lent=i<12?1-.045*((i*5)%12):i<36?.8:.6;vit[i]+=((but[i]-k[i])*70*lent-vit[i]*11)*dt;k[i]+=vit[i]*dt}onde*=Math.exp(-dt*3.2);if(onde<.004||calme.matches)onde=0;o.metListe('k[0]',1,k);o.met('onde',onde);o.met('vif',vif);B.dataset.k=[...k.slice(0,12)].map(x=>x.toFixed(2))}})
if(!o){B.classList.add('sans');B.querySelector('p').textContent='Le dessin demande WebGL 2.'}
/* ---- lire l'encre ---- */
let dernier='';function lisEncre(){const vide=!v.some(x=>x),l=vide?[]:SENS.proches(v,6,SENS.M),t=l.map(x=>x[0]).join();if(t!==dernier||vide){const garde=new Map([...$('mots').children].map(e=>[e.textContent,e]));$('mots').replaceChildren(...(vide?[Object.assign(document.createElement('span'),{textContent:$('phrase').value.trim()?'Mots inconnus':'Rien. Un cercle vide.'})]:l.map(([i,c],n)=>{const e=garde.get(SENS.mots[i])||document.createElement('span');e.textContent=SENS.mots[i];return e})));dernier=t}
  const max=l.length?l[0][1]:1;[...$('mots').children].forEach((e,i)=>e.style.setProperty('--o',vide?.55:borne(.34+.66*((l[i][1]/max-.55)/.45),.34,1)));clearTimeout(lisEncre.t);lisEncre.t=setTimeout(()=>$('dire').textContent=vide?'Cercle vide':'L’encre dit : '+l.slice(0,4).map(x=>SENS.mots[x[0]]).join(', '),900)
  for(const g of gardes){const p=vide?0:Math.max(0,Math.round(SENS.cos(v,g.v)*100));g.pc.textContent=p+'\u00a0%';g.el.classList.toggle('pres',p>=45)}
  B.dataset.v=l.map(x=>SENS.mots[x[0]]).join()}
function vers(nv,ride=.5){v=nv;but=coef(v);onde=Math.max(onde,ride);lisEncre();o&&o.lance()}
function compose(ride){const g=gardes[choix],q=part/100,vide=!base.some(x=>x);let n=base;if(g&&q)n=vide?g.v:SENS.norme(base.map((x,i)=>x*(1-q)+g.v[i]*q));$('combien').textContent=part?part+'\u00a0%':'';vers(n,ride)}
const relit=()=>{const r=SENS.phrase($('phrase').value);base=r.lus.length?r.v:new Float32Array(SENS.D);$('garder').disabled=!r.lus.length;compose(.9)}
$('phrase').addEventListener('input',relit);$('phrase').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(!$('garder').disabled)garde($('phrase').value)}})
$('part').addEventListener('input',e=>{part=+e.target.value;compose(.12)})
/* ---- tirer l'encre : la branche la plus proche suit le doigt ---- */
const ou=e=>{const r=E.getBoundingClientRect(),m=Math.min(r.width,r.height)/2;const x=(e.clientX-r.left-r.width/2)/m,y=-(e.clientY-r.top-r.height/2)/m;return[Math.hypot(x,y),Math.atan2(y,x)]},branche=a=>((Math.round(a/(Math.PI/6))%12)+12)%12
/* le point se déplace, puis revient à distance 1 : les autres nombres gardent leurs proportions */
function plie(j,l,c){const n=Float32Array.from(v);if(!n.some(x=>x))n[j]=.01;n[j]=borne(l,-1.15,1.15)/FORCE;if(c!==undefined)n[24+j]=borne(c,-1.1,1.1)/FORCE;let s=0,f=0;n.forEach((x,i)=>{if(i===j||c!==undefined&&i===24+j)f+=x*x;else s+=x*x});const q=s?Math.sqrt(Math.max(.02,1-f)/s):1;n.forEach((x,i)=>{if(i!==j&&!(c!==undefined&&i===24+j))n[i]=x*q});base=n;part=0;$('part').value=0;$('combien').textContent='';vers(n,.16);B.classList.add('touche')}
let tire=null;E.addEventListener('pointerdown',e=>{if(e.button)return;const[r,a]=ou(e);if(r<.12||r>1.15)return;tire={j:branche(a),r,l:but[branche(a)],c:but[24+branche(a)],a,X:e.clientX,Y:e.clientY,ok:e.pointerType==='mouse'};vif=tire.j;E.setPointerCapture(e.pointerId);o&&o.lance()})
E.addEventListener('pointermove',e=>{const[r,a]=ou(e);if(!tire){if(e.pointerType==='mouse'){vif=r>.15&&r<1.1?branche(a):-1;o&&calme.matches&&o.lance()}return}if(!tire.ok&&Math.hypot(e.clientX-tire.X,e.clientY-tire.Y)<6)return;tire.ok=true;let da=a-tire.a;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;const l=tire.l+(r-tire.r)/LONG;plie(tire.j,l,tire.c+da*1.5*(l<0?-1:1))})
const lache=()=>{if(tire){tire=null;vif=-1}};E.addEventListener('pointerup',lache);E.addEventListener('pointercancel',lache);E.addEventListener('pointerleave',()=>{if(!tire){vif=-1;calme.matches&&o&&o.lance()}})
/* au doigt, on tire l'encre sans faire défiler la page ; à côté du cercle, la page défile */
E.addEventListener('touchstart',e=>{const[r]=ou(e.touches[0]);if(r>.28&&r<1.02&&e.touches.length===1)e.preventDefault()},{passive:false})
let cle=0;E.addEventListener('focus',()=>{if(E.matches(':focus-visible')){vif=cle;o&&o.lance()}});E.addEventListener('blur',()=>{vif=-1;o&&o.lance()})
E.addEventListener('keydown',e=>{const t={ArrowLeft:1,ArrowRight:-1}[e.key],l={ArrowUp:.2,ArrowDown:-.2}[e.key];if(t){e.preventDefault();cle=vif=(cle+t+12)%12;o&&o.lance()}else if(l){e.preventDefault();vif=cle;plie(cle,but[cle]+l)}})
/* ---- les phrases gardées, dessinées en petit d'un seul trait ---- */
const gardes=[];function vignette(c,k){const z=104,x=c.getContext('2d');c.width=c.height=z;x.translate(z/2,z/2);x.scale(z/2.25,-z/2.25);x.fillStyle='#10181b';const P=(r,a)=>[Math.cos(a)*r,Math.sin(a)*r],R=a=>R0+.055*(k[36]*Math.cos(2*a)+k[37]*Math.sin(2*a)+k[38]*Math.cos(3*a)+k[39]*Math.sin(3*a)),T=a=>{let h=0;for(let i=0;i<6;i++)h+=(k[12+2*i]*Math.cos((i+1)*a)+k[13+2*i]*Math.sin((i+1)*a))/(1+.18*(i+1));return .018+.042*Math.exp(borne(h*1.15,-2.2,1.25))}
  x.beginPath();for(const s of[1,-1])for(let i=0;i<=96;i++){const a=i/96*2*Math.PI*s,[X,Y]=P(R(a)+s*T(a),a);i?x.lineTo(X,Y):x.moveTo(X,Y)}x.fill('evenodd')
  for(let j=0;j<12;j++){const l=k[j],s=l<0?-1:1,m=Math.abs(l),L=.03+LONG*m,a=j*Math.PI/6,g=[],d=[];for(let i=0;i<=10;i++){const u=i/10,c=a+k[24+j]*.62*u*u*s,r=R(a)+s*L*u,w=(.012+.052*m)*(1-u*.93)**1.35/r;g.push(P(r,c+w));d.unshift(P(r,c-w))}x.beginPath();[...g,...d].forEach(([X,Y],i)=>i?x.lineTo(X,Y):x.moveTo(X,Y));x.fill()}}
function garde(texte,muet){const t=texte.trim(),r=SENS.phrase(t);if(!t||!r.lus.length)return;const deja=gardes.findIndex(g=>g.t===t);if(deja>=0)return choisis(deja);if(gardes.length>4){gardes.shift().el.remove();choix--}
  const el=document.createElement('button');el.type='button';el.className='garde';el.setAttribute('role','radio');el.innerHTML='<canvas aria-hidden="true"></canvas><span></span><b></b>';el.children[1].textContent=t;const vv=muet?r.v:Float32Array.from(v),g={t,v:vv,el,pc:el.lastChild};gardes.push(g);vignette(el.firstChild,coef(vv));el.onclick=()=>choisis(gardes.indexOf(g));el.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();const n=(gardes.indexOf(g)+d+gardes.length)%gardes.length;choisis(n);gardes[n].el.focus()}});$('gardes').append(el);if(!muet)choisis(gardes.length-1)}
function choisis(i){choix=borne(i,0,gardes.length-1);gardes.forEach((g,j)=>{g.el.setAttribute('aria-checked',j===choix);g.el.tabIndex=j===choix?0:-1});compose(.2)}
$('garder').onclick=()=>garde($('phrase').value)
for(const t of['Un chien dort dans le jardin','Tu me manques','La bourse s’effondre'])garde(t,true)
$('phrase').value='Le chat se repose sous un arbre';relit();choisis(0)
}
