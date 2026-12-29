import {blockade} from './rts/confins.mjs'
export function pressure(a,g){
 const posts=g.front.posts
 const siege=!!blockade(a,g)
 const raid=posts.some(p=>p.station&&p.owner===0&&p.contested)
 return {siege,raid,loss:g.yard.loss35||0}
}
export function attack(a,g){
 if(!g.front||g.front.result)return
 const {siege,raid,loss}=pressure(a,g)
 if(!siege&&!raid)return
 const y=g.yard
 y.loss35=Math.min(3,loss+(raid?1/90:1/180))
 if(Math.floor(y.loss35)>Math.floor(loss))y.news='Port Nacre · portique détruit'
}
export function restoreRig(g){
 const y=g.yard
 if(!y.loss35||y.metal<2000||g.front.result)return false
 y.loss35=Math.max(0,y.loss35-1);y.metal-=2000
 return true
}
