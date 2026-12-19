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
    t.tap('#depart')
    t.wait_for_selector('#score:visible')
    t.wait_for_timeout(800)
    t.screenshot(path='/tmp/cargo52.png')
    t.tap('#score')
    t.tap('#atlasTarget')
    t.wait_for_selector('#galaxy',state='hidden')
    t.tap('#score')
    assert 'conteneur' in t.locator('#atlasTarget').text_content()
    t.tap('#atlasTarget')
    t.wait_for_selector('#galaxy',state='hidden')
    t.wait_for_selector('#fire:visible')
    finger=t.context.new_cdp_session(t)
    button=t.locator('#fire').bounding_box()
    finger.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':button['x']+16,'y':button['y']+16}]})
    t.wait_for_function("JSON.parse(localStorage['sillage-space']).atlasStage===1",timeout=90000)
    finger.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    t.reload()
    t.tap('#resumeSpace')
    t.keyboard.down('g')
    t.wait_for_function("JSON.parse(localStorage['sillage-space']).atlasStage===2",timeout=90000)
    t.keyboard.up('g')
    t.screenshot(path='/tmp/port52.png')
    t.set_viewport_size({'width':1100,'height':660})
    t.wait_for_timeout(1750)
    t.screenshot(path='/tmp/port52wide.png')
    t.tap('#score')
    assert 'Atlas livré' in t.locator('#manifest').text_content()
    assert t.locator('#atlasTarget').is_hidden()
    t.tap("#inspectAtlas")
    view=t.frame_locator("#closeView iframe")
    view.locator("canvas[data-decor=anneau]").wait_for()
    view.locator("#more").tap()
    view.locator("#centre").tap()
    t.tap("#leaveView")
    t.locator("#closeView iframe").wait_for(state="detached")
    assert not errors,errors
    print('Atlas · cible, cargo, reprise et livraison OK')
    browser.close()
