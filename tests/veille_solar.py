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
    p.goto(url+'#soleil')
    p.wait_for_selector('canvas[data-architecture="rues.bin"]')
    for i,name in enumerate(['Cathédrale solaire','Brasier','Chaufferie','Couronne','Phare']):
        assert name in p.inner_text('#level')
        p.wait_for_timeout(500)
        p.screenshot(path=f'/tmp/soleil{i}.png')
        p.tap('#after')
    p.set_viewport_size(dict(width=1200,height=800))
    p.wait_for_timeout(800)
    p.screenshot(path='/tmp/soleil1200.png')
    p.tap('#furnace')
    p.tap('#solar')
    assert 'couvertes' in p.inner_text('#report')
    p.tap('#works form button')
    p.tap('#wide')
    p.tap('#night')
    assert '26/' in p.inner_text('#date')
    assert p.evaluate("localStorage.getItem('veille-long-1')") is None
    assert not errors,errors
    b.close()
