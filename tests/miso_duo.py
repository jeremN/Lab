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
    def data():return p.evaluate("JSON.parse(localStorage['lab.miso.1'])")
    p.tap('#more')
    for i,coat in enumerate(['black','ginger','siam','tortie','snow','grey']):
        p.locator('#looks button').nth(i).tap()
        assert data()['coat']==coat
    p.select_option('#trait',index=2)
    p.select_option('#wear',index=1)
    p.select_option('#eyes',index=1)
    p.locator('#tabs button').nth(1).tap()
    p.tap('#duo')
    p.fill('#palName','Mochi')
    p.locator('#pals button').nth(2).tap()
    p.tap('.close')
    assert data()['palName']=='Mochi' and data()['duo']
    for i in range(5):
        p.tap('[data-key=play]')
        p.locator('#toys button').nth(i).tap()
        assert p.locator('#toys button').nth(i).get_attribute('aria-pressed')=='true'
        p.mouse.move(260,495)
        p.mouse.down()
        p.mouse.move(110,355,steps=4)
        p.mouse.up()
        p.wait_for_function("document.querySelector('#toys').hidden", timeout=15000)
    assert data()['bond'] and 'box' in data()['album']
    p.tap('#diary')
    p.locator('#tabs button').nth(2).tap()
    assert p.locator('#memories canvas').count()>=3
    p.tap('.close')
    p.context.set_offline(True)
    p.reload()
    p.wait_for_selector('[data-key=play] meter')
    assert data()['pal']=='siam' and data()['eyes']==1 and data()['wear']==1
    p.tap('[data-key=love]')
    assert 'stroke' in data()['album']
    assert p.get_attribute('body','data-renderer')=='3d'
    p.tap('#more')
    p.tap('#render')
    p.wait_for_selector('body[data-renderer="2d"]')
    assert data()['palName']=='Mochi'
    p.tap('#more')
    p.tap('#render')
    p.wait_for_selector('body[data-renderer="3d"]')
    assert not errors,errors
    print('6 pelages, duo, jouets, album et reprise hors ligne OK')
    browser.close()
    server.shutdown()
