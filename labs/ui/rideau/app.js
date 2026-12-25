'use strict'
{ /* Rideau : une page dont chaque section se ferme sous un rideau de lumière. Le rideau passe devant les textes sombres et derrière les clairs. */
const E=$('ecran8'),B=$('bord8')
const TEINTES={prune:['#fff8ee','#ffe3cf','#f7b39d','#dc7284','#a2386d','#591546','#1f0413'],lagon:['#f7fbf4','#dcf3e2','#9fdcc9','#4fb0b5','#23749a','#143f6b','#04142c'],braise:['#fff9ec','#ffeab8','#ffc266','#f58233','#c9401f','#701a16','#210606'],lilas:['#fbf7ff','#eee0ff','#cfb2fb','#9d80ee','#5f56cf','#2e2a86','#0c0a2e']}
const rvb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);let forme=0,style=0,teinte8='prune',vif=[],but=[],vite=0,avant=0,elan=0,fF=[0,1],bas=[1,1],place=0
const plat=n=>TEINTES[n].flatMap(rvb);vif=plat(teinte8);but=vif
const moteur=nuanceur($('voile8'),{fin:1.5,image:`
uniform float s,elan,style,formeA,formeB,basA,basB,fondu;uniform vec3 teintes[7];
float figure(float x,float n,float d){
 if(n<.5)return exp(-pow((x-.52-.02*sin(t*.4))/.235,2.));
 if(n<1.5)return .5+.5*sin(x*8.8-.7+t*.22+d);
 if(n<2.5)return smoothstep(0.,1.,pow(abs(x-.5)*2.,1.700));
 if(n<3.5)return smoothstep(-.05,1.1,x+.05*sin(t*.5+x*5.));
 if(n<4.5){float v=abs(fract(x*2.5+.02*t)-.5)*2.;return pow(v,1.350);}
 return .55*bruit(vec2(x*7.+d,t*.18))+.45*(.5+.5*sin(x*34.+sin(x*9.+t*.3)*1.500));}
float fig(float x,float d,float a,float b){return mix(figure(x,a,d),figure(x,b,d),fondu)*mix(.62,1.,smoothstep(.5,1.4,taille.x/taille.y));}
vec3 teinte8(float e){int i=int(min(e,5.));float f=e-float(i);vec3 a=teintes[max(i-1,0)],b=teintes[i],c=teintes[i+1],d=teintes[min(i+2,6)];return max(vec3(0),b+.5*f*(c-a+f*(2.*a-5.*b+4.*c-d+f*(3.*(b-c)+d-a))));}
vec4 encre(float d,vec2 u,float axe){
 float g=h2(gl_FragCoord.xy*.71);
 if(style>.5&&style<1.500)d+=(g-.5)*.42*smoothstep(-.15,.3,d)*smoothstep(1.15,.6,d);
 else if(style>1.500&&style<2.500){float x=u.x*taille.x/taille.y*22.;d+=(.5+.5*cos(x*6.283))*.22*smoothstep(-.1,.4,d)-.09;}
 else if(style>2.500&&style<3.500){float k=6.*taille.y/520.;vec2 q=gl_FragCoord.xy/k;q=mat2(.707,-.707,.707,.707)*q;vec2 c=fract(q)-.5;float r=length(c);d+=(.5-r*1.450)*.85*smoothstep(-.35,.25,d)*smoothstep(1.35,.8,d);d=mix(d,floor(d*3.+.5)/3.,.55);}
 else if(style>3.500)d=(floor(d*7.)+smoothstep(.0,.12,fract(d*7.)))/7.;
 d=clamp(d,0.,1.);vec3 k=teinte8(d*6.);k+=(g-.5)*.014;
 float a=smoothstep(.02,.42,d);return vec4(k*a,a);}
void main(){vec2 u=gl_FragCoord.xy/taille;float y=s+1.-u.y;
 if(y<1.){float q=clamp(s,0.,1.),f=fig(u.x,0.,formeA,formeB),h=.05+.6*q+f*(.66+.3*q)+elan*f*.22,m=.085+f*(.43+.08*q)+.05*q;c=encre((h-(1.-y))/m,u,1.);return;}
 if(y<2.200){c=vec4(teintes[6],1);return;}
 if(y<3.200){float q=clamp(s-1.200,0.,1.),z=y-2.200,f=fig(u.x,2.,basA,basB)*.5+.5*(1.-pow(abs(u.x-.5)*2.,2.)),r=pow(1.-q,1.400),h=r*(.3+f*.34),m=.012+r*(.2+f*.34);vec4 a=encre((h-z)/m+.02,u,1.);
  q=clamp(s-2.200,0.,1.);f=fig(u.x,0.,basA,basB);float w=clamp(s-1.600,0.,.6)/.6;h=(.16+f*.42)*w+.62*q+f*.42*q+elan*f*.22;m=.09+f*.38+.05*q;vec4 b=encre((h-(3.200-y))/m,u,1.);c=a+b*(1.-a.a);return;}
 c=vec4(teintes[6],1);}`,
 chaque(o){const v=E.scrollTop/E.clientHeight,d=Math.max(.001,o.dt);vite+=((v-avant)/d-vite)*.2;avant=v;elan+=(borne(vite,-1.200,1.200)-elan)*(1-Math.exp(-d*7));if(calme.matches){elan=0;fF[1]=1;vif=but}else{fF[1]=Math.min(1,fF[1]+d*1.700);vif=vif.map((x,i)=>x+(but[i]-x)*(1-Math.exp(-d*6)))}
  const k=fF[1];o.met('s',v);o.met('elan',elan);o.met('style',style);o.met('formeA',fF[0]);o.met('formeB',forme);o.met('basA',bas[0]);o.met('basB',bas[1]);o.met('fondu',k*k*(3-2*k));o.metListe('teintes',3,vif)}})
