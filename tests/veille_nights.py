from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror',lambda e: (errors.append(str(e)),print(e,flush=True)))
    p.on('console',lambda m:(errors.append(m.text[:500]),print(m.text[:500],flush=True)) if m.type=='error' else None)
    p.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url.split('localhost/')[1].split('?')[0]))
    p.set_default_timeout(90000)
    url='http://localhost/labs/veille/campaign.html'
    p.goto(url+'#ombres')
    p.wait_for_selector('#name:not(:empty)')
    for i,title in enumerate(['Veilleurs','Brume','Marée noire','Silence','Éclipse']):
        if i==2:p.set_viewport_size(dict(width=1200,height=780))
        assert title in p.inner_text('#forecast')
        p.wait_for_timeout(2600)
        p.screenshot(path=f'/tmp/v42nuit{i}.png')
        p.tap('#forecast')
        assert title in p.inner_text('#omen')
        assert p.locator('#outlook').evaluate('el=>el.scrollTop')==0
        if i in (0,2): p.screenshot(path=f'/tmp/v42alerte{i}.png')
        p.tap('#outlook form button')
        p.tap('#night')
        assert str(i+22)+'/' in p.inner_text('#date')
    assert p.evaluate("localStorage.getItem('veille-long-1')") is None
    assert not errors,errors
    b.close()
