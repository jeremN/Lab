export const mass=[1,2,1],haul=[2,1,3],names=['Bâbord','Phare','Tribord']
export const tide=[0,1,0,2,1,2,2,3,4,5]
export function initial(){
 return {turn:0,modules:[null,null,null],stock:[[2,0,0],[0,0,4],[0,1,0]],braced:[false,false,false],lost:''}
}
export const count=(g,k)=>g.stock.reduce((sum,row)=>sum+row[k],0)
export const load=(g,i)=>g.stock[i].reduce((n,v,k)=>n+mass[k]*v,0)
export const heel=g=>load(g,2)-load(g,0)
export function margin(g,i){
 const extra=Math.max(0,(i-1)*heel(g))*.5
 return (i===1?10:7)+(g.modules[i]==='float'?2:0)+(g.braced[i]?4:0)-load(g,i)-extra-(tide[g.turn]??0)
}
export function move(g,a,b,k){
 if(a===b||!g.stock[a][k]||g.lost||g.turn>=10)return false
 g.stock[a][k]--;g.stock[b][k]++
 return true
}
function spend(g,k,n,i){
 for(const j of [i,(i+1)%3,(i+2)%3]){
  const used=Math.min(n,g.stock[j][k])
  g.stock[j][k]-=used;n-=used
 }
}
export function brace(g,i){
 if(g.braced[i]||count(g,0)<2||!count(g,1)||g.lost||g.turn>=10)return false
 spend(g,0,2,i);spend(g,1,1,i)
 g.braced[i]=true
 return true
}
export const modules={
 float:['Caisson','+2 de marge sur ce ponton'],
 kitchen:['Cantine','Un repas offert toutes les 3 relèves'],
 crane:['Grue','+1 bois ou métal par livraison ici']
}
export function install(g,i,type){
 if(!Object.hasOwn(modules,type)||g.modules[i]||!g.braced[i]||g.lost||g.turn>=10)return false
 if(type==='kitchen'&&g.modules.includes(type))return false
 g.modules[i]=type
 return true
}
export const amount=(g,i,k)=>haul[k]+Number(g.modules[i]==='crane'&&k!==2)
export function voyage(g,i,k){
 if(g.lost||g.turn>=10)return
 g.stock[i][k]+=amount(g,i,k)
 const meal=g.modules.includes('kitchen')&&(g.turn+1)%3===0
 if(!meal&&!count(g,2))g.lost='Les réserves de vivres sont épuisées.'
 else if(!meal)spend(g,2,1,1)
 for(let j=0;j<3;j++)if(margin(g,j)<0)g.lost='Le caisson « '+names[j]+' » a pris l’eau.'
 g.turn++
 if(g.turn===10&&!g.lost&&g.braced.includes(false))g.lost='Le grain a brisé les amarres des pontons sans renfort.'
}
