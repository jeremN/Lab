const keys=['meal','sleep','play','pet'],rates=[5,3,4,2]
export function care(orange,action='',now=Date.now(),storage){
 const id='miso.home.'+(orange?'ginger':'black')
 let old={}
 try{old=JSON.parse((storage||localStorage).getItem(id))||{}}catch{}
 const date=new Date(now).toDateString()
 const hours=Math.min(24,Math.max(0,(now-(Number(old.time)||now))/3600000))
 const data={date,time:now,stars:Math.min(999,Math.max(0,Number(old.stars)||0)),done:date===old.date?old.done&15:0}
 for(const [i,key] of keys.entries()){
  const decay=rates[i]*(orange&&i===2?1.24:!orange&&i===3?1.4:1)
  data[key]=Math.max(20,Math.min(100,(Number(old[key])||[56,78,51,65][i])-hours*decay))
  if(action===key){
   if(!(data.done&(1<<i)))data.stars+=data.done+(1<<i)===15?3:1
   data.done|=1<<i
   data[key]=100
  }
 }
 if(action)try{(storage||localStorage).setItem(id,JSON.stringify(data))}catch{}
 return data
}
