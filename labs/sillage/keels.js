// Local X is thrust, +Z is dorsal. A plate owns a contiguous vertex range,
// so an impact can peel the casing without cutting the pressure vessel.
export function capitalShip(kind,yard,{loft,panel,plate,drive,shell,paint,detail,cinema,vertices,livery}){
 const dread=kind==='dread',span=dread?.66:.69,armor=[]
 const graphite=[29,34,41],gun=[73,79,86],rim=[174,178,180],brass=[167,108,58]
 const bone=shell.map((c,i)=>Math.round(.38*c+.62*[206,201,194][i]))
 const blue=[147,221,255,1],warm=[255,179,93,1]
 const tube=(a,b,y,z,r,c)=>loft(y,z,[[a,r,r],[b,r,r]],c,1)
 const jacket=(x,side,build)=>{
  const start=vertices.length/10
  build()
  armor.push({x,side,start,end:vertices.length/10})
 }
 // A continuous black keel behind the expansion joints and the split bow.
 loft(0,0,[[-1.48,.21,.2],[-1.31,.35,.29],[-.65,.36,.29],[.57,.28,.21],[1.39,.12,.12]],graphite)
 for(const s of [-1,1]){
  const y=s*span
  // Twin outriggers carry thrust back through two transverse frames.
  for(const x of [-1.08,-.58]){
   panel(x,s*.48,0,.26,.23,.15,gun)
   panel(x,s*.47,.152,.19,.19,.023,rim)
   panel(x,s*.45,.174,.12,.15,.01,paint)
  }
  drive(y,dread?.225:.18)
  loft(y,0,[[-1.31,.17,.22],[-1.19,.2,.29],[-.68,.17,.245],[dread?.36:-.21,.1,.132]],gun)
  for(const j of [0,1,2]){
   const x=-1.145+j*.29,r=.194-j*.022
   loft(y,0,[[x-.138,r,.26],[x+.106,r,.26],[x+.139,r-.027,.21]],j===1?shell:bone)
   panel(x,y+s*r,0,.194,.013,.081,graphite)
   panel(x,y+s*(r+.012),0,.136,.009,.038,j===0?paint:gun)
   if(detail)for(let k=-2;k<=2;k++)panel(x+k*.027,y+s*(r+.022),0,.009,.005,.033,rim)
  }
  // Scarfed outer nacelle rails and captive actuator sleeves.
  loft(s*(span+.172),-.086,[[-1.42,.022,.028],[-1.26,.072,.054],[-.67,.054,.041],[-.29,.018,.019]],bone)
  loft(s*(span+.15),.118,[[-1.24,.043,.031],[-.61,.045,.054],[-.26,.016,.026]],rim)
  loft(y,.265,[[-1.46,.092,.032],[-1.23,.174,.057],[-.69,.155,.066],[-.43,.107,.015]],gun)
  if(detail){
   for(const k of [-1,1]){
    tube(-1.38,-.37,y+k*.119,.248,.021,gun)
    tube(-1.31,-.42,y+k*.119,.254,.014,brass)
    for(let i=0;i<6;i++)panel(-1.31+.138*i,y+k*.119,.26,.034,.029,.019,rim)
   }
   for(let j=0;j<4;j++){
    const x=-1.24+.216*j
    panel(x,y,.331,.197,.13,.021,j===2?shell:bone)
    panel(x,y,.354,.152,.092,.008,gun)
    for(let k=0;k<6;k++)panel(x-.062+.025*k,y,.364,.013,.081,.006,rim)
   }
   for(let i=0;i<3;i++){
    const z=-.047+i*.043
    tube(-.54,.56,s*.39,z,.015,i===1?brass:gun)
   }
  }
  if(livery!=='plain'){
   for(let j=0;j<(livery==='race'?3:1);j++){
    const x=-1.24+j*.052
    plate(s,[[x,span-.131],[x+.035,span-.131],[x+.11,span+.131],[x+.075,span+.131]],.352,.018,j===1?rim:paint)
   }
   if(livery==='mantle')for(let j=0;j<3;j++){
    const x=-.93+j*.151
    plate(s,[[x,span-.103],[x+.16,span-.103],[x+.1,span+.12],[x-.027,span+.12]],.353,.021,j===1?rim:paint)
   }
  }
  // Armoured dorsal shoulders over a recessed conduit gallery.
  for(let j=0;j<6;j++){
   const x=-1.16+j*.388,w=(dread?.46:.37)-Math.max(0,j-2)*.048,h=.296-.026*Math.max(0,j-1)
   const v=s*w
   panel(x,v*.8,0,.368,.086,h*.7,gun)
   for(const k of [-1,1])tube(x-.2,x+.2,v*.91,k*.081,.034,k>0?brass:gun)
   for(const k of [-1,1])panel(x+k*.116,v,0,.036,.048,.128,rim)
   jacket(x,s,()=>{
    const c=j===2?shell:j===4?rim:bone
    loft(v*.55,0,[[x-.186,w*.49,h*.88],[x-.15,w*.55,h],[x+.11,w*.55,h],[x+.184,w*.47,h*.86]],c)
    panel(x-.005,v*1.1,0,.288,.038,.108,j===2?paint:gun)
    panel(x-.043,v*1.19,.012,.17,.008,.057,c)
    panel(x,v*.64,h,.25,.079,.014,j%2?rim:shell)
    if(j===1||j===3)loft(v*.84,.102,[[x-.23,.036,.053],[x-.12,.067,.135],[x+.34,.034,.091]],rim)
    if(!detail)return
    for(const k of [-1,1]){
     panel(x+.093,v*.64+k*.048,h+.015,.026,.008,.005,graphite)
     panel(x+.077,v*1.206,k*.042,.035,.01,.009,k>0?warm:graphite)
    }
    if(!cinema)return
    for(let i=0;i<8;i++){
     panel(x-.104+i*.019,v*.62,h+.015,.011,.043,.004,gun)
     panel(x-.107+i*.019,v*1.23,.019,.01,.004,.012,i%3?graphite:blue)
    }
   })
  }
  // A rangefinder and an offset recoil bed bridge the two forward cradles.
  loft(s*.233,.016,[[.13,.098,.175],[.66,.111,.134],[.88,.085,.094],[1.31,.044,.061]],shell)
  loft(s*.325,.012,[[.11,.037,.091],[.37,.078,.115],[.69,.048,.077],[.88,.026,.069]],bone)
  tube(.51,1.19,s*.317,.064,.03,gun)
  if(detail){
   for(let i=0;i<5;i++)panel(.22+.068*i,s*.402,.027,.039,.018,.047,i===1?paint:gun)
   for(let i=0;i<7;i++)panel(.88+.082*i,s*.236,-.014,.055,.015,.035,i%3?gun:rim)
  }
  // The battleship carries broad swept magazines, the cruiser two narrow lances.
  if(dread){
   // A barbette on each shoulder carries two independently sleeved cannon.
   for(let j=0;j<2;j++){
    const x=-.45+j*.46,v=s*(.61-j*.121)
    loft(v,.219,[[x-.17,.078,.05],[x-.082,.108,.103],[x+.109,.099,.085]],gun)
    panel(x,v,.314,.181,.074,.013,bone)
    for(const k of [-1,1]){
     tube(x+.047,x+.54,v+k*.046,.258,.019,graphite)
     tube(x+.08,x+.236,v+k*.046,.258,.033,rim)
     if(detail)tube(x+.47,x+.546,v+k*.046,.258,.024,gun)
    }
   }
   // Two sloped armour belts enclose a recessed deck along the swept flank.
   const belt=[[-1.28,.27],[.92,.17],[.4,.59],[-.47,.93],[-1.18,.87]]
   plate(s,belt,-.177,.105,shell)
   plate(s,belt,.045,.112,bone)
   plate(s,belt.map(([a,b])=>[a,b*.93]),-.094,.152,graphite)
   if(detail)for(let j=0;j<7;j++){
    const x=-.412+j*.113,y=.853-j*.043
    panel(x,s*y,-.012,.071,.016,.008,j%3?warm:gun)
    panel(x-.045,s*(y+.027),-.012,.016,.031,.069,gun)
   }
   for(let j=0;j<4;j++){
    const x=-.66+j*.29,w=.91-j*.112
    plate(s,[[x-.16,.36],[x+.1,.33],[x+.19,w-.126],[x-.13,w]],.125,.081,j===2?paint:bone)
    if(detail)for(let k=0;k<4;k++)panel(x-.08+.047*k,s*.48,.21,.031,.067,.009,graphite)
   }
   loft(s*.38,.01,[[.27,.17,.138],[.85,.115,.115],[1.31,.069,.086]],graphite)
   for(const k of [-1,1]){
    loft(s*.38,.087*k,[[.19,.137,.039],[.52,.194,.095],[.99,.138,.061],[1.39,.071,.033]],k>0?bone:shell)
    tube(1.17,1.56,s*.38,k*.044,.03,gun)
    if(detail){
     tube(1.36,1.433,s*.38,k*.044,.041,rim)
     tube(1.521,1.559,s*.38,k*.044,.032,graphite)
    }
   }
  }
  const b=s*(dread?.107:.135)
  loft(b,0,[[.87,.119,.182],[1.15,.12,.156],[1.42,.09,.093],[1.67,.061,.071]],bone)
  panel(1.23,b,.141,.19,.075,.016,gun)
  panel(1.47,b,.096,.2,.053,.012,shell)
  panel(1.67,b,0,.012,.039,.037,graphite)
  panel(1.678,b,0,.01,.027,.012,blue)
  if(detail){
   for(let k=0;k<3;k++)tube(1.36,1.7+.033*k,b+(k-1)*.025,-.03,.008,gun)
   for(let j=0;j<9;j++)panel(-1.37+j*.014,s*.279,.054,.008,.012,.013,j%3?warm:gun)
   // Paired service lines and regularly spaced saddles along the ventral trench.
   for(let k=0;k<3;k++)tube(-1.26,.72,s*(.064+k*.033),-.293,.013,k===1?brass:gun)
   for(let j=0;j<10;j++)panel(-1.24+j*.208,s*.093,-.295,.022,.064,.021,rim)
  }
 }
 // Stepped dorsal ridge, recessed fire control and paired optical rails.
 loft(0,.27,[[-1.34,.126,.069],[-.96,.21,.076],[-.43,.15,.046],[.22,.11,.041],[.6,.074,.029,-.069]],gun)
 for(const s of [-1,1]){
  loft(s*.094,.329,[[-1.16,.077,.034],[-.86,.099,.062],[-.64,.077,.06],[-.32,.052,.023]],bone)
  loft(s*.066,.211,[[.39,.052,.035],[.86,.064,.037],[1.19,.042,.016,-.05]],rim)
  if(detail){
   for(let j=0;j<4;j++)panel(-.95+.072*j,s*.105,.395,.041,.046,.006,graphite)
   tube(.32,1.02,s*.067,.236,.014,gun)
   for(let j=0;j<5;j++)panel(-.24+j*.092,s*.041,.323,.064,.03,.016,j%2?shell:rim)
  }
 }
 // Yard-specific antenna count and identification bands.
 const aerials=['aster','helios','kessler','orbis','meridian'].indexOf(yard)+1
 panel(-1.387,0,.224,.16,.154,.064,gun)
 for(let i=0;i<aerials;i++)panel(-1.39,(i-(aerials-1)/2)*.052,.297,.076,.014,.028,paint)
 if(dread){
  drive(0,.248)
  loft(0,-.08,[[-1.3,.28,.254],[-.79,.265,.29],[.47,.186,.244]],gun)
  // Recessed panoramic bridge with a split roof, armoured shutters and mast.
  loft(0,.334,[[-.926,.157,.051],[-.69,.258,.108],[-.262,.18,.097],[.105,.09,.03]],gun)
  loft(0,.435,[[-.805,.158,.037],[-.572,.219,.069],[-.261,.139,.04]],graphite)
  loft(0,.501,[[-.88,.073,.018],[-.647,.242,.043],[-.411,.182,.036],[-.256,.112,.019]],bone)
  for(const s of [-1,1]){
   for(let j=0;j<6;j++){
    const y=.217-Math.abs(j-2)*.013
    panel(-.655+j*.043,s*y,.452,.03,.011,.009,j===1?gun:warm)
   }
   loft(s*.077,.536,[[-.84,.026,.015],[-.69,.059,.042],[-.333,.023,.016]],shell)
   if(detail){
    panel(-.657,s*.079,.593,.058,.021,.048,gun)
    panel(-.657,s*.079,.666,.016,.007,.062,rim)
    panel(-.657,s*.079,.728,.023,.009,.006,warm)
   }
  }
 }
 return armor
}

