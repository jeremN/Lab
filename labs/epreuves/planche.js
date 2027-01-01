// Lavis reproductible, peint une seule fois par changement de décor.
let landscape
function scenery(night){
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=c.height=1400
 let seed=873
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const sky=g.createLinearGradient(0,0,0,1400)
 const colors=night?['#1b213e','#50598a','#efab94','#394467']:['#e1ac90','#fff0d6','#ffc6a5','#c6a797']
 colors.forEach((v,i)=>sky.addColorStop([0,.43,.69,1][i],v))
 g.fillStyle=sky;g.fillRect(0,0,1400,1400)
 function dot(x,y,r,h=r){
  g.beginPath();g.ellipse(x,y,r,h,0,0,Math.PI*2);g.fill()
 }
 g.fillStyle=night?'#fff5ce':'#dd6448'
 if(night)for(let i=0;i<470;i++)dot(rand()*1400,rand()*680,rand()*1.7)
 dot(night?1020:354,340,104)
 for(let i=0;i<520;i++){
  g.fillStyle='#fff5df19';dot(rand()*1400,320+rand()*630,rand()*170,rand()*9)
 }
 for(let j=0;j<5;j++){
  g.fillStyle=night?'#1e2544aa':j<2?'#b47a7266':'#50466188'
  let drift=0
  g.beginPath();g.moveTo(-2,1400)
  for(let x=-2;x<=1402;x+=3){
   drift=drift*.95+rand()*13-6.5
   g.lineTo(x,630+j*128+130*Math.sin(x*.006+j*4)+48*Math.cos(x*.018+j)+drift)
  }
  g.lineTo(1402,1400);g.fill()
  if(j===2){
   const x=night?338:1084
   g.fillStyle=night?'#343251':'#976369'
   g.fillRect(x-2,435,4,245)
   for(let i=0;i<5;i++){
    const y=490+i*71,w=37+i*10
    g.fillRect(x-w,y,w*2,76)
    g.beginPath();g.moveTo(x,y-38);g.quadraticCurveTo(x+w,y+8,x+w*1.86,y-5)
    g.quadraticCurveTo(x,y+21,x-w*1.86,y-5);g.quadraticCurveTo(x-w,y+8,x,y-38);g.fill()
    g.save();g.fillStyle='#ffd690';for(let k=-2;k<=2;k++)g.fillRect(x+k*10,y+18,5,11);g.restore()
   }
   g.fillRect(x-64,820,128,227)
  }
  for(let i=0;i<120;i++){g.fillStyle='#fff2eb0d';dot(rand()*1400,707+j*141+rand()*170,rand()*240,rand()*17)}
 }
 function twig(x,y,angle,len,w){
  const u=x+len*Math.cos(angle),v=y+len*Math.sin(angle)
  g.strokeStyle=night?'#161631':'#492f3c';g.lineWidth=w
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
  if(w>1){
   twig(u,v,angle+rand()*.65,len*.74,w*.62)
   twig(u,v,angle-rand()*.72,len*.76,w*.61)
  }else for(let i=0;i<17;i++){
   g.fillStyle=['#d6556177','#ffc5aeaa','#fff2dfa1'][i%3]
   dot(u+rand()*86-43,v+rand()*56-28,rand()*10,rand()*8)
  }
 }
 twig(-20,290,-.42,174,24);twig(1450,1140,-2.14,238,29)
 for(let i=0;i<166;i++){g.fillStyle='#ffe2d0aa';dot(rand()*1400,rand()*1400,rand()*7,rand()*3)}
 const pixels=g.getImageData(0,0,1400,1400),d=pixels.data
 for(let i=0;i<d.length;i+=4){
  const value=21*(rand()-.5)
  for(let j=0;j<3;j++)d[i+j]+=value
 }
 g.putImageData(pixels,0,0)
 return c
}
function cover(ctx,img,x,y,w,h,u=.5,v=.5){
 const scale=Math.max(w/img.width,h/img.height)
 ctx.drawImage(img,x+(w-img.width*scale)*u,y+(h-img.height*scale)*v,img.width*scale,img.height*scale)
}
function compose(){
 draw()
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=cv.width;c.height=cv.height
 if(landscape)cover(g,landscape,0,0,c.width,c.height)
 g.drawImage(cv,0,0)
 return c
}
function setupManga(){
 $('#decor').onchange=e=>{
  const i=e.target.selectedIndex
  landscape=i?scenery(i===2):null
  const css=$('main').style
  css.backgroundImage=i?'url('+landscape.toDataURL('image/jpeg',.95)+')':''
  css.backgroundSize='cover';css.backgroundPosition='center'
 }
 const book=$('#book'),page=$('#proof'),ctx=page.getContext('2d'),text=$('#dialogue')
 const layouts=[
  [[40,40,1520,815],[40,875,620,570],[680,875,880,570],[40,1465,1520,695]],
  [[40,40,750,1050],[810,40,750,1050],[40,1110,750,1050],[810,1110,750,1050]],
  [40,575,1110,1645].map(y=>[40,y,1520,515])
 ]
 const blank=()=>({img:null,u:.5,v:.1,x:.02,y:.03,line:''})
 const cells=Array.from({length:4},blank)
 let active=0,drag
 const boxes=()=>layouts[$('#layout').selectedIndex]
 const clamp=x=>Math.max(0,Math.min(1,x))
 function paint(){
  ctx.fillStyle='#fffaee';ctx.fillRect(0,0,page.width,page.height)
  boxes().forEach(([x,y,w,h],i)=>{
   const a=cells[i]
   ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
   if(a.img)cover(ctx,a.img,x,y,w,h,a.u,a.v)
   ctx.lineWidth=7;ctx.strokeStyle='#31212a';ctx.strokeRect(x,y,w,h)
   a.bubble=null
   if(a.line.trim()){
    ctx.font='italic 38px Georgia';ctx.textAlign='center';ctx.textBaseline='middle'
    const lines=[]
    let row=''
    for(const word of a.line.trim().split(/\s+/)){
     if(ctx.measureText(row+' '+word).width>395&&row){lines.push(row);row=''}
     for(const c of (row?' ':'')+word){
      if(ctx.measureText(row+c).width>395){lines.push(row);row=''}
      row+=c
     }
    }
    lines.push(row)
    const bw=Math.max(...lines.map(s=>ctx.measureText(s).width))+81,bh=45*lines.length+54
    const l=x+26+(w-bw-52)*a.x,t=y+24+(h-bh-94)*a.y
    a.bubble=[l,t,bw,bh]
    ctx.fillStyle='#fffef6';ctx.lineWidth=4
    ctx.beginPath();ctx.roundRect(l,t,bw,bh,52);ctx.fill();ctx.stroke()
    ctx.beginPath();ctx.moveTo(l+bw*.48,t+bh-4);ctx.lineTo(l+bw*.5+(a.x>.5?-40:40),t+bh+47);ctx.lineTo(l+bw*.6,t+bh-4);ctx.fill();ctx.stroke()
    ctx.fillStyle='#281e2a';lines.forEach((s,j)=>ctx.fillText(s,l+bw/2,t+50+j*45))
   }
   ctx.restore()
  })
 }
 function selectCase(i){
  active=i;text.value=cells[i].line
  $('#number').textContent='case '+(i+1)
  Array.from($('#cases').children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
  $('#strip').textContent='Case '+(i+1)+'/4'
  paint()
 }
 Array.from($('#cases').children).forEach((b,j)=>b.onclick=()=>selectCase(j))
 $('#layout').onchange=paint
 text.oninput=()=>{cells[active].line=text.value;paint()}
 $('#erase').onclick=()=>{cells[active]=blank();selectCase(active)}
 $('#swap').onclick=()=>{
  const j=(active+1)%4
  const temp=cells[j];cells[j]=cells[active];cells[active]=temp;selectCase(j)
 }
 $('#publish').onclick=()=>page.toBlob(b=>save(b,'png'))
 $('#back').onclick=()=>book.close()
 $('#replace').onclick=()=>book.close()
 $('#album').onclick=()=>{selectCase(active);book.showModal()}
 $('#strip').onclick=()=>{
  Object.assign(cells[active],{img:compose(),u:.5,v:zoom>2?.04:.39})
  const next=cells.findIndex(c=>!c.img)
  if(next<0)$('#album').click()
  else{selectCase(next);$('#msg').textContent='Case enregistrée';setTimeout(()=>$('#msg').textContent='',1050)}
 }
 const point=e=>[e.offsetX*1600/page.clientWidth,e.offsetY*2200/page.clientHeight]
 page.onpointerdown=e=>{
  const [x,y]=point(e)
  const hit=([l,t,w,h])=>x>=l&&x<=l+w&&y>=t&&y<=t+h
  const i=boxes().findIndex(hit)
  if(i<0)return
  selectCase(i)
  const a=cells[i]
  drag={...a,x0:x,y0:y,b:a.bubble&&hit(a.bubble)}
  page.setPointerCapture(e.pointerId)
 }
 page.onlostpointercapture=()=>drag=null
 page.onpointermove=e=>{
  if(!drag)return
  const [x,y]=point(e),[,,w,h]=boxes()[active],a=cells[active]
  if(drag.b){
   a.x=clamp(drag.x+(x-drag.x0)/(w-a.bubble[2]-52))
   a.y=clamp(drag.y+(y-drag.y0)/(h-a.bubble[3]-94))
  }else if(a.img){
   const f=Math.max(w/a.img.width,h/a.img.height)
   a.u=clamp(drag.u-(x-drag.x0)/Math.max(1,f*a.img.width-w))
   a.v=clamp(drag.v-(y-drag.y0)/Math.max(1,f*a.img.height-h))
  }
  paint()
 }
}
