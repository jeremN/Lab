"""Survol de Titan aux instants de libération et de poussée, puis retour au vol."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
def serve(route):
    path=root/route.request.url.removeprefix(url).split('?')[0]
    if path.name=='cinema.js':
        route.fulfill(content_type='application/javascript',body=path.read_text().replace('works.animate(position,elapsed)','elapsed=window.demoTime??elapsed;works.animate(position,elapsed);window.titanReady=true'))
    elif path.is_file():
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
    t.set_viewport_size({'width':1280,'height':780})
    t.goto(url+'labs/sillage/index.html#titan')
    assert t.locator('#zone').input_value()=='yard'
    saved=t.evaluate("localStorage.getItem('sillage-space')")
    t.tap('#depart')
    t.wait_for_selector('#score:visible')
    t.wait_for_timeout(800)
    t.wait_for_selector('#cameraMode:visible')
    t.on('console',lambda m:print(m.text[:210],flush=True) if m.type=='warning' else None)
    t.wait_for_selector('#titanTour:visible')
    t.wait_for_function('window.titanReady===true',timeout=65000)
    assert t.locator('#titanTour').inner_text()=='Retour au vol'
    t.evaluate('window.demoTime=2')
    t.wait_for_timeout(900)
    t.screenshot(path='/tmp/titan.png')
    t.evaluate('window.demoTime=13')
    t.wait_for_timeout(1200)
    t.screenshot(path='/tmp/depart23.png')
    t.set_viewport_size(dict(width=390,height=844))
    t.wait_for_timeout(1500)
    t.screenshot(path='/tmp/titanm.png')
    t.tap('#titanTour')
    t.wait_for_function("document.querySelector('#titanTour').textContent==='Titan · Survol'")
    t.wait_for_timeout(1200)
    t.screenshot(path='/tmp/titanc.png')
    assert saved==t.evaluate("localStorage.getItem('sillage-space')")
    assert not errors,errors
    browser.close()
