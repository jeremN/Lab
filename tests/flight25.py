"""Integration checks with Chromium's software WebGPU adapter and WebGL."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
def serve(route):
    path=root/route.request.url.removeprefix(url).split('?')[0]
    probes={'game.js':'()=>[trip?.kind,world?.kind,mode]', 'tactique.js':'()=>[g.p.kind,g.p.hp,g.p.x]'}
    if path.name in probes:
        route.fulfill(content_type='application/javascript',body=path.read_text()+'\nwindow.check25='+probes[path.name])
    elif path.is_file():
        route.fulfill(path=path)
    else:
        route.fulfill(status=404)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    for kind,w,h in [('vesper',960,650),('palan',394,820)]:
        t=browser.new_page(viewport=dict(width=w,height=h),has_touch=True)
        t.route(url+'**',serve)
        errors=[]
        t.on('pageerror',lambda e: errors.append(str(e)))
        t.set_default_timeout(60000)
        for file,field,button in [('index','vessel','depart'),('tactique','command','start')]:
            t.goto(url+'labs/sillage/'+file+'.html?coque='+kind+('#escale' if file=='index' else ''))
            t.wait_for_selector('#'+field)
            assert t.input_value('#'+field)==kind,errors
            t.tap('#'+button)
            t.wait_for_timeout(1600)
            print(file,kind,t.evaluate('check25()'),errors)
            assert t.evaluate('check25()[0]')==kind and not errors
            t.screenshot(path='/tmp/'+file+kind+'.jpg')
        t.close()
