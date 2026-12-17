// Thrust along +X. Members use centreline endpoints and section half-widths.
export function structures(kind,detail,cinema,{panel,skin,loft,drive,shell,paint,steel,coal,silver,lamp}){
 const bronze=[189,126,56],black=[21,28,34],safety=[246,167,35]
 function brace(a,b,r,c){
  const [x,y,z]=a,[X,Y,Z]=b
  const dx=X-x,dy=Y-y,dz=Z-z,d=Math.hypot(dx,dy),l=Math.hypot(d,dz)
  const u=[-dy/d,dx/d,0],v=[-dx*dz/(l*d),-dy*dz/(l*d),d/l]
  const end=p=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>p.map((n,k)=>n+r*(i*u[k]+j*v[k])))
  skin(end(a),end(b),c)
 }
 function band(x,y,r,width,c){
  loft(y,0,[[x-width,r,r],[x+width,r,r]],c,1)
  if(detail)for(const d of [-1,1]){
   panel(x,y+d*r*.72,r*.71,width*2.35,.04,.027,black)
   panel(x,y+d*r*.72,r*.71+.03,width*1.25,.021,.009,silver)
  }
 }
 for(const s of [-1,1]){
  if(kind==='frigate'){
   const y=.38*s
   band(-1.32,y,.166,.035,steel)
   band(-1.17,y,.255,.033,silver)
   for(const d of [-1,1]){
    brace([-1.33,y+d*.145,.085],[-.99,y+d*.222,.16],.021,bronze)
    brace([-1.17,y+d*.17,-.18],[-.68,y+d*.21,-.19],.026,steel)
    if(detail)for(let j=0;j<2;j++){
     const v=y+d*(.14+j*.042)
     loft(v,.17,[[-1.28,.014,.014],[-1.15,.016,.016,.051],[-.76,.014,.014,.058]],j?bronze:silver,1)
    }
   }
   for(const x of [-1.17,-.61]){
    panel(x,s*.48,.246,.086,.16,.032,steel)
    panel(x,s*.611,.282,.076,.033,.024,silver)
    if(cinema)for(const k of [-1,1])panel(x+k*.023,s*.611,.312,.014,.01,.007,black)
   }
   // Elevating sensor on a recessed turntable with two bearing blocks.
   const a=.31,y0=s*.29
   panel(a,y0,.143,.28,.13,.06,steel)
   for(let j=0;j<12;j++){
    const t=j*Math.PI/6
    panel(a+.087*Math.cos(t),y0+.087*Math.sin(t),.215,.052,.025,.02,j%3?coal:silver)
   }
   panel(a,y0,.243,.15,.076,.034,paint)
   loft(y0,.273,[[a-.06,.04,.04],[a+.09,.04,.04],[a+.26,.021,.021]],black,1)
   continue
  }
  const fork=kind==='fork',tank=kind==='cistern',y=s*(fork?.59:tank?.52:.68),r=fork?.235:.293
  if(!fork)drive(y,r*.84)
  loft(y,0,[[-1.36,r*.76,r*.76],[-1.22,r,r],[-.85,r,r],[-.64,r*.62,r*.7]],shell)
  band(-1.31,y,r*.84,.041,steel)
  panel(-.97,y*.5,0,.49,Math.abs(y)*.58,.14,coal)
  for(const z of [-.14,.14])brace([-1.21,y,z],[-.51,0,z],.05,silver)
  if(detail){
   // Flanged drive mounts and protected lines between the yoke and the engine.
   for(const k of [-1,1]){
    const v=y+k*r*.88
    panel(-1.07,v,.11,.364,.038,.058,coal)
    loft(v,.172,[[-1.28,.018,.018],[-.91,.018,.018]],bronze,1)
    for(let i=0;i<4;i++){
     const x=-1.24+i*.1
     panel(x,v,.173,.027,.039,.024,silver)
     if(cinema)panel(x,v,.199,.012,.014,.006,black)
    }
   }
   for(let j=0;j<6;j++){
    const a=j*Math.PI/3
    panel(-1.32,y+r*.82*Math.cos(a),r*.82*Math.sin(a),.128,.032,.036,bronze)
   }
  }
  if(fork){
   if(s===1)panel(-.57,0,0,.54,.73,.208,steel)
   panel(.48,y,0,2.1,.105,.122,coal)
   for(const d of [-1,1])loft(y+d*.081,.112,[[-.55,.026,.026],[1.52,.026,.026]],silver,1)
   for(let i=0;i<5;i++){
    const x=-.32+i*.41
    panel(x,y,0,.106,.144,.16,i===4?safety:shell)
    brace([x,y+s*.106,.097],[x+.41,y-s*.106,.097],.022,bronze)
   }
   panel(1.43,y,0,.26,.132,.18,safety)
   if(detail){
    for(let j=0;j<5;j++){
     const x=-.32+j*.41
     panel(x,y,.174,.071,.104,.018,steel)
     for(const k of [-1,1])panel(x,y+k*.08,.2,.04,.019,.011,silver)
     if(cinema)for(let k=0;k<4;k++)panel(x+.09+k*.06,y,.129,.027,.054,.009,steel)
    }
   }
   if(s===1){
    loft(.31,.24,[[-.87,.14,.12],[-.55,.219,.213],[-.22,.19,.175],[.07,.128,.081]],shell)
    panel(-.19,.31,.392,.136,.146,.028,black)
    for(let i=-1;i<=1;i++)panel(-.19,.31+i*.09,.423,.094,.035,.007,lamp)
   }
  }else if(tank){
   const b=s*.485
   for(let i=0;i<2;i++){
    const x=-.16+i*1.083
    loft(b,0,[[x-.516,.098,.098],[x-.46,.244,.244],[x-.325,.33,.33],[x+.325,.33,.33],[x+.46,.244,.244],[x+.516,.098,.098]],shell,1)
    for(const d of [-1,1]){
     const a=x+d*.265
     band(a,b,.344,.046,d===1?paint:steel)
     panel(a,b*.5,0,.123,.241,.15,coal)
     for(const k of [-1,1])brace([a,0,k*.148],[a,b,k*.35],.031,steel)
     if(detail)panel(a,b,.36,.125,.061,.027,bronze)
    }
   }
   if(detail)for(let i=0;i<2;i++){
    const x=-.16+i*1.083
    for(const k of [-1,1]){
     const v=b+k*.14
     loft(v,.306,[[x-.264,.012,.012],[x+.264,.012,.012]],steel,1)
     for(let j=-1;j<=1;j++)panel(x+j*.181,v,.315,.026,.031,.013,silver)
    }
    panel(x,b,.344,.157,.081,.017,black)
    panel(x,b,.364,.124,.064,.012,paint)
    if(cinema)for(let j=-2;j<=2;j++)panel(x+j*.022,b+.044,.38,.012,.01,.004,silver)
   }
   loft(b,.372,[[-.85,.024,.024],[1.26,.024,.024]],bronze,1)
   panel(1.26,b,.31,.11,.08,.066,steel)
  }else{
   panel(.18,y*.55,0,2.41,.2,.17,steel)
   for(const d of [-1,1])panel(.15,y,d*.16,2.18,.34,.041,coal)
   for(let j=0;j<4;j++){
    const x=-.64+j*.51
    panel(x,y,0,.052,.36,.25,shell)
    panel(x+.24,y,.208,.412,.311,.04,steel)
    panel(x+.24,y+s*.296,.258,.398,.019,.016,paint)
    panel(x+.23,y+s*.15,0,.24,.218,.088,black)
    for(const k of [-1,1]){
     panel(x+.23+k*.124,y+s*.21,0,.064,.186,.057,silver)
     panel(x+.23+k*.124,y+s*.401,0,.048,.009,.037,lamp)
    }
    if(detail)for(const d of [-1,1]){
     panel(x+.24+d*.173,y,.261,.027,.218,.019,silver)
     for(const k of [-1,1])panel(x+.24+d*.173,y+k*.19,.282,.024,.021,.008,bronze)
    }
    if(detail)for(let k=-2;k<=2;k++)panel(x+.24+k*.067,y,.256,.04,.19,.01,k?coal:silver)
   }
  }
 }
 if(kind!=='frigate'){
  const end=kind==='fork'?-.18:1.67
  loft(0,0,[[-1.42,.155,.14],[-1.17,.247,.256],[end-.31,.223,.275],[end,.135,.14]],shell)
  if(kind!=='fork')panel(1.29,0,.286,.28,.175,.064,coal)
  if(detail)for(let i=0;i<9;i++)panel(-1.1+i*(end+.78)/9,0,.269,.055,.116,.016,i===3?paint:steel)
 }
}
