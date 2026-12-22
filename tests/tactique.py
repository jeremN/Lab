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
                      body=path.read_text()+'\nwindow.pilot=()=>g.p;window.volley=()=>g.shots.filter(m=>m.swarm).length;')
    elif path.name=='ark.js':
        probe="""if(!v.cinema){
          const hull=models.get(g.p).children[0]
          hull.onAfterRender=()=>{
            const point=hull.getWorldPosition(new T.Vector3()).project(camera)
            const [x,y]=v.flat(g.p)
            window.hullAligned=Math.abs(point.x)<1 && Math.abs(point.y)<1 &&
              Math.hypot((1+point.x)*w/2-x,(1-point.y)*h/2-y)<1
          }
        }
        """
        draw='renderer.render(scene,v.cinema?lens:camera)'
        route.fulfill(content_type='application/javascript',body=path.read_text().replace(draw,probe+draw))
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
    t.goto(url+'labs/sillage/index.html')
    t.evaluate("""async()=>{
      const {visit}=await import('./pont.js')
      window.stationTest={sector:'yard',horizons:{stock:[1,1,1],cash:0,development:{yard:1}}}
      visit(stationTest,{hp:1,maxHp:5,heat:.5,shield:.2},()=>{},()=>{})
    }""")
    t.tap('#tourDeck')
    t.wait_for_selector('#insideDeck:visible',timeout=8000)
    t.set_viewport_size(dict(width=390,height=844))
    t.tap('#roam')
    assert t.is_visible('#locator')
    t.screenshot(path='/tmp/libre.png')
    pad=t.locator('#walkPad').bounding_box()
    touch=t.context.new_cdp_session(t)
    touch.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=pad['x']+44,y=pad['y']+76)]))
    t.wait_for_function("document.querySelector('#deck p').textContent.includes('Coursive')")
    touch.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
    t.keyboard.down('s')
    t.wait_for_function("document.querySelector('#deck p').textContent.includes('Atelier')")
    t.keyboard.up('s')
    assert t.is_visible('#orderDeck')
    t.tap('#roam')
    t.tap('#deck div button:nth-child(3)')
    t.wait_for_selector('#orderDeck:visible')
    t.screenshot(path='/tmp/deck3d.png')
    t.tap('#orderDeck')
    assert t.evaluate("stationTest.horizons.cash===32")
    t.tap('#deck form button')
    t.set_viewport_size(dict(width=960,height=660))
    t.tap("#battles")
    t.get_by_role('button',name='Tactique',exact=True).tap()
    t.wait_for_url('**/tactique.html')
    t.wait_for_timeout(1100)
    assert t.is_enabled('#start'),errors
    assert t.evaluate("!!document.querySelector('#models').getContext('webgl2')")
    t.screenshot(path='/tmp/rem11.png')
    t.select_option('#payload',index=1)
    t.tap('#start')
    # A tap in empty space should steer the flagship.
    t.touchscreen.tap(480,330)
    t.wait_for_function('pilot().x<70')
    t.tap('#fire')
    t.wait_for_function('volley()>=15')
    t.wait_for_function('window.hullAligned===true',timeout=8000)
    t.screenshot(path='/tmp/nuee.png')
    t.keyboard.down('ArrowLeft')
    t.wait_for_timeout(200)
    t.keyboard.up('ArrowLeft')
    t.wait_for_timeout(2000)
    t.screenshot(path='/tmp/fight11.png')
    t.tap('#pause')
    t.select_option('#duty',index=2)
    t.tap('#start')
    t.wait_for_function("document.querySelector('#repair').textContent.includes('×2')")
    t.tap('#pause')
    t.tap('#switch')
    t.wait_for_timeout(700)
    t.screenshot(path='/tmp/ark11.png')
    t.tap('#start')
    t.select_option('#power',index=2)
    t.wait_for_timeout(800)
    t.screenshot(path='/tmp/ex11.png')
    t.set_viewport_size({'width':390,'height':844})
    t.wait_for_timeout(450)
    t.screenshot(path='/tmp/phone11.png')
    # Both events fall within a single frame on a slow phone.
    t.evaluate('''()=>{
        const hud=document.querySelector('#hud')
        hud.setPointerCapture=()=>{}
        for(const [type,x] of [['pointerdown',160],['pointerup',230]]){
            hud.dispatchEvent(new PointerEvent(type,{pointerId:8,clientX:x,clientY:440}))
        }
        delete hud.setPointerCapture
    }''')
    t.wait_for_function('pilot().vy < -1')
    t.tap('#thrust')
    t.wait_for_function('pilot().vx > 1')
    t.tap('#pause')
    t.tap('#edit')
    t.touchscreen.tap(195,422)
    t.tap('#save')
    assert t.evaluate("JSON.parse(localStorage['sillage-map11']).rocks.length===8")
    t.reload()
    t.wait_for_selector('#start:enabled')
    t.tap('#edit')
    t.screenshot(path='/tmp/editor11.png')
    t.tap('#cancel')
    t.wait_for_selector('#start:enabled')
    assert not errors,errors
    browser.close()
