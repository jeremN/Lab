// Free flight uses one metric frame. Tactical icons keep their own readability scale.
export const metres=60, radius=100
export function metricScale(length,span){
 return length/(metres*span)
}
export function approach(length){
 return 1.65+length/metres*1.14
}
// An aperture, not a half-plane. Sweep across it even on fast frames.
export function throughGate(x,y,p){
 const side=Math.sign(p.x),edge=side*19
 if(Math.abs(p.x)<19||x*side>=19)return false
 return Math.abs(y+(p.y-y)*(edge-x)/(p.x-x))<4
}
