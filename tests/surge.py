"""Prévision et dégâts des vagues sur téléphone et bureau."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 390, 'height': 844},
                            has_touch=True, is_mobile=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text[:900]) if m.type == 'error' else None)
    page.route(url+'**', lambda r: r.fulfill(path=root/r.request.url[len(url):].split('?')[0]))
    page.goto(url+'labs/flottaison/index.html#libre')
    tap=page.tap
    page.set_default_timeout(45000)
    def action(label):
        page.get_by_text(label,exact=True).first.tap()
    def save():
        return page.evaluate("JSON.parse(localStorage['flottaison-1-sandbox'])")
    tap('#next')
    tap('#marine')
    action('Vagues')
    action('Simuler 28 m')
    box=page.locator('.strain')
    box.scroll_into_view_if_needed()
    print(box.inner_text(),flush=True)
    assert '2 impacts' in box.inner_text()
    page.screenshot(path='/tmp/forecast112.png')
    before=save()
    action('28 m')
    trial=save()
    assert trial['docks']==before['docks'] and trial['links']==before['links']
    assert len(trial['storm']['wave']['debris'])==3
    page.set_viewport_size({'width':1100,'height':740})
    page.reload()
    tap('#marine')
    action('Vagues')
    action('Sans dégâts · activer la destruction')
    action('28 m')
    page.wait_for_timeout(1450)
    page.screenshot(path='/tmp/surge112.png')
    after=save()
    assert sum(e.get('broken',False) for e in after['links'])==2
    assert after['docks'][0]['damage']>0
    page.reload()
    tap('#marine')
    action('Vagues')
    assert save()['docks']==after['docks']
    assert not errors,errors
    browser.close()
