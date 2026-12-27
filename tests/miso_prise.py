"""Run from the repository root with Playwright and Chromium."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    for w,h in [(390,844),(1280,800)]:
        page=browser.new_page(viewport=dict(width=w,height=h),has_touch=True)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.route(url+'**',lambda r:r.fulfill(path=root/r.request.url[len(url):].split('?')[0]))
        # Control the game clock so slow software rendering cannot move
        # the ball between measuring the centre and sending the finger.
        page.add_init_script("""{
            let time=0, callbacks=[]
            window.requestAnimationFrame=f=>callbacks.push(f)
            window.step=()=>{
                const current=callbacks
                callbacks=[]
                time+=50
                current.forEach(f=>f(time))
                return document.getElementById('ball').dataset.state
            }
        }""")
        page.goto(url+'labs/miso/dix/index.html')
        ball=page.locator('#ball')
        def until(state):
            assert page.evaluate('''state=>{
                for(let i=0;i<180;i++)if(step()===state)return true
                return false
            }''',state), (state,errors)
        until('free')
        def check():
            until('caught')
            page.evaluate('for(let i=0;i<13;i++)step()')
            assert not errors,errors
        ball.tap()
        check()
        ball.tap()
        check()
        pos=ball.locator('circle').bounding_box()
        cdp=page.context.new_cdp_session(page)
        def finger(kind,points):
            cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=points))
        finger('Start',[dict(x=pos['x']+pos['width']/2,y=pos['y']+pos['height']/2)])
        finger('Move',[dict(x=44,y=180)])
        finger('End',[])
        check()
        page.screenshot(path=f'/tmp/prise107-{w}.png')
        page.touchscreen.tap(125,360)
        until('free')
        page.tap('#menu')
        page.tap('[data-do="play"]')
        check()
        until('carry')
        check()
        page.evaluate('for(let i=0;i<32;i++)step()')
        assert ball.get_attribute('data-state')=='caught'
        assert not errors,errors
        print(w,'prise, relance, glisser, menu, transport et dépose OK',flush=True)
        page.close()
