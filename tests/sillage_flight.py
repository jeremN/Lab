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
    t=browser.new_page(viewport={'width':960,'height':660},has_touch=True,reduced_motion="reduce")
    errors=[]
    t.on('pageerror',lambda e: errors.append(str(e)))
    t.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    t.context.route(url+'**',serve)
    t.set_viewport_size({'width':390,'height':844})
    t.goto(url+'labs/sillage/index.html#combat')
    t.select_option('#battleHull','kite')
    for weapon in ['swarm','beam','vector','plasma','rail','ion','gun','burst']:
        t.select_option('#battery',weapon)
        t.tap('#quickDuel')
        t.keyboard.down('f')
        t.wait_for_timeout(1050)
        if weapon=='swarm':t.screenshot(path='/tmp/nuée204.png')
        t.keyboard.up('f')
        assert not errors,errors
        t.tap('#pause')
        t.tap('#menu')
        if weapon!='burst':t.tap('#battles')
    t.goto(url+'labs/sillage/index.html?resume#escale')
    t.select_option('#vessel','kite')
    t.tap('#depart')
    t.wait_for_selector('#score:visible')
    t.tap('#pause')
    t.tap('#menu')
    t.tap('#pilotLog')
    t.tap('#continueFlight')
    t.wait_for_selector('#score:visible')
    t.tap('#pause')
    save=t.evaluate("JSON.parse(localStorage['sillage-space'])")
    assert save['kind']=='kite' and 'vx' in save['entry']
    assert not errors,errors
    browser.close()
