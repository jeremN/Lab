"""Visite tactile des coursives, aller-retour et reprise du plan Rivage."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 390, 'height': 844},
                            has_touch=True, reduced_motion='reduce', is_mobile=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text[:900]) if m.type == 'error' else None)
    page.route(url+'**', lambda r: r.fulfill(path=root/r.request.url[len(url):].split('?')[0]))
    page.goto(url+'labs/flottaison/index.html#libre')
    tap=page.tap
    page.set_default_timeout(45000)
    def action(label):
        page.locator('#body button').filter(has_text=label).first.tap()
    tap('[data-tab=build]')
    action('Rivage')
    tap('#close')
    page.reload()
    tap('#menu')
    action('Coursives')
    assert page.evaluate("JSON.parse(localStorage['flottaison-1-sandbox']).urban.pattern")==4
    before=page.inner_text('#pierName')
    print(before,errors,flush=True)
    tap('#nextPier')
    page.wait_for_timeout(600)
    page.screenshot(path='/tmp/dock111.png')
    assert page.inner_text('#pierName')!=before
    tap('#prevPier')
    assert page.inner_text('#pierName')==before
    page.wait_for_timeout(900)
    page.screenshot(path='/tmp/gallery111-mobile.png')
    page.set_viewport_size(dict(width=1280,height=800))
    page.wait_for_timeout(1200)
    page.screenshot(path='/tmp/gallery111.png')
    tap('#return')
    assert not page.is_visible('#tour')
    assert not errors,errors
    browser.close()
