export const directions=[[-1,0],[0,1],[1,0],[0,-1]]
export const rotate=m=>(m<<1&15)|(m>>3)
export function level(id){
 const n=4+Math.floor(id/4)
 let seed=id+125
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const board=Array.from({length:n*n},()=>rand()<.4?5:3)
 let start=Math.floor(rand()*n),x=start,previous=1
 for(let y=0;y<n;y++){
  let end=(x+1+Math.floor(rand()*(n-1)))%n
  const dx=Math.sign(end-x)
  while(x!==end){
   board[n*y+x]=previous|(dx===1?2:8)
   previous=dx===1?8:2;x+=dx
  }
  board[n*y+x]=previous|4;previous=1
 }
 const solution=board.slice()
 for(let i=0;i<board.length;i++)for(let j=Math.floor(rand()*4);j;j--)board[i]=rotate(board[i])
 if(trace({board,n,start,end:x}).won)board[start]=rotate(board[start])
 return {board,n,start,end:x,solution}
}
export function trace({board,n,start,end}){
 const path=[]
 let i=start,from=0
 while(i>=0&&i<n*n&&board[i]&(1<<from)&&!path.includes(i)){
  path.push(i)
  const d=Math.log2(board[i]^(1<<from)),[y,x]=directions[d]
  if(d===2&&i===(n-1)*n+end)return {path,won:true}
  if((i%n)+x<0||(i%n)+x>=n)break
  i+=y*n+x;from=(d+2)%4
 }
 return {path,won:false}
}
