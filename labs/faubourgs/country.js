'use strict'
const country=(()=>{
 const districts=convoy.districts
 const careers=Object.fromEntries(Object.entries(guild.crafts).map(([k,a])=>[k,a.slice(2)]))
 const jobs=new WeakMap()
 let trips=[],start=0,now=0
 function plan(){
  const v=state.borough
  trips=[]
  if(!v)return
  const homes=state.items.filter(o=>o.kind==='Maison').slice(0,v.heads)
  const sites=state.items.filter(o=>o.stage<3&&(o.kind==='Habitat'||Object.hasOwn(realm.prices,o.kind)))
  const targets=state.items.filter(o=>o.x!=null)
  homes.slice(0,32).forEach((o,i)=>{
   const work=borough.job(o,i)
   if(v.hazards&&o.ill){jobs.delete(o);return}
   const options=targets.filter(q=>careers[work]?.includes(q.kind)&&!(q.stage<3))
   options.sort((a,b)=>hypot(a.x-o.x,a.z-o.z)-hypot(b.x-o.x,b.z-o.z))
   for(const q of [...sites.slice(i,i+1),...options.slice(0,5)]){
    const path=lands.route(o,q)
    if(!path)continue
    trips.push({path,site:q.stage<3,work,child:o.lesson?.work===work&&!(q.stage<3)})
    jobs.set(o,q.kind);return
   }
   jobs.delete(o)
  })
 }
 // Materials are paid for on placement. Each stage needs an accessible crew.
 function crew(site,homes,v){
  if(!v.heads&&site.kind==='Habitat')return true
  for(let i=0;i<min(v.heads,homes.length);i++){
   const path=lands.route(homes[i],site)
   if(!path)continue
   if(v.deliveries?.length<8)v.deliveries.push({path,flour:false})
   return true
  }
  return false
 }
 function deal(v,i){
  const stock=(v.neighbors||[9,10,12])[i]
  const price=clamp(2+Number(stock<6)+Number(state.season===3)-Number(stock>=15),1,4)
  return [ [4,3],[price,5],[3,price*3] ][i]
 }
 function calendar(v){
  if(v.calendar&&v.day>1&&(v.day-1)%7===0){
   state.season=(state.season+1)%4;$('#season').selectedIndex=state.season
  }
  if(state.season===3){
   const heat=Math.ceil(v.heads/3)
   if(v.wood<heat)v.joy=max(0,v.joy-6)
   v.wood=max(0,v.wood-heat)
  }
  for(const o of state.items)if(['Cultures','Blé'].includes(o.kind)){
   o.soil=min(100,(o.soil??100)+(state.season===3?14:5))
  }
  start=now
 }
 function summary(v){
  $('#calendar').checked=!!v.calendar
  const fields=state.items.filter(o=>o.kind==='Cultures'||o.kind==='Blé')
  $('#forecast').textContent=$('#season').selectedOptions[0].text+' · '+((v.day-1)%7+1)+'/7 · '+(fields.length?'Fertilité '+Math.round(fields.reduce((n,o)=>n+(o.soil??100),0)/fields.length)+' % · ':'')+'Chauffage en hiver '+Math.ceil(v.heads/3)+' bois/j'
 }
 $('#calendar').onchange=e=>{borough.book().calendar=e.target.checked;save()}
 function focus(i){
  const [x,z]=districts[i];cx=x*.81;cz=z*.81;zoom=16;view();$('#council').close()
 }
 // Keep the extension pads outside the original editable height field.
 const oldBorder=border
 border=function(){
  oldBorder()
  const v=state.borough
  districts.forEach(([x,z],i)=>{
   if(!(v?.claims&1<<i))return
   const y=max(.35,height(x,z)),a=[PI/2,0,-PI/2][i]
   origin(x,y,z,a)
   box(0x877051,0,-3,0,9,5.8,7)
   box(state.season===3?0xf9f4e3:0x9cad52,0,-.12,0,9,.24,7)
   box(0xceac77,0,.03,0,8,.06,1)
   box(0xceac77,0,.03,1.8,1,.06,3.55)
   for(let j=0;j<3;j++){
    const u=j*2.7-2.7,h=1.3+.32*((i+j)%3)
    box([0xe4c69e,0xffe6c6,0xc0ad9a][i],u,h/2,-1.7,2,h,1.62)
    if(v.league&&v.stores?.[i].every((q,k)=>i===k||q>1)){
     box(0x644127,u,.85,-.54,1.84,.11,.73)
     for(const side of [-1,1])box(0x855133,u+side*.78,1.04,-.29,.08,.54,.08)
     box(0xb28145,u,1.26,-.29,1.7,.07,.07)
    }
    for(const s of [-1,1]){
     box(roofs[(i+j)%3],u+s*.56,h+.36,-1.7,1.44,.15,2,-s*.65)
     box(0x65402c,u+s*.89,h/2,-.87,.13,h,.12)
    }
    box(0x644127,u,.5,-.84,.55,1,.1)
    box('lit',u+.59,.94,-.84,.28,.4,.1)
    box(0xa2866a,u-.55,h+.68,-1.94,.39,1.24,.39)
   }
   if(v.outposts&1<<i){
    box(0x815130,-2,1,1.94,2,2,1.85)
    for(const s of [-1,1])box(0x4f6773,-2+s*.58,2.4,1.94,1.51,.18,2.26,-s*.62)
    for(let k=0;k<6;k++)box(0xc49456,1+k%3*.6,.31+Math.floor(k/3)*.6,2,.56,.58,.65)
   }
  })
 }
 const previous=habitat
 habitat=function(){
  previous();plan()
  const v=state.borough
  if(!v)return
  for(const [id,o] of state.items.entries()){
   if(o.kind!=='Halle')continue
   const w=o.w
   origin(o.x,max(.08,height(o.x,o.z)),o.z,o.a);owner=id
   for(const s of [-1,1]){
    for(let i=0;i<6;i++){
     box(i%2?0xa94427:0xf9dfac,s*w,1.48*w,(i*.435-1.09)*w,.09*w,.25*w,.44*w)
     box(0x875630,s*.69*w,.54*w,(i*.35-.88)*w,.52*w,.15*w,.33*w)
     for(let j=0;j<4;j++)ball([0xbd3822,0xf2a331,0x88aa33][i%3],(s*.69+(j%2-.5)*.2)*w,.72*w,(i*.35-.94+Math.floor(j/2)*.14)*w,.094*w,.1*w,.088*w)
    }
   }
  }
  const hall=state.items.find(o=>o.kind==='Halle')
  for(const [i,[x,z]] of districts.entries()){
   if(!(v.claims&1<<i)||!hall)continue
   const cargo=v.cargo?.[i]
   const pathInfo=cargo||v.caravans?convoy.inspect(v,i,state.items,lands.route)?.path:convoy.road(i,hall,lands.route)
   if(!pathInfo)continue
   const path=pathInfo.points
   if(cargo)convoy.wagon(pathInfo,cargo,i)
   for(let j=1;j<path.length;j++){
    const [u,w]=path[j-1],[a,b]=path[j],n=Math.ceil(hypot(a-u,b-w)*2)
    for(let k=0;k<n;k++){
     const px=u+(a-u)*(k+.5)/n,pz=w+(b-w)*(k+.5)/n
     origin(px,max(.09,height(px,pz))+.025,pz,Math.atan2(a-u,b-w))
     box(0xbc945e,0,0,0,.58,.045,.58)
    }
   }
   if(!cargo&&!v.caravans&&v.orders&1<<i)trips.unshift({path:path.slice().reverse(),market:true})
  }
 }
 const house=drawHouse
 drawHouse=function(o,id,parts){
  house(o,id,parts)
  if(o.kind!=='Maison'||!parts.length)return
  if(o.lesson){
   origin(o.x,parts[0].floor,o.z,o.a);owner=id
   guild.badge(o)
  }
  if(!(o.days>=4))return
  origin(o.x,parts[0].floor,o.z,o.a);owner=id
  for(const s of [-1,1]){
   const x=s*o.w*.41,z=(o.d||o.w)*.5+.15
   box(0x64402d,x,o.h*.76,z,.095,o.h*.46,.09,s*.61)
   if(o.days>=8){
    box(0x8c5430,x,.68,z,.64,.18,.28)
    for(let i=-1;i<=1;i++)ball(i?0xc63834:0xffe6be,x+i*.18,.85,z,.13,.14,.12)
   }
  }
 }
 roofs.splice(0,4,0xb75c31,0x596573,0xc58a44,0x577c69)
 styles.Vallon.splice(0,4,0xf1d6ac,0x603a27,0xaf9980,0xffe4b7)
 const oldLight=light
 light=function(){
  oldLight()
  if(state.time>=8&&state.time<=17&&state.weather<2){
   ambient.intensity*=.89;sun.color.lerp(color.set(0xffda9b),.33)
  }
 }
 const people=new T.InstancedMesh(shapes.box,new T.MeshLambertMaterial(),36*14)
 people.count=0;people.frustumCulled=false;life.add(people)
 const m=new T.Object3D(),c=new T.Color(),old=animate
 animate=function(t){
  old(t);now=t;people.count=0
  if(state.time<6||state.time>21)return
  for(const [j,{path,site,market,work,child}] of trips.entries()){
   const phase=state.cycle?clamp((state.time-6-j%4*.18)/14,0,1):((t-start+j*.37)%30)/30
   const f=min(1,phase*3,(1-phase)*3)
   const at=f*(path.length-1),k=min(path.length-2,Math.floor(at)),[x,z]=path[k],[u,w]=path[k+1]
   const a=x+(u-x)*(at-k),b=z+(w-z)*(at-k),h=max(.1,height(a,b))
   const idle=f===1,theta=Math.atan2(u-x,w-z)
   const stride=idle?0:sin(t*10+j)
   function piece(dx,y,dz,sx,sy,sz,col){
    m.rotation.y=theta
    m.position.set(a+dx*cos(theta)+dz*sin(theta),h+y,b-dx*sin(theta)+dz*cos(theta))
    m.scale.set(sx,sy,sz);m.updateMatrix()
    people.setMatrixAt(people.count,m.matrix);people.setColorAt(people.count++,c.set(col))
   }
   if(f<.08)continue
   const off=idle?-1.31:0
   piece(0,.35,off,.22,.28,.16,site?0xb54c26:market?0x845d93:guild.crafts[work][0])
   piece(0,.59,off,.18,.2,.17,0xffc698)
   piece(0,.71,off,.32,.06,.27,0xcda04f)
   for(const s of [-1,1]){
    piece(.063*s,.13,off+stride*s*.075,.083,.24,.1,0x54382a)
    piece(.135*s,.39+(idle?.1*sin(t*6):0),off+.09,.07,.08,.23,0xf2bc87)
   }
   if(child){
    piece(.33,.24,off,.16,.21,.14,guild.crafts[work][0])
    piece(.33,.41,off,.14,.14,.14,0xffcb98)
    piece(.33,.49,off,.19,.05,.17,0x793f2a)
    for(const s of [-1,1])piece(.33+s*.045,.075,off-stride*s*.06,.064,.15,.077,0x523020)
   }
   if(site||market)piece(0,.44,off+.24,site?.66:.36,.18,.2,0x975832)
  }
  people.instanceMatrix.needsUpdate=true
  if(people.instanceColor)people.instanceColor.needsUpdate=true
 }
 return {crew,calendar,summary,deal,focus,jobs}
})()

