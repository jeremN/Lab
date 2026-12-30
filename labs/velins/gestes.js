// Les numéros de matière correspondent aux groupes mobiles de paysage.js.
const glsl=`
uniform sampler2D courantTex,ondulation;
uniform mat4 projection;
uniform float saison,pression, roue, nuit, aurore, balance;
uniform vec2 doigt;
uniform float ouverture;
vec4 mouvement(float i){return texelFetch(courantTex,ivec2(int(i)%128,int(i)/128),0);}
uniform vec2 geste;
void world(inout St s){
  float k=ouverture;
  vec4 clip=projection*vec4(s.p,1.);
  vec3 wave=(textureLod(ondulation,.5+.5*clip.xy/clip.w,0.).xyz*255.-128.)/127.;
  if(is(s.mat,2.)||is(s.mat,7.)||is(s.mat,15.)||is(s.mat,21.)){
    s.p.y+=.31*wave.z;
    s.seed=clamp(s.seed+.7*wave.z,0.,1.);
  }
  if(is(s.mat,1.)||is(s.mat,4.)||is(s.mat,36.))s.p.xy+=wave.xy*.84;
  if(is(s.mat,6.)||is(s.mat,24.))s.p.xy+=wave.xy*1.35;
  if(is(s.mat,8.))s.p.y+=.18*length(wave.xy)+.07*s.seed;
  float x=s.p.x,z=s.p.z;
  if(is(s.mat,44.)){
    s.vis=saison==0.?0.:1.;
    s.p.y=7.-mod(7.-s.p.y+turn(saison==2.?-1.:2.)*14./TAU,14.);
    s.p.x+=sin(s.seed*42.+turn(3.))*.75+wave.x;
    s.len*=saison==3.?1.:.55;
  }
  float vent=sin(turn(3.)+z+x*.56);
  if(is(s.mat,39.)){
    s.p.x+=s.q.x*k*max(.35,3.8-.49*abs(x));
    s.p.y+=balance*1.17;s.p.z+=k*.38;
  }
  if(is(s.mat,40.)){
    s.p.xy+=1.74*wave.xy;
    s.p.x+=s.q.x*mix(k,balance,.55)*5.7+.61*sin(turn(2.)+s.p.y);
    s.vis=1.-smoothstep(5.2,7.,abs(s.p.x));
  }
  if(is(s.mat,41.)){
    s.p.y+=.16*wave.z+.061*vent-k*6.92;
    s.vis=smoothstep(-7.,-6.,s.p.y);
  }
  if(is(s.mat,42.)){
    s.p.y=6.6-mod(6.6-s.p.y+turn(15.)*13.2/TAU,13.2);
    s.p.x+=.29*s.p.y+wave.x;
    s.vis=(1.-smoothstep(.0,.84,k-s.seed*.18))*(1.-smoothstep(5.8,6.6,abs(s.p.x)));
    s.wid*=1.-.82*k;
  }
  if(is(s.mat,45.)){
    s.p.y+=.36*sin(turn(2.)+x*.57)+.45*k;
    s.p.x+=.45*cos(turn(1.));
  }
  if(is(s.mat,43.)){
    s.p.xy+=wave.xy*1.54;
    s.p.y+=.68*sin(turn(2.)+x*.95)+k*2.35*sin(x*.52);
    s.p.x+=1.34*balance;s.vis=1.-smoothstep(5.7,6.75,abs(s.p.x));
  }
  if(is(s.mat,31.)){
    s.p.y=3.63-mod(3.63-s.p.y+turn(3.)*4.59/TAU,4.59);
    s.p.z-=.12*s.p.y+.05*sin(turn(7.)+x*14.);
    s.vis=smoothstep(-.4,.15,s.p.y-(1.44-2.42*k));
  }
  if(is(s.mat,32.)){
    s.p.y=1.55-2.42*k+.16*sin(turn(10.)+s.seed*28.);
    s.p.z+=.28*cos(turn(5.)+s.seed*13.);
  }
  if(is(s.mat,35.)){
    float a=turn(1.);
    float flap=sin(2.*a+x*.76);
    if(abs(s.q.x)>.5){
      bool tail=s.q.y<0.;
      vec3 joint=tail?vec3(-3.76,-.19,0.):vec3(1.09,-.75,s.q.x*.89);
      float bend=tail?.21*cos(2.*a-3.):.4*sin(2.*a+s.q.x*.6);
      s.p=joint+rot(s.p-joint,vec3(0,0,1),bend);
      s.n=rot(s.n,vec3(0,0,1),bend);
      s.t=rot(s.t,vec3(0,0,1),bend);
    }
    s.p.y+=.36*flap+.65*k+.44*sin(a);
    s.p.z+=.4*k+.21*cos(a);
    s.p.x+=.95*sin(a)-.46;
  }
  if(is(s.mat,36.)){
    float f=smoothstep(-6.6,4.,s.p.y);
    float wave=.35*sin(turn(2.)+s.p.y*.62+s.q.y)+.16*sin(turn(3.)+z);
    float reach=clamp(1.3-.14*abs(s.q.z),.34,1.);
    s.p.x+=f*wave+.15*f*sin(1.47*s.p.y+turn(3.)+s.q.y)+smoothstep(-6.2,-1.,s.p.y)*s.q.x*reach*4.7*mix(k,balance,.52*f);
    s.p.y-=k*f*(.35+.47*sin(s.q.y));
    s.vis=(1.-smoothstep(6.6,7.88,abs(s.p.x)))*(1.-smoothstep(6.53,7.22,abs(s.p.y)));
  }
  if(is(s.mat,37.))s.p.y+=.17*sin(turn(2.)+x*.81);
  if(is(s.mat,38.)){
    s.p.y=mod(13.*s.seed+turn(1.)*13./TAU,13.)-6.;
    s.p.x+=.25*sin(turn(3.)+z+s.seed*44.);
  }
  if(is(s.mat,1.))s.p.x+=.07*vent+.09*sin(turn(2.)+.54*x)*smoothstep(.2,.8,sin(turn(1.)+.42*z));
  if(is(s.mat,2.)||is(s.mat,7.)||is(s.mat,15.)){
    float d=distance(s.p.xz,doigt);
    s.p.y+=.075*pression*sin(7.*d-turn(18.))*exp(-.51*d);
  }
  if(is(s.mat,2.))s.p.y+=.16-1.09*k+.045*sin(turn(5.)+z*2.+x*.8);
  if(is(s.mat,14.))s.p.y+=max(-.76,.14-1.09*k)+.042*sin(turn(5.)+x*.51);
  if(is(s.mat,3.)){
    vec3 axe=vec3(-2.1,0.,-1.45);
    float a=-k*1.52;
    s.p=axe+rot(s.p-axe,vec3(0,1,0),a);
    s.n=rot(s.n,vec3(0,1,0),a);s.t=rot(s.t,vec3(0,1,0),a);
  }
  if(is(s.mat,4.)){
    float poids=1.-smoothstep(1.,6.9,s.p.y);
    s.p.x+=poids*poids*(.24*sin(turn(5.)+s.q.y)*sin(3.14*k)+.2*sin(turn(6.)+x)+.32*sin(k*3.14+x*.66))+poids*(.1*vent+s.q.x*3.4*mix(k,balance,.38+.32*poids)*exp(-abs(x)*.2));
    s.p.y+=poids*k*.78;
  }
  if(is(s.mat,5.)){
    vec3 pivot=vec3(s.q.xy,0.);
    float a=turn(-2.)+k*1.65;
    s.p=pivot+rot(s.p-pivot,vec3(0,0,1),a);
    s.t=rot(s.t,vec3(0,0,1),a);s.n=rot(s.n,vec3(0,0,1),a);
  }
  if(is(s.mat,15.))s.p.y+=1.44-2.42*k+.055*vent;
  if(is(s.mat,16.)||is(s.mat,17.)){
    s.p.x+=s.q.x*max(.06,3.63-.54*abs(x))*k+.21*sin(turn(12.)+s.q.y)*sin(k*3.14);
    if(is(s.mat,17.))s.p.y=mix(s.p.y,.31,smoothstep(.35,.91,k));
  }
  if(is(s.mat,18.)||is(s.mat,29.)){
    vec3 anchor=vec3(s.q.xy,.3);
    s.p=anchor+rot(s.p-anchor,vec3(0,0,1),.16*vent+.47*sin(k*3.14));
  }
  if(is(s.mat,19.)){
    s.p+=vec3(sin(turn(3.)+x),.61*vent,.8*cos(turn(2.)+z));
    s.vis=smoothstep(.23,.82,k);
    s.len*=.84+.36*vent;
  }
  if(is(s.mat,20.)){
    vec3 axle=vec3(.05,1.42,1.94);
    s.p=axle+rot(s.p-axle,vec3(0,0,1),roue);
    s.t=rot(s.t,vec3(0,0,1),roue);
    s.n=rot(s.n,vec3(0,0,1),roue);
  }
  if(is(s.mat,21.))s.p.y+=mix(.06,-1.15+1.12*k,smoothstep(-3.,-2.6,z))+.08*vent*k;
  if(is(s.mat,22.))s.p.y+=2.23*k;
  if(is(s.mat,23.)){
    s.p.y+=.55*sin(x*.83+turn(3.));
    s.p.x+=.56*cos(turn(2.)+z);
    s.vis=max(smoothstep(.05,.81,k),smoothstep(.0,.44,aurore));
  }
  if(is(s.mat,24.)){
    s.p.x+=k*sign(x+.16)*6.8+.13*vent;
    s.vis=1.-smoothstep(6.7,8.35,abs(s.p.x));
  }

  if(is(s.mat,25.)){
    s.p.x+=.44*sin(turn(3.)+s.q.x);
    s.p.y+=.24*sin(turn(5.)+s.q.x);
    s.t.y+=s.q.y*.7*sin(turn(42.)+s.q.x);
    s.t=normalize(s.t);
  }
  if(is(s.mat,30.)){
    float a=turn(1.)+.12*s.q.x;
    float flap=.64*sin(turn(28.)+s.q.x);
    s.p.x+=3.4*sin(a);
    s.p.z+=1.36*cos(a);
    s.p.y+=.31*sin(a*3.)+.18*flap;
    s.t=normalize(vec3(s.q.y,flap,.15));
  }
  if(is(s.mat,26.)){
    s.p.x+=1.36*sin(turn(1.)+s.q.x*.34);s.p.z+=.58*cos(turn(2.)+s.q.x*.34);s.p.y-=k*1.09;
    s.p.y+=.06*vent;
  }
  if(is(s.mat,6.)||is(s.mat,8.)||is(s.mat,27.)||is(s.mat,24.)){
    vec4 delta=mouvement(s.q.x);
    if(is(s.mat,27.))s.vis*= (1.-delta.w)*(1.-k);
    else s.p.xz+=delta.xy;
    s.t=rot(s.t,vec3(0,1,0),delta.z);
    if(is(s.mat,6.)){
      s.len*=1.-.26*delta.w;
      s.wid*=1.-.3*delta.w;
    }
  }
  if(is(s.mat,6.)){
    s.p.x+=.21*sin(turn(2.)+.54*z+.27*x)+k*sign(x+.4*sin(z))*(8.+s.seed*2.);
    s.p.z+=.14*cos(turn(2.)+.53*x+.28*z);
    s.p.y+=.18*sin(turn(2.)+.4*x+.3*z)-k*2.;
    s.vis=1.-smoothstep(8.,11.,length(s.p.xz));
  }
  if(is(s.mat,8.)){
    vec2 d=s.p.xz-vec2(0.,.8)-geste*.17;
    float a=atan(d.y,d.x)+.31*k+.04*vent;
    s.p.xz=mix(s.p.xz,vec2(0.,.8)+vec2(cos(a),sin(a))*vec2(5.95,4.)*(.76+.22*s.seed),min(1.,k*(1.+1.2*exp(-.38*length(s.p.xz-geste)))));
    s.p.y-=k*.12;
    s.p.xz+=vec2(.056*sin(turn(2.)+.87*z),.041*cos(turn(2.)+.94*x));
    s.t=rot(s.t,vec3(0,1,0),.19*sin(turn(3.)+.81*x+z));
  }
  if(is(s.mat,9.)){
    float a=turn(1.)+s.q.x;
    s.p.y=mix(.07+s.p.y*.18,s.p.y,k);
    s.p=rot(s.p,vec3(0,1,0),-a)+vec3(3.1*sin(a),.04*vent,1.1-1.72*cos(a));
  }
  if(is(s.mat,10.))s.p.x+=3.4*k-1.65;
  if(is(s.mat,11.)){
    s.p.z+=k*(3.8+s.seed);s.p.y-=k*1.8;
    s.vis=1.-smoothstep(6.,8.5,length(s.p.xz));
  }
  if(is(s.mat,12.))s.p.y+=(k-1.)*4.12+.045*vent;
  if(is(s.mat,13.)){
    float a=-sign(s.q.x+.03)*1.32*k*exp(-.065*pow(abs(s.q.x-.2*geste.x),2.))+.11*vent;
    s.t=vec3(-sin(a),cos(a),0.);
    s.p=vec3(s.q.x,s.q.z,s.q.y)+s.t*(s.p.y-s.q.z);
  }
}
//#FINISH
void finish(inout St s,float lit,float sky){
  if(is(s.mat,2.)||is(s.mat,7.)||is(s.mat,15.)||is(s.mat,21.)){
    vec2 p=s.p.xz;
    vec2 drift=vec2(cos(turn(1.)),sin(turn(1.)));
    float broad=vn(p*vec2(.44,.67)+drift*.64);
    float eddy=vn(p*vec2(.97,2.4)+broad+drift.yx*.88);
    float depth=s.p.y-s.q.x;
    float shelf=1.-smoothstep(.0,1.68,depth+.26*(broad-.5));
    vec3 deep=vec3(.117,.306,.432),lagoon=vec3(.26,.65,.66);
    vec3 water=mix(deep,lagoon,clamp(shelf*.93+.27*broad,0.,1.));
    water=mix(water,vec3(.71,.81,.72),.76*(1.-smoothstep(.0,.44,depth)));
    if(is(s.mat,15.)){
      float bank=length(vec2(p.x+4.25,p.y+2.73)*vec2(.82,1.));
      float shoal=1.-smoothstep(1.7,4.6,bank);
      water=mix(water,vec3(.21,.76,.71),.35+.4*shoal+.18*eddy);
      water+=.092*smoothstep(.72,.93,broad+eddy*.3);
    }
    if(is(s.mat,7.))water=mix(vec3(.055,.218,.221),vec3(.16,.42,.39),broad);
    float crest=sin(5.*p.y+turn(3.)+3.*broad+1.6*sin(.76*p.x));
    float foam=(1.-smoothstep(.02,.135,abs(depth-.038+.076*crest)))*smoothstep(.16,.56,eddy);
    float flash=smoothstep(.72,1.,crest)*smoothstep(.51,.91,eddy);
    s.c=water*(.72+.29*lit)+.082*(s.seed-.5)+.113*(eddy-.5);
    s.c=mix(s.c,vec3(1.,.98,.88),clamp(.32*flash+.84*foam,0.,1.));
  }
  if(is(s.mat,15.)){
    float d=distance(s.p.xz,vec2(-4.1,.91));
    s.c+=.17*smoothstep(.57,1.,sin(d*9.-turn(12.)))*exp(-d*.61);
  }
  if(is(s.mat,31.)||is(s.mat,32.))s.c=mix(s.c,vec3(.86,.95,.97),.55);
  if(is(s.mat,34.)||is(s.mat,35.)||is(s.mat,36.)||is(s.mat,45.)){
    vec2 p=s.p.xy;
    float rays=sin(p.x*3.-p.y*.96+sin(p.x*2.+turn(1.))+.57*cos(turn(2.)+p.y*.67));
    float l=smoothstep(.54,1.,rays)*smoothstep(-6.,6.,p.y);
    if(is(s.mat,34.))s.c=mix(vec3(.045,.182,.2),vec3(.73,.88,.79),clamp(.53+.053*p.y-.006*p.x*p.x+.13*vn(p*.53)+.17*l+.09*(s.seed-.5),0.,1.));
    else{
      float gleam=.5+.5*cos(p.x*3.+p.y*4.+sin(p.x*2.+turn(2.))+turn(1.));
      s.c=s.c*vec3(.87,.98,.84)+vec3(.039,.084,.085)+.15*l;
      s.c+=.11*pow(gleam,4.)*max(0.,s.n.y);
    }
  }
  if(is(s.mat,28.)){
    float film=vn(s.p.xz*1.3);
    float wet=1.-smoothstep(-.4,.15,s.p.y);
    s.c*=1.-.19*wet;
    float exposed=1.-smoothstep(.0,.31,s.p.y+.92*ouverture-.16);
    float pool=smoothstep(.66,.747,film)*smoothstep(.09,.29,-s.p.y);
    s.c*=1.-.14*exposed;
    s.c=mix(s.c,vec3(.38,.57,.61),.74*pool);
  }
  float shade=vn(s.p.xz*.22+vec2(cos(turn(1.)),sin(turn(1.))));
  s.c*=.91+.13*smoothstep(.14,.72,shade);
  if(saison==1.)s.c*=vec3(1.,1.05,.98);
  if(saison==2.)s.c*=vec3(1.09,1.04,.94);
  if(saison==3.)s.c*=vec3(1.17,.97,.83);
  if(saison==4.)s.c=mix(s.c*vec3(.84,.94,1.1),vec3(.88,.94,1.),.21*max(0.,s.n.y));
  if(is(s.mat,44.))s.c=saison==4.?vec3(1.):saison==1.?vec3(1.,.73,.79):saison==3.?vec3(.9,.38,.06):vec3(1.,.97,.45);
  if(nuit>.5)s.c*=vec3(.51,.61,.8);
  if(is(s.mat,18.))s.c=mix(vec3(1.,.43,.08)+s.seed*.12+.26*max(0.,s.n.z),s.c,smoothstep(.2,.8,ouverture));
  if(is(s.mat,19.))s.c=vec3(1.,.92,.36);
  if(is(s.mat,23.))s.c*=1.28;
  if(is(s.mat,21.))s.c+=.16*sin(10.*s.p.z-turn(14.)+s.p.x)*ouverture;
  if(is(s.mat,19.))s.c*=1.+.42*sin(turn(7.)+s.p.x);
  if(is(s.mat,7.)||is(s.mat,2.)){
    float d=distance(s.p.xz,doigt);
    s.c+=pression*max(.0,sin(7.*d-turn(18.)))*.32*exp(-.51*d);
  }
  if(is(s.mat,6.))s.c=mix(s.c,vec3(.97,.972,1.),.29)+.023;
  if(is(s.mat,11.))s.c=mix(s.c,vec3(.96,.97,1.),.43);
}
`
