export const directions=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]]
export const kinds=['Rivière','Méandre','Port','Hameau','Forêt','Sommet','Source','Moulin']
export const initial=[[0,0,0,0],[-1,0,6,0],[0,-1,4,0],[1,-1,5,0],[-1,1,3,0],[0,1,7,0]]
export const water=(k,r)=>[[0,3],[0,2],[0],[],[],[],[0],[]][k].map(i=>(i+r)%6)
export function frontier(board){
 const taken=new Set(board.map(([q,r])=>[q,r].join())),cells=new Map()
 for(const [x,y,k,a] of board)directions.forEach(([u,v],d)=>{
   const q=x+u,r=y+v,key=[q,r].join()
   if(taken.has(key))return
   if(!cells.has(key))cells.set(key,{q,r,edges:[]})
   cells.get(key).edges.push([(d+3)%6,water(k,a).includes(d)])
 })
 return [...cells.values()]
}
export function fits(cell,k,a){
 const w=water(k,a)
 return cell && cell.edges.every(([d,b])=>w.includes(d)===b) && (!w.length || cell.edges.some(e=>e[1]))
}
export function progress(board){
 const count=k=>board.filter(t=>t[2]===k).length
 const n=count(0)+count(1)-1
 if(count(2)&&n<3)return 'Port trop proche · Annule sa pose pour prolonger'
 if(n<3)return 'Prolonge la rivière du pont · '+n+'/3'
 if(!count(2))return 'Relie la rivière au port'
 if(count(3)<4)return 'Fonde trois hameaux · '+(count(3)-1)+'/3'
 return 'Vallée achevée · Construction libre'
}
