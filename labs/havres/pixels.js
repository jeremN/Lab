'use strict'
// Project the hull in chart coordinates. Sails and rigging stay upright
// while the heading changes, with a second view of the leeward side.
function pixelVessel(o){
 const own=o===p,n=own?['sloop','brig','galleon'].indexOf(rig)+1:o.kind+1
 const a=o.a,dx=cos(a),dy=sin(a),x=round(o.x),y=round(o.y-wave(o.x,o.y)*3)
 const enemy=!own&&!o.ally&&o.base
 const col=own?['#fff3c8','#fcb53e','#54f6ea','#ee74b9'][trip.log.fabric]:enemy?'#ff5361':o.ally?'#44ffda':'#ffc54d'
 const shadow=enemy?'#88274b':own?'#b76931':'#1c6982'
 const ink='#291e33',radius=4+n,half=8+n*3
 const wear=own?fleet.battle.wear:o.hp?1-o.hp/o.maxHp:o===fleet.battle.target?fleet.battle.damage:0
 const line=(u,v,b,d,tint)=>{
  const l=max(1,Math.ceil(hypot(b-u,d-v)))
  for(let j=0;j<=l;j++)rect(tint,u+(b-u)*j/l,v+(d-v)*j/l,1,1)
 }
 ctx.save();ctx.translate(x,y)
 if(!own)for(let j=0;j<20;j++)for(const side of [-1,1]){
  const d=half+j*1.6,s=side*(radius*.6+j*.4+sin(j+t*4))
  ctx.globalAlpha=.55-j*.025;rect(col,-d*dx-s*dy,-d*dy+s*dx,3,2)
 }
 ctx.globalAlpha=1
 if(fleet.battle.target===o){
  ctx.strokeStyle='#ffae52';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,0,half+5,half*.74,0,0,Math.PI*2);ctx.stroke()
 }
 ctx.save();ctx.rotate(a)
 for(let i=-half;i<=half;i++){
  const r=min(radius,(half-i)*.85+1,(half+i)*.55+radius*.55)
  rect('#09436899',i+1,3-r,1,2*r)
  rect(ink,i,-r,1,2*r)
  rect(own?['#995237','#493242','#e7ac63'][trip.log.timber]:'#7a3b2a',i,-r+1,1,2*r-2)
  rect(i%3?'#da9759':'#b37140',i,-r+2,1,max(1,2*r-5))
  rect('#fcd798',i,r-2,1,1)
  if(i%4===0)for(const side of [-1,1])rect(ink,i,side*(r-1),2,own&&trip.log.deck===1?4:2)
  if(i>half-5)for(const side of [-1,1])rect('#ddffff',i,side*(r+1),1,1)
 }
 ctx.restore()
 for(let j=0;j<n;j++){
  const off=(j-(n-1)/2)*10,u=round(dx*off),v=round(dy*off)
  if(o.lost?.[own&&n<3?j+1:j]!=null){line(u,v,u,v-4,ink);continue}
  const h=(j===0?21:15)+n*2,w=(j===0?5:3)+n
  line(u,v,u,v-h,ink);line(u+1,v,u+1,v-h,'#b6773a')
  line(u,v-h+2,dx*half,dy*half,'#4b3546')
  const rows=own&&(!full||p.disabled>t)?10:h-7
  for(let k=0;k<rows;k++){
   const shift=round((sin(k/rows*Math.PI)*2+sin(t*3+j)*.5)*cos(own?trim:a)),r=w-Math.abs(k/rows-.5)*3
   const left=u-r+shift,top=v-h+4+k
   if(k>3&&wear>.36&&(k+j)%5===0)continue
   rect(ink,left,top,r*2+1,1)
   if(!k||k===rows-1)continue
   rect(shadow,left+1,top,r*2-2,1)
   rect(col,left+2,top,r*1.45,1)
   if(k%6===0)rect('#5a313d55',left+1,top,r*2-2,1)
   rect('#ffffff98',left+3,top,1,1)
   if(k===floor(rows*.5))rect('#5d3241',u+shift-1,top,4,1)
  }
  for(let l=0;l<7;l++)rect(l<5?col:'#ffcc54',u-l,v-h+sin(t*5+l*.5),1,3)
 }
 for(const side of [-1,1])rect('#ffdf80',-half*dx+side*dy*4,-half*dy-side*dx*4-2,2,2)
 if(own&&trip.log.deck===2)for(const s of [-1,1])rect('#f84553',s*6,-4,2,3)
 if(o.hp!=null){
  rect(ink,-11,-30,22,3);rect(col,-10,-29,round(20*max(0,o.hp)/o.maxHp),1)
 }
 ctx.restore()
}
function seaPixels(w,h){
 const r=seaRisk
 if(r.whirl>0){
  for(let j=0;j<280;j++){
   const d=3+j*.19,a=t*1.4+j*.071
   for(let i=0;i<3;i++){
    const u=a+i*2.094
    rect(j%4?'#d8ffff99':'#19366a88',r.wx+d*cos(u),r.wy+d*sin(u),1,1)
   }
  }
 }
 if(r.age<13)for(let i=-w-h;i<=w+h;i++){
  const s=(r.age-6)*38+sin(i*.18)*2
  rect(i%3?'#c3ffffcc':'#ffffff',r.x+r.dx*s-i*r.dy,r.y+r.dy*s+i*r.dx,3,3)
 }
}
function pixelHarbour(g,hp,banner){
 const x=round(g.x),y=round(g.y)
 const stone='#534151',dark='#302539',wood='#895034',sand='#f8c074'
 rect('#132e4388',x-6,y-2,18,6)
 if(hp<.1){
  for(let i=0;i<8;i++)rect(i%2?stone:wood,x-8+2*i,y-i%4,3,3)
  return
 }
 const lift=round(hp*9)
 rect(dark,x-8,y-lift-2,16,lift+5)
 rect(g.fort?'#9c7d67':'#e69950',x-7,y-lift-1,14,lift+3)
 for(let j=0;j<lift;j+=3)rect(g.fort?'#6a5860':wood,x-7,y-j,14,1)
 if(g.fort){
  rect(stone,x-7,y-lift-3,14,5)
  for(let i=-7;i<=6;i+=4)rect(sand,x+i,y-lift-5,3,4)
  for(let i=0;i<9;i++)rect(dark,x-1+cos(g.a)*i,y-lift+sin(g.a)*i,3,2)
 }else{
  for(const s of [-1,1]){
   rect(wood,x+s*6,y-lift,1,lift+2)
   rect(dark,x+s*4-1,y-lift+1,3,4);rect('#ffef91',x+s*4,y-lift+1,1,3)
  }
  rect(dark,x-1,y-3,3,6)
  for(let j=0;j<7;j++){
   rect(j%2?'#a23c33':'#d95732',x-9+j,y-lift-j,18-2*j,2)
   rect('#f69948',x-9+j,y-lift-j,2,1)
  }
  rect('#ffe398',x-4,y-lift-7,8,1)
  if(g.name==='Capitainerie'){
   rect(wood,x,y-lift-16,1,11)
   rect(['#4df5e8','#ffad31','#c991ff'][banner],x+1,y-lift-16,7,4)
  }
 }
}
