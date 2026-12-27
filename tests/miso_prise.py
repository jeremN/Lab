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
        page.goto(url+'labs/miso/dix/index.html')
        ball=page.locator('#ball')
        def check():
            page.wait_for_selector('#ball[data-state="caught"]',timeout=20000)
            page.wait_for_timeout(650)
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
        page.wait_for_selector('#ball[data-state="free"]')
        page.tap('#menu')
        page.tap('[data-do="play"]')
        check()
        page.wait_for_selector('#ball[data-state=carry]',timeout=25000)
        check()
        page.wait_for_timeout(1600)
        assert ball.get_attribute('data-state')=='caught'
        assert not errors,errors
        print(w,'prise, relance, glisser, menu, transport et dépose OK',flush=True)
        page.close()