// An editable example using the same economy, plots and undo stack as a player village.
$('#marketScene').onclick=()=>{
 const before=copy()
 fresh(false)
 const put=(kind,x,z,w=1,a=0,props={})=>state.items.push({kind,x,z,w,a,...props})
 const road=points=>state.items.push({kind:'Chemin',points,w:1.04})
 road([[-15,1],[-8,.6],[-4,.1],[0,.3],[4,1],[9,.4],[16,-4]])
 road([[-4,-13],[-3,-7],[-2,-3],[-1,0],[.4,4],[1,8],[6,16]])
 road([[3,1],[4,-4],[4,-9],[1,-11]])
 for(const [i,[x,z,w,a,trade]] of [
  [-5,-2.1,3.8,.07,'Transport'],[1,-3.3,3.3,-.17,'Commerce'],[6.4,-3.8,3.1,-.38,'Bois'],
  [-6,3.1,3.3,.16,'Culture'],[6.8,3.2,3.1,-.37,'Culture'],[4.2,6.6,3.4,.51,'Pêche']
 ].entries())put('Maison',x,z,w,a,{h:2.1+i%3*.39,d:2.65,days:12-i,roof:[0,2,0,2,1,0][i],style:'Vallon',frame:true,age:.31,trade})
 put('Tour',-3.68,-4.32,2.1,.07,{h:5.25,roof:2})
 put('Halle',1.45,2.1,.86,.12);put('Halle',-2.8,2,.81,-.19)
 put('Puits',-.3,-.86,.78);put('Fournil',-8,-2.5,.9)
 put('Entrepôt',-6,-6,1,0,{stage:3});put('Moulin à vent',-8,6,1.08)
 put('Hôtel de ville',.4,-8,1.32,.08,{stage:3,annex:2})
 put('Château',7,-8,1.1,.1,{stage:2})
 for(const x of [-4.7,-1.9])for(const z of [6.3,9.1])put('Cultures',x,z,1.28)
 for(const [x,z] of [[-8,2],[-7,1.7],[5,-1],[5,4.7],[8,-6],[-9,-5],[-5,5],[3.1,-10.9],[8,2],[-3,-8],[3.6,4.7]]){
  put('Arbre',x,z,.88)
  put('Fleurs',x+.6,z+.41,.8)
 }
 for(let i=0;i<32;i++)if(Math.sin(i*1.52)<.48)put('Arbre',Math.cos(i*1.52)*(10+i%4),Math.sin(i*1.52)*(10+i%4),.84+i%5*.1)
 put('Banc',3.4,2.5);put('Charrette',-5,.92,.76,.22)
 Object.assign(borough.book(),{food:40,coins:20,wood:26,claims:7,orders:4,day:5,news:'Le marché du Val ouvre ses portes.'})
 $('#council').close()
 load();record(before);save();center();zoom=17;pitch=.64;yaw=.32;view();borough.show()
}
$('#league').onchange=e=>{
 const before=copy()
 borough.book().league=e.target.checked
 rebuild();record(before);save();borough.show()
}
$('#settlers').onclick=()=>{
 const before=copy()
 fresh(false)
 for(const [i,trade] of ['Culture','Bois','Pêche'].entries()){
  state.items.push({kind:'Maison',x:i*3.9-3.9,z:-2.2,a:0,w:2.9,h:2.32,d:2.61,frame:true,age:.05,roof:i,trade,style:'Vallon'})
 }
 for(const [kind,x,z] of [['Puits',0,.12],['Cultures',-4,2.4],['Forêt',0,4],['Habitat',4,3.8]])
  state.items.push({kind,x,z,w:1,a:0})
 Object.assign(borough.book(),{heads:3,league:true,food:14,wood:10,coins:7,day:1,news:'Trois foyers viennent de s’installer.'})
 $('#council').close();load();record(before);save();center();borough.show()
}
