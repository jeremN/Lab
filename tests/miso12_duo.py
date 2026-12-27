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
        def advance(n):
            page.evaluate("n=>{for(let i=0;i<n;i++)step()}",n)
            assert not errors,errors
        page.touchscreen.tap(w*.5,h*.52-45)
        advance(3)
        assert page.evaluate("JSON.parse(localStorage['miso.habits.black']).pet")==1
        page.tap('#menu')
        page.tap('#duo')
        advance(6)
        assert page.is_visible('#friend')
        page.screenshot(path=f'/tmp/duo12{w}.png')
        page.tap('#menu')
        page.tap('[data-do=wash]')
        advance(24)
        page.screenshot(path=f'/tmp/wash{w}.png')
        page.tap('#menu')
        page.tap('[data-do=fetch]')
        advance(10)
        page.screenshot(path=f"/tmp/pass{w}.png")
        until('carry')
        until('caught')
        advance(14)
        pos=ball.locator('circle').bounding_box()
        distance=((pos['x']+pos['width']/2-w*.78)**2+(pos['y']+pos['height']/2-h*.68)**2)**.5
        print(w,'écart au retour',distance,flush=True)
        assert distance<48
        page.tap('#menu')
        page.tap('[data-do=sleep]')
        advance(70)
        page.screenshot(path=f'/tmp/nap{w}.png')
        page.close()
