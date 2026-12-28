// A companion needs its own renderer and locomotion. Only care state is shared.
export const cats=[
 {id:'black',name:'Miso noir',likes:'pet',trait:'Câlin',place:'sofa'},
 {id:'ginger',name:'Miso roux',likes:'play',trait:'Explorateur',place:'tree'}
]
export function record(cat,key,now=Date.now(),storage){
 const id='miso.book.'+cat.id
 let data={}
 try{data=JSON.parse((storage||localStorage).getItem(id))||{}}catch{}
 const events=Array.isArray(data.events)?data.events.slice(0,20):[]
 const hour=new Date(now).getHours(),slot=Math.floor(hour/6)
 const routines=data.routines||{}
 const count=Number(data.count)||0
 const clean=Math.max(20,(data.clean||90)-Math.max(0,now-(data.time||now))/3600000*3)
 if(!key)return {events,clean,count,favorite:routines[slot]||cat.likes,night:hour>=21||hour<7}
 if(events[0]?.key===key&&now-events[0].time<60000)return
 events.unshift({key,time:now})
 if(['meal','sleep','play','pet','wash'].includes(key))routines[slot]=key
 try{(storage||localStorage).setItem(id,JSON.stringify({events:events.slice(0,20),routines,count:count+1,time:now,clean:key==='wash'?100:clean}))}catch{}
}
