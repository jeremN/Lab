"""Offline Chromium integration of the browser-only shared APIs."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(viewport={'width': 360, 'height': 820})
    page.route('http://localhost/labs/shared/**',
               lambda route: route.fulfill(path=root/route.request.url.split('localhost/')[1]))
    page.route('http://localhost/start', lambda r: r.fulfill(
        content_type='text/html', body='<main><canvas></canvas><div id="quality"></div></main>'))
    page.route('http://localhost/sim.js', lambda r: r.fulfill(
        content_type='text/javascript', body="""
        import {serveTask} from './labs/shared/task.js'
        serveTask(async ({step})=>{
          if (!step) throw new Error('invalide')
          if (step === 1) await new Promise(resolve=>setTimeout(resolve,30))
          return step + 1
        })
        """))
    page.goto('http://localhost/start')
    result = page.evaluate("""async ()=>{
     const {saveStore}=await import('./labs/shared/storage.js')
     const a=saveStore('A'), b=saveStore('B')
     const first={step:1,text:'sauvegarde'.repeat(6000)}
     const saved=a.put('slot',first)
     first.step++
     const second=await a.get('slot')
     const size=await saved
     await Promise.all([a.put('slot',first),saveStore('A').put('slot',{step:3}),b.put('slot',{step:9})])
     const last=await a.get('slot')
     await a.remove('slot')
     return [second.step,size<60000,last.step,(await b.get('slot')).step,(await a.get('slot'))===undefined]
    }""")
    assert result == [1, True, 3, 9, True], result
    result = page.evaluate("""async ()=>{
     const {taskWorker}=await import('./labs/shared/task.js')
     const worker=taskWorker('./sim.js',()=>-1)
     const pair=await Promise.all([worker.run({step:1}),worker.run({step:2})])
     const error=await worker.run({step:0}).catch(e=>e.message.includes('invalide'))
     const pending=worker.run({step:1})
     worker.dispose()
     return [...pair,error,await pending.catch(e=>e.name)]
    }""")
    assert result == [2, 3, True, 'AbortError'], result
    page.evaluate("""async ()=>{
     const {adaptiveQuality}=await import('./labs/shared/lab.js')
     const renderer={domElement:document.querySelector('canvas'),getContext:()=>({
      getExtension:()=>null,getParameter:()=> 'GPU'
     })}
     window.quality=adaptiveQuality(renderer)
     quality.mount(document.querySelector('#quality'))
    }""")
    page.get_by_label('Qualité graphique').select_option('ultra')
    page.get_by_label('FPS').check()
    assert page.evaluate("quality.level===3 && quality.frame(50) && document.body.scrollWidth <= 360")
    page.evaluate("quality.dispose()")
    assert page.locator('#quality select, [aria-hidden=true]').count() == 0
    browser.close()
    print('IndexedDB, Worker et profils mobiles vérifiés')
