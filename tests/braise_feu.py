from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    p=b.new_page(viewport=dict(width=1280,height=800),has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror',lambda e: (errors.append(str(e)),print(e,flush=True)))
    p.on('console',lambda m:(errors.append(m.text[:500]),print(m.text[:500],flush=True)) if m.type=='error' else None)
    p.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url.split('localhost/')[1]))
    p.goto('http://localhost/labs/braise/index.html')
    p.set_default_timeout(90000)
    p.wait_for_function("document.querySelector('#stock').textContent.length>0")
    p.evaluate("""async()=>{
      const {start,cell}=await import('./vallee.mjs')
      const s=start()
      s.fog=false
      const i=cell(23,22)
      s.tiles[i]='wood'
      s.fires=[{i,age:.25}]
      s.craters=[{x:22.5,y:22.5,r:1}]
      sessionStorage.setItem('testBattle',JSON.stringify(s))
    }""")
    p.add_init_script("localStorage['braise-vallee-3']=sessionStorage.testBattle")
    p.reload()
    p.tap('#stop')
    p.screenshot(path='/tmp/valFeu.png')
    p.tap('#orders')
    p.locator('#tray button').filter(has_text='Éteindre').tap()
    p.locator('#world').tap(position={'x':640,'y':340},force=True)
    state=p.evaluate("""()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage['braise-vallee-3'])}""")
    assert state['fires']==[] and state['money'][0]<340,(state['fires'],p.inner_text('#hint'))
    assert not errors,errors
    b.close()
