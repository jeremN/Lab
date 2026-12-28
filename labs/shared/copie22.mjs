export function download(name,state){
 const blob=new Blob([JSON.stringify({name,format:1,saved:new Date().toISOString(),state})],{type:'application/json'})
 const a=document.createElement('a')
 a.download=name+'-'+new Date().toISOString().slice(0,10)+'.json'
 a.href=URL.createObjectURL(blob);a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),8000)
}
export function localCopy(prefix){
 const data={}
 for(const key of Object.keys(localStorage))if(key.startsWith(prefix))data[key]=localStorage.getItem(key)
 return data
}
