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
    t.goto(url+'labs/sillage/index.html#cinema')
    t.wait_for_selector('#dock:visible')
    for kind in ['corvette','frigate','flagship','tanker','survey','miner','supply','courier','salvager']:
        t.select_option('#previewKind',kind)
        t.wait_for_timeout(450)
        t.screenshot(path='/tmp/ship-'+kind+'.png')
        assert not errors,errors
    t.select_option('#previewKind','frigate')
    t.select_option('#yard','helios')
    t.tap('#activity')
    assert t.locator('#activity').get_attribute('aria-pressed')=='false'
    t.tap('#moor')
    assert t.locator('#moor').inner_text()=='Larguer'
    t.wait_for_timeout(1850)
    t.screenshot(path='/tmp/berth.png')
    t.select_option('#lighting',index=3)
    t.wait_for_selector('#scaleInfo:visible')
    assert t.locator('#moor').is_disabled()
    t.screenshot(path='/tmp/atlas.png')
    t.select_option('#lighting',index=0)
    t.tap('#moor')
    t.tap('#deploy')
    t.locator('#wear').evaluate("e=>{e.value=60;e.dispatchEvent(new Event('input'))}")
    t.wait_for_timeout(1450)
    assert t.locator('#dimensions').text_content().startswith('80 m')
    t.select_option('#lighting',index=2)
    t.screenshot(path='/tmp/helios.png')
    t.reload()
    t.wait_for_selector('#dock:visible')
    assert t.locator('#yard').input_value()=='helios'
    t.set_viewport_size({'width':390,'height':844})
    t.select_option('#previewKind','frigate')
    t.tap('#closeup')
    t.mouse.move(150,423);t.mouse.down();t.mouse.move(256,373);t.mouse.up()
    t.wait_for_timeout(400)
    t.screenshot(path='/tmp/ship-phone.png')
    assert not errors,errors
    t.select_option('#previewKind','survey')
    t.tap('#back')
    assert t.locator('#hull').input_value()=='survey'
    assert not t.locator('#dock').is_visible()
    t.tap('#start')
    t.wait_for_timeout(600)
    assert t.locator('#pause').is_visible()
    assert not errors,errors
    print('Hangar, sauvegarde et retour en vol OK')
    browser.close()
