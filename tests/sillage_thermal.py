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
    t.set_viewport_size({'width':880,'height':600})
    t.goto(url+'labs/sillage/index.html#hangar')
    t.wait_for_selector('#dock:visible')
    t.click('#activity')
    t.click('#closeup')
    t.wait_for_timeout(650)
    t.screenshot(path='/tmp/stowed71.png')
    t.click('#deploy')
    t.wait_for_selector('#deploy[data-position=open]',timeout=60000)
    t.screenshot(path='/tmp/open71.png')
    assert t.locator('#deploy').get_attribute('aria-pressed')=='true'
    t.click('#back')
    t.click('#setup')
    t.click("#battles")
    t.click('#fleetStart')
    t.click('#sortie')
    t.wait_for_timeout(1200)
    t.screenshot(path='/tmp/dust71.png')
    assert not errors,errors
    browser.close()
