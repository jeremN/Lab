// Each campus occupies a whole lot. Dimensions below are fractions of the
// available footprint; all pieces follow the tangent of the same street.
export function campus(add,meshes,x,y,angle,spread,style,rand,accent,winter,detail,closeUp){
 const {glass,trim,block,glow,canopy}=meshes
 const shell=winter?0xe5f2f4:0xd9e1d9,steel=0x344555
 const tint=[0x287a89,0x286089,0x375369,0x49887d][Math.floor(rand()*4)]
 const light=[0x8af9ff,0xffba57,0x8ae6f3][style%3]
 const co=Math.cos(angle),si=Math.sin(angle)
 function part(mesh,u,v,z,w,h,d,color){
  const a=u*.0084,b=v*.0069*spread
  add(mesh,x+co*a-si*b,y+si*a+co*b,z,w*.0084,h,d*.0069*spread,color,angle)
 }
 part(trim,0,0,-.00068,1,.00122,1,steel)
 part(trim,0,0,.00054,.97,.00017,.97,shell)
 function tower(u,v,w,d,h,kind){
  const base=.00071,top=base+h
  part(glass,u,v,base,w,h,d,tint)
  part(trim,u,v,top,w*1.04,.00028,d*1.04,shell)
  if(!detail)return
  part(trim,u,v,top+.00028,w*.79,.00014,d*.79,steel)
  if(closeUp){
   // Window maintenance tracks flank the service core and roof access.
   for(const sign of [-1,1]){
    part(block,u+sign*w*.35,v,base,w*.042,h,d*1.01,steel)
    part(block,u+sign*w*.35,v,base,w*.023,h,d*1.04,shell)
   }
   if(kind===2){
    const roof=top+.0005+h*.25
    part(trim,u+w*.09,v,roof,w*.58,.00013,d*.68,steel)
    for(let i=-1;i<=1;i++)part(block,u+w*(.09+i*.15),v,roof+.00013,w*.124,.00009,d*.43,0x337990)
    part(block,u+w*.29,v+d*.17,roof+.00013,.011,.00089,.012,light)
   }
  }
  if(kind===0){
   // Paired vertical fins and a recessed illuminated service spine.
   for(const side of [-1,1]){
    part(block,u+side*w*.47,v,base,.067,h+.00082,d*.33,shell)
    for(let j=1;j<=4;j++)part(block,u+side*w*.47,v,base+h*j/5,.072,.00013,d*.35,steel)
    part(glow,u+side*w*.516,v,base+h*.39,.013,h*.56,d*.12,light)
   }
   part(trim,u,v,top+.00042,w*.38,.00059,d*.56,accent)
   part(block,u,v,top+.001,.016,.00156,.018,steel)
  }else if(kind===1){
   for(let j=1;j<=3;j++){
    part(trim,u,v,base+h*j/4,w*1.1,.00021,d*1.09,shell)
   }
   part(trim,u,v,top+.00042,w*.7,.00009,d*.63,0x779643)
   for(let j=-1;j<2;j++)part(canopy,u+j*w*.16,v,top+.00054,.032,.00029,.044,0x497942)
  }else{
   part(glass,u+w*.09,v,top+.00028,w*.74,h*.25,d*.85,tint)
   part(trim,u+w*.09,v,top+.00028+h*.25,w*.76,.00022,d*.88,shell)
   part(glow,u,v,top-.00021,w*1.02,.00019,d*1.02,light)
   part(block,u-w*.38,v,base,.065,h*1.38,d*.33,accent)
  }
 }
 const h=.007+rand()*.009
 const side=rand()<.5?1:-1
 if(style===0){
  tower(-.19*side,0,.39,.69,h,rand()<.55?0:2)
  tower(.22*side,.06,.29,.53,h*.69,rand()<.5?1:2)
  part(block,0,0,h*.53,.39,.00064,.16,shell)
 }else if(style===1){
  tower(0,-.2,.76,.35,h*.48,1)
  tower(-.26,.18,.24,.31,h*.32,1)
  tower(.26,.18,.24,.31,h*.26,1)
  part(trim,0,.18,.00071,.21,.00009,.44,0x49b6bd)
 }else if(style===2){
  tower(.09,0,.47,.59,h,2)
  tower(-.26,-.1,.2,.6,h*.55,0)
  part(trim,0,0,.00071,.91,.00123,.85,steel)
 }else{
  tower(-.17,.08,.42,.56,h*.56,1)
  tower(.21,-.13,.29,.44,h*.8,rand()<.6?2:0)
 }
}
