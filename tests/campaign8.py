from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:250]) if m.type=='error' else None)
 p.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url.removeprefix("http://localhost/")))
 p.goto('http://localhost/labs/veille/campaign.html')
 p.wait_for_timeout(1200)
 assert not errors,errors
 p.screenshot(path='/tmp/campaign.png')
 before=p.evaluate("localStorage.getItem('veille-long-1')")
 p.tap('#forecast')
 assert p.locator('#districts button').count()==6
 assert p.evaluate("localStorage.getItem('veille-long-1')")==before
 p.locator('#districts button').nth(4).tap()
 assert p.inner_text('#name')=='Halles'
 p.tap('#forecast');p.tap('#wardLight')
 p.reload();p.wait_for_selector('#map .protected')
 p.tap('#forecast');p.tap('#wardLight')
 assert not p.locator('#map .protected').count()
 p.tap('#switch')
 p.tap('#switch')
 p.select_option('#job',index=2)
 p.tap('#build');p.locator('#plans button').nth(3).tap()
 box=p.locator('canvas').bounding_box()
 p.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2-76)
 assert p.inner_text('#build')=='Bâtir'
 p.tap('#night');p.reload()
 p.wait_for_function("document.getElementById('date').textContent.includes('2/30')")
 p.set_viewport_size(dict(width=950,height=750))
 p.wait_for_timeout(450)
 p.locator('#map').screenshot(path='/tmp/long.png')
 assert not errors,errors
 b.close()
