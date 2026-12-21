from playwright.sync_api import sync_playwright
from pathlib import Path
from shutil import which
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 p=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.route('http://localhost/**',lambda r:r.fulfill(path=Path(__file__).resolve().parents[1]/'labs'/'veille'/r.request.url.split('/')[-1]))
 p.goto('http://localhost/index.html')
 p.screenshot(path='/tmp/veille.png')
 assert not errors,errors
 p.click('#lamp');p.click('#next');p.reload()
 assert p.evaluate('state.turn===1 && total()===36')
 p.set_viewport_size(dict(width=1000,height=800))
 p.click('#lamp')
 p.locator('#world').screenshot(path='/tmp/cover.png')
 for i in [1,3,4]:p.locator('#world button').nth(i).click();p.click('#lamp')
 for _ in range(7):
  if p.evaluate('state.turn===7'):
   for i in [4]:p.locator('#world button').nth(i).click();p.click('#lamp')
  p.click('#next')
 assert p.evaluate('ended() && total()>=24')
 assert not errors,errors
 p.click('#next')
 assert p.evaluate('state.turn===0 && total()===36')
 p.set_viewport_size(dict(width=320,height=620))
 p.click('#build')
 assert p.evaluate('state.oil===5 && capacity(state.wards[state.focus])===12')
 for i in range(6):
  p.locator('#world button').nth(i).click()
  p.click('#lamp')
 p.click('#next')
 assert p.evaluate('ended() && total()<24')
 p.reload()
 assert p.inner_text('#next')=='Rejouer'
 assert not errors,errors
 b.close()
