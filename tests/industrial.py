"""Integration checks with Chromium's software WebGPU adapter and WebGL."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
def serve(route):
    path=root/route.request.url.removeprefix(url).split('?')[0]
    if path.is_file():
        route.fulfill(path=path)
    else:
        route.fulfill(status=404)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which('chromium'),
            args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    t=browser.new_page(viewport={'width':960,'height':660},has_touch=True)
    errors=[]
    t.on('pageerror',lambda e: errors.append(str(e)))
    t.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    t.context.route(url+'**',serve)
    t.set_viewport_size({'width':390,'height':844})
    t.set_viewport_size({'width':880,'height':600})
    t.goto(url+'labs/sillage/index.html#hangar')
    t.wait_for_selector('#dock:visible')
    t.click('#activity')
    for kind,name in [('frigate','Vigie'),('fork','Élingue'),('cistern','Soute'),('carrier','Essaim')]:
        t.select_option('#previewKind',kind)
        t.wait_for_function('n=>document.querySelector("#callsign").textContent.startsWith(n)',arg=name)
        t.wait_for_timeout(450)
        t.screenshot(path='/tmp/'+kind+'.png')
    assert not errors,errors
    t.set_viewport_size({'width':390,'height':844})
    t.goto(url+'labs/sillage/index.html')
    t.get_by_text('Sauvetage',exact=True).first.tap(timeout=5000)
    t.wait_for_selector('#tow:visible')
    t.screenshot(path='/tmp/rescue0.png')
    t.tap('#tow')
    t.keyboard.down('g')
    t.keyboard.down('Space')
    t.wait_for_timeout(2400)
    t.screenshot(path='/tmp/rescue1.png')
    t.wait_for_selector('#panel:visible',timeout=65000)
    assert 'Serres en ligne' in t.inner_text('#title')
    t.reload()
    t.wait_for_function("document.getElementById('district').textContent.includes('ATELIER')")
    t.tap('#escort')
    t.tap('#pause')
    assert t.inner_text('#pause')=='Reprendre'
    assert not errors,errors
    browser.close()
