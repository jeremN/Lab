// Keep a separate small habit profile for each coat.
export function habits(orange){
 const key='miso.habits.'+(orange?'ginger':'black')
 let record={}
 try{record=JSON.parse(localStorage.getItem(key))||{}}catch{}
 const count=x=>Math.min(100,Math.max(0,Number(x)||0))
 const data={play:count(record.play),pet:count(record.pet)}
 return {
  learn(kind){
   data[kind]=count(data[kind]+1)
   try{localStorage.setItem(key,JSON.stringify(data))}catch{}
  },
  get trust(){return Math.min(1,data.pet/18)},
  get wait(){return 18+Math.max(-7,Math.min(10,data.pet-data.play))+(orange?-2:1)}
 }
}
// Two low harmonics modulated at the throat pulse rate.
export function purr(){
 let ctx,gain,timer
 function stop(){
  clearTimeout(timer)
  if(ctx){ctx.close();ctx=null}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 window.addEventListener('pagehide',stop)
 return {stop,stroke(){
  if(!window.AudioContext)return
  if(!ctx){
   ctx=new AudioContext()
   gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination)
   for(const hz of [73,98,123]){
    const voice=ctx.createOscillator()
    voice.frequency.value=hz;voice.connect(gain);voice.start()
   }
  }
  clearTimeout(timer)
  const t=ctx.currentTime
  gain.gain.cancelScheduledValues(t)
  gain.gain.setTargetAtTime(.034,t,.06)
  gain.gain.setTargetAtTime(0,t+.34,.23)
  timer=setTimeout(stop,1900)
 }}
}
