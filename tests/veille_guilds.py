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
    p.goto(url+'#quartiers')
    p.wait_for_selector('canvas[data-architecture="rues.bin"]')
    p.wait_for_timeout(800)
    p.screenshot(path='/tmp/guilde390.png')
    p.tap('#after')
    assert p.inner_text('#name')=='Verrière'
    p.tap('#prev')
    assert 'Guilde' in p.inner_text('#stats')
    p.set_viewport_size(dict(width=1200,height=780))
    p.wait_for_timeout(800)
    p.screenshot(path='/tmp/guilde1200.png')
    p.tap('#wide')
    assert p.locator('#map>button:visible').count()==6
    p.screenshot(path='/tmp/guildes.png')
    p.tap('#network')
    p.tap('#visit')
    assert p.locator('#wide').is_visible()
    assert p.evaluate("localStorage.getItem('veille-long-1')") is None
    p.goto(url+'?normal')
    p.wait_for_selector('canvas[data-architecture="rues-mini.bin"]')
    p.tap('#night')
    p.reload()
    p.wait_for_selector('#name:not(:empty)')
    assert p.evaluate("JSON.parse(localStorage['veille-long-1']).wards.some(w=>w.bond===1)")
    assert not errors,errors
    b.close()