if(!moteur)E.classList.add('sans8')
/* ---- défiler ---- */
const arrets=[0,1.100,2.200,3.200];let geste=0
function va(i){const h=E.clientHeight,de=E.scrollTop,a=arrets[i]*h;cancelAnimationFrame(geste);if(calme.matches){E.scrollTop=a;return}const T=1500,t0=performance.now();(function pas(x){const k=borne((x-t0)/T,0,1),q=k<.5?4*k*k*k:1-(2-2*k)**3/2;E.scrollTop=de+(a-de)*q;if(k<1)geste=requestAnimationFrame(pas)})(t0)}
for(const n of['wheel','touchstart','keydown','pointerdown'])E.addEventListener(n,()=>cancelAnimationFrame(geste),{passive:true})
E.addEventListener('scroll',()=>{moteur?.lance();const v=E.scrollTop/E.clientHeight,i=arrets.reduce((m,a,j)=>Math.abs(a-v)<Math.abs(arrets[m]-v)?j:m,0);if(i!==place){place=i;marque()}},{passive:true})
const P=[...$('points8').children],marque=()=>P.forEach((b,i)=>b.setAttribute('aria-current',i===place));P.forEach((b,i)=>b.onclick=()=>va(i));marque()
for(const b of document.querySelectorAll('[data-va]'))b.onclick=()=>va(+b.dataset.va)
/* ---- régler ---- */
const D={formes:['Cloche','Vague','Arche','Pente','Pics','Plis'],styles:['Lueur','Grain','Plissé','Trame','Bandes']}
const TR=['M2 14C8 14 8 4 12 4s4 10 10 10','M2 9c3-7 7-7 10 0s7 7 10 0','M2 4c4 12 16 12 20 0','M2 14C10 14 14 5 22 4','M2 4l5 10 5-10 5 10 5-10','M2 13c2 0 2-6 4-6s2 5 4 5 2-8 4-8 2 9 4 9 2-5 4-5']
function rang(id,noms,cb,dessin){const e=$(id);noms.forEach((n,i)=>{const b=document.createElement('button');b.setAttribute('aria-pressed',!i);b.innerHTML=dessin(n,i);b.onclick=()=>{for(const o of e.children)o.setAttribute('aria-pressed',o===b);cb(i,n);$('dire').textContent=b.textContent||b.ariaLabel;moteur?.lance()};e.append(b)})}
/* Un réglage changé en haut d'une section sombre ne se verrait pas : on rejoint alors la section claire la plus proche. */
const montre=()=>{const v=E.scrollTop/E.clientHeight;if(v>.75&&v<1.750)va(v<1.300?0:2);else if(v>2.850)va(2)}
rang('formes8',D.formes,i=>{bas=[bas[1],i];fF=[forme,0];forme=i;montre()},(n,i)=>`<svg viewBox="0 0 24 18" aria-hidden="true"><path d="${TR[i]}"/></svg><span>${n}</span>`)
rang('styles8',D.styles,i=>{style=i;montre()},n=>`<span>${n}</span>`)
rang('teintes8',Object.keys(TEINTES),(i,n)=>{but=plat(n);teinte8=n;peins();montre()},n=>`<i style="background:linear-gradient(${TEINTES[n].join()})"></i><span class="invisible">${n}</span>`)
function peins(){E.style.setProperty('--clair',TEINTES[teinte8][0]);E.style.setProperty('--sombre',TEINTES[teinte8][6])}peins()
}
