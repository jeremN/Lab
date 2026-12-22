"""Passage du front, pause, reprise et anciens liens de Strates Worlds."""
from pathlib import Path
from shutil import which
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/labs/'
def serve(route):
    path = root / urlsplit(route.request.url).path.lstrip('/')
    route.fulfill(path=path) if path.is_file() else route.fulfill(status=404)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),
        args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    t=browser.new_page(viewport=dict(width=360,height=740),is_mobile=True,has_touch=True)
    t.route('http://localhost/**',serve)
    errors=[]
    t.on('pageerror',lambda e: errors.append(str(e)))
    t.on('dialog',lambda d: (errors.append(d.message),d.dismiss()))
    t.set_default_timeout(90000)
    page=url+'strates-worlds/index.html'
    t.goto(page)
    assert not errors,errors
    t.tap('#play')
    t.tap('[data-open=settings]')
    t.select_option('#front',index=1)
    def photo(name):
        t.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))')
        t.screenshot(path='/tmp/'+name+'51.png')
        print(name,flush=True)
    def seek(n):
        t.locator('#phase').fill(str(n))
    seek(55)
    photo('front')
    assert t.inner_text('#phaseName')=='Averse'
    t.tap('#close')
    photo('mobile')
    t.goto('about:blank')
    state=t.context.storage_state()
    t.close()
    t=browser.new_page(viewport=dict(width=840,height=500),storage_state=state)
    t.route('http://localhost/**',serve)
    t.on('pageerror',lambda e: errors.append(str(e)))
    t.set_default_timeout(90000)
    t.goto(page)
    assert t.input_value('#phase')=='55' and t.input_value('#front')=='Manuel' and t.get_attribute('#play','aria-label')=='Lecture'

    t.keyboard.press('t')
    seek(0)
    t.click('#close')
    photo('clair')
    t.keyboard.press('t')
    seek(56)
    t.click('#close')
    photo('grain')
    assert t.evaluate("document.querySelector('canvas').getContext('webgl2').getError()===0")
    t.keyboard.press('t')
    t.set_viewport_size(dict(width=400,height=380))
    t.select_option('#front',index=2)
    t.wait_for_function("document.querySelector('#phase').valueAsNumber>56")
    assert t.evaluate("""()=>{const p=document.querySelector('#phase');return p.nextElementSibling.textContent===p.value+' %'}""")
    t.click('#play')
    assert t.get_attribute('#play','aria-label')=='Lecture'
    assert t.evaluate("""()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage['strates-worlds-scene-5']).scene.includes('front=2')}""")
    t.goto('about:blank')
    t.goto(page+'#worlds=50&mist=12&run=0')
    assert t.evaluate("!document.querySelector('#front').selectedIndex&&document.querySelector('#mist').value==='12'")
    t.goto('about:blank')
    t.goto(page+'#worlds=50&front=1&progress=57&storm=1&time=1&boltTime=0.88&run=0&light=6')
    assert t.get_attribute('#storm','aria-pressed')=='true'
    photo('eclair')
    t.emulate_media(reduced_motion='reduce')
    t.reload()
    assert t.get_attribute('#storm','aria-pressed')=='false'
    assert not errors,errors
    browser.close()
