import {climate} from './millennia.js'
import {transport} from './currents.js'
import {tectonics,wild} from './biosphere.js'
import {runoff} from './watershed.js'
import {coast} from './freight.js'
import {orbit} from './science.js?v=240'
import {atlas} from './atlas.js?v=240'
import {populate,develop} from './peuples.js?v=240'
const {sin,cos,PI,round,floor,max,min}=Math
const W=96,H=48,N=W*H
const clip=x=>max(0,min(1,x))
const cache=new WeakMap()
function relief(w){
 if(cache.has(w))return cache.get(w)
 const phase=w.origin*.713,heights=new Float32Array(N)
 for(let i=0;i<N;i++){
  const a=2*PI*(i%W)/W,b=PI*((floor(i/W)+.5)/H-.5)
  const x=cos(a)*cos(b),y=sin(b),z=sin(a)*cos(b)
  heights[i]=.46*sin(4*x+phase+sin(5*z))+.33*cos(5*z-3*y+phase)+.22*sin(8*y+5*x+phase)+.13*cos(13*z-11*x)+.07*sin(29*y+21*x)-.1
 }
 for(const [i,z] of Object.entries(w.globe?.tectonics?.levels||{}))heights[i]=z
 cache.set(w,heights)
 return heights
}
export function planet(w){
 const h=relief(w)
 if(!w.globe||w.globe.vapor?.length!==N||w.globe.rain?.length!==N||!Number.isInteger(w.globe.site)||!(h[w.globe.site]>0)){
  const site=h.findIndex((v,i)=>v>0&&v<.35&&floor(i/W)>11&&floor(i/W)<17)
  w.globe={site:site<0?h.findIndex(v=>v>0):site,vapor:Array(N).fill(55),rain:Array.from(h,(v,i)=>round(43-21*v+14*sin(PI*floor(i/W)/H)*cos((i%W)*8*PI/W+sin(i/W*.54))))}
 }
 populate(w.globe,h)
 for(const c of w.globe.cities)if(c.port===undefined)c.port=coast(c.k,h)
 return w.globe
}
function temperature(w,i){return ambient(w,i)+(w.globe?.currents?.offset[i]||0)*.1}
function ambient(w,i){
 const lat=(floor(i/W)+.5)/H-.5
 return 30-58*Math.abs(sin(lat*PI))**2-16*max(0,relief(w)[i])+12*sin(lat*PI)*sin(w.turn*PI/2)+(w.warming||0)-(w.globe?.epoch?.cool||0)+(w.globe?.carbon||0)*.001+([0,-6,0,6][w.globe?.orbit?.event]||0)
}
export function circulate(w){
 const h=relief(w),g=planet(w),next=Array(N)
 orbit(w)
 tectonics(w,h)
 climate(w,h)
 transport(g,h,i=>ambient(w,i))
 for(let y=0;y<H;y++){
  const east=Math.abs(y-H/2)>9&&Math.abs(y-H/2)<20
  for(let x=0;x<W;x++){
   const i=y*W+x,up=y*W+(x+(east?-1:1)+W)%W
   const air=.61*g.vapor[up]+.25*g.vapor[i]+.14*g.vapor[x+W*max(0,min(H-1,y+(w.turn%2?1:-1)))]
   const temp=temperature(w,i)
   const supply=h[i]<0?max(3,14+.46*temp):4
   const wet=min(100,air+supply)
   const lift=max(0,h[i]-max(0,h[up]))
   const rain=wet*min(.86,.14+.65*lift+.15*max(0,sin(x*10*PI/W+y*.46-w.turn*.57)*sin(PI*(y+.5)/H))+.18*clip(-temp/15))
   g.rain[i]=min(100,round(rain*3*([.45,1,1.6,1][g.orbit.event]||1)))
   next[i]=round(wet-rain)
  }
 }
 g.vapor=next
 runoff(w,h,i=>temperature(w,i))
 wild(g,h,i=>temperature(w,i))
 const k=g.site
 return (g.rain[k]-45)*.004+(14-temperature(w,k))*.003
}
export function globalSeason(w){develop(w,relief(w),temperature)}
export function openPlanet(w,save,step){
 atlas(w,planet(w),relief(w),i=>temperature(w,i),save,step)
}
