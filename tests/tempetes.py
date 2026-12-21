"""Vérifie les contrôles tactiles de Flottaison 7, y compris les cartes."""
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
        page.get_by_text(label,exact=True).first.tap()
    def save():
        return page.evaluate("JSON.parse(localStorage['flottaison-1-sandbox'])")
    tap('[data-tab=build]')
    action('Couronne')
    assert save()['urban']['pattern']==3
    tap('#close')
    tap('#context')
    action('Protection')
    page.locator('#body .row').filter(has_text='Mur anti-submersion').locator('button').tap()
    assert save()['docks'][0]['defense']==2
    tap('#close')
    tap('#next')
    tap('#marine')
    action('Vagues')
    action('20 m')
    assert save()['storm']['wave']['height']==20
    tap('#marine')
    action('Cartes')
    action('Protection')
    assert page.locator('.soundings').bounding_box()['height']>180
    action('Histoire')
    assert page.locator('.soundings').bounding_box()['height']>180
    action('Rejouer')
    page.wait_for_function("document.querySelector('#year').value==='1'")
    tap('#close')
    page.reload()
    tap('#next')
    assert save()['docks'][0]['defense']==2
    assert not errors,errors
    browser.close()
