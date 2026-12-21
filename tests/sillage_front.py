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
    t.set_viewport_size({'width':390,'height':844})
    t.goto(url+'labs/sillage/index.html#flotte')
    t.set_default_timeout(6000)
    t.tap('#fit')
    t.wait_for_selector('#dock:visible')
    t.select_option('#finish7','mantle')
    t.tap('#back')
    t.tap('#sortie')
    t.tap('#formation')
    t.tap('#reinforce')
    t.wait_for_selector('#reinforce:disabled')
    assert t.locator('#formation').inner_text()=='Écran'
    t.wait_for_timeout(1200)
    t.screenshot(path='/tmp/front7.png')
    t.tap('#pause')
    t.tap('#menu')
    t.tap("#battles")
    t.tap('#fleetStart')
    assert t.locator('#stages button:disabled').count()==4
    t.tap('#standDown')
    t.tap("#battles");t.tap("#quickDuel")
    assert t.locator('#wingOrders').is_hidden()
    t.tap('#pause')
    t.tap('#menu')
    t.tap('#storyStart')
    assert t.locator('#story #orders').inner_text()
    assert not errors,errors
    browser.close()
