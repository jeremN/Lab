"""World, independent saves, time controls and touch navigation."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    t=browser.new_page(viewport={'width':1366,'height':900},has_touch=True)
    errors=[]
    t.on('pageerror',lambda e: errors.append(str(e)))
    t.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    t.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url.removeprefix('http://localhost/')))
    t.goto('http://localhost/labs/emergence/monde.html')
    t.wait_for_timeout(800)
    assert t.inner_text('#season'),errors
    t.screenshot(path='/tmp/val2.png')
    t.tap('[data-open=academy]')
    t.select_option('#study',index=1)
    for _ in range(4):t.tap('#step')
    t.tap('#adopt')
    t.tap('#close')
    t.tap('#thousand')
    t.wait_for_function("document.querySelector('#season').textContent.endsWith('G1004')",timeout=60000)
    t.reload()
    t.wait_for_timeout(450)
    assert 'G1004' in t.inner_text('#season'),errors
    t.set_viewport_size({'width':390,'height':844})
    t.tap('#zoomIn')
    t.tap('#spin')
    t.touchscreen.tap(188,397)
    t.wait_for_timeout(360)
    t.screenshot(path='/tmp/valmobile.png')
    assert t.is_visible('#parcel'),errors
    t.tap('[data-open=past]')
    assert 'G1004' in t.inner_text('#report')
    assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
    t.tap('[data-open=life]')
    assert '№' in t.inner_text('#ancestry')
    t.tap('#options')
    t.select_option('#climate',index=1)
    t.fill('#seed','57')
    t.once("dialog",lambda d:d.accept())
    t.tap('#generate')
    assert 'G0' in t.inner_text('#season') and 'Delta' in t.inner_text('#biome')
    t.tap('#play')
    t.tap('#play')
    assert '▶' in t.inner_text('#play')
    t.goto('http://localhost/labs/emergence/index.html#reserve')
    t.tap('#epoch')
    t.wait_for_function("document.querySelector('#era').textContent.includes('1000')")
    t.reload()
    assert '1000' in t.inner_text('#era')
    assert t.evaluate("JSON.parse(localStorage['emergence-monde-2']).origin===57")
    assert not errors,errors
    browser.close()
