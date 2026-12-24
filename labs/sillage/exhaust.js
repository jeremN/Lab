const needle={reach:2.8,spread:.063,color:'#60dfff',wake:.84}
const torch={reach:1.75,spread:.19,color:'#559dff',wake:.48}
const furnace={reach:1.38,spread:.26,color:'#ffa063',wake:.32}
export function engine(kind){
 if(kind==='vesper')return {...needle,color:'#a48cff'}
 if(kind==='palan')return {...furnace,color:'#51c4ff'}
 if(['mante','kite','corvette','courier','destroyer','survey'].includes(kind))return needle
 if(['hauler','supply','tanker','cistern','miner','salvager'].includes(kind))return furnace
 return torch
}
// Each sample starts at the actual bell, then expands and drifts independently.
export function wake(ctx,p,span,profile,time,X,Y,scale,gain){
 const samples=p.wake??=[]
 while(samples.length&&time-samples[0].time>profile.wake)samples.shift()
 if(gain>.02&&(!samples.length||time-samples.at(-1).time>.034)){
   const c=Math.cos(p.a),s=Math.sin(p.a)
   samples.push({x:p.x,y:p.y,c,s,time,gain})
 }
 ctx.save()
 ctx.globalCompositeOperation='lighter'
 for(const side of span===0?[1]:[-1,1]){
   let last
   for(const a of samples){
     const t=(time-a.time)/profile.wake
     const offset=1.68+profile.reach*a.gain*t*1.6
     const x=X(a.x-p.size*(offset*a.c+side*span*a.s))
     const y=Y(a.y-p.size*(offset*a.s-side*span*a.c))
     if(last&&a.time-last.time<.12){
       ctx.globalAlpha=.52*a.gain*(1-t)**2
       ctx.lineWidth=Math.max(1,scale*p.size*(.09+t*profile.spread*4))
       ctx.strokeStyle=profile.color
       ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(x,y);ctx.stroke()
     }
     last={x,y,time:a.time}
   }
 }
 ctx.restore()
}

// Additive shells along the exhaust axis, depth-tested against the hull.
export function testJets(T,body){
 const geometry=new T.CylinderGeometry(.24,.065,1,18,1,true)
 geometry.translate(0,.5,0);geometry.rotateZ(Math.PI/2)
 const mat=new T.ShaderMaterial({
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
   uniforms:{tint:{value:new T.Color()},phase:{value:0}},
   vertexShader:`varying vec2 tex;void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 tex;uniform vec3 tint;uniform float phase;
    void main(){float t=tex.y;float wave=.76+.24*cos(32.*t-phase);
    gl_FragColor=vec4(mix(vec3(.85,.98,1.),tint,smoothstep(.0,.32,t)),wave*pow(1.-t,2.)*.67);}`
 })
 const jets=[]
 for(const side of [-1,1])for(const core of [true,false]){
   const jet=new T.Mesh(geometry,mat)
   body.add(jet);jets.push({jet,side,core})
 }
 return (kind,span,t,power,angle=0)=>{
   const profile=engine(kind)
   mat.uniforms.tint.value.set(profile.color)
   mat.uniforms.phase.value=t*19
   for(const {jet,side,core} of jets){
     jet.visible=power>.01&&(span!==0||side<0)
     if(!jet.visible)continue
     jet.rotation.z=angle
     jet.position.set(-1.19-.44*Math.cos(angle),span*side-.44*Math.sin(angle),0)
     const width=core?.38:1+profile.spread*5
     jet.scale.set(profile.reach*power*(core?.64:1.12),width,width)
   }
 }
}
