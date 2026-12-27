// Parcel identity must survive a change of camera, season or graphics settings.
export function residence(c,p,type,wealth,index){
 if(p.phase||p.publicWork!=null)return
 if(p.heritage)return ['passage','verriere','ateliers'][(index+c.k)%3]
 if(type==='lab')return 'lab'
 if(type==='monument')return 'sail'
 if(type==='campus')return 'sail'
 if(type)return
 if(p.commerce)return 'market'
 const variety=(p.key*37+c.k*19+Math.abs(p.i)*17)%11
 if(p.outskirts)return variety<5?'villas':variety<8?'court':'terraces'
 if(c.pop<20)return variety<6?'villas':'court'
 const density=c.pop+(p.wealth??wealth)*.54
 if(density>52&&variety<3)return 'twins'
 if(density>73&&variety===5)return 'sail'
 return ['terraces','court','market','terraces','court','villas','court','terraces','twins','market','court'][variety]
}
