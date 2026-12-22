from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport=dict(width=1080,height=740),has_touch=True)
 errors=[]
 p.set_default_timeout(65000)
 p.on('pageerror',lambda e:(errors.append(str(e)),print(e,flush=True)))
 p.on('console',lambda m:errors.append(m.text[:280]) if m.type=='error' else None)
 p.route(url+'**',lambda r:r.fulfill(path=root/r.request.url.split(url)[1].split('?')[0]))
 for kind in ['dard','orque']:
  p.goto(url+'labs/sillage/index.html#'+kind)
  p.reload()
  p.wait_for_selector('#dock[data-model="blender"][data-hull="'+kind+'"][data-relief^="'+kind+'"]')
  p.wait_for_timeout(650)
  p.screenshot(path='/tmp/'+kind+'21.png')
  print(kind,flush=True)
 p.set_viewport_size(dict(width=390,height=844))
 p.goto(url+'labs/sillage/index.html#demo')
 p.reload()
 p.select_option('#rangeHull','dard')
 p.select_option('#targetHull','orque')
 p.select_option('#rangeWeapon','vector')
 p.tap('#launchRange')
 p.tap('#targetOptions')
 p.check('#screenRock')
 p.select_option('#curve','1')
 p.tap('#repairTarget')
 p.keyboard.down('f')
 p.wait_for_function("document.querySelector('#score').textContent.includes('1 impacts')")
 p.keyboard.up('f')
 p.screenshot(path='/tmp/tir21.png')
 p.wait_for_timeout(600)
 assert not errors,errors
 b.close()
