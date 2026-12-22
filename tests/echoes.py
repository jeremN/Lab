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
 for width,height,mode in [(390,844,'flare'),(1080,740,'jam')]:
  p.set_viewport_size(dict(width=width,height=height))
  p.goto(url+'labs/sillage/index.html#demo')
  p.reload()
  p.wait_for_selector('#rangeHull')
  assert p.input_value('#rangeHull')=='orque' and p.input_value('#pilot')=='thumb'
  p.select_option('#rangeHull','mante')
  p.select_option('#targetHull','bastide')
  p.select_option('#rangeWeapon','swarm')
  p.tap('#launchRange')
  p.tap('#targetOptions')
  p.select_option('#counter',mode)
  p.check('#slowRange')
  p.check('#forceField')
  p.tap('#repairTarget')
  p.keyboard.down('f')
  p.wait_for_timeout(1450)
  p.keyboard.up('f')
  p.screenshot(path='/tmp/'+mode+'213.png')
  p.wait_for_function("parseInt(document.querySelector('#score').textContent.split('·')[1])>0",timeout=40000)
  p.screenshot(path='/tmp/'+mode+'shield213.png')
  if mode=='flare':p.wait_for_function("document.querySelector('#score').textContent.includes('2 déviés')",timeout=30000)
  print(width,p.inner_text('#score'),flush=True)
  assert '0 dégâts' in p.text_content('#score')
  box=p.locator('#score').bounding_box()
  assert box['x']>=0 and box['x']+box['width']<=width
  p.tap('#targetOptions')
  p.select_option('#counter','off')
  p.tap('#repairTarget')
  p.wait_for_function("document.querySelector('#score').textContent.includes('0 impacts')")
  assert 'déviés' not in p.text_content('#score')
 assert not errors,errors
 b.close()
