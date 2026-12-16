"""Install both scoped games and launch them again with all network traffic disabled."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright

class Public(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kw):
        super().__init__(*args,directory=Path(__file__).resolve().parents[1],**kw)
    def log_message(self,*args):pass

with ThreadingHTTPServer(('127.0.0.1',0),Public) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    ctx=browser.new_context()
    ctx.add_init_script("window.requestAnimationFrame=f=>{if(f.name==='frame')window.tick=f;else setTimeout(()=>f(performance.now()),30)}")
    base=f'http://127.0.0.1:{server.server_port}/labs/'
    for offline in [False,True]:
        ctx.set_offline(offline)
        for game in ['clairiere','estran','faubourgs']:
            page=ctx.new_page()
            errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            page.goto(base+game+('' if game=='faubourgs' else '-next')+'/?gpu=0')
            page.wait_for_function('!!navigator.serviceWorker.controller',polling=80)
            page.wait_for_function("document.querySelector('#offlineInfo').textContent.includes('Disponible')",polling=80)
            assert page.evaluate('async()=>!!(await district.ready)&&!!district.geometry' if game!='estran' else 'async()=>!!await soilReady&&!!await archSand.ready')
            if game=='estran':
                page.evaluate('paused=false;accumulator=ticks=0;physics.advance(.1)')
                page.wait_for_function('ticks>0&&!physics.busy',polling=60)
                assert page.evaluate('physics.parallel')
            assert not errors,errors
            print(game, 'offline' if offline else 'online','OK')
            page.close()
    browser.close()
    server.shutdown()
