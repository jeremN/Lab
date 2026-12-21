"""Entrée depuis le Lab et assaut sans passer par les réglages."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
root=Path(__file__).resolve().parents[1]
def local(r):
 path=root/r.request.url.removeprefix('http://localhost/').split('?')[0]
 if path.is_dir():path=path/'index.html'
 if path.is_file():r.fulfill(path=path)
 else:r.fulfill(status=404)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:550]) if m.type=='error' else None)
 p.route('http://localhost/**',local)
 p.goto('http://localhost/')
 p.tap('.sea-fight')
 p.wait_for_function("typeof fleet!=='undefined' && lineBattle && fleet.ships.length===11 && fleet.battle.fx.length>0")
 p.tap('#salvo')
 p.wait_for_function("window.location.hash==='#escadre' && p.reload>0")
 assert not p.evaluate("localStorage['havres-ocean-5']")
 p.tap('#quay');p.tap('#returnLine')
 p.wait_for_function("typeof fleet!=='undefined' && !lineBattle")
 p.tap('#battles')
 p.screenshot(path='/tmp/quick.png')
 p.tap('#dispatch')
 p.wait_for_function("!!campaign && fleet.guns.length>0 && fleet.ships.length===11")
 assert not p.locator('#battles').is_visible()
 assert not errors,errors
 b.close()
