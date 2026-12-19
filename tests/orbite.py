"""Test touch gestures, save/reopen, playback and loss of WebGL."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
    t = browser.new_page(viewport={'width': 390, 'height': 844}, has_touch=True)
    errors = []
    t.on('pageerror', lambda e: errors.append(str(e)))
    t.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    t.route(url+'**', lambda r: r.fulfill(path=root/r.request.url[len(url):].split('?')[0]))
    t.goto(url+'labs/emergence/monde.html?continent&reprise&orbite')
    t.wait_for_selector('#planet[open]')
    assert not t.is_visible('#inspector')
    assert t.evaluate("!!document.querySelector('#earth').getContext('webgl2')")
    cdp = t.context.new_cdp_session(t)
    def touch(kind, xs):
        cdp.send('Input.dispatchTouchEvent', dict(type='touch'+kind, touchPoints=[
            dict(x=x, y=422, id=i) for i, x in enumerate(xs)]))
    touch('Start', [150, 240])
    touch('Move', [60, 330])
    touch('End', [])
    assert not t.is_visible('#inspector')
    t.tap('#info')
    t.select_option('#worldCity', index=30)
    t.tap('[data-next]')
    assert t.locator('#bars div').count() == 1
    t.tap('#pages button:nth-child(2)')
    assert 'Aurore' in t.inner_text('#sat')
    t.tap('#speed')
    t.tap('#auto')
    t.wait_for_function("!document.querySelector('[data-next]').textContent.endsWith('G1')")
    t.tap('#auto')
    label = t.inner_text('[data-next]')
    t.reload()
    t.wait_for_selector('#planet[open]')
    assert t.inner_text('[data-next]') == label
    t.evaluate("const gl=document.querySelector('#earth').getContext('webgl2');gl.getExtension('WEBGL_lose_context').loseContext()")
    t.wait_for_function("!!document.querySelector('#earth').getContext('2d')")
    t.tap('#markers')
    assert t.is_visible('#inspector')
    t.tap('#planet form button')
    t.tap('#globe')
    t.wait_for_selector('#planet[open]')
    assert not errors, errors
    browser.close()
    print('Orbite · WebGL, pincement, essai, reprise et secours 2D OK')
