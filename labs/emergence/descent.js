// Blend the orbital framing into a vertical view of the road. Only the
// last section changes the lens. Use the actual street tangent on arrival.
const {sin,cos,atan2,log,exp,min,max}=Math
const wrap=a=>atan2(sin(a),cos(a))
const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)}
export function approach(start,street,t){
 const a=ease(t/.55),d=wrap(street.lon-start.lon),dy=street.lat-start.lat
 const travel=Math.hypot(d*cos((start.lat+street.lat)*.5),dy)
 const arc=max(0,log(start.zoom*min(1,travel)*1.8))
 const heading=atan2(-sin(street.ahead.lon-street.lon)*cos(street.ahead.lat),
  cos(street.lat)*sin(street.ahead.lat)*-1+sin(street.lat)*cos(street.ahead.lat)*cos(street.ahead.lon-street.lon))
 const align=ease(t/.46)
 const pull=ease(t/.21)
 const approach=ease(max(0,t-(arc>0?.19:0))/(arc>0?.36:.55))
 const low=max(log(.8),log(start.zoom)-arc)
 return {
  lon:start.lon+a*d,lat:start.lat+a*dy,
  zoom:exp(log(start.zoom)*(1-pull)+low*pull+(log(115)-low)*approach),
  pitch:start.pitch*(1-align),bearing:start.bearing+wrap(heading-start.bearing)*align,
  descent:ease((t-.55)/.45),ahead:street.ahead
 }
}
export function streetLens(progress,height,r,width){
 const pitch=ease((progress-.22)/.78)
 const fov=36+((width<height?84:66)-36)*progress
 const heightAtSwitch=height/(2*r*Math.tan(Math.PI/10))
 return {pitch,fov,lift:heightAtSwitch*(1-progress)**2}
}
