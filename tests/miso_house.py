"""Vue unique, gestes, chasse, migration et cache hors ligne."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
class Files(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(root),**kwargs)
    def log_message(self,*args):pass

with ThreadingHTTPServer(('127.0.0.1',0),Files) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    p=browser.new_page(viewport=dict(width=390,height=844),has_touch=True)
    p.set_default_timeout(20000)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(f'http://127.0.0.1:{server.server_port}/labs/miso/index.html')
    p.wait_for_function('!!navigator.serviceWorker.controller')
    p.evaluate("""()=>{const v=JSON.parse(localStorage['lab.miso.1'])
       delete v.games;delete v.strokes
       Object.assign(v,{room:2,light:'day',coat:'ginger',wear:0,bed:4})
       localStorage['lab.miso.1']=JSON.stringify(v);dispatchEvent(new StorageEvent('storage',{key:'lab.miso.1'}))}""")
    p.reload()
    def photo(name):
        p.wait_for_timeout(800)
        p.screenshot(path='/tmp/maison-'+name+'.png')
    photo('jour')
    assert p.locator('#room').count()==0
    p.touchscreen.tap(90,312)
    p.wait_for_timeout(2300)
    photo('suivi')
    for pose in ['knead','loaf','wash','stretch']:
        p.tap('[data-pose='+pose+']')
        photo(pose)
    p.tap('[data-key=play]')
    p.tap('#toys button:last-child')
    photo('souris')
    p.wait_for_function("JSON.parse(localStorage['lab.miso.1']).games[5]>0")
    p.tap('#more')
    assert 'Souris' in p.inner_text('#habits')
    assert p.locator('#tabs button').count()==3
    p.tap('.close')
    p.context.set_offline(True)
    p.reload()
    p.wait_for_selector('body[data-renderer="3d"]')
    assert p.evaluate("JSON.parse(localStorage['lab.miso.1']).room===2")
    p.set_viewport_size(dict(width=1280,height=800))
    photo('nuit')
    assert not errors,errors
    print('Vue unique, poses, souris, mémoire, reprise hors ligne OK')
    browser.close()
    server.shutdown()