// A living hull swept along curved ribs, with the exposed brood chamber
// nestled between the dorsal and ventral shells.
export function colony({loft,skin,face,detail,cinema,larva}){
 const pearl=[175,181,198],slate=[92,102,128],root=[37,32,49],iris=[255,163,59,1]
 const n=larva?6:cinema?32:detail?16:8
 function rib(side,a,b,path,color){
  let last
  for(let i=0;i<=n;i++){
   const t=i/n,[y,z,w,h,bank]=path(t),x=a+(b-a)*t
   const ring=[[0,1],[.84,.46],[1,-.16],[.45,-.92],[-.35,-1],[-1,-.28],[-.7,.58]].map(([u,v])=>
    [x,side*(y+u*w),z+v*h+u*bank*w])
   if(side<0)ring.reverse()
   if(last)skin(last,ring,color)
   else face(ring,color)
   last=ring
  }
  face(last.reverse(),color)
 }
 loft(0,0,[[-1.54,.18,.12],[-.88,.63,.244],[-.29,.52,.205],[.95,.187,.124],[1.68,.012,.02]],root,1)
 for(const s of [-1,1]){
  for(const sign of [-1,1]){
   for(let j=0;j<(larva?2:5);j++){
    const a=-1.52+.09*j,b=1.77-.17*j
    rib(s,a,b,t=>{
     const sweep=Math.sin(Math.PI*t**.68),lobe=.025+sweep
     const y=(.066+j*.139)*lobe+.068*(1-t)
     const z=sign*(.309-.035*j+.042*Math.sin(9*t+j))*lobe
     return [y,z,.113*lobe,.068*lobe,-sign*(.26+.09*j)]
    },[pearl,slate,pearl,[128,144,167],pearl][j])
   }
   for(let k=0;k<(larva?1:4);k++){
    const a=-1.05+k*.223
    rib(s,a-.46,a+.31,t=>[.99-.55*t-.038*k,.31*sign*(1-t),.006+.066*t,.008+.064*t,-sign*.38],k%2?slate:pearl)
   }
  }
  if(larva){
   loft(s*.38,0,[[-1.28,.047,.049],[-.84,.29,.206],[.78,.082,.08]],slate)
   loft(s*.49,0,[[-1.26,.033,.026],[-.82,.22,.076],[.44,.05,.05]],iris)
   continue
  }
  for(let i=0;i<(detail?52:16);i++){
   const t=i/(detail?52:16),x=-1.21+2.38*t
   const y=.18+.443*Math.sin(Math.PI*(.11+.87*t)**.69)
   const z=.027*Math.sin(i*31)
   loft(s*y,z,[[x,.012,.005],[x+.017,.013,.008]],i%5===1?root:iris)
   if(cinema)for(let k=1;k<=3;k++){
    const u=x+.009*k
    loft(s*(y+.017),z-.012*k,[[u,.005,.003],[u+.006,.005,.003]],k===2?slate:iris)
   }
  }
  if(detail)for(let j=0;j<17;j++){
   const x=-1.27+.116*j
   rib(s,x,x+.38,t=>{
    const f=Math.sin(Math.PI*(.08+.035*j+.127*t)**.68)
    return [(.49-.22*t)*f,(.23+.053*t)*f,.023*(1.1-t),.027*(1.1-t),-.6]
   },j%4?slate:pearl)
  }
 }
}
