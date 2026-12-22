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
    p.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url.split('localhost/')[1].split('?')[0]))
    p.set_default_timeout(90000)
    url='http://localhost/labs/veille/campaign.html'
    for w,h in [(390,844),(1280,800)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.goto(url+'#optique')
        p.reload()
        p.wait_for_selector('#name:not(:empty)')
        p.wait_for_timeout(650)
        p.screenshot(path=f'/tmp/lux{w}.png')
        p.tap('#network')
        p.wait_for_selector('#signal')
        assert 'Verrière' in p.inner_text('#signal')
        p.screenshot(path=f'/tmp/optics{w}.png')
        p.select_option('#direction','-1')
        assert 'Abbaye' in p.inner_text('#signal')
        p.select_option('#direction','0')
        assert '0 huile' in p.inner_text('#signal')
        p.tap('#optics form button')
        p.tap('#night')
        assert '11/' in p.inner_text('#date')
        assert p.evaluate("localStorage.getItem('veille-long-1')") is None
    p.set_viewport_size(dict(width=390,height=844))
    p.goto(url+'?normal')
    p.wait_for_selector('#name:not(:empty)')
    dialogs=[]
    def decline(dialog):
        dialogs.append(dialog.message)
        dialog.dismiss()
    p.on('dialog',decline)
    p.tap('#build')
    p.locator('#plans button').nth(2).tap()
    p.wait_for_timeout(450)
    canvas=p.locator('canvas')
    box=canvas.bounding_box()
    x=box['width']/2
    y=box['height']/2-10*.809*x/16.3
    canvas.tap(position=dict(x=x,y=y))
    assert dialogs and 'Forges' in dialogs[0],dialogs
    assert '8 bois' in p.inner_text('#stock')
    canvas.tap(position=dict(x=x+3*x/16.3,y=y))
    assert '4 bois' in p.inner_text('#stock')
    p.tap('#night')
    p.reload()
    p.wait_for_selector('#name:not(:empty)')
    assert '2/' in p.inner_text('#date')
    assert not errors,errors
    b.close()
