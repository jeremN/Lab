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
 p.set_default_timeout(120000)
 p.set_viewport_size(dict(width=390,height=844))
 p.goto('http://localhost/labs/sillage/flotte.html#salve')
 def ready(code):
  p.wait_for_function("document.querySelector('output').textContent===''")
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert p.locator('#planche').get_attribute('href')=='planches/'+code+'.webp'
  assert p.locator('#concept').is_visible()==(code!='salve-c')
  if code!='salve-c':
   assert p.locator('#concept').get_attribute('href')=='concepts/'+code+'.png'
 for i,code in enumerate(('salve','salve-b','salve-c'),1):
  if i>1:p.tap(f'#variants button:nth-child({i})')
  ready(code)
  if i==3:break
  p.screenshot(path=f'/tmp/{code}245-mobile.png',full_page=True)
  for link in ['#concept','#planche']:
   p.tap(link)
   p.wait_for_function("document.images.length===1 && document.images[0].naturalWidth>1500")
   p.go_back()
   ready(code)
 p.tap('#variants button:nth-child(2)')
 ready('salve-b')
 p.tap('#retro')
 p.wait_for_timeout(500)
 p.tap('#retro')
 p.tap('#dominion')
 p.wait_for_url('**/dominion.html#salve-b')
 p.wait_for_function("document.getElementById('status').textContent.includes('Salve B')")
 p.get_by_text('Coupe',exact=True).tap()
 p.get_by_text('Rétros',exact=True).tap()
 p.screenshot(path='/tmp/d33-mobile.png')
 assert not errors,errors
 b.close()
