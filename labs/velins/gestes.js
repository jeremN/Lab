// Les numéros de matière correspondent aux groupes mobiles de paysage.js.
const glsl=`
uniform sampler2D courantTex;
uniform float pression, roue, nuit, aurore, balance;
uniform vec2 doigt;
uniform float ouverture;
vec4 mouvement(float i){return texelFetch(courantTex,ivec2(int(i)%128,int(i)/128),0);}
uniform vec2 geste;
void world(inout St s){
  float k=ouverture;
  float x=s.p.x,z=s.p.z;
  float vent=sin(turn(3.)+z+x*.56);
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
    s.p.x+=.14*vent+k*sign(x+.4*sin(z))*(8.+s.seed*2.);
    s.p.y+=.12*sin(turn(2.)+x)-k*2.;
    s.vis=1.-smoothstep(8.,11.,length(s.p.xz));
  }
  if(is(s.mat,8.)){
    vec2 d=s.p.xz-vec2(0.,.8)-geste*.17;
    float a=atan(d.y,d.x)+.31*k+.04*vent;
    s.p.xz=mix(s.p.xz,vec2(0.,.8)+vec2(cos(a),sin(a))*vec2(5.95,4.)*(.76+.22*s.seed),min(1.,k*(1.+1.2*exp(-.38*length(s.p.xz-geste)))));
    s.p.y-=k*.12;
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
    float r=vn(s.p.xz*.78);
    float depth=s.p.y-s.q.x;
    float v=.23+.055*s.p.z+r*.24+.28*(1.-smoothstep(.0,.32,depth));
    s.c=mix(vec3(.09,.31,.48),vec3(.31,.88,.79),v)*(.62+.42*lit)+.14*(s.seed-.5);
    if(is(s.mat,7.))s.c=vec3(.065,.31,.29)+.12*r+.11*(s.seed-.5);
    float f=sin(6.*s.p.z+turn(4.)+r*5.+sin(s.p.x*1.2));
    if(depth<.09&&s.under<.5&&s.seed>.23)s.c=mix(s.c,vec3(1.,.98,.86),.74);
    if(f>.84&&s.seed>.85)s.c+=.36;
  }
  if(is(s.mat,28.)){
    float film=vn(s.p.xz*1.3);
    float wet=1.-smoothstep(-.4,.15,s.p.y);
    s.c*=1.-.19*wet;
    if(film>.68&&s.p.y<-.18)s.c=mix(s.c,vec3(.27,.58,.61),.65);
  }
  float shade=vn(s.p.xz*.22+vec2(cos(turn(1.)),sin(turn(1.))));
  s.c*=.91+.13*smoothstep(.14,.72,shade);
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
  if(is(s.mat,6.)||is(s.mat,11.))s.c=mix(s.c,vec3(.96,.97,1.),.43);
}
`
