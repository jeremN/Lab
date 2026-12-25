// Courbure continue dans le repère du squelette, appliquée aussi aux yeux.
const {sin,cos,PI,min,max}=Math
export function gesture(action,time){
 const wave=(delay,duration)=>sin(PI*min(1,max(0,(time-delay)/duration)))**2
 const stretch=action==='stretch'?wave(.2,2.7):0
 const yawn=action==='stretch'?wave(.55,1.65):0
 const roll=action==='roll'?2*PI*(.5-.5*cos(PI*min(1,max(0,(time-.45)/1.8)))):0
 const curl=action==='sleep'?min(1,time/1.2)**2:0
 return {stretch,yawn,roll,curl}
}
export function pose(a,j,{stretch,roll,curl}){
 let x=a[j],y=a[j+1],z=a[j+2]
 if(stretch){
  const front=min(1,max(0,(x+25)/65))
  x+=stretch*(front*32*(1-min(1,z/70))-(1-front)*12)
  z+=stretch*((1-front)*27-front*24)*min(1,z/55)
 }
 if(curl){
  const k=.017*curl,b=x*k,r=1/k-y
  x=r*sin(b);y=(1-cos(b))/k+y*cos(b)-24*curl
 }
 if(roll){
  const c=cos(roll),s=sin(roll)
  a[j+1]=c*y-s*(z-40)+30*s
  a[j+2]=s*y+c*(z-40)+40+27*(1-c)
 }else{a[j+1]=y;a[j+2]=z}
 a[j]=x
}
export function wool(button,follow){
 let x=innerWidth*.7,y=innerHeight*.63,vx=0,vy=0,drag=false
 function move(e){
  vx=(e.clientX-x)*10;vy=(e.clientY-y)*10
  x=e.clientX;y=e.clientY
 }
 button.onpointerdown=e=>{drag=true;button.setPointerCapture(e.pointerId);move(e)}
 button.onpointermove=e=>{if(drag)move(e)}
 button.onlostpointercapture=()=>{drag=false;vx+=x>innerWidth/2?-260:260;vy-=120}
 return (dt,cx,cy,reach)=>{
  if(button.hidden)return
  if(!drag){
   x+=vx*dt;y+=vy*dt
   vx*=Math.exp(-2.2*dt);vy*=Math.exp(-2.2*dt)
   if(x<26||x>innerWidth-26)vx*=-.75
   if(y<90||y>innerHeight-164)vy*=-.75
   if(Math.hypot(cx-x,cy-y)<reach&&Math.hypot(vx,vy)<75){
    vx=x>innerWidth/2?-385:385;vy=y>innerHeight/2?-155:155
   }
  }
  x=max(26,min(innerWidth-26,x));y=max(90,min(innerHeight-164,y))
  button.style.transform='translate('+(x-23)+'px,'+(y-23)+'px) rotate('+x/23+'rad)'
  follow({clientX:x,clientY:y})
 }
}
