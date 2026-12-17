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
    t.on('console',lambda m: errors.append(m.text) if 'WebGL' in m.text and 'not available' in m.text else None)
    t.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    t.context.route(url+'**',serve)
    t.goto(url+'labs/sillage/index.html')
    t.get_by_role('button',name='Tactique',exact=True).tap()
    t.wait_for_url('**/tactique.html')
    t.wait_for_timeout(1100)
    assert t.is_enabled('#start'),errors
    assert t.evaluate("!!document.querySelector('#models').getContext('webgl2')")
    t.screenshot(path='/tmp/rem11.png')
    t.tap('#start')
    t.tap('#fire')
    t.keyboard.down('ArrowLeft')
    t.wait_for_timeout(200)
    t.keyboard.up('ArrowLeft')
    t.wait_for_timeout(2000)
    t.screenshot(path='/tmp/fight11.png')
    t.tap('#pause')
    t.select_option('#duty',index=2)
    t.tap('#start')
    t.wait_for_function("document.querySelector('#repair').textContent.includes('×2')")
    t.tap('#pause')
    t.tap('#switch')
    t.wait_for_timeout(700)
    t.screenshot(path='/tmp/ark11.png')
    t.tap('#start')
    t.select_option('#power',index=2)
    t.wait_for_timeout(800)
    t.screenshot(path='/tmp/ex11.png')
    t.set_viewport_size({'width':390,'height':844})
    t.wait_for_timeout(450)
    t.screenshot(path='/tmp/phone11.png')
    t.tap('#pause')
    t.tap('#edit')
    t.touchscreen.tap(195,422)
    t.tap('#save')
    assert t.evaluate("JSON.parse(localStorage['sillage-map11']).rocks.length===8")
    t.reload()
    t.wait_for_selector('#start:enabled')
    t.tap('#edit')
    t.screenshot(path='/tmp/editor11.png')
    t.tap('#cancel')
    t.wait_for_selector('#start:enabled')
    assert not errors,errors
    browser.close()
