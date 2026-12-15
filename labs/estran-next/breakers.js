'use strict'
// A short transverse ribbon bends over the front of a breaking cell.
// Allocate once, including the foam clumps at the lip.
const rollers=(()=>{
 const cap=384,profile=[[-1,0],[-.32,.67],[.29,1],[.87,.94],[1.13,.63],[.99,.36]]
 const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(cap*36),3)
 const colors=[],index=[]
 for(let j=0;j<cap;j++)for(let k=0;k<6;k++){
  const n=j*12+k*2
  if(k)index.push(n-2,n-1,n,n,n-1,n+1)
  const c=new T.Color([0x288e98,0x55c5bf,0xb3efdd,0xfafff7,0xdfffff,0x77c8cb][k])
  colors.push(c.r,c.g,c.b,c.r,c.g,c.b)
 }
 g.setAttribute('position',pos);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(index)
 const lip=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.76,depthWrite:false}))
 const foam=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({color:0xf3fffb}),cap*2)
 const m=new T.Matrix4()
 lip.frustumCulled=foam.frustumCulled=false;lip.renderOrder=water.renderOrder+1
 scene.add(lip,foam)
 let count=0,limit=0
 function reset(){
  count=0;foam.count=0;lip.visible=foam.visible=false
  limit=graphics.eco||graphics.level<1?0:[0,54,164,cap][graphics.level]
 }
 function add(i,x,z,h,u,v,speed,spill){
  if(count>=limit||spill<.34||speed<.009||h>.85||sea.blocked[i])return
  const dx=u/speed,dz=v/speed,y=heights[i]+h+.008,amp=spill*Math.min(.165,.049+.49*h)
  let n=count++*12
  for(const [a,b] of profile)for(const side of [-.058,.058]){
   pos.setXYZ(n++,x+dx*a*amp+side*dz,y+b*amp,z+dz*a*amp-side*dx)
  }
  for(const side of [-.032,.032]){
   const r=(.15+.13*Math.abs(Math.sin(i*37+side*71)))*amp
   m.makeScale(.033+r,r,.033+r).setPosition(x+dx*.84*amp+side*dz,y+.95*amp,z+dz*.84*amp-side*dx)
   foam.setMatrixAt(foam.count++,m)
  }
 }
 function end(){
  if(!count)return
  g.setDrawRange(0,count*30);pos.needsUpdate=foam.instanceMatrix.needsUpdate=true
  lip.visible=foam.visible=true
 }
 reset()
 return {add,reset,end,get count(){return count}}
})()
