"""Atelier des balcons solaires, visite tactile et retour sur le globe."""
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
 p.tap('#cinematic')
 p.tap('#models')
 p.wait_for_selector('#showroom canvas')
 def view(label,path,zoom):
  p.select_option('#showroom select',label=label)
  p.locator('#showroom input').evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input"))}',zoom)
  p.wait_for_timeout(650)
  p.screenshot(path='/tmp/'+path+'.png')
  assert p.evaluate("document.querySelector('#showroom').scrollWidth<=document.querySelector('#showroom').clientWidth+1")
 view('Balcons solaires · 01','balcons201',1.14)
 p.tap('#showroom [data-step="1"]')
 assert p.input_value('#showroom select')=='Balcons solaires · 02'
 p.set_viewport_size(dict(width=1120,height=740))
 view('Balcons solaires · 05','cours201',1.37)
 p.click('#showroom form button:last-child')
 p.wait_for_selector('#planet[open]')
 p.reload()
 p.wait_for_selector('#planet[open]')
 assert not errors,errors
 b.close()
