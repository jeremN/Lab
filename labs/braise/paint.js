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
   for(let j=261;j<381;j+=19)oval(j,y+side,3,3,'#e1ab60')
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
function foundry(r,color,time){
 // Receding sawtooth roofs, glowing casting bays and two pressure stacks.
 rect(-r,-r+2,2*r,2*r,ink)
 for(let j=0;j<4;j++){
  const x=-r+1+j*13
  steel(x,-r+3,11,38)
  rect(x+1,-r+4,9,7,color)
  for(let k=0;k<4;k++)rect(x+2,3-k*5,7,2,'#242630')
  rect(x,16,11,9,metal)
  rect(x+1,17,9,7,ink)
  for(let k=0;k<3;k++)rect(x+2+k*2.7,18,1.8,5,'#ffb33d')
 }
 for(const x of [-18,18]){
  steel(x-5,-35,10,26)
  for(let j=0;j<3;j++){
   rect(x-6,-30+j*8,12,3,ink)
   rect(x-6,-30+j*8,11,1.6,brass)
  }
  oval(x,-35,6,3,light);oval(x,-35,4,2,ink)
  oval(x,-35,3,1.4,'rgba(255,109,24,'+(.65+.25*Math.sin(time*5))+')')
 }
}
function drawUnit(u,s,selected){
 const {x,y,type,team}=u,color=team?'#df4936':'#22cabb',a=stats[type]
 c.save();c.translate(x,y)
 if(portrait)c.rotate(Math.PI/2)
 const r=type==='hq'?26:a.speed?14:18
 oval(4,type==='air'?20:6,r+4,r*.65,'#13181670')
 if(selected){
  c.strokeStyle='#bcfff7';c.lineWidth=2;c.beginPath();c.arc(0,0,r+4,0,7);c.stroke()
 }
 if(!a.speed){
  c.save();c.transform(1,0,-.52,.62,9,9)
  rect(-r,-r,2*r,2*r,'#11191e65');c.restore()
  rect(-r,-r+4,2*r,2*r,ink);rect(2-r,6-r,2*r-4,2*r-8,metal)
  for(let i=0;i<3;i++){
   rect(-r+3+i*r*.62,-r+1,r*.55,2*r-6,ink)
   rect(-r+4+i*r*.62,-r+1,r*.55-2,2*r-9,i===1?color:brass)
   rect(-r+4+i*r*.62,-r+1,2,2*r-9,light)
  }
  for(const i of [-1,1]){
   const j=i*r*.71
   rect(j-4,-r-6,8,r+10,ink);rect(j-3,-r-5,4,r+4,brass)
   rect(j-5,-r-7,10,5,ink);rect(j-4,-r-6,8,2,light)
   for(let n=0;n<3;n++){
    const f=(s.time*.48+n/3)%1
    oval(j+f*10,-r-10-f*23,2+f*5,3+f*4,'rgba(239,227,198,'+(.45-f*.45)+')')
   }
  }
  if(type==='mine'){
   // An exposed flywheel and a travelling piston distinguish the extraction rig.
   rect(-23,-7,44,12,ink);rect(-22,-5,42,7,brass)
   rect(-20+4*Math.sin(s.time*3),-4,17,5,light)
   c.save();c.translate(4,-2);c.rotate(s.time*1.6)
   for(let i=0;i<10;i++){c.rotate(Math.PI/5);rect(-2,-16,4,8,light)}
   boiler(0,0,12,color)
   for(let i=0;i<4;i++){c.rotate(Math.PI/2);rect(-1,-10,2,6,ink)}
   c.restore()
  }else if(type==='hq'){
   foundry(r,color,s.time)
   for(const side of [-1,1]){
    rect(side*23-7,-24,14,47,ink)
    rect(side*23-6,-23,12,44,metal)
    for(let n=-20;n<21;n+=7){
     rect(side*23-5,n,10,4,brass)
     rect(side*23-5,n,9,1,light)
    }
    boiler(side*23,-22,7,color)
    oval(side*23,-22,3,3,'#fff2ac')
   }
   rect(-30,-10,60,21,ink);rect(-29,-9,58,18,color)
   for(let j=-27;j<28;j+=5){rect(j,-8,2,16,'#11192570');rect(j+1,-8,.75,16,light)}
   for(const side of [-1,1]){
    boiler(side*22,0,9,light)
    rect(side*20-2,11,5,7,light)
   }
   boiler(0,0,14,color)
   oval(0,-3,6,6,'#192b39')
   oval(0,-3,4.7,4.7,'#77daec')
   oval(-1,-5,2.4,1.8,'#f4ffff')
   rect(-1,-41,2,29,ink)
   for(let i=0;i<19;i++)rect(i,-41+Math.sin(s.time*4-i*.25)*1.6,1,11-i*.3,color)
  }else{
   for(let j=0;j<8;j++){
    c.save();c.rotate(j*Math.PI/4)
    rect(-4,-19,8,7,ink);rect(-3,-18,6,4,metal);rect(-3,-18,6,1,light)
    c.restore()
   }
   boiler(0,0,r*.63,color)
  }
  for(let j=-1;j<2;j++)rect(j*7-2,r-5,4,4,light)
 }
 c.save();c.rotate(u.angle+(portrait?-Math.PI/2:0))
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
  rect(-11,-11,6,22,ink);rect(-10,-10,4,20,color)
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
 }else if(type==='tank'||type==='gun'){
  const kick=Math.max(0,1-(a.delay-u.cool)*6)
  if(kick){
   oval(22,0,9*kick,6*kick,'#ff8728aa')
   oval(21,0,6*kick,3*kick,'#fffbd8')
  }
  c.translate(-3*kick,0)
  rect(0,-3,20,6,ink);rect(0,-2,19,3,light);rect(16,-3,4,6,metal)
  boiler(0,0,type==='gun'?10:7,color)
 }
 c.restore()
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
 if(fieldPortrait!==portrait||fieldDetail!==budget.detail)landscape()
 c.save()
 if(portrait){c.translate(0,W);c.rotate(-Math.PI/2)}
 c.drawImage(field,0,0,W,H)
 for(let i=0;i<[36,88,132,180][budget.detail];i++){
  const y=(i*131.71+s.time*(10+i%9))%H
  if(bridges.some(b=>Math.abs(y-b)<16))continue
  const x=320+Math.sin(i*74.78)*24+Math.cos(y*.055)*6
  const a=.27+.23*Math.cos(s.time*2+i)
  stroke([[x-2,y],[x,y+.77],[x+2+i%4,y-.6]],'rgba(186,239,222,'+a+')',.8)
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
 for(const u of s.units)drawUnit(u,s,ids.includes(u.id))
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
  c.globalAlpha=p.life
  oval(p.x,p.y,p.r,p.r,p.life>.6?'#ffbf45':'#382e2a')
 }
 c.restore()
}
