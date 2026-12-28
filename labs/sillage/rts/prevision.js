import {forecast} from './orbites.mjs?v=230'
self.onmessage=({data:{game,id,serial}})=>postMessage({serial,path:forecast(game,id,2400)})
