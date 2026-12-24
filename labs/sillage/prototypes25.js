import {sections25} from './vol25.js'

// Coordinates follow the main bell axis. Keep the 336 m freighter's
// payload off-centre instead of mirroring it to fit the tactical icon.
export function flightHull(kind,detail,accent,data,face){
 const cargo=kind==='palan'
 const palette=cargo?[0x192331,0xe68b22,0xae5734,0xb5fff7,0xeee0bc,0x526074]:
                     [0x151828,0x374568,0xcb7450,0x70fff3,0xaca7c8,0x544e77]
 const colors=palette.map((v,i)=>[v>>16,v>>8&255,v&255,+(i===3)])
 colors[3]=[...accent,1]
 if(detail&&data){
  for(const [a,b,c,slot] of data.tris)face([data.points[a],data.points[b],data.points[c]],colors[slot])
  return
 }
 for(const [rows,slot] of sections25[kind]){
  const loops=rows.map(([q,x,z,w,h])=>[[-.45,-1],[.45,-1],[1,-.45],[1,.45],[.45,1],[-.45,1],[-1,.45],[-1,-.45]]
   .map(([u,v])=>[(395-q)/238,(-x-u*w-(cargo?46:0))/238,(z+v*h)/238]))
  face(loops[0].slice().reverse(),colors[slot])
  for(let i=1;i<loops.length;i++)for(let j=0;j<8;j++){
   const a=loops[i-1],b=loops[i],k=(j+1)%8
   face([a[j],a[k],b[k],b[j]],colors[detail&&j===0?0:slot])
  }
  face(loops.at(-1),colors[slot])
 }
 if(detail)for(const s of [-1,1]){
  const y=cargo?-.5+s*.1:s*.33
  for(let i=0;i<6;i++){
   const x=-.84+i*.12,z=cargo?.25:.14
   face([[x,y,z],[x+.035,y,z],[x+.035,y+.05,z],[x,y+.05,z]],colors[2])
  }
 }
}

export function decodeFlight(buffer){
 const view=new DataView(buffer),n=view.getUint16(0,true)
 let i=4
 const points=Array.from({length:n},()=>[0,1,2].map(()=>{
  const v=view.getInt16(i,true);i+=2;return v/9760
 }))
 const tris=[]
 for(;i<buffer.byteLength;i+=7){
  const a=view.getUint16(i+1,true),b=view.getUint16(i+3,true),c=view.getUint16(i+5,true)
  const slot=view.getUint8(i)
  if(Math.max(a,b,c)>=n||slot>5)throw Error('Maillage de vol invalide')
  tris.push([a,b,c,slot])
 }
 return {points,tris}
}
