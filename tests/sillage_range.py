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
    t.goto(url+'labs/sillage/index.html#demo')
    t.select_option('#rangeHull','kite')
    t.select_option('#targetHull','cruiser')
    t.select_option('#rangeWeapon','swarm')
    t.tap('#launchRange')
    t.keyboard.down('f')
    t.wait_for_function("document.querySelector('#score').textContent.includes('6 impacts')")
    t.keyboard.up('f')
    t.screenshot(path='/tmp/demo205.png')
    t.select_option('#liveWeapon','gun')
    t.tap('#targetOptions')
    t.tap('#repairTarget')
    t.keyboard.down('f')
    t.wait_for_function("parseInt(document.querySelector('#score').textContent.split('·')[1]) >= 8")
    t.keyboard.up('f')
    assert '0 dégâts' not in t.text_content('#score')
    t.select_option('#liveWeapon','beam')
    t.tap('#targetOptions')
    t.check('#forceField')
    t.select_option('#heading','spin')
    t.tap('#repairTarget')
    t.keyboard.down('f')
    t.wait_for_function("document.querySelector('#score').textContent.includes('3 impacts')")
    t.keyboard.up('f')
    assert '0 dégâts' in t.text_content('#score')
    t.tap('#targetOptions'); t.check('#incoming'); t.tap('#repairTarget')
    t.wait_for_function("/Tourelles · [1-9]/.test(document.querySelector('#score').textContent)")
    t.tap('#pause');t.tap('#menu')
    assert not t.is_visible('#rangeBar')
    t.tap('#battles');t.tap('#tryRange')
    assert not errors,errors
    browser.close()
