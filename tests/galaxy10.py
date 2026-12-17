"""Integration checks with Chromium's software WebGPU adapter and WebGL."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
def serve(route):
    path=root/route.request.url.removeprefix(url).split('?')[0]
    if path.name=='frontiere.js':
        route.fulfill(content_type='application/javascript',
                      body=path.read_text()+'\nwindow.flightTest={orbit,state};')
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
    # The solar map keeps its axes even when the combat view rotates.
    cdp=t.context.new_cdp_session(t)
    def touch(event,points):
        cdp.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=points))
    for width,height in [(390,844),(960,660)]:
        t.set_viewport_size(dict(width=width,height=height))
        x,y=width//2,height//2
        for key,dx,dy in [('Right',1,0),('Left',-1,0),('Up',0,-1),('Down',0,1)]:
            for keyboard in [False,True]:
                t.evaluate('Object.assign(flightTest.orbit,{x:0,y:0,goal:-1})')
                if keyboard:
                    t.keyboard.down('Arrow'+key)
                else:
                    touch('touchStart',[dict(x=x,y=y)])
                    touch('touchMove',[dict(x=x+60*dx,y=y+60*dy)])
                t.wait_for_function('Math.hypot(flightTest.orbit.x,flightTest.orbit.y)>.01')
                if keyboard:
                    t.keyboard.up('Arrow'+key)
                else:
                    touch('touchEnd',[])
                u,v=t.evaluate('[flightTest.orbit.x,flightTest.orbit.y]')
                assert u*dx+v*dy>0,(width,key,keyboard,u,v)
    t.set_viewport_size({'width':390,'height':844})
    t.evaluate('flightTest.state.cargo=1')
    credits=t.evaluate('flightTest.state.credits')
    t.select_option('#destination','4')
    t.tap('#go')
    t.wait_for_function("document.querySelector('#land').textContent==='Livrer'")
    t.tap('#land')
    t.wait_for_selector('#land:disabled')
    assert t.evaluate('flightTest.state.credits')==credits+16
    assert t.evaluate('flightTest.state.cargo')==0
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
