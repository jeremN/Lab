"""Parcours tactile du conseil et des intérieurs des dernières cités."""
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
    def state():
        return page.evaluate("JSON.parse(localStorage['flottaison-1-sandbox']).society")
    tap('#marine')
    action('Port')
    action('Futuriste')
    assert state()['style']==2
    action('Explorer ·')
    assert len(state()['sites'])==1
    action('Diplomatie')
    action('Aider')
    assert state()['cities'][0]['relation']==4
    action('Familles')
    assert '9 familles' in page.inner_text('#body')
    assert page.evaluate('document.querySelector("dialog").scrollWidth<=document.querySelector("dialog").clientWidth+1')
    tap('#close')
    tap('#context')
    action('Coupe')
    tap('#return')
    page.reload()
    tap('#next')
    assert state()['style']==2
    assert not errors,errors
    browser.close()
