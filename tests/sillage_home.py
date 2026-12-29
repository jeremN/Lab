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
    t.goto(url+'labs/sillage/index.html')
    t.wait_for_selector('#explore:enabled')
    assert t.locator('#expedition button:visible').count()==4
    t.wait_for_selector('#portMore:visible',timeout=90000)
    assert t.locator('#panel button:visible').count()==7
    t.screenshot(path='/tmp/sighome.png')
    t.set_default_timeout(120000)
    assert t.locator('#site option').count()==5
    t.select_option('#site',index=2)
    t.select_option('#quays',index=1)
    t.wait_for_function("document.querySelector('#quays').options[1].text.startsWith('Ensemble')")
    assert t.locator('#quays').is_enabled()
    t.select_option('#quays',index=3)
    t.tap('#portLens')
    t.wait_for_selector('#portCamera[open]')
    assert t.is_visible('#buildLabel')
    t.locator('#buildStage').evaluate("e=>{e.value=60;e.dispatchEvent(new Event('input'))}")
    t.tap('#nearLens')
    with t.expect_download() as image:
        t.tap('#capturePort')
    assert image.value.path().read_bytes().startswith(b'\x89PNG')
    t.keyboard.press('Escape')
    t.wait_for_selector('#portCamera',state='hidden')
    t.select_option('#quays',index=0)
    t.select_option('#site',index=0)
    t.tap('#explore');t.select_option('#zone','moon');t.select_option('#vessel','corvette');t.tap('#contracts')
    assert 'Traversée' in t.locator('#leg').text_content()
    t.tap('#contracts')
    assert t.input_value('#zone')=='moon' and t.input_value('#vessel')=='corvette'
    t.tap('#closeMap')
    t.tap('#portMore');t.locator('#dockHub form button').tap()
    t.tap('#hangars')
    t.wait_for_selector('#dock[data-phase=berthed]')
    t.tap('#portArm')
    assert t.input_value('#slot')=='2'
    t.tap('#exitTech')
    t.tap('#back')
    t.wait_for_selector('#dock[data-phase=approach]')
    t.tap('#battles');t.tap('#quickDuel');t.tap('#pause')
    assert not t.is_visible('#expedition')
    t.tap('#menu');t.tap('#storyStart');t.tap('#exitStory')
    t.set_viewport_size({'width':740,'height':350})
    t.tap('#battles');t.tap('#fleetStart');t.tap('#standDown')
    assert not errors,errors
    browser.close()
