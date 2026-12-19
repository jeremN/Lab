"""Integration checks with Chromium's software WebGPU adapter and WebGL."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
def serve(route):
    path=root/route.request.url.removeprefix(url).split('?')[0]
    if path.name=='tactique.js':
        route.fulfill(content_type='application/javascript',
                      body=path.read_text()+'\nwindow.rangeView=()=>({time:g.time,scale,panX,panY,free,mode,shot:!!shot,cinema:v.cinema,z:shot?.z,tilt:v.tilt});window.pilot=()=>g.p;window.volley=()=>g.shots.filter(m=>m.swarm).length;')
    elif path.is_file():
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
    t.set_default_timeout(16000)
    t.set_viewport_size(dict(width=390,height=844))
    t.goto(url+'labs/sillage/tactique.html#arsenal')
    t.wait_for_function('window.rangeView && rangeView().shot && volley()>=12')
    t.tap('#pause')
    before=t.evaluate('rangeView()')
    t.wait_for_timeout(350)
    assert before==t.evaluate('rangeView()') and before['scale']>1
    assert before['cinema'] and abs(before['z'])>0 and before['tilt']>.48
    t.screenshot(path='/tmp/arsenal-mobile.png')
    t.select_option('#rate','.1')
    t.select_option('#cameraMode','free')
    t.tap('#in')
    assert t.evaluate('rangeView().scale')>before['scale']
    t.mouse.move(160,280)
    t.mouse.down()
    t.mouse.move(202,332,steps=4)
    t.mouse.up()
    assert t.evaluate('rangeView().panX')!=before['panX']
    t.select_option('#weapon','laser')
    t.tap('#pause')
    t.wait_for_timeout(950)
    assert 0<t.evaluate('rangeView().time')-before['time']<.35
    t.select_option('#rate','1')
    t.select_option('#cameraMode','wide')
    assert t.evaluate('rangeView().scale===1')
    t.set_viewport_size(dict(width=960,height=640))
    t.wait_for_function("document.querySelector('#status').textContent.includes('Lance')")
    t.select_option('#weapon','swarm')
    t.wait_for_function('volley()>=22')
    t.screenshot(path='/tmp/arsenal-wide.png')
    t.select_option('#cameraMode','cinema')
    t.select_option('#weapon','torpedo')
    t.wait_for_function('rangeView().scale>3.7')
    t.select_option('#rate','.1')
    t.wait_for_function('rangeView().scale>4.6')
    t.tap('#pause')
    t.screenshot(path='/tmp/torpedo.png')
    t.evaluate("location.hash='rempart'")
    t.wait_for_selector('#brief:visible')
    t.tap('#demoLink')
    t.wait_for_selector('#range:visible')
    assert not errors,errors
    print('Arsenal OK')
    browser.close()
