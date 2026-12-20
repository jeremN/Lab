"""Flottaison 4.0, soudure, colonie, plongée et défense sur mobile."""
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
    page.set_default_timeout(12000)
    def action(label):
        page.locator("#body button").filter(has_text=label).first.tap()
    def save():
        return page.evaluate("JSON.parse(localStorage['flottaison-1-sandbox'])")
    tap('#context')
    action('Souder')
    assert any(e.get('welded') for e in save()['links'])
    tap('#close')
    tap('#marine')
    action('Archipel')
    action('Établir une colonie')
    action('Raffinerie')
    assert save()['world']['colonies'][0]['trade']==3
    tap('#close')
    tap('#marine')
    action('Plongée')
    tap('#sink')
    tap('#sink')
    page.touchscreen.tap(200,409)
    tap('#return')
    dive=save()['world']['dive']
    assert dive['y']<-2 and dive['x']!=-2.6,dive
    tap('#marine')
    action('Défense')
    action('Engager les vedettes')
    tap('#next')
    page.reload()
    page.wait_for_selector('#marine')
    assert save()['world']['firing']['shots']
    assert not errors,errors
    browser.close()
