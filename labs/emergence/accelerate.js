import {advance} from './basin.js?continent'
// The main thread keeps its original world until the whole batch succeeds.
self.onmessage=({data:{world,count}})=>{
 for(let i=0;i<count;i++){
  advance(world)
  if(i%8===7)self.postMessage({done:i+1})
 }
 self.postMessage({world})
}
