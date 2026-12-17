// The ledger stores completed sectors only. Abandoning a sortie never costs a sector.
export const sectors7=['Opale','Givre','Braise','Aurore','Couronne']
export const skies7=['duel','ice','nebula','giant','binary']
export const orders=['Chevron','Écran','Dispersion']
export const rank=n=>['Enseigne','Capitaine','Commandant','Amiral'][n>=5?3:n>=3?2:n>=1?1:0]
export function ledger(storage){
 let n=0
 try{n=Number(storage.getItem('sillage-front-1'))}catch{}
 return Number.isInteger(n)&&n>=0&&n<=5?n:0
}
export function complete(storage,stage,won){
 const n=ledger(storage)
 if(won&&stage===n&&n<5){
  try{storage.setItem('sillage-front-1',String(n+1))}catch{return false}
 }
 return true
}
export function front(state,stage,event){
 const p=state.player
 const defenders=[],invaders=[state.bot]
 const f={stage,defenders,invaders,order:0,wave:1,total:2+Math.floor(stage/2),timer:0,
  reserve:1+Number(stage>=3),kits:1+Number(stage>=1),repair:0,won:false}
 state.front=f
 Object.assign(p,{side:1,shield:1})
 Object.assign(state.bot,{side:-1,cd:2})
 function spawn(side,i){
  const list=side===1?defenders:invaders
  const heavy=side<0&&f.wave===f.total&&i===0
  const hp=heavy?4+stage:side>0?4:2+Math.floor(stage/3)
  const ship={side,x:-side*11,y:(i%2?1:-1)*(2+Math.floor(i/2)*3),vx:0,vy:0,
   a:side>0?0:Math.PI,hp,maxHp:hp,guard:0,flash:0,cd:.75+i*.43,charge:1,
   size:heavy?1.18:.72,drive:heavy?.65:1,span:.4,heavy}
  // Find an open entry lane, including when a second reinforcement is called immediately.
  for(let k=0;k<32;k++){
   if(![p,...defenders,...invaders,...state.rocks].some(o=>Math.hypot(o.x-ship.x,o.y-ship.y)<(o.r||o.size*1.7)+1.55))break
   ship.x=-side*(9+3*Math.floor(k/8));ship.y=(k%8-3.5)*3.6
  }
  list.push(ship)
  event('launch',ship)
 }
 spawn(1,0);spawn(1,1)
 for(let i=0;i<1+stage;i++)spawn(-1,i)
 f.call=()=>{
  if(!f.reserve)return
  f.reserve--
  for(let i=0;i<2;i++)spawn(1,defenders.length)
 }
 f.mend=()=>{
  if(f.kits&&!f.repair&&p.hp&&(p.fault||p.hp<p.maxHp)){f.kits--;f.repair=3}
 }
 f.tick=(dt,move)=>{
  if(f.repair){
   f.repair=Math.max(0,f.repair-dt)
   if(!f.repair){p.hp=Math.min(p.maxHp,p.hp+2);p.fault=null;event('dock',p)}
  }
  for(const list of [defenders,invaders]){
   for(let i=list.length-1;i>=0;i--)if(!list[i].hp)list.splice(i,1)
  }
  if(!invaders.length){
   if(f.wave===f.total){f.won=true;return}
   if(!f.timer)f.timer=3
   f.timer=Math.max(0,f.timer-dt)
   if(!f.timer){
    f.wave++
    for(let i=0;i<2+stage+(f.wave===f.total?1:0);i++)spawn(-1,i)
   }
  }
  const range=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  const nearest=(a,list)=>list.reduce((v,b)=>range(a,b)<range(a,v)?b:v)
  if(invaders.length)state.bot=nearest(p,invaders)
  const allies=[p,...defenders]
  for(const list of [defenders,invaders])list.forEach((s,i)=>{
   const ally=s.side>0
   const target=ally?(invaders.length?nearest(s,invaders):p):nearest(s,allies)
   const d=range(target,s),lead=d/(ally?19:15)
   const a=Math.atan2(target.y-s.y+lead*target.vy,target.x-s.x+lead*target.vx)
   const sign=i%2?1:-1,row=1+Math.floor(i/2)
   let x=target.x-9*Math.cos(a)-sign*3*Math.sin(a),y=target.y-9*Math.sin(a)+sign*3*Math.cos(a)
   if(ally&&(f.order!==2||target===p)){
    const u=f.order===1?3:-row*3.4,v=sign*row*(f.order===1?4.6:3.7)
    x=p.x+u*Math.cos(p.a)-v*Math.sin(p.a)
    y=p.y+u*Math.sin(p.a)+v*Math.cos(p.a)
   }
   for(const other of [p,...defenders,...invaders]){
    if(other===s)continue
    const d=range(s,other)||.01
    if(d<4){
     x+=(s.x-other.x)*(4-d)*2/d
     y+=(s.y-other.y)*(4-d)*2/d
    }
   }
   move(s,target,(x-s.x)*.18-s.vx*.24,(y-s.y)*.18-s.vy*.24,target!==p||!ally,false,a,dt)
  })
 }
 return f
}

// Integrate light through five slices of dust. Static world samples are reused
// between updates, independent of the canvas pixel ratio.
export function haze(){
 const surface=document.createElement('canvas'),n=112
 surface.width=surface.height=n
 const ctx=surface.getContext('2d'),pixels=ctx.createImageData(n,n)
 let last=-1,previous
 return (target,state,X,Y,scale,still)=>{
  if(previous!==state||state.time-last>.125){
   previous=state;last=state.time
   const t=still?0:last*.21
   const shadow=new Float32Array(n*n)
   for(const o of state.rocks){
    if(o.r<.7)continue
    for(let i=0;i<n;i++){
     const d=o.x-(i*64/n-32)
     if(d<0||d>19)continue
     const cy=(32+o.y+d*.5)*n/64,r=(o.r+.08*d)*n/64
     for(let j=Math.max(0,Math.floor(cy-r));j<=Math.min(n-1,cy+r);j++){
      const k=j*n+i
      shadow[k]=Math.max(shadow[k],(1-d/19)*Math.max(0,1-((j-cy)/r)**2))
     }
    }
   }
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=j*n+i,s=shadow[k]
    let light=0
    for(let z=0;z<5;z++){
     const cloud=Math.sin(.14*i+.08*j+t+.52*z)+Math.cos(.17*j-t+Math.sin(.19*i+.7*z))
     light+=Math.max(0,cloud+.32)*(1-s*(1-z*.09))
    }
    const a=light*6,b=s*104
    pixels.data[4*k]=58*a/(1+a+b)
    pixels.data[4*k+1]=149*a/(1+a+b)
    pixels.data[4*k+2]=185*a/(1+a+b)
    pixels.data[4*k+3]=a+b
   }
   ctx.putImageData(pixels,0,0)
  }
  target.drawImage(surface,X(-32),Y(-32),64*scale,64*scale*.84)
 }
}
