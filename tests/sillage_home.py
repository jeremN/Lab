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
    t.goto(url+'labs/sillage/index.html')
    t.wait_for_selector('#explore:enabled')
    assert t.locator('#expedition button:visible').count()==4
    assert t.locator('#panel button:visible').count()==6
    t.screenshot(path='/tmp/sighome.png')
    t.tap('#explore');t.select_option('#zone','moon');t.select_option('#vessel','corvette');t.tap('#contracts')
    assert 'Traversée' in t.locator('#leg').text_content()
    t.tap('#contracts')
    assert t.input_value('#zone')=='moon' and t.input_value('#vessel')=='corvette'
    t.tap('#closeMap')
    t.tap('#hangars');t.locator('#dockHub form button').tap()
    t.tap('#battles');t.tap('#quickDuel');t.tap('#pause')
    assert not t.is_visible('#expedition')
    t.tap('#menu');t.tap('#storyStart');t.tap('#exitStory')
    t.set_viewport_size({'width':740,'height':350})
    t.tap('#battles');t.tap('#fleetStart');t.tap('#standDown')
    assert not errors,errors
    browser.close()
