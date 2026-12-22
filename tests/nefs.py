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
 p.goto(url+'labs/sillage/index.html#bastide')
 for kind in ['bastide','mante','cathedrale']:
  if kind=='mante':p.set_viewport_size(dict(width=390,height=844))
  if kind!='bastide':p.select_option('#previewKind',kind)
  p.wait_for_selector('#dock[data-model="blender"][data-hull="'+kind+'"][data-relief^="'+kind+'"]')
  p.wait_for_timeout(650)
  p.screenshot(path='/tmp/'+kind+'211.png')
  print(kind,flush=True)
  if kind=='bastide':
   p.tap("#toolsToggle")
   if p.locator("#spin").get_attribute("aria-pressed")=="true":p.tap("#spin")
   p.tap('#deploy')
   p.wait_for_selector('#deploy[data-position="open"]')
   p.tap('#salute')
   p.wait_for_function("document.querySelector('#dock').dataset.transit.length>0")
   p.screenshot(path='/tmp/pont211.png')
   p.tap('#deploy')
   p.wait_for_selector('#deploy[data-position="closed"]')
   p.tap("#toolsToggle")
 p.goto(url+'labs/sillage/index.html#demo')
 p.reload()
 p.select_option('#rangeHull','mante')
 p.select_option('#targetHull','bastide')
 p.select_option('#rangeWeapon','rail')
 p.tap('#launchRange')
 p.keyboard.down('f')
 p.wait_for_function("document.querySelector('#score').textContent.includes('1 impacts')")
 p.keyboard.up('f')
 p.screenshot(path='/tmp/tir211.png')
 assert not errors,errors
 b.close()
