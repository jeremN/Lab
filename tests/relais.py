"""Inspecter un relais après cent saisons, le fermer et le rouvrir au toucher."""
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
    t.click('#pages button:nth-child(4)')
    t.select_option('#haulPick',label=t.locator('#haulPick option').filter(has_text='relais').first.inner_text())
    t.wait_for_selector('#haulStops button:nth-child(3)',timeout=4500)
    t.click('#haulStops button:nth-child(2)')
    assert 'Relais' in t.inner_text('#haulEta')
    k=int(t.input_value('#worldCity'))
    t.click('#relaySwitch')
    assert 'Ouvrir' in t.inner_text('#relaySwitch')
    t.wait_for_timeout(650)
    t.screenshot(path='/tmp/relais202.png')
    t.reload()
    t.wait_for_selector('#planet[open]')
    assert t.evaluate("k=>JSON.parse(localStorage['emergence-reprise-31']).globe.cities.find(c=>c.k===k).storehouse.closed",k)
    t.set_viewport_size(dict(width=390,height=844))
    if not t.is_visible('#worldCity'): t.tap('#info')
    t.select_option('#worldCity',value=str(k))
    t.tap('#pages button:nth-child(4)')
    t.select_option('#haulPick',label=t.locator('#haulPick option').filter(has_text='relais').first.inner_text())
    t.tap('#relaySwitch')
    assert 'Fermer' in t.inner_text('#relaySwitch')
    t.locator('#haulTitle').evaluate("e=>e.scrollIntoView({block:'start'})")
    t.wait_for_timeout(600)
    assert t.locator('#haulPick').bounding_box()['y']>=t.locator('#pages').bounding_box()['y']+t.locator('#pages').bounding_box()['height']
    assert t.evaluate("document.querySelector('#inspector').scrollWidth<=document.querySelector('#inspector').clientWidth+1")
    t.screenshot(path='/tmp/fret202.png')
    assert not errors,errors
    browser.close()
