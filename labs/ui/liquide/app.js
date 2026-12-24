'use strict'
{ /* Liquide : un métal irisé coule derrière neuf lames de verre. */
const C=$('toile'),S=$('ecran8'),LAMES=9
let but=[.5,.2],ici=[.5,.2],force=0,onde=-9,ox=.5,n=LAMES
const moteur=nuanceur(C,{image:`
uniform vec2 doigt;uniform float force,onde,ondeX,lames,part;
vec3 encre(float h,float x){float k=smoothstep(.36,.74,x);
 vec3 a=mix(vec3(.012,.02,.09),vec3(.02,.04,.065),k),b=mix(vec3(.03,.2,.72),vec3(.2,.23,.3),k),d=mix(vec3(.66,.36,.85),vec3(.93,.62,.36),k),e=mix(vec3(.8,.86,1.),vec3(1.,.87,.64),k);
 return h<.36?mix(a,b,smoothstep(.05,.36,h)):h<.66?mix(b,d,smoothstep(.36,.66,h)):mix(d,e,smoothstep(.66,1.05,h));}
float nappe(vec2 p){return bruit(vec2(p.x*1.75-t*.2,p.y*.95+t*.05))*.72+bruit(vec2(p.x*3.4+t*.13,p.y*1.7-t*.11)+7.)*.34;}
float relief(vec2 p){return nappe(p)-.33+.17*sin(p.x*3.1+t*.32)+(p.y-.5)*.16*sin(t*.21+p.x*2.);}
vec3 liquide(vec2 p){
 float y=p.y*.8+.16*sin(p.x*4.2+t*.42)+.12*bruit(vec2(p.x*2.2,t*.2));
 float h=.5+.5*sin(y*4.6+2.4*bruit(vec2(p.x*1.5-t*.16,y*.9+t*.07))+p.x*1.4-t*.38);
 vec3 k=encre(h,p.x+.13*sin(t*.17)+(bruit(p*1.3+t*.05)-.5)*.3);k*=.5+.62*bruit(vec2(p.x*2.6,p.y*2.2-t*.1)+3.);
 vec3 m;float gg=relief(p);for(int i=0;i<3;i++){float g=relief(p+vec2(.004,.011)*(float(i)-1.));m[i]=smoothstep(-.004,.03,g);}
 float bord=exp(-pow((gg-.028)/.017,2.)),bord2=exp(-pow((gg-.088)/.024,2.))*.55,noir=exp(-pow((gg-.058)/.014,2.));
 k=mix(k,k*.12,noir*.85);k+=(vec3(.7,.75,.95)*bord+vec3(.2,.3,.7)*bord2)*(.2+.7*bruit(p*vec2(5.,2.)+t*.2));return k*m;}
void main(){vec2 u=gl_FragCoord.xy/taille;float hz=part;vec3 k;
 if(u.y<hz){
  float x=u.x*lames,i=floor(x),v=fract(x)*2.-1.,y=u.y/hz;
  float bombe=v*v*sign(v),b=v*v;vec2 p=vec2((i+.5)/lames+bombe*.05+v*.045,y*.92+.05*sin(i*1.7));
  float haut=smoothstep(.72,1.,y),bas=smoothstep(.2,0.,y);p.y+=b*(.2*haut-.24*bas)+.1*haut-.08*bas;
  float d=(i+.5)/lames-doigt.x;p.y+=force*.34*exp(-d*d*38.)*(.6+.4*cos(y*5.));
  float a=t-onde,q=abs((i+.5)/lames-ondeX)-a*.62;p.y+=.42*exp(-q*q*70.)*exp(-a*1.1)*step(0.,a);
  k=liquide(p);k*=1.-.3*pow(abs(v),7.);float px=lames/taille.x*2.;k+=vec3(.5,.56,.75)*(smoothstep(1.-px*1.6,1.,abs(v))*.24+smoothstep(1.-3./(hz*taille.y),1.,y)*.3);
 }else{float y=(u.y-hz)/(1.-hz);k=vec3(0.);float s=0.;for(float i=0.;i<6.;i++){float x=(i+.5)/6.,w=exp(-pow((x-u.x)*3.2,2.));k+=liquide(vec2(x,.72))*w;k+=liquide(vec2(x,.3))*w;s+=2.*w;}
  k=k/s*.62*exp(-y*4.6)*smoothstep(1.,.2,y);}
 c=vec4(k+(h2(gl_FragCoord.xy)-.5)*.013,1.);}`,
chaque(o){const f=1-Math.exp(-o.dt*5);for(const i of[0,1])ici[i]+=(but[i]-ici[i])*f;force*=Math.exp(-o.dt*.9);o.met('doigt',...ici);o.met('force',force);o.met('onde',onde);o.met('ondeX',ox);o.met('lames',n);o.met('part',S.offsetWidth<560?.34:.36)}})
S.addEventListener('pointermove',e=>{const p=fraction(e,S);force=Math.min(1,force+Math.hypot(p[0]-but[0],p[1]-but[1])*2.2);but=p})
S.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;ox=fraction(e,S)[0];onde=moteur?.t??0})
$('demo').onclick=()=>{ox=.12;onde=moteur?.t??0;$('dire').textContent='Une vague traverse les lames'}
surTaille(S,l=>{n=l<560?6:LAMES;moteur?.lance()})
}
