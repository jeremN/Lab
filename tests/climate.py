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
    t.set_viewport_size({'width':384,'height':660})
    t.goto(url+'labs/emergence/index.html#reserve')
    t.tap('#epoch')
    t.wait_for_function("document.querySelector('#era').textContent.includes('1000')")
    print(t.locator('#census').inner_text(),flush=True)
    t.reload()
    assert '1000' in t.locator('#era').inner_text()
    assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors,errors
    t.goto(url+'labs/strates-worlds/index.html',wait_until='domcontentloaded',timeout=90000)
    t.wait_for_timeout(800)
    print(errors[:2],t.locator('#error').text_content()[:430],flush=True)
    assert 'hPa' in t.locator('#barometer').text_content()
    t.evaluate("document.getElementById('vapor').value='91';document.getElementById('vapor').dispatchEvent(new Event('input'))")
    t.screenshot(path='/tmp/cloud5.png',timeout=60000)
    assert not errors,errors
    browser.close()
