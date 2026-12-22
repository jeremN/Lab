const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
let c=ctx,portrait=false,seed=314
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function oval(x,y,r,h,col){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fill()
}
function stroke(points,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath()
 for(const [x,y] of points)c.lineTo(x,y)
 c.stroke()
}
const field=document.createElement('canvas')
let fieldPortrait,fieldDetail
function landscape(){
 seed=314;fieldPortrait=portrait
 fieldDetail=budget.detail
 const k=fieldDetail+1
 field.width=W*k;field.height=H*k
 c=field.getContext('2d');c.setTransform(k,0,0,k,0,0)
 // Layer seeded noise at several scales into the cached battlefield.
 rect(0,0,W,H,'#778642')
 const noise=document.createElement('canvas'),p=noise.getContext('2d')
 for(const size of [10,23,65,161,404]){
  noise.width=size;noise.height=Math.ceil(size*H/W)
  for(let y=0;y<noise.height;y++)for(let x=0;x<size;x++){
   p.fillStyle=random()<.46?'#243e2d':'#ced076';p.fillRect(x,y,1,1)
  }
  c.globalAlpha=size===10?.41:.23;c.drawImage(noise,0,0,W,H)
 }
 c.globalAlpha=1
 for(let i=0;i<1300;i++){
  const x=random()*W,y=random()*H
  oval(x,y,random()*20,random()*10,random()<.5?'#b4a45823':'#465b3522')
 }
 for(let i=0;i<22000;i++)rect(random()*W,random()*H,random()*3,1,random()<.5?'#eada8645':'#3e522866')
 // Contours and cast shadows on the four shoulders of the valley.
 for(const x of [44,W-44])for(const y of [36,H-36]){
  for(let j=0;j<4;j++){
   const r=102-19*j
   c.beginPath()
   for(let i=0;i<80;i++){
    const a=i*Math.PI/40,d=r*(1+.11*Math.sin(5*a+x)+.05*Math.cos(9*a+y))
    c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d*.68)
   }
   c.closePath()
   c.save()
   c.shadowColor='#18201da8';c.shadowBlur=6*k
   c.shadowOffsetX=(portrait?-2:4)*k;c.shadowOffsetY=4*k
   c.fillStyle='#92a04a61';c.fill()
   c.restore()
   c.strokeStyle='#e7d68769';c.lineWidth=.85;c.stroke()
  }
 }
 for(let y=0;y<H;y++){
  const w=29+4*Math.sin(y*.08)+3*random(),x=320+6*Math.cos(y*.055)
  for(const [r,col] of [[11,'#645846'],[7,'#ad9265'],[4,'#a4c3a3'],[2,'#55958a'],[-4,'#34797a'],[-11,'#215561'],[-17,'#193d4a']])rect(x-w-r,y,2*(w+r),1,col)
 }
 if(fieldDetail>=1){
  // Bake grass clusters and worn stone banks once per orientation.
  const saved=seed
  for(let i=0;i<(fieldDetail===3?3800:1900);i++){
   const x=random()*W,y=random()*H
   if(Math.abs(x-320)<43)continue
   const h=1+random()*3
   oval(x+1,y,2.4,.74,'#21342a55')
   for(let j=-1;j<2;j++)stroke([[x,y],[x+j*1.6,y-h+Math.abs(j)]],j===-1?'#e7d37b99':'#40572ac9',.65)
  }
  for(let i=0;i<320;i++){
   const y=random()*H,side=i%2?1:-1,x=320+6*Math.cos(y*.055)+side*(29+4*Math.sin(y*.08)+random()*10)
   const r=.7+random()*3
   oval(x+1,y+1,r*1.35,r,'#0e242885')
   oval(x,y,r,r*.86,'#575856')
   oval(x-.3,y-.65,r*.93,r*.61,'#989071')
   rect(x-r*.61,y-r*.83,r,.56,'#eedca8')
  }
  seed=saved
 }
 for(const y of bridges){
  const road=[[0,220],[89,220],[212,y],[428,y],[551,220],[640,220]]
  for(const [width,col] of [[30,'#6054396b'],[22,'#977858'],[17,'#b39065'],[3,'#856a4260']])stroke(road,col,width)
  stroke(road,'#29282d',16)
  stroke(road,'#454346',13)
  stroke(road,'#373437',9)
  c.setLineDash([2,4]);stroke(road,'#18192859',10);c.setLineDash([])
  c.setLineDash([6,7]);stroke(road,'#d7ad62',1.25);c.setLineDash([])
  // A recessed watercourse and elevated trestles.
  rect(267,y-7,112,39,'#10162355')
  rect(263,y-12,114,33,'#151c2299')
  for(let i=0;i<19;i++){
   rect(263+i*6,y-14,6,28,'#372e2c')
   rect(263+i*6,y-13,5,26,i%2?'#b47a48':'#98663f')
  }
  if(fieldDetail>=2)for(let x=264;x<375;x+=6){
   rect(x,y-12,.6,24,'#edc786')
   for(const dy of [-9,9]){oval(x+2,y+dy,1,1,ink);rect(x+1.6,y+dy-.6,.8,.8,light)}
  }
  for(const side of [-13,13]){
   rect(261,y+side,118,4,'#292f34')
   rect(261,y+side,118,1,'#ffb95a')
   for(let j=261;j<380;j+=19){
    if(j<370){
     stroke([[j,y+side],[j+9,y+side+(side>0?6:-5)],[j+19,y+side]],ink,2.4)
     stroke([[j,y+side],[j+9,y+side+(side>0?6:-5)],[j+19,y+side]],brass,.85)
    }
    oval(j,y+side,3,3,'#e1ab60');oval(j,y+side,1.35,1.35,metal)
   }
  }
 }
 // Scattered windbreaks beyond the lanes leave the centre open to orders.
 for(let i=0;i<550;i++){
  const x=random()*W,y=random()*H
  if(i>=430){
   if(Math.abs(x-320)<48||Math.abs(x-320)>124||Math.abs(y-220)>56)continue
  }else if(Math.abs(x-320)<48||y>39&&y<399&&x>30&&x<610&&!(Math.abs(y-220)<48&&Math.abs(x-320)<95))continue
  c.save();c.translate(x,y)
  if(portrait)c.rotate(Math.PI/2)
  c.scale(.55+random()*.55,.6+random()*.64)
  oval(9,5,16,6,'#16222659')
  oval(5,2,12,5,'#1826258a')
  if(rendered){
   miniature(i%7===0?6+i%2:3+i%3,40,-9)
   c.restore()
   continue
  }
  rect(-1,-6,3,9,'#36291f')
  if(i%7===0){
   for(let j=0;j<21;j++){
    const dx=random()*14-7,dy=random()*10-15
    oval(dx,dy,4,4,dy>-9?'#733e44':dx>2?'#b65958':'#ffb998')
    rect(dx-2,dy-3,2,1.5,'#ffded1')
   }
  }else for(let j=0;j<4;j++){
   const w=10-1.6*j,y=-3-j*5
   c.fillStyle=['#122f2a','#214e39','#3a6940','#63934a'][j]
   c.beginPath();c.moveTo(0,y-11);c.lineTo(w,y);c.lineTo(1,y+2);c.lineTo(-w,y);c.fill()
   stroke([[-w+1,y],[-1,y-9]],'#adbe6977',1)
   rect(-2,y,2,1,'#bad575')
  }
  c.restore()
 }
 for(let i=0;i<250;i++){
  const x=random()*W,y=random()*H
  if(Math.abs(x-320)<48||bridges.some(b=>Math.abs(y-b)<24))continue
  oval(x,y,2+random()*3,1.6,'#312a2c6e')
  rect(x-1,y-2,3,2,i%2?'#ded0a1':'#889075')
 }
 for(const [x,y] of wells)for(let i=0;i<90;i++){
  const a=random()*6.28,d=random()*30
  const p=x+Math.sin(a)*d,q=y+Math.cos(a)*d*.72
  const r=random()*2.5+.7
  oval(p+1,q+1,r*1.6,r,'#503930')
  rect(p-r,q-r,r*2,r*1.3,i%2?'#e78229':'#c96b1a')
  rect(p-r,q-r,r*1.4,r*.61,'#ffe584')
  rect(p-r,q-r,.8,.8,'#fffada')
 }
 const shade=c.createRadialGradient(320,220,172,320,220,392)
 shade.addColorStop(0,'#00000000');shade.addColorStop(.8,'#11142420');shade.addColorStop(1,'#080e20a1')
 rect(0,0,W,H,shade)
 for(const x of [6,W-6])for(const y of [6,H-6]){
  oval(x,y,5,5,ink);oval(x,y,4,4,brass);oval(x-1,y-1,2.6,2.6,light)
  stroke([[x-2,y+2],[x+2,y-2]],ink,1)
 }
 c=ctx
}
const ink='#282328',brass='#cf8645',light='#ffcf73',metal='#536061'
function boiler(x,y,r,col){
 for(const [offset,scale,tint] of [[2,1.14,ink],[0,1,col],[-2,.78,brass],[-3,.61,ink],[-3,.46,col],[-5,.21,'#fff6b8']])
  oval(x,y+offset,r*scale,r*scale,tint)
 if(budget.detail>=2){
  const sheen=c.createLinearGradient(x-r,y-r,x+r,y+r)
  for(const [t,col] of [[0,'#ffecacb0'],[.32,'#ffffff28'],[.6,'#29143622'],[.89,'#190e27d0'],[1,'#ff981482']])sheen.addColorStop(t,col)
  oval(x,y,r,r,sheen)
  for(let j=0;j<10;j++){
   const a=j*Math.PI/5,u=x+.88*r*Math.cos(a),v=y+.88*r*Math.sin(a)
   oval(u,v,r*.083,r*.083,ink);oval(u-.18,v-.25,r*.053,r*.053,light)
  }
 }
}
function steel(x,y,w,h){
 const g=c.createLinearGradient(x,y,x+w,y)
 for(const [t,col] of [[0,'#1b2832'],[.18,'#73868a'],[.28,'#eeecd6'],[.49,'#829299'],[.84,'#34414e'],[1,'#19212b']])g.addColorStop(t,col)
 rect(x,y,w,h,g)
}
// Bake a small oblique model per team, leaving the moving machinery live.
const factories=new Map()
const atlas=new Image()
let rendered=false
atlas.onload=()=>{
 rendered=atlas.naturalWidth===1536&&atlas.naturalHeight===2688
 factories.clear();fieldDetail=-1
}
atlas.src='miniatures.webp'
function miniature(index,size,y=0){
 c.drawImage(atlas,index%8*192,Math.floor(index/8)*192,192,192,-size/2,y-size/2,size,size)
}
// Preserve continuous aiming between the sixteen baked headings.
function vehicle(type,team,angle,kick,time){
 const step=Math.PI/8,frame=Math.round(angle/step)
 const base=type==='tank'?8:type==='air'?24:40
 c.save()
 c.rotate(angle-frame*step)
 const size=type==='tank'?46:type==='gun'?52:63
 miniature(team*56+base+(frame%16+16)%16,size)
 c.restore()
 c.rotate(angle)
 if(type==='air'){
  for(const s of [-1,1]){
   const y=s*9
   oval(-7,y,1.3,5,'#fff6bb44')
   rect(-7.6,y-5*Math.abs(Math.sin(time*28)),1.3,10*Math.abs(Math.sin(time*28)),light)
  }
 }else if(kick>0){
  for(const y of type==='gun'?[-3,3]:[0]){
   const x=size*.42
   oval(x,y,10*kick,5*kick,'#ff912a88')
   oval(x,y,6*kick,2.4*kick,'#fff5b4')
  }
 }
}
function factory(type,color){
 const key=type+color
 if(factories.has(key))return factories.get(key)
 if(rendered){
  const cell=(color==='#df4936'?56:0)+['hq','mine','gun'].indexOf(type)
  factories.set(key,cell)
  return cell
 }
 const page=document.createElement('canvas'),prev=c
 page.width=page.height=384
 c=page.getContext('2d');c.setTransform(4,0,0,4,192,232)
 function panel(col,...v){
  c.beginPath()
  for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
  c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#1b2029';c.lineWidth=.62;c.stroke()
 }
 function shed(x,y,w,d,h,roof){
  panel('#303744',x+w,y,x+w+d,y-d*.7,x+w+d,y-d*.7-h,x+w,y-h)
  panel('#62666a',x,y,x+w,y,x+w,y-h,x,y-h)
  panel(roof,x,y-h,x+d,y-d*.7-h,x+w+d,y-d*.7-h,x+w,y-h)
  for(let i=1;i<d;i+=4){
   const b=y-h-i*.7
   rect(x+i,b,w,.8,'#fff5ce80')
   rect(x+i,b+.8,w,.6,'#090d1e55')
  }
  rect(x,y-h,w,1.3,light);rect(x,y-2,w,2,ink)
  for(let i=1;i<w-3;i+=4){
   rect(x+i,y-h+2,3,h-5,ink)
   rect(x+i+.35,y-h+3,2.1,h-7,'#eb7027')
   rect(x+i+.45,y-h+3,1.55,2,'#fff6b8')
  }
  for(let j=2;j<d;j+=4)rect(x+w+j,y-h-j*.7+2,1.3,h-4,'#888581')
 }
 function tower(x,y,h,r,glass){
  steel(x-r,y-h,2*r,h)
  if(glass){
   const pane=c.createLinearGradient(x-r,y,x+r,y)
   for(const [t,col] of [[0,'#1d4b68'],[.28,'#ddffff'],[.54,'#78ddff'],[1,'#184572']])pane.addColorStop(t,col)
   rect(x-r+.5,y-h,2*r-1,h-1,pane)
   for(let j=0;j<h;j+=4)rect(x-r,y-j,2*r,.55,'#163043aa')
   rect(x+r*.36,y-h,1,h,ink)
  }
  for(let i=0;i<h;i+=10){
   rect(x-r-1,y-i-2,2*r+2,3,ink)
   rect(x-r-.55,y-i-1.6,2*r+1,1.8,color)
   rect(x-r,y-i-1.6,r*.72,.8,'#ffe9ac')
  }
  oval(x,y-h-2,r+1,2.8,ink)
  oval(x,y-h-3,r,2.4,glass?'#ceffff':color)
  oval(x,y-h-3,r*.63,1.45,glass?'#ffffff':'#352929')
 }
 const main=type==='hq',r=main?25:16
 panel('#242931',-r,16,-r,-7,-r+12,-17,r,-17,r,7,r-11,16)
 for(let i=-r+2;i<r-12;i+=4)rect(i,14,2,1.6,light)
 if(main){
  tower(-13,-7,28,5,false);tower(4,-11,28,5,false)
  for(let i=0;i<3;i++){
   const x=-25+i*12,y=10-i*2
   shed(x,y,12,15,19,i===1?'#96acb2':color)
   panel('#9fabac',x,y-19,x+6,y-24,x+12,y-19)
   panel(color,x+6,y-24,x+21,y-34.5,x+27,y-29.5,x+12,y-19)
   for(let j=1;j<=4;j++)stroke([[x+6+j,y-24+j*.84],[x+21+j,y-34.5+j*.84]],j%2?'#ffffff70':'#11182755',.7)
   steel(x-1,y-18,2,20)
  }
  shed(-17,16,24,7,10,'#46475a')
  tower(15,9,24,6,true);tower(24,3,20,4,true)
  for(const x of [-21,8]){
   stroke([[x,10],[x,19],[x+7,19]],ink,3.8)
   stroke([[x,10],[x,19],[x+7,19]],brass,2)
  }
 }else if(type==='mine'){
  tower(8,-6,20,5,false)
  shed(-17,12,23,11,14,color)
  for(const x of [-13,-3])tower(x,2,16,4,true)
 }else{
  shed(-17,13,23,11,12,color)
  tower(0,4,8,12,false)
  for(const x of [-14,12])tower(x,7,12,3,true)
 }
 c=prev;factories.set(key,page);return page
}
function plant(type,color,time){
 const main=type==='hq'
 const model=factory(type,color)
 if(rendered){
  miniature(model,main?105:type==='mine'?78:68,main?-10:type==='mine'?-6:0)
  if(type==='gun')return
  const stacks=main?[[-14,-49],[-.2,-41]]:[[-10.3,-35]]
  for(const [x,y] of stacks){
   for(let i=0;i<6;i++){
    const f=(time*.52+i/6)%1
    oval(x+f*10+Math.sin(i+time)*2*f,y-f*22,2+f*6,2+f*4,'rgba(239,227,208,'+(.55*(1-f))+')')
   }
  }
  if(main){
   rect(8,-43,1,25,ink)
   for(let i=0;i<16;i++)rect(i+9,-43+Math.sin(time*4-i*.28)*1.6,1.2,8-i*.23,color)
  }else{
   c.save();c.translate(-6,2);c.rotate(time*1.6)
   for(let i=0;i<10;i++){c.rotate(Math.PI/5);rect(-1.3,-9,2.6,4,light)}
   boiler(0,0,6,color);c.restore()
  }
  return
 }
 c.drawImage(model,-48,-58,96,96)
 if(main||type==='mine'){
  for(const [x,y] of main?[[-13,-38],[4,-42]]:[[8,-29]]){
   for(let i=0;i<6;i++){
    const f=(time*.54+i/6+x+20)%1
    oval(x+f*10+Math.sin(i+time)*2*f,y-f*24,2+f*6,2+f*4,'rgba(226,221,202,'+(.48*(1-f))+')')
   }
  }
 }
 if(main){
  rect(-7,-44,1.5,23,ink)
  for(let i=0;i<16;i++)rect(i-6,-44+Math.sin(time*4-i*.28)*1.45,1.2,8-i*.23,color)
  const pulse=.5+.4*Math.sin(time*3)
  oval(15,-18,8+pulse*3,9,'rgba(118,235,255,'+pulse*.29+')')
 }else if(type==='mine'){
  rect(-14,4,23,4,ink);rect(-12+Math.sin(time*3)*4,5,18,2,light)
  c.save();c.translate(8,3);c.rotate(time*1.6)
  for(let i=0;i<10;i++){c.rotate(Math.PI/5);rect(-1.6,-12,3,5,light)}
  boiler(0,0,9,color);c.restore()
 }
}
function drawUnit(u,s,selected,overlay=false){
 const {x,y,type,team}=u,color=team?'#df4936':'#22cabb',a=stats[type]
 c.save();c.translate(x,y)
 if(portrait)c.rotate(Math.PI/2)
 const r=type==='hq'?26:a.speed?14:18
 if(!overlay){
 oval(4,type==='air'?20:6,r+4,r*.65,'#13181670')
 if(type!=='air'){
  for(let j=1;j<=4;j++)oval(j*2.7,j*2.3,r*1.14,r*.73,'#15182129')
 }
 if(selected){
  c.strokeStyle='#bcfff7';c.lineWidth=2;c.beginPath();c.arc(0,0,r+4,0,7);c.stroke()
 }
 if(!a.speed){
  c.save();c.transform(1,0,-.52,.62,9,9)
  rect(-r,-r,2*r,2*r,'#11191e65');c.restore()
  plant(type,color,s.time)
 }
 c.save()
 if(type==='gun')c.translate(0,-8)
 const heading=u.angle+(portrait?-Math.PI/2:0)
 if(rendered){
  if(type==='gun'||a.speed)vehicle(type,team,heading,Math.max(0,1-(a.delay-u.cool)*6),s.time)
 }else{
 c.rotate(heading)
 if(type==='tank'){
  for(const j of [-9,4]){
   rect(-12,j,24,6,ink)
   for(let i=-11;i<12;i+=4)rect(i,j+1,2,4,metal)
  }
  steel(-11,-7,22,14)
  rect(-10,-6,20,13,color);rect(-9,-5,4,11,brass)
  for(const side of [-1,1]){
   rect(-13,side*7-1,24,2,'#d4b68f')
   for(let j=0;j<5;j++)rect(-11+j*5,side*7-1,2,2,ink)
   rect(-14,side*4-1,6,3,metal)
   rect(-14,side*4-1,2,2,'#ff9927')
   rect(8,side*4-1,2,2,'#fff4bd')
  }
 }
 if(type==='air'){
  for(const sign of [-1,1]){
   c.save();c.scale(1,sign)
   c.fillStyle=color;c.strokeStyle=ink;c.lineWidth=1.2
   c.beginPath();c.moveTo(-12,3);c.lineTo(-18,13);c.lineTo(-25,13);c.lineTo(-21,2);c.closePath()
   c.fill();c.stroke();rect(-22,8,6,1.3,light);c.restore()
  }
  const silk=c.createLinearGradient(0,-8,0,8)
  for(const [t,tint] of [[0,'#ab7444'],[.2,'#fff2c2'],[.55,'#d1a96a'],[1,'#614042']])silk.addColorStop(t,tint)
  oval(0,0,22,10,ink);oval(0,0,20,8,silk)
  for(let i=-15;i<=15;i+=5){
   const h=7*Math.sqrt(1-i*i/400)
   rect(i-1,-h,2,h*2,i%10?brass:color)
  }
  for(const side of [-1,1]){
   rect(-7,side*9-1,10,3,ink)
   rect(-6,side*9-1,7,2,brass)
   const f=Math.abs(Math.sin(s.time*25))*5
   rect(-9,side*10-f,2,2*f,light)
  }
  oval(2,-4,14,2,'#fff4bc9e')
  for(const side of [-1,1]){
   stroke([[-16,side*1.5],[0,side*4],[16,side*1.5]],'#52352b99',.7)
   rect(2,side*8-1.5,9,3,ink);rect(4,side*8-1,5,1.3,color)
  }
  oval(15,0,4,4,ink);oval(16,0,3,3,color);oval(17,-1,1.4,1.1,'#fff3d4')
  rect(-24,-2,11,4,ink);rect(-23,-1,8,2,color)
 }else if(type==='tank'||type==='gun'){
  const kick=Math.max(0,1-(a.delay-u.cool)*6)
  if(kick){
   oval(22,0,9*kick,6*kick,'#ff8728aa')
   oval(21,0,6*kick,3*kick,'#fffbd8')
  }
  c.translate(-3*kick,0)
  for(const y of type==='gun'?[-3,3]:[0]){
   rect(0,y-2,21,4,ink);rect(0,y-1.5,20,2,metal);rect(0,y-1.5,20,.8,light)
   rect(17,y-2.6,4,5,ink);rect(17,y-2.1,3,2.2,brass)
  }
  boiler(0,0,type==='gun'?10:7,color)
 }
 }
 c.restore()
 }
 if(u.hp<a.hp*.55){
  for(let j=0;j<6;j++){
   const f=(s.time*.75+j/6)%1
   oval(f*12+Math.sin(j*3)*3,-f*31,3+f*6,4+f*7,'rgba(39,31,34,'+(.73-f*.73)+')')
  }
  oval(1,-2,3,4+2*Math.sin(s.time*21),'#ff8125')
 }
 if(u.hp<a.hp){
  rect(-r,r+7,r*2,4,ink);rect(-r,r+7,r*2*u.hp/a.hp,3,color)
 }
 c.restore()
}
// Sample the build overlay at 8 Hz. A tap always runs the live placement check.
let gridTime=-1,buildDots=[]
function lockWheel(q,y,time){
 const col=q.owner===0?'#63ffe0':q.owner===1?'#ff6c4d':light
 for(const side of [-1,1]){
  rect(320+side*42-3,y+14,6,12,ink)
  rect(320+side*42-2,y+13,4,9,col)
  rect(320+side*42-3,y-20,6,6,col)
 }
 rect(315,y+13,10,18,ink);rect(318,y+13,4,18,brass)
 c.save();c.translate(320,y+36)
 if(portrait)c.rotate(Math.PI/2)
 oval(2,3,22,21,'#07171890')
 oval(0,0,19,19,'#443634')
 oval(0,-1,18,18,'#252128')
 c.save();c.rotate(time*(q.progress?1.7:.25))
 for(let i=0;i<12;i++){c.rotate(Math.PI/6);rect(-2,-18,4,7,col)}
 c.restore()
 oval(0,0,14,14,col);oval(0,0,12,12,'#152530')
 if(q.owner===null&&!q.contested&&!q.progress){
  c.save();c.rotate(-time*.4)
  for(let i=0;i<6;i++){c.rotate(Math.PI/3);rect(-1,-12,2,10,brass)}
  oval(0,0,5,5,light);oval(0,0,3,3,metal);c.restore()
 }
 c.fillStyle=col;c.textAlign='center';c.font='bold 14px system-ui'
 c.fillText(q.contested?'×':q.progress?Math.ceil(4-Math.abs(q.progress)):q.owner===null?'':'+1',0,5)
 if(q.contested||q.progress){
  c.strokeStyle=q.contested?'#fff':q.progress>0?'#59ffdf':'#ff704d'
  c.lineWidth=3;c.beginPath();c.arc(0,0,21,-Math.PI/2,Math.PI*((q.contested?2:Math.abs(q.progress)/2)-.5));c.stroke()
 }
 c.restore()
}
function paint(s,ids,action,fx,box){
 if(action!=='gun')gridTime=-1
 c.save()
 if(zoom){
  c.translate((portrait?H:W)/2,(portrait?W:H)/2)
  c.scale(2,2)
  c.translate(portrait?-zoom.y:-zoom.x,portrait?zoom.x-W:-zoom.y)
 }
 const baked=plateau.complete&&plateau.naturalWidth===2048
 if(!baked&&(fieldPortrait!==portrait||fieldDetail!==budget.detail))landscape()
 c.save()
 if(portrait){c.translate(0,W);c.rotate(-Math.PI/2)}
 c.drawImage(baked?plateau:field,0,0,W,H)
 for(const {x,y,r} of s.scars||[]){
  oval(x,y,r,r*.75,'#70442f88');oval(x,y,r*.75,r*.52,'#412b2088')
  for(let i=0;i<7;i++)oval(x+Math.sin(i*9)*r,y+Math.cos(i*9)*r*.72,2,1.6,'#a16b3f')
 }
 if(baked){
  c.strokeStyle='#4b2d1e';c.lineWidth=5;c.strokeRect(0,0,W,H)
  c.strokeStyle='#ebb660';c.lineWidth=1;c.strokeRect(2,2,W-4,H-4)
  for(const x of [9,W-9])for(const y of [9,H-9]){
   oval(x,y,5,5,'#69371c');oval(x,y-1,4,4,'#e2af55')
   stroke([[x-2,y-3],[x+2,y+1]],'#7d4d23',1.5)
  }
 }
 for(let i=0;i<[36,88,132,180][budget.detail];i++){
  const y=(i*131.71+s.time*(10+i%9))%H
  if(bridges.some(b=>Math.abs(y-b)<16))continue
  const x=320+Math.sin(i*74.78)*24+Math.cos(y*.055)*6
  const a=.27+.23*Math.cos(s.time*2+i)
  stroke([[x-2,y],[x,y+.77],[x+2+i%4,y-.6]],'rgba(186,239,222,'+a+')',.8)
 }
 if(s.mission===2){
  rect(0,0,W,H,'#0e184489')
  for(const u of s.units){
   const radius=u.type==='hq'?94:43
   const glow=c.createRadialGradient(u.x,u.y,0,u.x,u.y,radius)
   glow.addColorStop(0,'#ffb74cbd');glow.addColorStop(1,'#ffb74c00')
   rect(u.x-radius,u.y-radius,2*radius,2*radius,glow)
  }
 }
 s.locks.forEach((q,i)=>lockWheel(q,bridges[i],s.time))
 if(action==='mine'||action==='gun'){
  c.save()
  rect(0,0,W,H,'#0e1e285e')
  if(action==='mine'){
   for(const [x,y] of wells){
    const free=typeof site(s,action,x,y)!=='string'
    c.strokeStyle=free?'#7ffff0':'#ff8369';c.lineWidth=2.4
    c.beginPath();c.arc(x,y,33+Math.sin(5*s.time)*2,0,7);c.stroke()
    if(free)oval(x,y,31,31,'#89ffe743')
   }
  }else{
   if(s.time-gridTime>=.125||s.time<gridTime){
    gridTime=s.time;buildDots=[]
    for(let x=8;x<W;x+=16)for(let y=8;y<H;y+=16){
     if(typeof site(s,action,x,y)!=='string')buildDots.push([x,y])
    }
   }
   for(const [x,y] of buildDots)rect(x-2,y-2,4,4,'#8dffe5bb')
  }
  c.restore()
 }
 if(action==='rally'){
  const base=s.units.find(u=>!u.team&&u.type==='hq')
  if(base)oval(base.x,base.y,42,42,'#66ffda66')
 }
 if(!action&&!box)for(const u of s.units)if(ids.includes(u.id)&&stats[u.type].range){
  c.save();c.setLineDash([4,6]);c.lineWidth=1.2;c.strokeStyle='#c2ffdf88'
  c.beginPath();c.arc(u.x,u.y,stats[u.type].range,0,Math.PI*2);c.stroke();c.restore()
 }
 if(!action&&!box)for(const u of s.units)if(ids.includes(u.id)&&u.to){
  const path=route(u),col=u.priority?'#ff916b':'#fff2ae'
  c.save()
  stroke(path,'#1c222490',3)
  c.setLineDash([6,5]);c.lineDashOffset=-s.time*17;stroke(path,col,1.55)
  c.restore()
  for(const [x,y] of path.slice(1)){oval(x,y,3,3,ink);oval(x,y,2,2,col)}
 }
 if(s.rally){
  const {x,y}=s.rally
  c.save();c.translate(x,y);if(portrait)c.rotate(Math.PI/2)
  oval(0,0,9,4,'#172622be');oval(0,0,5,2,'#aafff4')
  rect(-2,-30,4,30,ink);rect(-1,-30,1.6,30,light)
  for(let i=0;i<19;i++){
   const wave=Math.sin(i*.33-s.time*5)*1.8
   rect(i,-29+wave,1.2,12-i*.28,ink);rect(i,-28+wave,1.2,10-i*.28,'#45ffda')
  }
  c.restore()
 }
 const useKit=atelier&&budget.detail
 if(useKit)for(const u of s.units){
  const r={tank:17,hq:31,gun:19,air:20,mine:21}[u.type]
  c.save();c.translate(u.x,u.y);if(portrait)c.rotate(Math.PI/2)
  for(let j=0;j<5;j++)oval(4+j,u.type==='air'?10:2+j,r+j*.82,r*.64+j,'#21182127')
  if(ids.includes(u.id)){
   c.strokeStyle='#e7fff5';c.lineWidth=2;c.beginPath();c.arc(0,0,r+4,0,7);c.stroke()
  }
  c.restore()
 }
 c.restore()
 const overlay=useKit&&atelier(s,c)
 c.save()
 if(portrait){c.translate(0,W);c.rotate(-Math.PI/2)}
 for(const u of s.units)drawUnit(u,s,ids.includes(u.id),overlay)
 if(box){
  const x=Math.min(box.a.x,box.b.x),y=Math.min(box.a.y,box.b.y)
  const w=Math.abs(box.b.x-box.a.x),h=Math.abs(box.b.y-box.a.y)
  c.save()
  rect(x,y,w,h,'#43fbdf26')
  c.strokeStyle='#b9fff0';c.lineWidth=1.5;c.strokeRect(x,y,w,h)
  for(const a of [0,1])for(const b of [0,1]){
   const u=x+a*w,v=y+b*h
   stroke([[u+(a?-10:10),v],[u,v],[u,v+(b?-10:10)]],'#ffffff',3)
  }
  c.restore()
 }
 for(const p of s.shots){
  const target=s.units.find(u=>u.id===p.id)
  if(target){
   const a=Math.atan2(target.y-p.y,target.x-p.x)
   stroke([[p.x-15*Math.cos(a),p.y-15*Math.sin(a)],[p.x,p.y]],p.team?'#ff995e':'#86fff6',1.8)
  }
  oval(p.x,p.y,5,5,'#ff852c77');oval(p.x,p.y,2,2,'#fff79a')}
 for(const p of fx){
  const age=1-p.life
  c.globalAlpha=p.life
  if(p.kind==='flash'){
   const r=p.r*(.5+age)
   const heat=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r)
   heat.addColorStop(0,'#fffde5');heat.addColorStop(.24,'#ffcb51')
   heat.addColorStop(.58,'#ff6921a0');heat.addColorStop(1,'#ff461000')
   c.fillStyle=heat;c.fillRect(p.x-r,p.y-r,2*r,2*r)
  }else if(p.kind==='spark'){
   stroke([[p.x-p.vx*.052,p.y-p.vy*.052],[p.x,p.y]],age<.4?'#fffabc':'#ff9730',1.45)
  }else{
   const r=p.r*(.35+age)
   oval(p.x,p.y,r,r,age<.16?'#ff9b33':'#322c2dbd')
   oval(p.x-r*.28,p.y-r*.31,r*.72,r*.71,'#a49c8466')
  }
 }
 c.restore()
 c.restore()
}
