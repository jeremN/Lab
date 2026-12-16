'use strict'
function valley(last){
 const g=document.querySelector('canvas').getContext('2d')
 let seed=357
 const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 function oval(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
 function poly(c,...p){g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
 function line(x,y,u,v,c,w){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 const q=data.turn%4,snow=q===3
 g.fillStyle=['#a1bb65','#b6be61','#cda250','#dadfcc'][q];g.fillRect(0,0,1080,800)
 for(let i=0;i<8000;i++)oval(rand()*1080,rand()*800,rand()*5,2,i%3?'#3e67221c':'#ffffa638')
 function tree(x,y,r){
  oval(x+r*.34,y,r*.89,r*.36,'#233d2855')
  line(x,y,x,y-r,'#6b4529',7)
  for(let i=0;i<4;i++){
   const k=r*(1-i*.15)
   oval(x,y-r*.6-i*r*.31,k,k*.62,['#234d39','#39704b','#54884a','#7f9f4f'][i])
   oval(x-k*.18,y-r*.76-i*r*.31,k*.7,k*.37,snow?'#e7ebd8':q===2?'#cf702c':'#9db953')
  }
 }
 for(let y=-15;y<224;y+=26)for(let x=0;x<1120;x+=38)if(y<145||x<125||x>880)tree(x+rand()*28,y,19+rand()*26)
 const stream=y=>125+94*Math.sin(y*.007+1)
 for(const [w,c] of [[105,'#d7c68b'],[86,'#327e7b'],[68,'#63b5ae']]){
  for(let y=-10;y<820;y+=5)line(stream(y),y,stream(y+6),y+6,c,w)
 }
 for(let i=0;i<230;i++){const y=rand()*800;oval(stream(y)+rand()*61-30,y,2,6,'#a8e3cc99')}
 for(const [x,y,a,b] of [[50,308,543,310],[540,307,563,736],[563,736,1025,677],[546,308,1080,230]])line(x,y,a,b,'#ecd092',43)
 for(let i=0;i<16;i++)line(119+i*8,278,119+i*8,336,i%2?'#8a502b':'#aa6736',8)
 function home(x,y,k){
  g.save();g.translate(x,y);g.scale(k,k)
  oval(17,0,87,27,'#54381244')
  poly('#d59b60',-60,-64,0,-94,60,-64,60,-9,0,18,-60,-8)
  poly('#ffe1a3',-60,-64,0,-38,0,18,-60,-8)
  poly('#ffedc6',0,-38,30,-92,60,-64,0,-38)
  for(let i=0;i<3;i++)line(-55+i*26,-64+i*11,-55+i*26,-6+i*11,'#664437',5)
  poly('#573532',16,-33,39,-42,39,0,16,10)
  poly('#702e24',-69,-64,-34,-123,32,-94,2,-33)
  for(let i=0;i<8;i++)line(-66+i*4,-68-i*7,3+i*4,-38-i*7,snow?'#f7f3e5':i%2?'#bf5126':'#d56932',9)
  line(32,-97,68,-62,'#803726',9)
  poly('#70402d',-34,-118,-34,-146,-18,-146,-18,-111)
  for(let i=0;i<4;i++)oval(-27+i*8,-158-i*13,6+i*3,8+i*2,'#ffffe577')
  g.restore()
 }
 for(let i=0;i<6;i++)home(318+i*112,205+(i%2)*52,i===2?1.18:.78)
 for(let i=0;i<16;i++)tree(940+rand()*131,170+rand()*132,25+rand()*21)
 for(const side of [0,1]){
  const x=side?602:148,y=side?365:392
  const grain=last?(side?last.trial:last.control):14
  const field=(i,j)=>[x+i*16+j*4,y+j*14-i*2]
  poly('#78472b',...field(0,0),...field(19,0),...field(19,19),...field(0,19))
  for(let j=0;j<19;j++){
   const color=side&&data.study===0&&j%5===0?'#64baba':side&&data.study===3?'#cf9b52':'#a86939'
   line(...field(0,j+.5),...field(19,j+.5),color,11)
   for(let i=1;i<19;i++){
    const [a,b]=field(i,j+.6),h=grain*(.53+rand()*.78)
    line(a,b,a-3,b-h,'#616229',3)
    oval(a-3,b-h,3,3+h*.18,rand()>.5?'#ffda56':'#ecc338')
   }
  }
  for(const yy of [0,19])for(let i=0;i<=19;i+=2){
   const [a,b]=field(i,yy);line(a,b,a,b-21,'#64452a',6);line(a,b-14,a+32,b-18,'#d09b5f',4)
  }
  const u=x+183,v=y+278
  g.fillStyle='#293e30';g.beginPath();g.roundRect(u-81,v-29,162,50,12);g.fill()
  g.fillStyle='#fff6d8';g.font='bold 27px Georgia';g.textAlign='center';g.fillText(side?'Essai':'Témoin',u,v+5)
 }
 for(let i=0;i<36;i++)tree(rand()*1100,785+rand()*76,22+rand()*34)
 for(let i=0;i<11;i++){
  const x=531+rand()*17,y=312+rand()*279
  oval(x+6,y,10,4,'#35261455');oval(x,y-8,6,9,i%2?'#416a72':'#a34628');oval(x,y-18,7,5,'#ffcc7c')
 }
}
show()
