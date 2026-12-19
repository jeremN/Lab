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
    t.goto(url+'labs/emergence/monde.html?continent&reprise')
    t.tap('#nation')
    t.select_option('#priority',index=2)
    for _ in range(4):t.tap('#step')
    t.tap('#coverage')
    t.screenshot(path='/tmp/reprise.png')
    assert t.inner_text('#findings')
    t.reload()
    t.tap('#nation')
    assert t.evaluate("document.getElementById('priority').selectedIndex===2")
    assert t.evaluate("!localStorage.getItem('emergence-continent-3')")
    assert not errors,errors
    print('OK')
