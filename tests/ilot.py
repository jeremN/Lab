"""Depuis la racine du Lab, lancer python3 -m http.server 8732."""
from playwright.sync_api import sync_playwright
from shutil import which
import json

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
    for w,h in [(1000,680),(390,844)]:
        page=browser.new_page(viewport=dict(width=w,height=h),has_touch=w<500)
        errors=[]
        page.on('pageerror',lambda m:errors.append(str(m)))
        page.on('console',lambda m:errors.append(m.text[:400]) if m.type=='error' else None)
        page.goto('http://localhost:8732/labs/ilot/')
        page.wait_for_selector('nav button')
        page.wait_for_timeout(650)
        def state():
            return json.loads(page.evaluate('localStorage["ilot-jardins-1"]'))
        def choose(i):
            page.locator('nav button').nth(i).click()
        def stroke(x,y,d):
            page.mouse.move(x,y)
            page.mouse.down()
            page.mouse.move(x+d,y,steps=4)
            page.mouse.up()
        choose(1)
        if w<500:page.touchscreen.tap(w*.5,h*.5)
        else:page.mouse.click(w*.5,h*.5)
        before=state()
        choose(2)
        stroke(w*.45,h*.5,w*.1)
        assert before[0]['h']!=state()[0]['h']
        page.click('#undo')
        assert state()==before
        choose(3)
        stroke(w*.42,h*.58,w*.06)
        print(w,len(state()[0]['items']),flush=True)
        assert len(state()[0]['items'])>len(before[0]['items'])
        page.click('#paint')
        page.click('#dusk')
        assert page.locator('#dusk').get_attribute('aria-pressed')=='true'
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.select_option('select',index=1)
        page.wait_for_timeout(1650)
        choose(5)
        stroke(w*.45,h*.5,w*.1)
        saved=state()
        assert saved[1]['path']!=before[1]['path'] and saved[2]==before[2]
        page.reload()
        page.wait_for_selector('nav button')
        assert state()==saved
        choose(7)
        page.wait_for_timeout(2900)
        page.screenshot(path=f'/tmp/walk{w}.jpg')
        page.mouse.click(w*.5,h*.49)
        print(page.locator('output').inner_text(),flush=True)
        assert 'Ronron' in page.locator('output').inner_text()
        assert not errors,errors
        page.close()
