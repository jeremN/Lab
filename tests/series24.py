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
 p.goto('http://localhost/labs/sillage/flotte.html#salve')
 def ready():
  p.wait_for_function("document.querySelector('output').textContent===''")
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 ready()
 p.evaluate("document.querySelector('#retro').click()")
 for i,ship in [(3,'salve'),(2,'ecarlate')]:
  if i==2:p.locator('nav button').nth(i).tap()
  for variant in 'ABC':
   p.locator('#variants button').nth('ABC'.index(variant)).evaluate('b=>b.click()')
   ready()
   code=ship+('' if variant=='A' else '-'+variant.lower())
   assert p.locator('#dominion').get_attribute('href')=='dominion.html#'+code
   p.screenshot(path='/tmp/'+code+'24.png')
   assert not errors,errors
 p.evaluate("document.querySelector('#retro').click()")
 p.set_viewport_size(dict(width=390,height=844))
 p.tap('#compare')
 p.select_option('select','2')
 ready()
 p.screenshot(path='/tmp/duo24.png',full_page=True)
 p.tap('#dominion')
 p.wait_for_url('**/dominion.html#ecarlate-c')
 p.wait_for_function("document.getElementById('status').textContent.includes('Écarlate C')")
 p.get_by_text('Coupe',exact=True).tap()
 p.get_by_text('Rétros',exact=True).tap()
 p.wait_for_timeout(450)
 p.screenshot(path='/tmp/cut24.png')
 assert not errors,errors
 b.close()
