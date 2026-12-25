"""Navigation mobile, jouets, duo et reprise hors ligne depuis un vrai serveur local."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
class Files(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(root),**kwargs)
    def log_message(self,*args):pass

with ThreadingHTTPServer(('127.0.0.1',0),Files) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/labs/miso/index.html'
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=browser.new_page(viewport=dict(width=360,height=780),has_touch=True)
    p.set_default_timeout(6000)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(url)
    p.wait_for_function('!!navigator.serviceWorker.controller')
    assert p.get_attribute('body','data-renderer')=='3d'
    def book():
        p.tap('#more')
        p.locator('#tabs button').nth(2).tap()
    def data():return p.evaluate("JSON.parse(localStorage['lab.miso.1'])")
    p.mouse.move(180,340)
    p.mouse.down()
    p.wait_for_timeout(850)
    p.mouse.move(203,270,steps=6)
    p.wait_for_function("JSON.parse(localStorage['lab.miso.1']).album.includes('lift')")
    p.wait_for_timeout(400)
    p.screenshot(path='/tmp/lift4.png')
    p.mouse.up()
    p.tap('[data-coat=ginger]')
    book()
    p.tap('.photo:visible')
    p.tap('#snap')
    p.tap('#photos')
    p.wait_for_selector('#gallery img')
    assert p.locator('#gallery img').count()==1
    p.context.set_offline(True)
    p.reload()
    p.wait_for_selector('body[data-renderer="3d"]')
    assert data()['coat']=='ginger'
    p.tap('#more')
    p.locator('#tabs button').nth(2).tap()
    p.wait_for_selector('#gallery img')
    assert p.locator('#gallery img').evaluate('img=>img.naturalWidth')>0
    p.tap('.close')
    p.set_viewport_size(dict(width=1280,height=800))
    p.wait_for_timeout(750)
    p.screenshot(path='/tmp/desk4.png')
    assert not errors,errors
    print('Portage, vue unique, photo et album hors connexion OK')
    browser.close()
    server.shutdown()
