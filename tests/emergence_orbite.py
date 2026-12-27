from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
root=Path.cwd()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
 for width,height in [(1280,800),(390,844)]:
  t=b.new_page(viewport=dict(width=width,height=height),has_touch=True)
  errors=[]
  t.on('pageerror',lambda e: errors.append(str(e)))
  t.on('console',lambda m:errors.append(m.text[:550]) if m.type=='error' or 'indisponible' in m.text else None)
  t.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url[17:].split('?')[0]))
  t.goto('http://localhost/labs/emergence/monde.html?continent&reprise&orbite')
  t.wait_for_selector('#planet[open]')
  t.wait_for_timeout(1600)
  def shot(name):t.screenshot(path='/tmp/orbite'+str(width)+name+'.png')
  t.set_default_timeout(60000)
  shot('base')
  assert '3D indisponible' not in t.inner_text('body')
  if width==390:t.tap('#portOpen')
  t.tap('#portLaunch')
  t.wait_for_function("Number(document.querySelector('#planet').dataset.ascent)>=57",timeout=120000)
  shot('vol')
  t.wait_for_function("document.querySelector('#planet').dataset.ascent==='100'",timeout=120000)
  shot('station')
  t.tap('#portOpen')
  t.tap('#task')
  t.tap('[data-next]')
  print(width,t.inner_text('#spaceport'),flush=True)
  assert t.locator('#fuel').evaluate('e=>e.value')==7
  t.reload()
  t.wait_for_selector('#planet[open]')
  if width==390:t.tap('#portOpen')
  assert t.locator('#fuel').evaluate('e=>e.value')==7
  assert 'Eau +5' in t.inner_text('#missionLog')
  t.tap('#info')
  t.tap('#solarCycle')
  t.wait_for_timeout(1300)
  assert t.get_attribute('#solarCycle','aria-pressed')=='true'
  t.tap('#solarCycle')
  t.tap('#transfer')
  t.wait_for_timeout(3900)
  shot('surface')
  print(width,t.inner_text('#transfer'),flush=True)
  assert 'Orbite' in t.inner_text('#transfer')
  t.tap('#transfer')
  t.wait_for_timeout(3600)
  assert 'Surface' in t.inner_text('#transfer')
  assert not errors,errors
  t.close()
