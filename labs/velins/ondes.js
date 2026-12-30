// Deux grilles RGBA8 filtrables même sans extension flottante.
// RG vitesse transportée, B hauteur, A impulsion verticale.
class Ondes{
 constructor(p){
  this.p=p
  const g=p.gl
  this.prog=p.prog(`#version 300 es
  out vec2 uv;
  void main(){uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(uv*2.-1.,0,1);}`,
  `#version 300 es
  precision highp float;
  uniform sampler2D champ;
  uniform vec2 a,b;
  uniform float force;
  in vec2 uv;out vec4 outV;
  vec4 readAt(vec2 x){return (texture(champ,x)*255.-128.)/127.;}
  void main(){
    vec2 h=vec2(1./128.,0);
    vec4 old=readAt(uv),l=readAt(uv-h),r=readAt(uv+h),u=readAt(uv+h.yx),d=readAt(uv-h.yx);
    vec2 dir=b-a,q=uv-a-dir*clamp(dot(uv-a,dir)/max(.000001,dot(dir,dir)),0.,1.);
    float ink=force*exp(-dot(q,q)*730.);
    vec2 flow=mix(readAt(uv-.012*old.xy).xy,.25*(l+r+u+d).xy,.17);
    flow+=ink*(clamp(dir*14.,-.7,.7)+vec2(-q.y,q.x)*16.);
    float v=.967*old.w+.38*(l.z+r.z+u.z+d.z-4.*old.z)+ink*.22;
    vec4 f=vec4(flow*.975,.988*old.z+v,v);
    f=sign(f)*max(abs(f)-.004,0.)*smoothstep(.0,.04,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
    outV=(128.+127.*clamp(f,-1.,1.))/255.;
  }`)
  this.buffers=[0,1].map(()=>{
   const texture=g.createTexture(),fb=g.createFramebuffer()
   g.bindTexture(g.TEXTURE_2D,texture)
   g.texImage2D(g.TEXTURE_2D,0,g.RGBA,128,128,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(65536).fill(128))
   g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)
   g.bindFramebuffer(g.FRAMEBUFFER,fb)
   g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,texture,0)
   return {texture,fb}
  })
  g.bindFramebuffer(g.FRAMEBUFFER,null)
  this.delay=this.life=0
 }
 get texture(){return this.buffers[0].texture}
 touch(x,y,start){
  this.end=[x,1-y]
  if(start)this.from=this.end
  this.life=3
 }
 step(dt){
  if(this.life<=0)return
  const g=this.p.gl
  this.life-=dt
  this.delay+=dt
  g.disable(g.DEPTH_TEST);g.viewport(0,0,128,128);g.bindVertexArray(null)
  while(this.delay>=1/60){
   g.bindFramebuffer(g.FRAMEBUFFER,this.buffers[1].fb)
   this.p.use(this.prog,{champ:this.texture,a:this.from,b:this.end,force:+(this.from!==this.end||this.life>2.95)})
   g.drawArrays(g.TRIANGLES,0,3)
   this.buffers.reverse();this.delay-=1/60;this.from=this.end
  }
  g.bindFramebuffer(g.FRAMEBUFFER,null)
 }
}
