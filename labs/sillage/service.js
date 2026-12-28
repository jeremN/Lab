// Service history packed in one linear map: brushed alloy, trapped dirt, polished edges.
export function serviceFinish(T,canvas,request){
 const serviceMap={value:null},rempart={value:false}
 let selected=''
 const loader=new T.TextureLoader()
 function select(kind,size){
  const hull={cruiser:'rempart',hive:'chrysalide',tanker:'atlas',dread:'zenith'}[kind]
  const next=hull?hull+'-service'+(size<=1024?'-mobile':'')+'.webp':''
  if(next===selected)return
  selected=next;rempart.value=false
  serviceMap.value?.dispose();serviceMap.value=null
  delete canvas.dataset.service
  if(!next)return
  loader.load(new URL(next,import.meta.url).href,tex=>{
   if(selected!==next||serviceMap.value){tex.dispose();return}
   tex.flipY=false;tex.anisotropy=4
   serviceMap.value=tex;rempart.value=true
   canvas.dataset.service=next;request()
  },undefined,()=>{if(next===selected)selected=''})
 }
 return {select,serviceMap,rempart}
}

export const historyGLSL=`
    float bare=0.,dirt=0.,hot=0.,polished=0.,satin=0.;
    float press=0.;
    if(rempart){
     vec3 dxB=dFdx(bindPos),dyB=dFdy(bindPos);
     vec3 weights=abs(cross(dxB,dyB));
     weights=pow(weights/max(1.e-14,max(weights.x,max(weights.y,weights.z))),vec3(4.));
     weights/=max(.001,dot(weights,vec3(1.)));
     vec3 q=bindPos*16.;
     float aa=clamp(7.5*max(length(dxB),length(dyB)),.005,.35);
     vec3 plates=sheet(q.xy,aa)*weights.z+sheet(q.xz,aa)*weights.y+sheet(q.yz,aa)*weights.x;
     float detail=(1.-smoothstep(.05,.25,aa))*(1.-step(.5,finish.z));
     vec3 history=plateUV.x<0.?vec3(.5,0.,0.):texture2D(serviceMap,plateUV).rgb;
     vec3 at=vec3(bindPos.x,abs(bindPos.y),bindPos.z);
     float steel=step(.51,finish.y);
     float enamel=1.-steel;
     float engine=(1.-smoothstep(.20,.29,length(at.yz-vec2(.69,0.))))*(1.-smoothstep(-1.48,-.93,at.x));
     if(nacre)engine=(1.-smoothstep(-1.6,-.85,at.x))*smoothstep(.15,.43,at.y);
     float barrel=smoothstep(.22,.31,at.z)*smoothstep(.16,.3,at.y)*(1.-smoothstep(.52,.61,at.y));
     float rail=1.-smoothstep(.018,.056,abs(at.y-(.50-.29*(at.x+.44)))+abs(abs(at.z)-.081));
     rail*=smoothstep(-.97,-.83,at.x)*(1.-smoothstep(-.14,.12,at.x));
     if(nacre){barrel=0.;rail=0.;history.gb*=.69;}
     satin=history.r-.50;
     float lip=smoothstep(.03,.24,etch);
     float joint=smoothstep(.045,.27,-etch);
     float rubbed=smoothstep(.28,.92,history.b+lip*.58);
     float chip=smoothstep(.53,.87,history.b+.54*satin+.24*condition+.15*lip);
     dirt=clamp(history.g*.71+joint*.58+.16*barrel-.22*satin,0.,1.);
     hot=engine*(.81+.32*satin);
     polished=clamp(rail+rubbed*.54+lip*.34,0.,1.);
     bare=clamp(chip*(.63+.29*condition)+polished*.29,0.,1.);
     // Heat cycling around the nozzle jackets and powder traces at the breeches.
     float band=smoothstep(-1.63,-1.23,at.x+.09*satin);
     vec3 oxide=mix(vec3(.39,.51,.76),vec3(.99,.52,.24),band);
     vec3 base=diffuseColor.rgb;
     base*=mix(vec3(.61,.67,.73),vec3(.96,.88,.76),enamel);
     base*=1.+.66*satin+.065*grain+.95*etch;
     base=mix(base,vec3(.32,.33,.32),bare*(.88-.23*steel));
     base*=mix(vec3(1.),oxide,hot);
     base*=1.-.52*hot-.32*barrel-.14*condition;
     base*=mix(vec3(1.),vec3(.28,.21,.17),dirt*.91);
     // Fine circumferential turning on barrels, brass gland bands and a dark muzzle.
     float sleeves=barrel*smoothstep(.413,.455,at.x)*(1.-smoothstep(.77,.8,at.x));
     float lathe=sin(at.x*507.)*(1.-smoothstep(.4,2.,fwidth(at.x*507.)));
     float banding=1.-smoothstep(.004,.011,abs(at.x-.512));
     base*=1.+detail*plates.r+sleeves*(.23*lathe-.4*smoothstep(.70,.77,at.x));
     base=mix(base,vec3(.34,.195,.068),sleeves*banding);
     polished=clamp(polished+detail*plates.b+.32*sleeves,0.,1.);
     press=detail*(plates.g+.055*satin+.045*lathe*sleeves);
     if(finish.z<.5)diffuseColor.rgb=max(base,vec3(.002));
    }`

// Variable sheet lengths, recessed joints, countersunk fasteners and service tabs.
// All distances use the bind pose, including when a battery traverses.
export const sheetGLSL=`
 varying vec3 bindPos;
 float serialHash(vec2 p){
   vec3 v=fract(p.xyx*vec3(.1071,.11369,.13787));
   v+=dot(v,v.yzx+19.19);
   return fract((v.x+v.y)*v.z);
 }
 vec3 sheet(vec2 q,float aa){
   float row=floor(q.y);
   float seed=serialHash(vec2(row,2.1));
   float width=1.35+seed*1.7;
   float x=q.x/width+seed*9.;
   vec2 d=min(fract(vec2(x,q.y)),1.-fract(vec2(x,q.y)))*vec2(width,1.);
   float batch=serialHash(vec2(floor(x),row));
   float edge=min(d.x,d.y);
   float joint=1.-smoothstep(.004,.016+aa,edge);
   float rim=1.-smoothstep(.007,.017+aa,abs(edge-.029));
   float bolt=1.-smoothstep(.012,.025+aa,length(d-vec2(.085,.075)));
   float tab=step(.73,batch)*(1.-smoothstep(.0,aa+.006,max(d.x-.24,abs(d.y-.21)-.032)));
   return vec3(.27*(batch-.5)+.07*rim-.39*joint-.46*bolt-.26*tab,
               .085*rim-.23*joint-.27*bolt-.13*tab,rim*.34+bolt*.41+tab*.2);
 }
`
