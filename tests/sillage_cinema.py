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
    t.goto(url+'labs/sillage/index.html#escale')
    assert t.locator('#zone').input_value()=='yard'
    t.select_option('#zone','nebula')
    t.tap('#depart')
    t.wait_for_selector('#score:visible')
    t.wait_for_timeout(800)
    t.tap('#score')
    t.tap('#services summary')
    t.locator('#operations button').nth(1).tap()
    t.tap('#returnFlight')
    t.wait_for_selector('#cameraMode:visible')
    t.tap('#cameraMode')
    t.wait_for_timeout(1600)
    t.screenshot(path='/tmp/cine6.png')
    assert not errors,errors
    t.tap('#cameraMode')
    t.wait_for_timeout(800)
    t.screenshot(path='/tmp/cine6free.png')
    finger=t.context.new_cdp_session(t)
    for event,x,y in [('touchStart',130,410),('touchMove',105,380),('touchEnd',0,0)]:
        finger.send('Input.dispatchTouchEvent',{'type':event,'touchPoints':[] if not x else [{'id':1,'x':x,'y':y},{'id':2,'x':280,'y':436}]})
    t.wait_for_timeout(300)
    t.tap('#photo')
    t.tap('#capture')
    assert not errors,errors
    print('Cinéma OK')
    browser.close()
