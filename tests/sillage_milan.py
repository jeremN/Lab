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
    t.goto(url+'labs/sillage/index.html#milan')
    t.set_default_timeout(20000)
    t.wait_for_selector('#dock[data-model="blender"][data-hull="kite"]')
    t.wait_for_selector('#dock[data-atlas^=milan][data-relief^=milan]')
    t.tap('#toolsToggle')
    t.tap('#salute')
    t.wait_for_selector('#dock[data-batteries="active"]')
    t.wait_for_timeout(1450)
    t.tap('#toolsToggle')
    t.screenshot(path='/tmp/milan204.png')
    t.wait_for_selector('#dock[data-batteries="rest"]')
    assert not errors,errors
    browser.close()
