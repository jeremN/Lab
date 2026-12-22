// Connect consecutive pointer samples, including gaps on slow touchscreens.
// On a diagonal choose the nearer axis first, so painted hulls stay connected.
function gridStroke(from,to,visit){
 let [x,y]=from
 const dx=to[0]-x,dy=to[1]-y
 const nx=Math.abs(dx),ny=Math.abs(dy)
 visit(x,y)
 for(let i=0,j=0;i<nx||j<ny;){
  if((2*i+1)*ny<(2*j+1)*nx){x+=Math.sign(dx);i++}
  else{y+=Math.sign(dy);j++}
  visit(x,y)
 }
}
