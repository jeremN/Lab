import {forecast} from './orbites.mjs?v=64'
self.onmessage=({data:{game,id,serial}})=>postMessage({serial,path:forecast(game,id,2400)})
