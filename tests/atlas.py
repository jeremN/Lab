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
    t.goto(url+'labs/sillage/index.html#atlas')
    chart=t.locator('#starChart')
    chart.wait_for()
    cdp=t.context.new_cdp_session(t)
    def swipe(dx):
        box=chart.bounding_box()
        x=box['x']+box['width']*(.8 if dx<0 else .2)
        y=box['y']+box['height']/2
        for i in range(13):
            cdp.send('Input.dispatchTouchEvent',dict(type='touchStart' if not i else 'touchMove',
                     touchPoints=[dict(x=x+i*dx/12,y=y,id=1)]))
            t.wait_for_timeout(20)
        t.wait_for_timeout(120)
        cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        t.wait_for_timeout(300)
    offset=lambda:chart.evaluate('e=>e.scrollLeft')
    start=offset()
    swipe(-178)
    left=offset()
    swipe(178)
    print(start,left,offset())
    assert left>start+70 and offset()<left-70
    assert t.input_value('#zone')=='binary'
    chart.locator('button:not(:disabled)').first.tap()
    assert t.input_value('#zone')!='binary'
    assert not errors,errors
    browser.close()
