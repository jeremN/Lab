// Service modules use local coordinates relative to the hatch, +Z outwards.
export function assembly(T,group,slot,kind,piece){
 const heavy=['cruiser','flagship','dread','hangarship','tanker','cistern','hauler'].includes(kind)
 const science=['survey','lab','courier'].includes(kind)
 const parts=[]
 function part(label,rest,open,out){
  const node=new T.Group()
  node.position.set(...rest);group.add(node)
  const data={label,node,poses:[rest,open,out],trim:[]}
  parts.push(data)
  return (material,...args)=>{
   const m=piece(node,material,...args)
   if(material===3)data.trim.push(m)
   return m
  }
 }
 if(slot===0){
  const stations=['Collecteur · distribue les ergols','Turbopompe · met le circuit sous pression','Injecteur · dose le débit','Chambre · accélère les gaz','Tuyère · oriente la poussée']
  for(let i=0;i<5;i++){
   const b=part(stations[i],[0,.124-i*.062,.063],[0,.23-i*.119,.255],[0,.26-i*.168,.41])
   const disk=(m,r,l,y)=>b(m,0,y,0,r,l,r,true)
   if(i===0){
    b(4,0,0,0,.26,.043,.076)
    for(const k of [-1,1])b(2,k*.102,.019,0,.027,.059,.027,true)
   }else if(i===1){
    disk(0,.093,.027,0);disk(2,.026,.067,0)
    for(let j=0;j<(heavy?12:8);j++){
     const a=j*Math.PI/(heavy?6:4)
     b(1,.059*Math.cos(a),-.02,.059*Math.sin(a),.067,.023,.014).rotation.y=-a+.46
    }
   }else if(i===2){
    disk(1,.081,.034,0)
    for(let j=0;j<7;j++)b(3,Math.sin(j*.898)*.054,-.02,Math.cos(j*.898)*.054,.012,.02,.012,true)
   }else if(i===3){
    disk(4,.052,.059,0)
    for(const y of [-.02,0,.02])disk(2,.063,.01,y)
   }else{
    for(let j=0;j<6;j++)disk(j===5?1:4,.041+j*.009,.011,.024-j*.01)
    disk(0,.073,.005,-.033);disk(3,.045,.006,-.036)
   }
  }
 }else if(slot===1){
  const labels=['Cloison étanche · isole la cabine','Treillis · répartit les efforts','Céramique · absorbe les impacts','Pare-éclats · freine les fragments']
  const n=heavy?4:3
  for(let i=0;i<n;i++){
   const b=part(labels[i],[0,0,.034+i*.019],[(i-1)*.063,-i*.046,.1+i*.118],[(i%2-.5)*.394,.11-Math.floor(i/2)*.37,.31+i*.041])
   if(!i){
    b(0,0,0,0,.342,.305,.017)
    for(let k=-2;k<=2;k++)b(2,.062*k,0,.01,.011,.28,.009)
   }else if(i===1){
    for(let k=-2;k<=2;k++)for(const d of [-1,1])b(1,.068*k,d*.071,0,.015,.16,.017).rotation.z=d*.43
    for(const y of [-.14,0,.14])b(4,0,y,0,.341,.015,.018)
   }else if(i===2){
    for(let a=-1;a<=1;a++)for(let d=-1;d<=1;d++)b(a===0&&d===0?3:1,.113*a,.1*d,0,.105,.093,.016)
   }else for(let j=-3;j<=3;j++)b(j%2?4:0,.048*j,0,0,.044,.3,.014)
  }
 }else{
  const b=part('Accumulateur · stocke la charge',[0,0,.052],[0,0,.16],[0,-.28,.19])
  b(4,0,0,0,.128,.3,.048)
  for(let j=-2;j<=2;j++)b(3,0,j*.052,.025,.113,.021,.01)
  for(const s of [-1,1]){
   const rail=part('Rail de guidage · aligne le tir',[s*.133,0,.055],[s*.236,0,.245],[s*.329,-.17,.352])
   rail(1,0,0,0,.045,.336,.054)
   rail(2,-s*.02,0,.031,.013,.32,.018)
   for(const k of [-1,1])rail(0,0,k*.128,.013,.067,.041,.06)
   const coil=part('Bobine · libère une impulsion',[s*.082,0,.065],[s*.089,-.05,.34],[s*.106,.127,.434])
   coil(0,0,0,0,.032,.279,.032,true)
   for(let j=-4;j<=4;j++)coil(science?3:2,0,j*.03,0,.046,.021,.046,true)
  }
 }
 return parts
}
