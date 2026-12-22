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
    for mode,w,h in [('ligue',390,844),('directoire',1120,740)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.goto('http://localhost/labs/braise/index.html#'+mode)
        if mode=='directoire':p.reload()
        p.wait_for_function("document.querySelector('#power').textContent.includes('100%')")
        p.tap('#stop')
        p.tap('#power')
        box=p.locator('#world').bounding_box()
        scale=min(box['width'],box['height'])/(11 if mode=='ligue' else 13)
        p.locator('#world').tap(position=dict(x=box['width']/2-(4.5*scale if mode=='directoire' else 0),
                                              y=box['height']/2-(4.5*scale*.73 if mode=='ligue' else 0)))
        p.wait_for_function("!document.querySelector('#power').textContent.includes('100%')")
        p.screenshot(path='/tmp/'+mode+'35.png')
        p.tap('#stop')
        p.wait_for_timeout(500)
        assert p.evaluate("localStorage.getItem('braise-vallee-3')") is None
    assert not errors,errors
    b.close()
