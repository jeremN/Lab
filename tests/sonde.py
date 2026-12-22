"""Vues de saturation et de variation du relief sur un écran tactile."""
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
    p=browser.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text[:550]) if m.type=='error' else None)
    p.goto(f'http://127.0.0.1:{server.server_port}/labs/estran-next/index.html')
    p.wait_for_function("typeof sea!=='undefined' && !!document.querySelector('#sea').onclick")
    p.set_default_timeout(19000)
    E=p.evaluate
    p.wait_for_function('!!window.sandProbe')
    E("paused=true;physics.invalidate();save()")
    def layer(mode):
        if not p.is_visible('#sea'):p.tap('#quickToggle')
        p.tap('#sea')
        p.select_option('#sandView',mode)
        p.tap('#closeTides')
        p.wait_for_timeout(450)
    E("""()=>{
      window.oldScene=snapshot()
      const {h,items,channel,spring}=littoral.design('falls',board.margin,42,.5,.5)
      restore({...snapshot(),h,items:[...items,spring],water:{channel,mode:'hold'}})
    }""")
    layer('wet')
    p.screenshot(path='/tmp/saturation56.png')
    assert E('!!sandProbe.paint')
    p.tap('#sandKey')
    assert E('!sandProbe.paint')
    E("restore(oldScene)")
    p.set_viewport_size(dict(width=1120,height=740))
    layer('delta')
    E("""()=>{
      for(let i=-16;i<=16;i++){
        brush({x:i/9,z:1.75},'dig')
        brush({x:i/9,z:2.9},'add')
      }
      updateGround();requestDraw()
    }""")
    p.wait_for_timeout(600)
    p.screenshot(path='/tmp/relief56.png')
    E('save()')
    h=E('JSON.parse(localStorage.getItem(key)).h[98*N+80]')
    p.reload()
    p.wait_for_function('!!window.sandProbe')
    assert E("!sandProbe.paint && $('#sandKey').hidden")
    assert abs(E('heights[98*N+80]')-h)<.005
    assert not errors,errors
    browser.close()
