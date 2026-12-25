// Les longueurs sont en unités du modèle, indépendantes du rapport de pixels.
const {abs,min,max,ceil,exp}=Math
const clip=(x,l,h)=>max(l,min(h,x))
const weight=(x,r)=>exp(-x*x/(r*r))

// Profil de contact en coordonnées projetées, commun au doigt, stylet et pointeur.
export function strokeAt(rig,x,y,speed=0,pressure=.5){
 const dx=x-rig.hx,dy=y-rig.hy
 const crown=weight(dx,48)*weight(dy-35,31)
 const cheek=weight(abs(dx)-27,28)*weight(dy,25)
 const chin=weight(dx,34)*weight(dy+35,21)
 const back=weight(x-rig.bx,44)*weight(y-rig.by,37)
 const force=clip(.8+.4*pressure,.8,1.2)
 const soft=1/(1+(speed/750)**2)
 return {
  chin:chin*soft, cheek:clip(dx/26,-1,1)*cheek*soft,
  ear:crown*force, side:clip(dx/29,-1,1)*crown,
  back:back*force, comfort:soft*max(chin,cheek,crown,back),
  brush:clip(speed/850,0,1)*max(back,cheek,crown)
 }
}

export function bodyState(){
 return {hx:0,hy:130,bx:0,by:65,chin:0,cheek:0,ear:0,side:0,back:0,
  comfort:0,brush:0,weight:0,angle:0,lag:0,impact:0,height:0,vx:0,vy:0,rates:{}}
}
const channels=['chin','cheek','ear','side','back','comfort','brush']
function spring(s,k,target,frequency,damping,h){
 const v=s.rates[k]??0
 const a=frequency*frequency*(target-s[k])-2*damping*frequency*v
 s.rates[k]=v+a*h
 s[k]+=s.rates[k]*h
}

// Petits pas pour que le poids et l’amortissement restent stables à basse cadence.
// grip.dx est le déplacement demandé du point de prise, pas une vitesse.
export function stepBody(s,dt,touch,grip){
 const n=max(1,ceil(dt*180)),h=dt/n
 let shift=0
 for(let i=0;i<n;i++){
  for(const k of channels)spring(s,k,touch?.[k]??0,k==='comfort'?11:21,.79,h)
  const airborne=s.height>0
  if(grip){
   const ax=clip(460*(grip.dx-shift)-36*s.vx,-14000,14000)
   s.vx+=ax*h
   s.vy+=clip(560*(grip.up-s.height)-42*s.vy,-11500,11500)*h
   spring(s,'angle',clip(ax/24500,-.37,.37),13,.56,h)
  }else{
   s.vx*=exp(-h*(airborne?6:23))
   if(airborne)s.vy-=1950*h
   spring(s,'angle',0,airborne?10:21,.76,h)
  }
  shift+=s.vx*h
  s.height+=h*s.vy
  if(s.height<=0){
   if(airborne&&s.vy<0)s.rates.impact=clip(-s.vy/33,0,29)
   s.height=0;s.vy=0
  }
  spring(s,'weight',clip(s.height/46,0,1),20,.86,h)
  spring(s,'lag',clip(s.vx/560,-1,1),13,.68,h)
  spring(s,'impact',0,18,.64,h)
 }
 return shift
}
