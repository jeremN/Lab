// Vertex heights are derived, never serialized. Keep banks, tracks and bridges level.
const grids=new WeakMap()
const W=64,H=44
export function heights(s){
 if(grids.has(s))return grids.get(s)
 const grid=new Float32Array((W+1)*(H+1))
 const wet=new Float32Array(grid.length).fill(10)
 for(let i=0;i<s.tiles.length;i++)if(['water','bridge'].includes(s.tiles[i])){
  const cx=i%W,cy=i/W|0
  for(let y=Math.max(0,cy-4);y<=Math.min(H,cy+5);y++)
   for(let x=Math.max(0,cx-4);x<=Math.min(W,cx+5);x++){
    const j=y*(W+1)+x
    wet[j]=Math.min(wet[j],Math.max(0,Math.abs(cx+.5-x)-.5,Math.abs(cy+.5-y)-.5))
   }
 }
 for(let y=0;y<=H;y++)for(let x=0;x<=W;x++){
  const i=y*(W+1)+x
  for(const t of s.towns){
   const center=t.x<32?Math.min(21,t.x):Math.max(43,t.x)
   const r=Math.hypot((x-center)*1.12,y-t.y)
   const level=Math.max(0,Math.min(1,(8-r)/4,wet[i]/4))
   grid[i]=Math.max(grid[i],level*(s.id===1?1.65:s.id===2?.62:1.28))
  }
 }
 grids.set(s,grid)
 return grid
}
export function altitude(s,x,y){
 if(x<0||x>=W||y<0||y>=H)return 0
 const h=heights(s),k=(y|0)*(W+1)+(x|0),a=x%1,b=y%1
 return a<=b?h[k]*(1-b)+h[k+W+1]*(b-a)+h[k+W+2]*a:
  h[k]*(1-a)+h[k+1]*(a-b)+h[k+W+2]*b
}
export function dam(s){
 if(s.id!==0&&s.id!==3)return
 const y=s.lanes[0],x=32
 if(s.tiles[y*W+x]==='bridge')return {x:x+.5,y:y+.5}
}
export const trainY=(time,j=0)=>(time*1.35-j*1.65+50)%50
export function convoy(s,dt){
 for(const t of s.towns){
  if(t.owner<0)continue
  if(Math.floor((s.time*1.35-t.y)/50)>Math.floor(((s.time-dt)*1.35-t.y)/50)){
   s.money[t.owner]+=60;t.delivery=s.time
  }
 }
}
export function blast(s,x,y,r){
 const i=Math.floor(x)+W*Math.floor(y)
 if(x<0||y<0||x>=W||y>=H||['water','bridge'].includes(s.tiles[i]))return
 const marks=s.craters??=[]
 marks.push({x,y,r:Math.min(1.45,r*.44)})
 if(marks.length>64)marks.shift()
 for(let j=0;j<s.tiles.length;j++){
  if(s.tiles[j]!=='wood'||Math.hypot(j%W+.5-x,(j/W|0)+.5-y)>r*.75)continue
  ignite(s,j)
 }
}
function ignite(s,i){
 const fires=s.fires??=[]
 if(fires.length<36&&!fires.some(f=>f.i===i))fires.push({i,age:0})
}
export function burn(s,dt){
 if(!s.fires?.length)return
 const fires=s.fires
 for(let k=fires.length-1;k>=0;k--){
  const f=fires[k],i=f.i
  // An engineer on the perimeter contains the fire before it jumps.
  const contained=s.units.some(u=>u.type==='engineer'&&u.hp>0&&!u.cargoOf&&Math.hypot(u.x-i%W-.5,u.y-(i/W|0)-.5)<2.6)
  if(contained){
   f.age-=dt*1.5
   if(f.age<=0){fires.splice(k,1);continue}
  }else f.age+=dt
  for(const u of s.units)if(!flying(u)&&!u.cargoOf&&Math.hypot(u.x-i%W-.5,u.y-(i/W|0)-.5)<1.1)u.hp-=dt*7
  if(!contained&&f.age>=2&&f.age-dt<2){
   for(const j of [i-1,i+1,i-W,i+W])if(Math.abs(i%W-j%W)<=1&&s.tiles[j]==='wood')ignite(s,j)
  }
  if(f.age>=6){
   s.tiles[i]='grass';(s.ash??=[]).push(i);fires.splice(k,1)
  }
 }
}
export function douse(s,x,y){
 const here=(s.fires||[]).filter(f=>Math.hypot(f.i%W+.5-x,(f.i/W|0)+.5-y)<3.5)
 if(!here.length)return 'Vise un foyer orange'
 if(s.money[s.team]<25)return 'Il faut 25 crédits'
 s.money[s.team]-=25
 s.fires=s.fires.filter(f=>!here.includes(f))
}
export const flying=u=>u.type==='scout'||u.type==='air'||u.type==='zeppelin'
