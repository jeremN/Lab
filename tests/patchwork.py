"""Run after serving the Lab. Playwright with Chromium, mobile touch simulation."""
import os
from playwright.sync_api import sync_playwright

url = os.getenv('PATCHWORK_URL','http://127.0.0.1:8175/labs/patchwork/')

def fixed_step(route):
    # Keep real meshes, raycasts and input handlers. Skip GPU draws while
    # stepping 18 walks, so the test doesn't depend on a software GPU's speed.
    source = route.fetch().text()
    source = source.replace('renderer.render(world, camera);', 'world.updateMatrixWorld();')
    source = source.replace('renderer.setAnimationLoop(frame);', '''
    clock.getDelta = () => .04
    frame()
    window.walkTest = {
      spool: () => spindles[0].p.clone().project(camera).toArray(),
      launched: () => yarn.visible,
      water: () => V(-1.48,.21,stream(-1.48)).project(camera).toArray(),
      wave: () => wave.value.z,
      token: () => coin.position.clone().project(camera).toArray(),
      advance: () => {for(let i=0;i<350;i++)frame()}
    }
    ''')
    route.fulfill(body=source,content_type='text/javascript')

def state():
    return page.evaluate("JSON.parse(localStorage.getItem('lab.patchwork.v1'))")

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
                                 args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=390,height=844),has_touch=True)
    errors = []
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.route('**/jeu.js*',fixed_step)
    page.goto(url)
    page.wait_for_function('!!window.walkTest')
    # A save in the original 1.0 schema, including an existing decoration.
    page.evaluate('''localStorage.setItem("lab.patchwork.v1",JSON.stringify({
      score:6,night:true,decor:[[1,3,3]]}))''')
    page.reload()
    page.wait_for_function('!!window.walkTest')
    assert state()==dict(score=6,night=True,decor=[[1,3,3]])
    x,y,_ = page.evaluate('walkTest.spool()')
    page.touchscreen.tap((x+1)*195,(1-y)*422)
    assert page.evaluate('walkTest.launched()')
    page.evaluate('walkTest.advance()')
    assert not page.evaluate('walkTest.launched()')
    assert page.locator('#note').inner_text()=='Bien joué, Miso !'
    page.evaluate("localStorage.removeItem('lab.patchwork.v1')")
    page.reload()
    page.wait_for_function('!!window.walkTest')
    x,y,_ = page.evaluate('walkTest.water()')
    page.touchscreen.tap((x+1)*195,(1-y)*422)
    assert page.evaluate('walkTest.wave()')==0
    x,y,_ = page.evaluate('walkTest.token()')
    page.touchscreen.tap((x+1)*195,(1-y)*422)
    for i in range(18):
        if i:
            page.locator('#hint').tap()
        page.evaluate('walkTest.advance()')
        assert state()['score']==i+1, (i+1,state())
    page.locator('#light').tap()
    page.locator('#decorate').tap()
    page.touchscreen.tap(45,280)
    assert len(state()['decor'])==1
    page.locator('#tray button').last.tap()
    page.touchscreen.tap(45,280)
    assert not state()['decor']
    for i in range(3):
        page.locator('#tray button').nth(i).tap()
        page.touchscreen.tap(45+90*i,280)
    saved=state()
    assert len(saved['decor'])==3
    page.reload()
    page.wait_for_function('!!window.walkTest')
    assert state()==saved and not errors,errors
    print('18 buttons, 3 decorations, removal and reload OK')
    # Keep the game's interaction and scoring, stepping the two render
    # passes without a GPU. Time the input independently of the frame rate.
    def kitchen_step(route):
        source=route.fetch().text().replace('renderer.setRenderTarget(target);','return;')
        source=source.replace('ready();button.disabled=false;requestAnimationFrame(tick)', '''
          ready();button.disabled=false
          window.cook=(duration)=>{
            button.dispatchEvent(new KeyboardEvent('keydown',{key:' '}))
            const e=new KeyboardEvent('keyup',{key:' '})
            Object.defineProperty(e,'timeStamp',{value:press+duration})
            button.dispatchEvent(e)
            for(let i=0;i<10;i++)tick(last+128)
          }''').replace('requestAnimationFrame(tick)','')
        route.fulfill(body=source,content_type='text/javascript')
    page.route('**/feu.js*',kitchen_step)
    page.locator('a[href="feu.html"]').tap()
    page.wait_for_function('!!window.cook')
    page.evaluate('cook(90);cook(1550);cook(900);cook(900)')
    assert page.locator('#score span').inner_text()=='0'
    page.evaluate('cook(900)')
    assert page.locator('#score span').inner_text()=='1'
    page.reload()
    page.wait_for_function('!!window.cook')
    assert page.locator('#score span').inner_text()=='1'
    page.locator('a[href="./"]').tap()
    page.wait_for_function('!!window.walkTest')
    assert state()==saved and not errors,errors
    print('Fourneau, missed timing, three successes and independent saves OK')

    def action(name):
        page.locator(f'[data-act="{name}"]').tap()

    def island():
        return page.evaluate("JSON.parse(localStorage['patchwork.ile.v2'])")

    page.locator('#carte').tap()
    for name in ['p1','s1','b0','b0','p0','p2','slow','fish']:
        action(name)
    assert island()['beds'][0]['until'] > 0
    page.wait_for_timeout(3050)
    action('fish')
    assert island()['fish'] == 1
    action('p0')
    action('p3')
    page.locator('a[href="feu.html?plat=1"]').tap()
    page.wait_for_function('!!window.cook')
    page.evaluate('cook(900);cook(900);cook(900)')
    assert island()['tasks']==1 and island()['bag']==[0,0,0,1,1]
    page.locator('#menu').tap()
    page.wait_for_function('!!window.walkTest')
    for name in ['p0','p4','a1','p0','p1']:
        action(name)
    page.wait_for_function("Date.now()>=JSON.parse(localStorage['patchwork.ile.v2']).beds[0].until")
    action('b0')
    page.reload()
    page.wait_for_function('!!window.walkTest')
    assert island()['look']==1 and island()['bag']==[0,1,0,1,1]
    assert not errors,errors
    print('Garden, fishing, orders, wardrobe and reload OK')
    browser.close()
