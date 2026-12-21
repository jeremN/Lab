from playwright.sync_api import sync_playwright
from shutil import which
import os

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(viewport=dict(width=390,height=812),has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto('http://127.0.0.1:8123/labs/iles-ambre/#veillee')
    p.set_default_timeout(6000)
    p.wait_for_function('night && clock>0')
    before=p.evaluate('units.map(u=>u.hp)')
    for w,h in [(390,812),(320,620),(1180,780)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(400)
        if os.getenv('CAPTURE'):
            p.screenshot(path='/tmp/veillee'+str(w)+'.png')
        assert p.evaluate("document.querySelector('nav').getBoundingClientRect().right<=innerWidth+1")
    p.tap('#style')
    assert p.evaluate('!night && location.hash==="#lac"')
    p.tap('#style')
    assert before==p.evaluate('units.map(u=>u.hp)')
    p.evaluate('units[3].hp=1;units[0].cast={target:units[3],m:1};hit(units[0])')
    assert p.evaluate('lanterns.length===1')
    assert not errors,errors
    b.close()
