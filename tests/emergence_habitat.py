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
  t.evaluate("document.querySelector('#portLaunch').click()")
  t.wait_for_timeout(900)
  t.evaluate("document.querySelector('#transfer').click()")
  t.wait_for_load_state("networkidle")
  t.wait_for_function("performance.getEntriesByType('resource').filter(e=>e.name.endsWith('-hd.bin')).length>=8",timeout=60000)
  t.wait_for_timeout(3000)
  t.screenshot(path=f'/tmp/final31{width}.png')
  for i in range(5):
   t.tap("#habitat")
   t.wait_for_timeout(1600)
   t.screenshot(path=f"/tmp/habitat31{width}-{i}.png")
  t.evaluate("for(let j=0;j<6;j++)document.querySelector('[data-next]').click()")
  t.wait_for_timeout(1500)
  t.screenshot(path=f'/tmp/night31{width}.png')
  assert {"passage-hd.bin","ateliers-hd.bin","verriere-hd.bin","forum-hd.bin"}<=loaded,loaded
  print([a for a in loaded if a.endswith(".bin")],flush=True)
  print(width,errors);assert not errors
  t.close()
