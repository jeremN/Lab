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
   if(!f.repair){p.hp=Math.min(p.maxHp,p.hp+2);p.fault=null;p.leak=0;p.cells=null;p.burns=[];event('dock',p)}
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

// Tileable turbulence, sampled in world space so the haze stays put when zooming.
export function turbulence(){
 const map=new Float32Array(256*256)
 let seed=31577
 for(let size=8;size<=256;size*=2){
  const grid=new Float32Array(size*size)
  for(let i=0;i<grid.length;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   grid[i]=seed/4294967296-.5
  }
  const weight=(8/size)**.68
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){
   const u=i*size/256,v=j*size/256,x=Math.floor(u),y=Math.floor(v)
   const a=x,b=(x+1)%size,c=y*size,d=((y+1)%size)*size
   const fx=(u-x)**2*(3-2*(u-x)),fy=(v-y)**2*(3-2*(v-y))
   map[j*256+i]+=weight*((grid[c+a]*(1-fx)+grid[c+b]*fx)*(1-fy)+(grid[d+a]*(1-fx)+grid[d+b]*fx)*fy)
  }
 }
 return map
}
export function haze(){
 const surface=document.createElement('canvas'),ctx=surface.getContext('2d')
 const field=turbulence(),density=new Float32Array(field.length)
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const i=y*256+x
  density[i]=Math.max(0,.29+field[i]+.32*field[((2*y+52)&255)*256+((2*x+31)&255)])
 }
 function sample(x,y){
  const u=x|0,v=y|0,a=u&255,b=(u+1)&255,c=(v&255)*256,d=((v+1)&255)*256
  const fx=x-u,fy=y-v
  return (density[c+a]*(1-fx)+density[c+b]*fx)*(1-fy)+(density[d+a]*(1-fx)+density[d+b]*fx)*fy
 }
 let stamp=-1,last=-1,n=0,pixels,shadow,warm,cold
 function illuminate(array,o,r,energy){
  const x=(o.x+32)*n/64,y=(o.y+32)*n/64,radius=r*n/64
  for(let j=Math.max(0,Math.floor(y-radius));j<Math.min(n,y+radius);j++)
   for(let i=Math.max(0,Math.floor(x-radius));i<Math.min(n,x+radius);i++){
    const d=((i-x)**2+(j-y)**2)/(radius*radius)
    if(d<1)array[j*n+i]+=energy*(1-d)**3
   }
 }
 return (target,state,X,Y,scale,still,quality,flashes)=>{
  const high=quality>.93,low=quality<.76
  const side=low?88:high?224:144,layers=low?3:high?8:5
  if(n!==side){
   n=surface.width=surface.height=side
   pixels=ctx.createImageData(n,n)
   shadow=new Float32Array(n*n);warm=new Float32Array(n*n);cold=new Float32Array(n*n)
   last=-1
  }
  const now=state.time
  if(last<0||now<last||now-last>(low?.18:high?.065:.095)||(!low&&stamp!==flashes.length)){
   stamp=flashes.length;last=now
   const t=still?0:now*1.35
   shadow.fill(0);warm.fill(0);cold.fill(0)
   for(const o of state.rocks){
    if(o.r<.52)continue
    for(let i=0;i<n;i++){
     const d=o.x-(i*64/n-32)
     if(d<0||d>23)continue
     const cy=(32+o.y+d*.5)*n/64,r=(o.r+.059*d)*n/64
     for(let j=Math.max(0,Math.floor(cy-r));j<=Math.min(n-1,cy+r);j++){
      const k=j*n+i
      shadow[k]=Math.max(shadow[k],(1-d/23)*Math.min(1,2*(1-((j-cy)/r)**2)))
     }
    }
   }
   for(const b of flashes)illuminate(warm,b,2*b.r,(1-b.age/.85)**2*2.7)
   if(!low){
    for(const b of state.pulses)illuminate(b.owner===state.player||b.owner.side===1?cold:warm,b,2.1,.5)
    const p=state.player
    if(p.thrust)illuminate(cold,{x:p.x-2*Math.cos(p.a),y:p.y-2*Math.sin(p.a)},3,p.thrust)
   }
   const red=state.front?.stage===4
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=j*n+i,s=shadow[k],x=i*256/n,y=j*256/n
    let beam=0,opacity=0
    for(let z=0;z<layers;z++){
     const h=z*7/layers
     const mass=sample(x+t+h*2,y+t*.36+h*1.9)*1.12/layers
     const scattered=mass*(1-opacity)
     beam+=scattered*(1-s*(1-h*.047))
     opacity+=scattered
    }
    const a=opacity*136+s*73,b=beam*136/(a+1)
    const f=warm[k]*opacity,g=cold[k]*opacity
    pixels.data[4*k]=(red?168:80)*b+270*f+61*g
    pixels.data[4*k+1]=(red?97:172)*b+121*f+194*g
    pixels.data[4*k+2]=(red?118:204)*b+40*f+261*g
    pixels.data[4*k+3]=a+60*(f+g)
   }
   ctx.putImageData(pixels,0,0)
  }
  target.drawImage(surface,X(-32),Y(-32),64*scale,64*scale*.84)
 }
}
