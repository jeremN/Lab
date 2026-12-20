"""Verify worker advancement and compressed restore through the live controls."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
import gzip
import json
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'
with sync_playwright() as pw, TemporaryDirectory() as tmp:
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
    t.select_option('#worldCity', index=30)
    t.wait_for_timeout(500)
    t.screenshot(path='/tmp/g6city.png')
    t.click('#homeView')
    t.select_option('#layerWorld', index=9)
    t.wait_for_timeout(450)
    t.screenshot(path='/tmp/g6lines.png')
    for layer in ['Courants','Pollution','Migrations']:
        t.select_option('#layerWorld', label=layer)
        t.wait_for_timeout(250)
        assert t.inner_text('#keyWorld')
        t.screenshot(path='/tmp/g7'+layer+'.png')
    t.select_option('#layerWorld',label='Peuples')
    t.click('#pitch')
    t.keyboard.down('Shift')
    t.mouse.move(400,370)
    t.mouse.down()
    t.mouse.move(490,370,steps=3)
    t.mouse.up()
    t.keyboard.up('Shift')
    t.click('#homeView')
    t.click('#pages button:nth-child(6)')
    t.click('#course button:last-child')
    t.set_viewport_size(dict(width=390,height=844))
    t.screenshot(path='/tmp/g6small.png')
    t.click('#pages button:nth-child(2)')
    t.click('#deepSpace')
    if t.is_enabled('#gpu'):
        t.click('#gpu')
        t.wait_for_function("document.querySelector('#gpuStatus').textContent!=='Fond lunaire · Canvas'")
        print(t.inner_text('#gpuStatus'))
    assert t.evaluate('''() => {
        const ctx=document.querySelector('#stars').getContext('2d');
        const pixel=(x,y)=>ctx.getImageData(x,y,1,1).data;
        return pixel(0,0)[3]===255 && pixel(0,0)[0]<180 && pixel(493,168)[0]>60
    }''')
    t.wait_for_timeout(300)
    t.screenshot(path='/tmp/g6space.png')
    t.click('#moonView')
    assert t.inner_text('#moonView')=='Retour au système'
    t.screenshot(path='/tmp/g7moon.png')
    t.click('#moonView')
    assert t.locator('#solarView canvas').count()==2
    t.click('#spaceDialog form button')
    t.click('#openArchive')
    with t.expect_download() as download:
        t.click('#downloadWorld')
    path = Path(tmp)/'saved.json.gz'
    download.value.save_as(path)
    saved=json.loads(gzip.decompress(path.read_bytes()))
    assert saved['turn']==100
    print('G100',path.stat().st_size,'bytes',saved['globe']['space'])
    t.click('[data-count="12"]')
    t.wait_for_function("document.querySelector('[data-next]').textContent.endsWith('G112')")
    t.click('#openArchive')
    t.on('dialog',lambda dialog:dialog.accept())
    t.set_input_files('#fileWorld',path)
    t.wait_for_function("document.querySelector('[data-next]').textContent.endsWith('G100')")
    assert t.evaluate("JSON.parse(localStorage['emergence-reprise-31']).globe")==saved['globe']
    assert not errors,errors
    browser.close()
    print('Archives et simulation accélérée OK')
