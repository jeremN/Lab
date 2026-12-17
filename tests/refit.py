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
    t.set_viewport_size({'width':880,'height':600})
    t.goto(url+'labs/sillage/index.html#hangar')
    t.wait_for_selector('#dock:visible')
    t.click('#inspectTech')
    t.wait_for_timeout(1200)
    t.click('#replace')
    t.click('#explode')
    t.wait_for_timeout(1200)
    t.click('#explode')
    t.wait_for_timeout(1200)
    assert t.inner_text('#explode')=='Remonter'
    t.screenshot(path='/tmp/inspection.png')
    for i in [1,2]:
        t.select_option('#slot',str(i))
        assert t.inner_text('#explode')=='Remonter'
        t.wait_for_timeout(1450)
        t.screenshot(path=f'/tmp/assembly{i}.png')
    assert t.evaluate("localStorage.getItem('sillage-kit-frigate')==='1'")
    t.click('#exitTech')
    for kind in ['destroyer','cruiser','lab','tender','dread','hangarship','hauler']:
        t.select_option('#previewKind',kind)
        t.wait_for_timeout(650)
        t.screenshot(path='/tmp/'+kind+'.png')
    t.set_viewport_size({'width':390,'height':844})
    t.goto(url+'labs/sillage/index.html#inspection')
    t.reload()
    t.wait_for_selector('#slot:visible')
    t.select_option('#slot','2')
    t.wait_for_timeout(1200)
    t.screenshot(path='/tmp/gun9.png')
    t.tap('#exitTech')
    t.wait_for_timeout(1200)
    t.tap('#dock',position={'x':195,'y':422})
    t.wait_for_selector('#part:visible',timeout=8000)
    assert not errors,errors
    browser.close()
