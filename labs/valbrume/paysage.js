// Planes in world pixels, cached once. Nearer planes track the camera faster.
let seed=1812
export const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const {floor:F,sin,cos,PI}=Math
let c
export function use(ctx){c=ctx;c.imageSmoothingEnabled=false}
export function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(F(x),F(y),Math.ceil(w),Math.ceil(h))}
export function oval(x,y,w,h,col){
 for(let j=-h;j<=h;j++){
  const r=Math.round(w*Math.sqrt(1-(j/h)**2))
  rect(x-r,y+j,2*r+1,1,col)
 }
}
export function line(x,y,X,Y,col,w=1){
 const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1)
 for(let i=0;i<=n;i++)rect(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,col)
}
export function glow(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');rect(x-r,y-r,2*r,2*r,g)
}
const leaf=['#103b38','#195445','#297045','#579646','#92b947','#cee065']
const red=['#5c2a42','#8f3433','#c44b29','#df6f2c','#fca941','#ffdf69']
function crown(x,y,r,p){
 oval(x,y,r,F(r*.77),p[0])
 for(let i=0;i<r*3;i++){
  const a=rand()*6.28,d=rand()*r,u=x+cos(a)*d,v=y+sin(a)*d*.72,k=Math.min(4,Math.max(0,F(2.2+(y-v)/r*3+(x-u)/r+rand()-.5)))
  const b=2+F(rand()*r*.22)
  oval(u,v,b,F(b*.75),p[k])
  for(let j=0;j<b;j++)rect(u+rand()*2*b-b,v-b*.5+rand()*b*.7,1+rand()*2,1,p[k+1])
 }
}
function tree(x,y,s,p=leaf){
 oval(x+7,y,22*s,4,'#10223265')
 for(let j=-3;j<=3;j++)line(x+j*s,y,x+2+j*s,y-48*s,j<0?'#693e33':'#422e31',2)
 for(let i=-1;i<=1;i++){
  line(x,y-17*s,x+i*17*s,y-45*s,'#432d30',3)
  crown(x+i*15*s,y-(i?43:62)*s,F(s*23),p)
 }
}
const wood='#492e30',light='#b07242'
function windowAt(x,y){
 rect(x-2,y-2,14,18,wood);rect(x,y,10,14,'#f2973b');rect(x,y+5,10,8,'#ffde72')
 rect(x+4,y,2,14,wood);rect(x,y+6,10,2,wood);rect(x-3,y+14,16,2,light)
 glow(x+5,y+7,17,'#ffb4384d')
}
function house(x,y,w,roof){
 const h=F(w*.61),t=y-h
 oval(x+10,y,w*.8,8,'#1c2a305e')
 rect(x-w/2,t,w,h,'#643e35')
 rect(x-w/2+2,t,w-12,h-6,'#dec18a')
 for(let a=0;a<90;a++)rect(x-w/2+rand()*(w-15),t+rand()*(h-5),3,2,'#ac654337')
 for(let a=-2;a<=2;a++)rect(x+a*(w-12)/4-3,t,4,h,wood)
 for(let a=0;a<3;a++)rect(x-w/2,t+a*h*.46,w,4,wood)
 for(let a of [-1,1]){
  line(x+a*w*.43,t+3,x+a*w*.25,t+h*.42,wood,3)
  windowAt(x+a*w*.32-7,y-23)
 }
 rect(x-11,y-28,22,28,wood);rect(x-8,y-25,16,24,'#814837')
 for(let a=0;a<4;a++)rect(x-7+4*a,y-24,1,24,light)
 rect(x+4,y-13,2,2,'#ffd582')
 rect(x-17,y-2,34,3,'#b49575');rect(x-20,y+1,40,2,'#775555')
 rect(x+w*.24,t-38,10,32,'#805044');rect(x+w*.24-2,t-40,14,5,wood)
 for(let j=0;j<9;j++){
  const a=w*.43+j*1.6
  rect(x-a,t-31+j*4,2*a,6,roof[0])
  for(let k=0;k<2*a-4;k+=6){
   rect(x-a+k,t-31+j*4,5,4,roof[1+F(rand()*2)])
   rect(x-a+k,t-31+j*4,5,1,roof[3])
  }
 }
 rect(x-w*.43-3,t-34,w*.86+6,4,wood);rect(x-w*.43-3,t-34,w*.86+6,1,'#ffd283')
 for(let j=0;j<24;j++)rect(x-j,t-22+j,2*j+1,2,j<21?'#724232':'#452936')
 windowAt(x-5,t-14)
 for(let i of [-1,1])line(x,t-26,x+i*27,t+1,roof[2],4)
 for(let i=0;i<7;i++)crown(x-w*.6+rand()*w*1.2,y-3,4,leaf)
}
export function road(x){return 21+sin(x*.012)*5+cos(x*.023)*3}
export const river=505
export function landscape(){
 const planes=[]
 function plane(z,draw){
  const b=document.createElement('canvas');b.width=2350;b.height=660
  use(b.getContext('2d'));c.translate(500,420);draw();planes.push([b,z])
 }
 plane(.12,()=>{
  const g=c.createLinearGradient(0,-285,0,-60)
  g.addColorStop(0,'#578da9');g.addColorStop(.7,'#ffd696');g.addColorStop(1,'#ffefba')
  rect(-500,-420,2350,660,g)
  oval(340,-178,31,31,'#fff6ce');glow(340,-178,115,'#fff6cc99')
  for(let i=0;i<65;i++)oval(rand()*1500-350,-110-rand()*130,25+F(rand()*64),2+F(rand()*6),'#fff3d545')
 })
 plane(.33,()=>{
  for(let j=0;j<3;j++)for(let x=-500;x<1850;x++){
   const h=F(-125+j*34+sin(x*.018+j)*29+cos(x*.048)*7+rand()*4)
   rect(x,h,1,300,['#8b93a1','#798496','#456679'][j])
  }
  // Distant walled citadel
  for(const [x,t,w] of [[214,-118,23],[248,-159,15],[266,-130,24],[227,-142,22],[285,-116,13],[208,-109,12],[255,-121,17]]){
   rect(x,t,w,-t-65,'#727994');rect(x,t,w*.43,-t-65,'#bc9c95')
   for(let j=0;j<w*1.35;j++)rect(x+w/2-j*.46,t-w*1.35+j,j*.92+1,1,'#515a7a')
   for(let j=0;j<3;j++){
    rect(x+3,t+4+j*10,2,4,'#615978');rect(x+w-4,t+4+j*10,2,4,'#faca89')
   }
   rect(x-1,t,w+2,2,'#605472')
   if(w>13){rect(x+w/2,t-w*1.35-8,1,11,'#54586e');rect(x+w/2,t-w*1.35-8,7,3,'#be4c35')}
  }
  for(let i=0;i<60;i++)oval(193+rand()*120,-86+rand()*19,11,8,'#586e80')
 })
 plane(.67,()=>{
  for(let x=-420;x<1550;x+=8)crown(x,-53+sin(.02*x)*13,17,['#234859','#305564','#416a6a','#527e74','#69947f','#86a983'])
  for(let x=-300;x<1560;x+=62)house(x,-14,49,['#263d50','#436075','#537488','#719196'])
  rect(-500,-140,2350,210,'#a5cbce36')
 })
 plane(1,()=>{
  rect(-500,-30,2350,320,'#678e43')
  for(let x=-350;x<1620;x+=8)crown(x,-20,16,leaf)
  for(let x=-400;x<1680;x+=20){
   if(Math.abs(x-river)>56)tree(x,-18+rand()*18,.75+rand()*.65,x>800&&rand()<.66?red:leaf)
  }
  for(let i=0;i<22000;i++){
   const x=rand()*1880-290,y=rand()*160-25
   rect(x,y,rand()*4,1,rand()<.6?'#335f3970':'#b8cd525f')
  }
  for(let x=-400;x<1700;x++){
   const y=road(x)
   rect(x,y-14-rand()*4,1,33+rand()*3,'#d7ad71')
   for(let i=0;i<8;i++)rect(x,y+rand()*31-16,rand()*4,1,rand()<.5?'#b57c54':'#f1cb85')
  }
  for(let i=0;i<4700;i++){
   const x=rand()*1650-180,y=road(x)+(rand()<.5?-1:1)*(18+rand()*37)
   line(x,y,x+rand()*4-2,y-4,'#38733e')
   rect(x,y-5,2,2,['#ffed97','#fffade','#f57962','#d5a5ef','#9cc952'][F(rand()*5)])
  }
  const clay=['#622e34','#ac432e','#d66231','#ff9650'],slate=['#223345','#315968','#40787e','#74aaa1']
  for(const [x,w] of [[-90,98],[42,92],[269,112],[735,90],[842,78]])house(x,road(x)-26,w,x===735||x===42?slate:clay)
  for(const x of [133,365,635,922,1162,1230])tree(x,road(x)-24,1.42,x===365||x>850?red:leaf)
  // Stagger the layers of the gorge. Leave the bridge clear above it.
  for(let row=0;row<8;row++){
   const y=-101+row*14
   for(let i=-5;i<=5;i++){
    const x=river+i*14+rand()*6
    const Y=y+rand()*7
    oval(x,Y,13,13,'#273e42')
    oval(x-2,Y-3,11,9,rand()<.5?'#4b5854':'#51665d')
    oval(x-5,Y-8,7,3,'#82866b')
    if(row===0||rand()<.4)crown(x,Y-9,6+F(rand()*6),leaf)
   }
  }
  for(let x=463;x<547;x++){
   const y=road(x)
   rect(x,y-37,1,250,'#246f79')
   rect(x,y-37,1,22,'#41999b')
  }
  for(let i=0;i<80;i++){
   const side=i%2?1:-1,y=rand()*122-6,x=505+side*(45+rand()*10)
   oval(x,y,10,6,'#35403f');oval(x-2,y-2,8,4,'#75826a')
   if(i%3)crown(x+5*side,y-4,7,leaf)
  }
  for(let i=-25;i<=25;i++){
   const y=-103+rand()*5
   rect(505+i,y,1,-y-5,Math.abs(i)>20?'#51afae':i%3?'#88d7cf':'#a6ece1')
   rect(505+i,y,1,3+rand()*10,'#dcfff4')
  }
  for(let i=0;i<300;i++)rect(464+rand()*79,rand()*180,rand()*9,1,'#82dbbd')
  for(let i=0;i<45;i++)oval(478+rand()*54,-9-rand()*10,3+F(rand()*4),3,'#daf9e9bd')
  for(let i=0;i<29;i++){
   const x=447+4*i,y=road(x)-19
   rect(x,y,4,39,wood);rect(x,y,3,36,i%2?light:'#c18a52')
  }
  for(let x=447;x<=563;x+=29){
   rect(x,road(x)-36,4,22,wood);rect(x,road(x)-36,4,2,'#e8b060')
   if(x<563)line(x,road(x)-29,x+29,road(x+29)-29,wood,2)
  }
  for(const x of [202,399,608,912,1090]){
   const y=road(x)-18
   rect(x,y-42,3,42,wood);rect(x-2,y-43,17,3,light);rect(x+8,y-40,8,13,wood)
   rect(x+9,y-38,6,9,'#ffdf78');glow(x+12,y-34,18,'#ff9b37aa')
  }
 })
 plane(1.16,()=>{
  for(let x=-320;x<1800;x+=11)crown(x,107+sin(x*.034)*19,18,leaf)
  for(let x=-380;x<1740;x+=90+rand()*120)tree(x,165,1.28,rand()<.2?red:leaf)
  const g=c.createLinearGradient(0,66,0,180);g.addColorStop(0,'#10253000');g.addColorStop(1,'#0e2429')
  rect(-500,66,2350,190,g)
 })
 return planes
}
