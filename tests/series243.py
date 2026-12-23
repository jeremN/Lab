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
 p.set_default_timeout(65000)
 p.set_viewport_size(dict(width=390,height=844))
 p.goto('http://localhost/labs/sillage/flotte.html#ecarlate-b')
 def ready(code):
  p.wait_for_function("document.querySelector('output').textContent===''")
  assert p.locator('#dominion').get_attribute('href')=='dominion.html#'+code
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 ready('ecarlate-b')
 p.tap('#series button:last-child')
 ready('ecarlate-ii-b')
 p.locator('#variants button').nth(2).tap()
 ready('ecarlate-ii-c')
 assert p.locator('#planche').get_attribute('href')=='planches/ecarlate-ii-c.webp'
 p.tap('#compare')
 p.select_option('select','6')
 ready('ecarlate-ii-c')
 assert p.locator('#planche').get_attribute('href')=='planches/ecarlate-ii-c.webp'
 p.screenshot(path='/tmp/compare243.png',full_page=True)
 p.tap('#dominion')
 p.wait_for_url('**/dominion.html#ecarlate-ii-c')
 p.wait_for_function("document.getElementById('status').textContent.includes('Écarlate II C')")
 p.get_by_text('Rétros',exact=True).tap()
 p.screenshot(path='/tmp/play243.png')
 assert not errors,errors
 b.close()
