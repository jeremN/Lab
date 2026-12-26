const {min,max,PI}=Math
function ease(t){
 const v=min(1,max(0,t))
 return v*v*(3-2*v)
}
export function gesture(action,t){
 const pulse=(a,b,c,d)=>ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)))
 return {
  stretch:action==='stretch'?pulse(.12,1.18,1.8,2.77):0,
  yawn:action==='stretch'?pulse(.56,1.12,1.38,1.92):0,
  roll:action==='roll'?2*PI*ease((t-.38)/2.12):0,
  curl:action==='sleep'?ease(t/1.5):0
 }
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
