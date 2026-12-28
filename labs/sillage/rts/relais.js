import {colors,first,zones,radius} from './campagne.mjs'
const T=window.THREE
export function relays(scene){
 const geometry=new T.TorusGeometry(radius,8,6,64)
 const dock=new T.TorusGeometry(100,16,6,16),gem=new T.OctahedronGeometry(66)
 const items=zones.map(()=>{
  const ring=new T.Mesh(geometry,new T.MeshBasicMaterial({transparent:true,opacity:.76,depthWrite:false}))
  const mark=new T.Mesh(gem,new T.MeshBasicMaterial())
  scene.add(ring,mark)
  const kits=['magazine','screen','slip','clinic'].map((name,k)=>{
   const m=new T.Mesh(new T.BoxGeometry(36,24,28),new T.MeshStandardMaterial({color:[0xcf8833,0x498ed1,0x8e9da8,0x56c796][k]}))
   const a=k*Math.PI/2
   m.position.set(Math.cos(a)*100,Math.sin(a)*100,0);m.rotation.z=a
   mark.add(m);return {m,name}
  })
  return {ring,mark,kits}
 })
 return (game,world,eye)=>{
  items.forEach(({ring,mark,kits},i)=>{
   const p=game.front?.posts[i]
   ring.visible=mark.visible=!!p
   if(!p)return
   const b=world[first+i]
   ring.position.set(b.x,-b.y,b.z)
   for(const {m,name} of kits)m.visible=!!(p.station&&p[name])
   mark.geometry=p.station?dock:gem
   mark.position.copy(ring.position)
   mark.visible=eye.distanceTo(mark.position)>250
   mark.rotation.z=game.time*.016
   mark.material.color.set(colors[p.owner]||'#fff3cb')
   ring.material.color.set(colors[p.claim]||colors[p.owner]||'#fff3cb')
  })
 }
}
// Shared overlay for both projections. Numbered pennants match the order strip.
export function flags(ctx,g,world,project,visible=()=>true){
 if(!g.front)return
 ctx.save()
 ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'
 g.front.posts.forEach((s,i)=>{
  const b=world[first+i],p=project(b)
  if(p.out||!visible(b))return
  const side=p.y>innerHeight*.65?-1:b.y<0?-1:1,dy=side*28
  const color=colors[s.owner]||'#ffe4aa'
  ctx.strokeStyle=color;ctx.lineWidth=1.3
  ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x,p.y+dy);ctx.stroke()
  ctx.beginPath();ctx.arc(p.x,p.y+dy,10,0,Math.PI*2);ctx.fillStyle='#061322';ctx.fill();ctx.stroke()
  ctx.fillStyle=color;ctx.fillText(String(i+1),p.x,p.y+dy)
  if(s.station){ctx.fillStyle=color;ctx.fillText("✦",p.x+19,p.y+dy)}
  if(s.progress||s.contested){
   ctx.strokeStyle=s.contested?'#fff':colors[s.claim];ctx.lineWidth=3
   ctx.beginPath();ctx.arc(p.x,p.y+dy,13,-Math.PI/2,Math.PI*(2*(s.contested?1:s.progress/90)-.5));ctx.stroke()
  }
 })
 ctx.restore()
}
