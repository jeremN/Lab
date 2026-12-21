"""Inspection tactile, comparaison et changement de coque."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
root=Path(__file__).resolve().parents[1]
def local(r):
 path=root/r.request.url.split('localhost/')[1].split('?')[0]
 if path.is_file():r.fulfill(path=path)
 else:r.fulfill(status=404)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=1280,height=780),has_touch=True,is_mobile=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:450]) if 'Shader Error' in m.text else None)
 p.route('http://localhost/**',local)
 p.goto('http://localhost/index.html')
 p.tap('.fleet-view')
 p.wait_for_selector('output',state='attached')
 def ready():
  p.wait_for_function("document.querySelector('output').textContent===''")
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 ready()
 p.wait_for_timeout(350)
 p.screenshot(path='/tmp/isthme.png')
 p.tap("#clay")
 assert p.locator("#clay").get_attribute("aria-pressed")=="true"
 p.tap("#clay")
 p.tap('#compare');ready()
 p.screenshot(path='/tmp/dual.png')
 p.set_viewport_size(dict(width=390,height=844))
 p.mouse.move(110,220);p.mouse.down();p.mouse.move(201,238);p.mouse.up()
 p.tap('#reset')
 session=p.context.new_cdp_session(p)
 def pinch(kind,span):
  points=[dict(x=195+sign*span,y=244,id=i) for i,sign in enumerate([-1,1])] if span else []
  session.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=points))
 before=p.locator('canvas').screenshot()
 pinch('touchStart',40);pinch('touchMove',80);pinch('touchEnd',0)
 assert before!=p.locator('canvas').screenshot()
 p.tap('#plus');p.tap('#reset')
 p.screenshot(path='/tmp/fleetphone.png',full_page=True)
 p.select_option('select','2');ready()
 p.locator('nav button').last.tap();ready()
 assert p.locator('#labels').inner_text().lower().split()==['salve','écarlate']
 p.tap("#clay")
 assert p.locator("#clay").get_attribute("aria-pressed")=="true"
 p.tap("#clay")
 p.tap('#compare');p.locator('nav button').nth(1).tap();ready()
 p.screenshot(path='/tmp/vesper.png',full_page=True)
 assert not errors,errors
 b.close()
