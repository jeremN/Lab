"""Voyage entre les villages, marées et conservation du combat."""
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
        args=[])
    t=browser.new_page(viewport=dict(width=360,height=740),is_mobile=True,has_touch=True)
    t.route('http://localhost/**',serve)
    errors=[]
    t.on('pageerror',lambda e: errors.append(str(e)))
    t.goto(url+'iles-ambre/index.html')
    t.wait_for_function("active && clock>0")
    t.screenshot(path='/tmp/combata10.png')
    t.tap('#actions button:nth-child(3)')
    t.tap('#openVoyage')
    before=t.evaluate("localStorage['ambre-combat-1']")
    t.keyboard.press('4')
    assert t.evaluate('mode===2&&active.id===0')
    def go(a):
        t.tap('[data-route="'+str(a)+'"]',timeout=10000)
    def snap(name):
        assert t.evaluate("document.querySelector('#voyage').scrollWidth<=innerWidth+1")
        t.screenshot(path='/tmp/'+name+'a10.png')
    snap('safran')
    go('plant');go('mail');go(1)
    assert t.evaluate("JSON.parse(localStorage['ambre-escales-1']).coast[1]===2")
    t.reload()
    t.tap('#openVoyage')
    assert 'Val-des-Pins' in t.inner_text('#portName')
    snap('pins')
    t.set_viewport_size(dict(width=1160,height=860))
    go('wait');go('plant');go('mail');go('search');go(2)
    snap('jade')
    go('plant');go('mail');go('search');go(0)
    snap('port')
    go('search')
    assert 'rallumé' in t.inner_text('#discoveries')
    snap('phare')
    t.click('#closeVoyage')
    assert t.evaluate("mode===2&&active.id===0&&localStorage['ambre-combat-1']") == before
    t.set_viewport_size(dict(width=320,height=620))
    t.goto(url+'iles-ambre/index.html#escales')
    t.wait_for_selector('#voyage[open]')
    t.reload()
    t.wait_for_selector('#voyage[open]')
    assert 'rallumé' in t.inner_text('#discoveries')
    assert not errors,errors
    browser.close()
