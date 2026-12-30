"""Depuis la racine du Lab, lancer python3 -m http.server 8732."""
from playwright.sync_api import sync_playwright
from shutil import which

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    for w,h in [(1000,620),(390,844)]:
        page=browser.new_page(viewport=dict(width=w,height=h),has_touch=w<500)
        errors=[]
        page.on('console',lambda m:errors.append(m.text[:900]) if m.type=='error' else None)
        page.on('pageerror',lambda m:errors.append(str(m)))
        page.goto('http://localhost:8732/labs/havres/index.html?brume#large')
        page.wait_for_function("document.querySelector('#hour').value==='brume' && !!voxel")
        page.wait_for_timeout(1750)
        assert page.evaluate("localStorage.getItem('havres-hour')") is None
        page.screenshot(path=f'/tmp/passe-brume-{w}.jpg')
        page.evaluate("()=>{const el=document.querySelector('#hour');el.value='12';el.onchange()}")
        page.wait_for_timeout(850)
        page.screenshot(path=f'/tmp/passe-midi-{w}.jpg')
        assert page.evaluate("skyHour()===12")
        assert not errors,errors
        page.close()
