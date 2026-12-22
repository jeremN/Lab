from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    p=b.new_page(viewport=dict(width=1280,height=800),has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror',lambda e: (errors.append(str(e)),print(e,flush=True)))
    p.on('console',lambda m:(errors.append(m.text[:500]),print(m.text[:500],flush=True)) if m.type=='error' else None)
    p.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url.split('localhost/')[1]))
    p.set_default_timeout(90000)
    p.on("dialog",lambda d:d.accept())
    def state():
        return p.evaluate("JSON.parse(localStorage.getItem('braise-vallee-3'))")
    for w,h in [(390,844),(1280,800)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.goto('http://localhost/labs/braise/index.html#front')
        p.wait_for_selector('#deploy')
        assert p.locator('#regions button').count()==12
        assert p.evaluate("document.querySelector('#front').scrollWidth<=document.querySelector('#front').clientWidth")
        p.screenshot(path=f'/tmp/front{w}.png')
        p.tap('#deploy')
        assert state()['op']==0
        p.wait_for_timeout(650)
        p.screenshot(path=f'/tmp/terrain{w}.png')
        p.tap('#pause')
        p.tap('#menu details details summary')
        p.select_option('#pace','30')
        p.select_option('#funds','720')
        p.uncheck('#mist')
        p.tap('#skirmish')
        assert state()['interval']==30 and not state()['fog'] and state()['money'][0]>=720
        p.reload()
    assert not errors,errors
    b.close()
