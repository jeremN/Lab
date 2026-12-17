"""Integration checks with Chromium's software WebGPU adapter and WebGL."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
def serve(route):
    path=root/route.request.url.removeprefix(url).split('?')[0]
    if path.is_file():
        route.fulfill(path=path)
    else:
        route.fulfill(status=404)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which('chromium'),
            args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    t=browser.new_page(viewport={'width':960,'height':660},has_touch=True)
    errors=[]
    t.on('pageerror',lambda e: errors.append(str(e)))
    t.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    t.context.route(url+'**',serve)
    t.goto(url+'labs/havres/index.html#passe')
    t.wait_for_timeout(800)
    assert t.evaluate("!!voxel && rig==='sloop' && excursion"),errors
    t.locator('#film').click()
    t.wait_for_timeout(1100)
    t.screenshot(path='/tmp/brumes.png')
    t.set_viewport_size({'width':390,'height':844})
    t.locator('#film').tap()
    t.wait_for_timeout(500)
    t.screenshot(path='/tmp/brmob.png')
    assert t.evaluate("!filming && !localStorage.getItem('havres-1')")
    assert not errors,errors
    browser.close()
