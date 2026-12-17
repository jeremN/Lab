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
    t.goto(url+'labs/sillage/frontiere.html')
    t.wait_for_selector('#build button')
    t.click('#port summary')
    t.click('#contract')
    t.tap('#orbit')
    t.wait_for_timeout(700)
    t.screenshot(path='/tmp/system10.png')
    t.set_viewport_size({'width':390,'height':844})
    t.select_option('#destination','1')
    t.tap('#go')
    t.wait_for_function("document.querySelector('#route').textContent==='Brumes de Myr'",timeout=55000)
    t.tap('#land')
    assert 'livré' in t.inner_text('#signal')
    t.select_option('#kind','hangarship')
    t.tap('#launch')
    t.tap('#volley')
    t.tap('#tracking')
    with t.expect_download() as shot:
        t.tap('#photo10')
    assert shot.value.path().stat().st_size>10000
    t.wait_for_timeout(800)
    t.tap('#review')
    t.wait_for_selector('#review:visible')
    t.screenshot(path='/tmp/film10.png')
    t.goto(url+'index.html')
    t.evaluate("""const key='sillage-frontiere-1',data=JSON.parse(localStorage.getItem(key))
       Object.assign(data.orbit,{active:true,x:28,y:31,goal:3,lastDock:1})
       localStorage.setItem(key,JSON.stringify(data))""")
    t.goto(url+'labs/sillage/frontiere.html#systeme')
    t.wait_for_function("document.querySelector('#signal').textContent.includes('Dislocation')")
    t.screenshot(path='/tmp/horizon10.png')
    t.wait_for_function("document.querySelector('#route').textContent==='Brumes de Myr'")
    t.tap('#land')
    t.wait_for_selector('#kind:visible')
    assert not errors,errors
    browser.close()
