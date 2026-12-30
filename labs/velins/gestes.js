// Les numéros de matière correspondent aux groupes mobiles de paysage.js.
const glsl=`
uniform float ouverture;
uniform vec2 geste;
void world(inout St s){
  float k=ouverture;
  float x=s.p.x,z=s.p.z;
  float vent=sin(turn(3.)+z+x*.56);
  if(is(s.mat,1.))s.p.x+=.048*vent;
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
    s.p.x+=poids*(.1*vent+s.q.x*3.4*k*exp(-abs(x)*.2));
    s.p.y+=poids*k*.78;
  }
  if(is(s.mat,5.)){
    vec3 pivot=vec3(s.q.xy,0.);
    float a=turn(-2.)+k*1.65;
    s.p=pivot+rot(s.p-pivot,vec3(0,0,1),a);
    s.t=rot(s.t,vec3(0,0,1),a);s.n=rot(s.n,vec3(0,0,1),a);
  }
  if(is(s.mat,6.)){
    s.p.x+=.36*vent+k*sign(x+.4*sin(z))*(8.+s.seed*2.);
    s.p.y+=.3*sin(turn(2.)+x)-k*2.;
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
    s.p.y-=(1.-k)*1.32;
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
  if(is(s.mat,2.)||is(s.mat,7.)){
    float r=vn(s.p.xz*.78);
    float depth=s.p.y-s.q.x;
    float v=.23+.055*s.p.z+r*.24+.28*(1.-smoothstep(.0,.32,depth));
    s.c=mix(vec3(.09,.31,.48),vec3(.31,.88,.79),v)*(.62+.42*lit)+.14*(s.seed-.5);
    if(is(s.mat,7.))s.c=vec3(.065,.31,.29)+.12*r+.11*(s.seed-.5);
    float f=sin(6.*s.p.z+turn(4.)+r*5.+sin(s.p.x*1.2));
    if(depth<.09&&s.under<.5&&s.seed>.23)s.c=mix(s.c,vec3(1.,.98,.86),.74);
    if(f>.84&&s.seed>.85)s.c+=.36;
  }
  if(is(s.mat,6.)||is(s.mat,11.))s.c=mix(s.c,vec3(.96,.97,1.),.43);
}
`
