"""Descente interactive et retour à la ville choisie sur bureau et mobile."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),
            args=['--enable-unsafe-swiftshader','--enable-unsafe-webgpu','--use-angle=swiftshader'])
    t = browser.new_page(viewport={'width': 1140, 'height': 820}, has_touch=True)
    t.set_default_timeout(30000)
    errors, workers = [], []
    t.on('pageerror', lambda e: errors.append(str(e)))
    t.on('worker',lambda w: workers.append(w.url))
    t.on('console',lambda m: print(m.type,m.text[:350]) if m.type in ('warning','error') else None)
    t.context.route(url+'**', lambda r: r.fulfill(path=root/r.request.url[len(url):].split('?')[0]))
    t.goto(url+'labs/emergence/monde.html?continent&reprise&orbite')
    t.click('#openArchive')
    t.click('[data-count="100"]')
    t.wait_for_function("document.querySelector('[data-next]').textContent.endsWith('G100')")
    assert any('accelerate.js' in w for w in workers)
    t.select_option('#worldCity', label='Aube 3')
    t.click('#pages button:nth-child(4)')
    t.wait_for_timeout(1200)
    t.click('#street')
    t.wait_for_function('document.querySelector("#altitudeTrack").value>0')
    t.click('#rideStatus')
    def seek(x,name):
        t.locator('#altitudeTrack').evaluate('(e,x)=>{e.value=x;e.dispatchEvent(new Event("input"))}',x)
        t.wait_for_timeout(800)
        assert t.input_value('#altitudeTrack')==str(x)
        t.screenshot(path='/tmp/'+name+'.png')
    seek(525,'ville203')
    seek(715,'toits203')
    seek(875,'avenue203')
    seek(1000,'rue203')
    t.click('#switchWalk')
    assert not t.is_visible('#approach')
    t.click('#walkPad [data-step=ahead]')
    t.click('#switchWalk')
    seek(0,'start203')
    t.click('#leaveFilm')
    assert t.is_visible('#street') and t.locator('#worldCity option:checked').inner_text()=='Aube 3'
    t.set_viewport_size(dict(width=390,height=844))
    t.tap('#street')
    seek(800,'mobile203')
    session = t.context.new_cdp_session(t)
    for action,y in [('touchStart',400),('touchMove',520),('touchEnd',None)]:
        session.send('Input.dispatchTouchEvent',dict(type=action,touchPoints=[dict(x=160,y=y)] if y else []))
    t.wait_for_function('document.querySelector("#altitudeTrack").value<800')
    assert not t.is_visible('#walkPad')
    t.tap('#rideStatus')
    t.wait_for_selector('#switchWalk:visible')
    t.tap('#rideStatus')
    t.screenshot(path='/tmp/pieton203.png')
    t.tap('#leaveFilm')
    assert not errors,errors
    browser.close()
