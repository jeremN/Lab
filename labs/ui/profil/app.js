'use strict'
{ /* Profil : un visage dessiné par sa seule arête, le haut étiré en traînées, et des signes qui les parcourent. */
const C=$('toile'),S=$('scene'),trace=new Float32Array(24);let k=0,dernier=[-1,-1]
const moteur=nuanceur(C,{signes:' .e/+*=2',
fond:`
/* L'arête du visage, du front au menton : (x, y). */
const vec2 A[15]=vec2[15](vec2(.585,.80),vec2(.612,.735),vec2(.622,.69),vec2(.632,.652),vec2(.6465,.61),vec2(.664,.558),vec2(.6665,.532),vec2(.651,.508),vec2(.6285,.489),vec2(.6385,.452),vec2(.6335,.434),vec2(.625,.415),vec2(.6295,.388),vec2(.611,.345),vec2(.613,.29));
float arete(float y){if(y<=.29){float d=.29-y;return .613-d*d*46.-d*.5;}for(int i=0;i<14;i++)if(y<=A[i].y&&y>A[i+1].y){vec2 p=A[max(i-1,0)],a=A[i],b=A[i+1],q=A[min(i+2,14)];float f=(a.y-y)/(a.y-b.y);vec2 r=.5*((2.*a)+(b-p)*f+(2.*p-5.*a+4.*b-q)*f*f+(3.*a-p-3.*b+q)*f*f*f);return r.x;}return .585;}
vec3 spectre(float h){return .5+.5*cos(6.283*(h+vec3(0.,.33,.64)));}
vec3 trainee(vec2 u){
 float pente=u.y+.05*sin(u.x*2.6-.5)-.03*u.x;float a=fbm(vec2(u.x*1.15,pente*8.5)+vec2(2.,1.)),b=fbm(vec2(u.x*2.4+4.,pente*17.)),v=a*.72+b*.36;
 float cx=exp(-pow((u.x-.545)/.17,2.)),haut=smoothstep(.62,.8,u.y);
 vec3 k=mix(vec3(.4,.36,.47),vec3(.82,.87,1.),cx)*smoothstep(.3,.72,v)*(.35+1.1*cx);
 k=mix(k,vec3(.95,.2,.06)*smoothstep(.34,.66,v)*1.15,smoothstep(.62,.76,u.x));
 k+=spectre(v*3.3+u.x*1.2)*exp(-pow((v-.5)/.085,2.))*(.12+.34*smoothstep(.3,.6,u.x))*.75;
 k+=vec3(.95,.85,.25)*exp(-pow((u.x-.555)/.045,2.)-pow((pente-.755)/.028,2.))*.7+vec3(.2,.6,.45)*exp(-pow((u.x-.43)/.07,2.)-pow((pente-.88)/.03,2.))*.35;
 k*=smoothstep(.02,.42,u.x+(u.y-.7)*.9);k*=mix(1.,.25,smoothstep(.78,1.,u.x)*smoothstep(.76,.9,u.y));return k*haut;}
void main(){vec2 u=cadre(gl_FragCoord.xy,taille,1.773);float x=arete(u.y),d=x-u.x;
 vec3 k=vec3(.004,.008,.008)+vec3(.004,.002,.016)*smoothstep(.5,.8,u.x);
 /* La brume rousse derrière la nuque */
 k+=vec3(.36,.2,.21)*exp(-pow((u.x-.2)/.2,2.)-pow((u.y-.76)/.17,2.))*(.75+.5*fbm(u*3.))*.8;
 float dedans=smoothstep(-.0015,.004,d);vec3 peau=vec3(0.);
 float lum=exp(-max(d,0.)*19.)*.75+exp(-max(d,0.)*70.)*.45;
 lum*=.35+.65*smoothstep(.27,.36,u.y);lum*=mix(smoothstep(.5,.6,u.x),1.,smoothstep(.29,.36,u.y));lum*=1.-.8*exp(-pow((u.x-.622)/.022,2.)-pow((u.y-.497)/.02,2.));/* narine */
 lum*=1.-.75*exp(-pow((u.y-.4185)/.006,2.))*smoothstep(.05,.0,d);lum*=1.-.55*exp(-pow((u.x-.585)/.035,2.)-pow((u.y-.63)/.03,2.));/* bouche, orbite */
 lum+=.33*exp(-pow((u.x-.575)/.05,2.)-pow((u.y-.53)/.06,2.));lum+=.2*exp(-pow((u.x-.612)/.013,2.)-pow((u.y-.383)/.013,2.));
 peau=mix(vec3(.2,.2,.42),vec3(.52,.55,.9),lum)*lum*1.05+vec3(.5,.18,.2)*exp(-pow((u.y-.42)/.028,2.))*lum*.55;
 peau*=1.-smoothstep(.2,.12,u.y);k=mix(k,k*.12+peau,dedans*smoothstep(.0,.05,u.x-.3));
 vec3 h=trainee(u);float bas=smoothstep(.62,.74,u.y+.1*(fbm(vec2(u.x*2.4,u.y*11.))-.5)-.05*exp(-pow((u.x-.6)/.09,2.)));k=mix(k,h,bas*.92);
 /* La lame claire qui part de l'arcade vers la droite */
 float ym=.645-.05*(u.x-.65)+.012*sin(u.x*13.);float ep=.012+.03*smoothstep(.62,1.,u.x);vec3 lame=mix(vec3(1.,.55,.72),vec3(.72,.85,1.),smoothstep(-ep,ep,u.y-ym));k+=lame*exp(-pow((u.y-ym)/ep,2.))*smoothstep(.62,.85,u.x)*(.45+.6*fbm(vec2(u.x*3.,u.y*30.)));
 float l=dot(k,vec3(.33));k+=step(.985,h2(gl_FragCoord.xy*.37+3.))*smoothstep(.03,.25,l)*smoothstep(1.,.35,l)*.34;
 c=vec4(clamp(k,0.,1.),1.);}`,
image:`
uniform vec3 trace[8];
void main(){vec2 r=gl_FragCoord.xy/taille,u=cadre(gl_FragCoord.xy,taille,1.773);
 float z=smoothstep(.6,.78,u.y);vec2 dep=vec2((bruit(vec2(u.y*9.,t*.35))-.5)*.05+(bruit(vec2(u.y*26.,t*.6)+5.)-.5)*.014,0.)*z;vec3 k=texture(decor,r+dep).rgb;
 float ab=z*.0035;k.r=mix(k.r,texture(decor,r+dep+vec2(ab,0.)).r,z);k.b=mix(k.b,texture(decor,r+dep-vec2(ab,0.)).b,z);
 float pas=clamp(taille.y/41.,11.,30.);vec2 i=floor(gl_FragCoord.xy/pas),m=(i+.5)*pas,f=fract(gl_FragCoord.xy/pas),um=cadre(m,taille,1.773);vec3 b=texture(decor,m/taille+dep).rgb;
 float l=dot(b,vec3(.34,.42,.24));float voile=smoothstep(.34,.62,bruit(um*vec2(5.,4.)+vec2(-t*.22,t*.06))+.12*smoothstep(.6,.8,um.y));
 float a=l*1.15*voile*smoothstep(.14,.24,l);float s2=0.;for(int q=0;q<8;q++){float age=t-trace[q].z;if(age<0.||age>2.2)continue;float d=length((m-trace[q].xy*taille)/taille.y);s2=max(s2,exp(-d*d*(90.+age*60.))*(1.-age/2.2)*step(.28,h2(i+floor(t*3.)+float(q))));}
 a=max(a,s2*.85);a*=.86+.28*h2(i+floor(t*4.+h2(i)*4.));float n=floor(clamp(a,0.,.999)*8.);float s=textureLod(signes,vec2((n+clamp(f.x,.02,.98))/8.,f.y),log2(48./pas)).a;
 k=mix(k,min(b*1.35+.32+s2*.3,1.),s*smoothstep(.1,.35,a)*.92);
 float col=abs(fract(r.x*8.)-.5);k+=.028*smoothstep(8./taille.x*.9,0.,.5-col)*step(.01,r.x);
 c=vec4(k+(h2(gl_FragCoord.xy+fract(t)*7.)-.5)*.03,1.);}`,
chaque(o){if(calme.matches)return o.metListe('trace',3,new Float32Array(24).fill(-9));o.metListe('trace',3,trace)}})
trace.fill(-9)
S.addEventListener('pointermove',e=>{const p=fraction(e,S);if(Math.hypot(p[0]-dernier[0],p[1]-dernier[1])<.022)return;dernier=p;trace.set([...p,moteur?.t??0],k%8*3);k++})
/* La pile de travaux : la carte du dessus passe derrière. */
const pile=$('pile9'),NOMS=['Le Quai','Verrière','Nuit claire'];let haut=0
const range=()=>{[...pile.children].forEach((c,i)=>c.style.setProperty('--i',(i-haut+3)%3));$('nomPile').textContent=NOMS[haut]}
pile.onclick=()=>{haut=(haut+1)%3;range();$('dire').textContent=NOMS[haut]};range()
$('menu9').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;for(const o of $('menu9').querySelectorAll('button'))o.setAttribute('aria-pressed',o===b);glisse()})
const glisse=()=>{const b=$('menu9').querySelector('[aria-pressed=true]'),p=$('actif9');p.style.width=b.offsetWidth+'px';p.style.transform=`translateX(${b.offsetLeft}px)`};surTaille($('menu9'),glisse);document.fonts?.ready.then(glisse)
}
