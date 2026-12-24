'use strict'
{ /* Onde : un canyon peint une fois, qu'un cercle de signes balaie. Un clic en lance un autre. */
const C=$('toile'),S=$('scene'),ondes=new Float32Array(12).fill(-99);let suite=0
const ASP=1.68
const moteur=nuanceur(C,{signes:' .e/+*=2t',
fond:`
float pic(float x,float a,float b,float raide){return smoothstep(a-raide,a+raide,x)*smoothstep(b+raide,b-raide,x);}
float cote(float x,float f,float a){return (fbm(vec2(x*f,3.))-.5)*a;}
void roche(inout vec3 k,vec2 u,float h,vec3 a,vec3 b,float grain,float flou){float m=smoothstep(-flou,flou,h-u.y);float g=fbm(vec2(u.x*46.,u.y*9.)+7.)*.65+fbm(vec2(u.x*120.,u.y*34.))*.35;k=mix(k,mix(b,a,smoothstep(0.,.9,u.y))*(1.+(g-.5)*grain),m);}
float homme(vec2 p){p.y-=0.;float d=length((p-vec2(0.,.081))*vec2(1.,.9))-.0085;vec2 q=p-vec2(0.,.043);q.x/=1.+.4*smoothstep(.03,-.03,q.y);d=min(d,length(max(abs(q)-vec2(.0075,.024),0.))-.0055);d=min(d,length(max(abs(p-vec2(-.0045,.012))-vec2(.0012,.016),0.))-.0022);d=min(d,length(max(abs(p-vec2(.0055,.012))-vec2(.0012,.016),0.))-.0022);return d;}
void main(){vec2 u=cadre(gl_FragCoord.xy,taille,1.68);float x=u.x;
 float xs=x;x+=(fbm(vec2(u.y*13.,x*4.))-.5)*.02;float nu=fbm(vec2(x*2.6,u.y*4.2)+vec2(1.7,.4)),nv=fbm(vec2(x*5.,u.y*8.)+9.);
 vec3 k=mix(vec3(.74,.25,.13),vec3(.8,.4,.17),smoothstep(.3,.72,nu));float s=length((u-vec2(.608,.7))*vec2(1.25,1.));
 k+=vec3(.42,.42,.05)*exp(-s*5.4)*(.7+.6*nv);k=mix(k,vec3(.9,.86,.36),smoothstep(.115,.0,s+(.5-nv)*.11)*.85);k*=.9+.25*nv;
 roche(k,u,.42+.45*pic(x,.205,.283,.012)+.055*pic(x,.21,.262,.004)+.13*pic(x,.16,.3,.03)+cote(x,60.,.035),vec3(.6,.2,.12),vec3(.5,.17,.11),.16,.006);
 roche(k,u,.3+.38*pic(x,.45,.527,.012)+.1*pic(x,.485,.52,.01)+cote(x,50.,.03),vec3(.66,.32,.11),vec3(.55,.25,.1),.14,.006);
 roche(k,u,.35+.75*smoothstep(.87,.915,x)+.2*smoothstep(.96,.985,x)+cote(x,40.,.05),vec3(.56,.18,.11),vec3(.42,.13,.09),.2,.006);
 float mi=fbm(vec2(x*3.,u.y*7.)+4.);k=mix(k,vec3(.6,.21,.12),smoothstep(.62,.36,u.y)*.55*(.5+mi));
 roche(k,u,.3+.29*smoothstep(.2,.13,x)+.13*smoothstep(.32,.16,x)+cote(x,30.,.09),vec3(.36,.07,.06),vec3(.24,.05,.05),.35,.005);
 float r=x<.69?mix(.42,.965,smoothstep(.645,.69,x)):.965-pow(clamp((x-.69)/.215,0.,1.),1.22)*.5-.05*smoothstep(.785,.8,x);
 roche(k,u,r*smoothstep(.62,.66,x)+cote(x,70.,.045)-.05*smoothstep(.45,.62,fbm(vec2(x*38.,1.)))*smoothstep(.69,.73,x),vec3(.42,.08,.07),vec3(.27,.06,.05),.42,.004);
 roche(k,u,.5*smoothstep(.9,1.02,x)+.62*smoothstep(.965,1.,x)+cote(x,40.,.06),vec3(.3,.06,.05),vec3(.18,.04,.03),.4,.004);
 k=mix(k,vec3(.42,.14,.09),smoothstep(.56,.26,u.y)*(.35+.75*fbm(vec2(x*2.4,u.y*6.)+11.))*.8);
 float gx=x+cote(u.y,17.,.045)+cote(u.y,70.,.016);roche(k,u,1.2*smoothstep(.155,.1,gx)+.5*smoothstep(.2,.13,gx)-.05,vec3(.2,.022,.026),vec3(.07,.012,.014),1.2,.004);
 k+=vec3(.3,.07,.05)*smoothstep(.075,.1,gx)*smoothstep(.108,.1,gx)*smoothstep(.45,.9,u.y)*fbm(u*vec2(90.,50.))*1.5;
 k=mix(k,vec3(.05,.022,.012),smoothstep(.42,.04,u.y)*.94);
 x=xs;float so=.085+.07*smoothstep(.24,.34,x)*smoothstep(.62,.5,x)-.05*smoothstep(.5,.68,x)+cote(x,34.,.035);roche(k,u,so,vec3(.02,.006,.005),vec3(.0),.5,.0025);
 vec2 h=vec2(x*1.68,u.y);float d=min(homme(h-vec2(.376*1.68,.138)),homme((h-vec2(.402*1.68,.134))*vec2(-1.,1.04)));k=mix(k,vec3(.045,.008,.008),smoothstep(.0016,-.0008,d));
 k*=1.-.28*pow(length((u-.5)*vec2(1.1,.9)),2.);c=vec4(pow(max(k,0.),vec3(.95)),1.);}`,
image:`
uniform vec3 ondes[4];uniform float fige;
void main(){vec2 r=gl_FragCoord.xy/taille;float pas=max(taille.x/86.,taille.y/62.);vec2 cel=vec2(pas,pas*1.02),i=floor(gl_FragCoord.xy/cel),m=(i+.5)*cel,f=fract(gl_FragCoord.xy/cel);
 float a=0.,pousse=0.;for(int q=0;q<4;q++){float age=t-ondes[q].z;if(age<0.||age>7.)continue;vec2 o=ondes[q].xy*taille;float ray=(.04+age*.2)*max(taille.x,taille.y*1.2);float d=(length(m-o)-ray)/(pas*2.4);
   float v=exp(-d*d*.75)*smoothstep(0.,.35,age)*smoothstep(7.,4.6,age);a=max(a,v);float e=(length(gl_FragCoord.xy-o)-ray)/(pas*4.);pousse+=exp(-e*e)*.006*smoothstep(0.,.5,age)*smoothstep(7.,4.,age);}
 vec3 k=texture(decor,r+normalize(r-.5+1e-4)*pousse).rgb,b=texture(decor,m/taille).rgb;
 a+=(h2(i+floor(t*5.))-.5)*.16*a;float n=floor(clamp(a*1.06,0.,.999)*9.);float s=textureLod(signes,vec2((n+clamp(f.x,.02,.98))/9.,f.y),log2(48./pas)).a;
 float l=dot(b,vec3(.35,.5,.15));vec3 teinte=mix(b*2.1+vec3(.1,.07,.01),vec3(1.,.86,.3),clamp(l*1.35,0.,.72))*smoothstep(.0,.2,l+.05);
 k=mix(k,teinte,s*smoothstep(.05,.5,a)*.96);c=vec4(k+(h2(gl_FragCoord.xy+fract(t))-.5)*.014,1.);}`,
chaque(o){if(calme.matches&&suite<2)jette(.5,.55,o.t-1.7);else if(o.t>prochaine){jette(.5,.55,o.t);prochaine=o.t+4.6}o.metListe('ondes',3,ondes)}})
let prochaine=.3
function jette(x,y,quand){ondes.set([x,y,quand],suite%4*3);suite++}
S.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;jette(...fraction(e,S),(moteur?.t??0)-(calme.matches?1.2:0));prochaine=(moteur?.t??0)+5;moteur?.lance()})
$('essai').onclick=()=>{jette(.5,.5,(moteur?.t??0)-(calme.matches?1.2:0));moteur?.lance();$('dire').textContent='Une onde part du centre'}
}
