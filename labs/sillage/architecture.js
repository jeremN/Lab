// One model unit on the 80 m prototype represents about 23.7 m.
// Deck bands are normal to the longitudinal thrust axis.
export const yards={
 aster:['Aster Dynamics','Asterion',0xa8b5bd,0xd86029],
 helios:['Helios Aerospace','Solstice',0xe8e5da,0x263645],
 kessler:['Kessler Industries','Forge',0x939187,0xd98929],
 orbis:['Orbis Cooperative','Traverse',0x809589,0xa5422a],
 meridian:['Meridian Scientific','Parallaxe',0xd1dad6,0xb38a43]
}
export const catalog={
 vesper:['Vesper',392,'aster'],palan:['Palan',336,'kessler'],
 bastide:['Bastide',312,'kessler'],mante:['Mante',129,'helios'],cathedrale:['Cathédrale',504,'orbis'],
 dard:['Dard',108,'helios'],orque:['Orque',219,'meridian'],
 kite:['Milan',154,'meridian'],
 dread:['Zénith',486,'aster'],hangarship:['Alvéole',378,'orbis'],hauler:['Cabestan',162,'kessler'],
 destroyer:['Foudre',112,'aster'],cruiser:['Rempart',246,'orbis'],
 tender:['Nourrice',139,'kessler'],lab:['Spectre',88,'meridian'],
 fork:['Élingue',67,'kessler'],cistern:['Soute',177,'helios'],carrier:['Essaim',186,'aster'],
 frigate:['Vigie',80,'aster'],corvette:['Épervier',52,'aster'],flagship:['Citadelle',218,'orbis'],
 tanker:['Atlas',146,'kessler'],survey:['Prisme',64,'meridian'],courier:['Flèche',38,'helios'],
 miner:['Basalte',94,'kessler'],supply:['Noria',108,'helios'],salvager:['Étau',73,'orbis']
}
// Hostile specimens can be inspected without adding them to the player fleet.
export const exhibits={...catalog,frigate:['Vigie B · Renseignement',80,'aster'],'vigie-a':['Vigie A · Furtif',80,'aster'],'vigie-c':['Vigie C · Interception',80,'aster'],halo:['Halo',812,'orbis'],hive:['Chrysalide',714,'meridian']}
const seal=[26,32,39],titanium=[112,124,132],edge=[176,177,163],gold=[181,129,53]
const rgb=n=>[n>>16,(n>>8)&255,n&255]
export function architecture(kind,yard,detail,ultra,{panel,loft,face,plate}){
 if(!catalog[kind])return
 const [, ,base,mark]=yards[yard]
 const shell=rgb(base),paint=rgb(mark)
 // Frigate 07. Split the main habitat into three pressure sections with
 // expansion joints, closed ends, external frames and separate fairings.
 if(kind==='frigate'){
  for(const s of [-1,1]){
   const y=s*.312
   loft(y,-.116,[[.04,.153,.135],[.18,.199,.193],[.57,.156,.153],[.98,.081,.099]],seal)
   for(let j=0;j<3;j++){
    const x=.14+j*.222,r=.187-j*.021
    loft(y,-.093,[[x,r*.85,r*.85],[x+.026,r,r],[x+.18,r,r],[x+.206,r*.85,r*.85]],j===1?titanium:shell,1)
    if(!detail)continue
    for(const a of [.026,.18])loft(y,-.093,[[x+a-.008,r+.006,r+.006],[x+a+.008,r+.006,r+.006]],edge,1)
    const v=y+s*r
    panel(x+.093,v,-.093,.124,.012,.05,seal)
    for(let i=0;i<4;i++)panel(x+.05+i*.028,v+s*.013,-.092,.014,.006,.017,i===j?[255,211,154,1]:titanium)
   }
   for(let i=0;i<3;i++){
    const x=.032+i*.25
    plate(s,[[x,.21],[x+.236,.23],[x+.231,.399-i*.029],[x+.07,.482-i*.032],[x,.44-i*.029]],.015,.113-i*.017,i===0?paint:shell)
   }
   if(!detail)continue
   // Thermal blankets and recessed inspection panels over the aft buses.
   for(let j=0;j<4;j++){
    const x=-1.24+j*.167
    panel(x,s*.48,-.205,.161,.102,.056,seal)
    panel(x,s*.48,-.263,.139,.081,.012,j===1?gold:titanium)
    for(const k of [-1,1])panel(x+k*.063,s*.48,-.275,.012,.089,.009,edge)
   }
   for(let i=0;i<6;i++){
    const x=-1.21+i*.147
    panel(x,s*.574,.167,.139,.039,.037,seal)
    panel(x,s*.581,.2,.125,.043,.013,i===2?paint:shell)
    if(ultra)for(const d of [-1,1])panel(x+d*.049,s*.58,.214,.011,.018,.003,titanium)
   }
   // Seams, safety markers and sunshades on the raised command blister.
   for(let i=0;i<5;i++){
    const x=-.32+i*.059
    panel(x,s*.151,.443,.051,.035,.034,seal)
    panel(x,s*.186,.442,.039,.004,.014,i===1?[242,220,172,1]:[44,75,90])
    panel(x,s*.167,.481,.056,.049,.004,edge)
   }
   if(ultra)for(let k=0;k<2;k++){
    const y=s*(.356+k*.058)
    loft(y,-.293,[[-1.28,.012,.012],[-.65,.012,.012],[-.19,.012,.012,.108]],k?gold:edge,1)
   }
  }
 }
 // Service spine positions differ between pressure bodies, tanks and cargo racks.
 const [x,y,z,length]={
  dread:[-.52,.46,.38,.96],hangarship:[-.53,.69,.325,.85],hauler:[-.71,.6,.324,.53],
  destroyer:[-.64,.36,.25,.58],cruiser:[-.39,.52,.36,.76],
  tender:[-.43,.55,.31,.52],lab:[-.58,.31,.245,.49],
  fork:[-.67,.56,.257,.41],cistern:[-1.11,.5,.31,.36],carrier:[-.26,.16,.31,.85],
  frigate:[-.74,.344,.296,.58],corvette:[-.89,.47,.21,.56],
  flagship:[-.09,.751,.312,1.58],courier:[-.82,.169,.216,.56],
  tanker:[1.21,.48,.32,.38],miner:[-.39,.584,.51,.73],
  supply:[-.14,.574,.51,1.21],salvager:[-.59,.49,.375,.63],
  survey:[.11,.132,.18,.48]
 }[kind]
 for(const s of [-1,1]){
  const v=y*s
  // Individualised structural layouts below the deck line.
  if(kind==='tanker'){
   for(const a of [-.47,.5]){
    for(const k of [-1,1]){
     panel(a+k*.31,s*.698,-.217,.092,.218,.088,seal)
     panel(a+k*.31,s*.698,-.303,.075,.217,.024,shell)
    }
    if(detail)for(let i=-1;i<=1;i++)loft(s*(.636+i*.084),-.301,[[a-.44,.013,.013],[a+.44,.013,.013]],i===0?gold:edge,1)
   }
  }else if(kind==='miner'||kind==='supply'){
   const n=kind==='miner'?3:4
   for(let j=0;j<n;j++){
    const u=-.56+j*.431
    panel(u,s*.6,-.39,.404,.37,.036,seal)
    for(const d of [-1,1]){
     panel(u+d*.18,s*.6,-.433,.047,.427,.033,paint)
     if(detail)for(let k=-2;k<=2;k++)panel(u+d*.174,s*.6+k*.17,-.467,.033,.019,.006,edge)
    }
    panel(u,s*.6,-.438,.249,.335,.014,shell)
   }
  }else if(kind==='flagship'){
   for(let i=0;i<5;i++){
    const u=-.98+i*.4
    loft(s*.574,-.16,[[u-.18,.147,.089],[u-.12,.2,.17],[u+.13,.2,.17],[u+.18,.155,.095]],i===2?paint:titanium)
    panel(u,s*.574,-.334,.249,.131,.017,shell)
    if(detail)for(let j=-2;j<=2;j++)panel(u+j*.042,s*.574,-.353,.023,.086,.005,seal)
   }
  }else if(kind==='survey'||kind==='courier'){
   const u=kind==='survey'?-.43:-.82
   loft(s*.234,-.107,[[u-.38,.081,.093],[u-.29,.121,.121],[u+.22,.118,.121],[u+.32,.065,.074]],shell,1)
   for(let i=-1;i<=1;i++){
    const k=u+i*.174
    loft(s*.234,-.107,[[k,.13,.13],[k+.028,.13,.13]],i===0?paint:seal,1)
   }
  }else if(kind==='salvager'){
   for(const d of [-1,1]){
    loft(s*.597+d*.092,-.168,[[-.42,.03,.03],[1.36,.029,.029]],edge,1)
    for(let i=0;i<6;i++)panel(-.31+i*.286,s*.597+d*.09,-.147,.052,.061,.092,i===5?paint:seal)
   }
  }else if(kind==='corvette'){
   for(let j=0;j<4;j++){
    const u=-1.24+j*.225
    loft(v,-.131,[[u,.123,.064],[u+.115,.139,.11],[u+.218,.104,.067]],j===1?paint:shell)
   }
  }
  // Common attachment interface. Each yard equips it differently.
  panel(x,v,z-.052,length,.086,.065,seal)
  if(yard==='helios'){
   loft(v,z,[[x-length*.51,.081,.041],[x-length*.32,.123,.094],[x+length*.29,.092,.074],[x+length*.54,.044,.023]],shell)
   panel(x-.01,v,z+.086,length*.43,.031,.009,paint)
  }else if(yard==='aster'){
   for(let j=0;j<3;j++){
    const a=x-length*.5+j*length/3,b=a+length*.31
    plate(s,[[a,y-.077],[b,y-.077],[b,y+.044],[a+.034,y+.088],[a,y+.036]],z+.004,.059,j===1?paint:shell)
   }
  }else if(yard==='kessler'){
   for(let j=-1;j<=1;j++)loft(v+j*.051,z+.038,[[x-length*.49,.024,.024],[x+length*.49,.024,.024]],j?edge:gold,1)
   for(let j=-2;j<=2;j++)panel(x+j*length*.216,v,z+.038,.039,.099,.042,paint)
  }else if(yard==='orbis'){
   for(let j=0;j<5;j++){
    const a=x+(j-2)*length*.2
    panel(a,v,z+.025,length*.185,.084,.032+j%2*.017,[shell,paint,titanium,edge,seal][s>0?j:4-j])
    if(detail)panel(a,v,z+.059+j%2*.017,length*.095,.043,.005,seal)
   }
  }else{
   panel(x,v,z+.017,length*.93,.081,.046,gold)
   for(let i=-2;i<=2;i++)panel(x+i*length*.176,v,z+.064,length*.148,.071,.011,i%2?edge:shell)
   panel(x,v,z+.105,.038,.02,.062,titanium)
   panel(x,v,z+.174,.036,.021,.014,[180,232,255,1])
  }
  if(!ultra)continue
  // Recessed cabin lights in the outboard strip of the service module.
  for(let i=-2;i<=2;i++){
   panel(x+i*length*.155,v+s*.086,z-.047,length*.071,.006,.013,
    i===s?titanium:[255,208,141,1])
  }
  for(const a of [-1,1]){
   const u=x+a*length*.48
   panel(u,v,z+.066,.018,.112,.014,seal)
   for(const j of [-1,1])panel(u,v+j*.097,z+.081,.011,.009,.006,edge)
  }
 }
}
