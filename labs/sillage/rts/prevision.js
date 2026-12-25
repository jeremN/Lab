import {forecast} from './orbites.mjs?v=70'
self.onmessage=({data:{game,id,serial}})=>postMessage({serial,path:forecast(game,id,2400)})
