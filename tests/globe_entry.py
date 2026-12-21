"""Vérifie le rendu de la carte ouverte depuis le Lab."""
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
 p.tap('a[href*="emergence/monde"]')
 p.wait_for_selector('#planet[open]')
 p.wait_for_timeout(900)
 p.screenshot(path='/tmp/entryglobe.png')
 assert p.locator('#flatNotice').is_hidden(),errors
 assert p.evaluate("!!document.querySelector('#earth').getContext('webgl2')")
 p.tap('#planet form button')
 p.wait_for_selector('#globe:visible')
 p.tap('#globe')
 p.wait_for_selector('#planet[open]')
 assert not errors,errors
 b.close()
