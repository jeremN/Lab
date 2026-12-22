"""Aperçu de houle sur téléphone."""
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
    p.evaluate("document.getElementById('sea').click()")
    p.wait_for_selector('#waveProfile')
    def size(n):
       p.locator('#waveSize').evaluate('(e,n)=>{e.value=n;e.dispatchEvent(new Event("input"))}',n)
    size(2)
    assert 'Sans dégâts' in p.inner_text('#waveRisk')
    size(5)
    assert 'Dégâts possibles' in p.inner_text('#waveRisk')
    p.uncheck('#waveDamage')
    assert 'Sans dégâts' in p.inner_text('#waveRisk')
    p.screenshot(path='/tmp/estran55.png')
    assert not errors,errors
    browser.close()
