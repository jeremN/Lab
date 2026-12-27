from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
root=Path.cwd()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
 for width,height in [(1050,700),(390,844)]:
  t=b.new_page(viewport=dict(width=width,height=height),has_touch=True,reduced_motion='reduce')
  errors=[]
  t.on('pageerror',lambda e: errors.append(str(e)))
  loaded=set()
  t.on('response',lambda r:loaded.add(r.url.split('/')[-1]) if r.ok else None)
  t.on('console',lambda m:errors.append(m.text[:550]) if m.type=='error' or 'indisponible' in m.text else None)
  t.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url[17:].split('?')[0]))
  t.goto('http://localhost/labs/emergence/monde.html?continent&reprise&orbite')
  t.wait_for_selector('#planet[open]')
  t.wait_for_timeout(1600)
  def shot(name):t.screenshot(path='/tmp/check30'+str(width)+name+'.png')
  t.set_default_timeout(60000)
  shot('base')
  assert '3D indisponible' not in t.inner_text('body')
  if width==390:t.tap('#portOpen')
  t.tap('#portLaunch')
  t.wait_for_function("Number(document.querySelector('#planet').dataset.ascent)>=57",timeout=120000)
  t.wait_for_function("document.querySelector('#planet').dataset.ascent==='100'",timeout=120000)
  shot('station')
  for name in ['factory','launch']:
   t.tap('#industry')
   t.wait_for_timeout(9500)
   shot(name)
   print(name,width,errors,t.inner_text('#industry'),flush=True)
  assert {"raffinerie.bin","cosmodrome.bin"}<=loaded
  assert not errors,errors
  t.close()
