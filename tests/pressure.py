from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport=dict(width=1080,height=740),has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print(e,flush=True)))
 p.on('console',lambda m:errors.append(m.text[:280]) if m.type=='error' else None)
 p.route(url+'**',lambda r:r.fulfill(path=root/r.request.url.split(url)[1].split('?')[0]))
 p.set_default_timeout(115000)
 p.add_init_script("localStorage.setItem('sillage-hull','orque');localStorage.setItem('sillage-pilot','thumb')")
 for width,height,weapon,signal in [(390,844,'plasma','Feu'),(1100,720,'rail','Air')]:
  p.set_viewport_size(dict(width=width,height=height))
  p.goto(url+'labs/sillage/index.html#demo')
  p.reload()
  p.wait_for_selector('#rangeHull')
  assert p.input_value('#rangeHull')=='orque' and p.input_value('#pilot')=='thumb'
  p.select_option('#targetHull','bastide')
  p.select_option('#rangeWeapon',weapon)
  p.tap('#launchRange')
  p.keyboard.down('f')
  p.wait_for_function("s=>document.querySelector('#score').textContent.includes(s)",arg=signal,timeout=30000)
  p.keyboard.up('f')
  p.wait_for_timeout(450)
  box=p.locator('#score').bounding_box()
  print(width,p.inner_text('#score'),box,flush=True)
  p.screenshot(path='/tmp/'+weapon+'212.png')
  assert box['x']>=0 and box['x']+box['width']<=width
  p.tap('#targetOptions')
  p.tap('#repairTarget')
  p.wait_for_function("document.querySelector('#score').textContent.includes('0 impacts')")
  assert signal not in p.inner_text('#score')
  if weapon=="rail":
   p.tap("#targetOptions")
   p.select_option("#heading","stern")
   p.select_option("#aimPart","1")
   p.tap("#rangeOptions form button")
   p.keyboard.down("f")
   p.wait_for_function("parseInt(document.querySelector('#score').textContent.split('·')[2])>=13",timeout=45000)
   p.keyboard.up("f")
   print(p.inner_text("#score"),flush=True)
   p.screenshot(path="/tmp/rupture212.png")
 assert not errors,errors
 b.close()
