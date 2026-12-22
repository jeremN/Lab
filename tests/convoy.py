"""Rencontre et fusion de quartier."""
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
    page.set_default_timeout(22000)
    def action(label):
        page.locator("#body button").filter(has_text=label).first.tap()
    def save():
        return page.evaluate("JSON.parse(localStorage['flottaison-1-sandbox'])")
    tap('[data-tab=course]')
    action('Routes des cités')
    page.wait_for_selector('.passage')
    assert page.locator('.passage').bounding_box()['height']>190
    page.screenshot(path='/tmp/atlas120.png')
    action('Rejoindre Nacre')
    start=save()
    action('1 métal contre')
    assert save()['ocean']['trade']==start['ocean']['trade']+3
    action('Fusion ·')
    joined=save()
    assert joined['people']==start['people']+12
    assert len(joined['docks'])==4
    page.set_viewport_size({'width':1120,'height':750})
    page.reload()
    tap('#marine')
    action('Routes des cités')
    assert page.get_by_text('Quartier intégré').is_disabled()
    page.screenshot(path='/tmp/meeting120.png')
    action("Secourir 6 personnes")
    assert save()["people"]==start["people"]+18
    assert save()["society"]["cities"][0]["people"]==12
    tap('#close')
    tap('#next')
    assert save()['society']['cities'][0]['joined']
    assert not errors,errors
    browser.close()
