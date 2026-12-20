"""Flottaison 3.0, commerce, archives et pose libre en mode tactile."""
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
    tap('[data-tab=build]')
    tap('button:text-is("Hexagone")')
    tap('button:text-is("Activer la pose libre")')
    tap('button:has-text("Station de plongée")')
    page.wait_for_timeout(450)
    page.touchscreen.tap(173,502)
    assert 'Station de plongée nº' in page.inner_text('#context'),page.inner_text('#feedback')
    state = page.evaluate("JSON.parse(localStorage['flottaison-1-sandbox'])")
    p=state['docks'][-1]
    assert p['shape']==2 and (p['x']%1 or p['z']%1),p
    tap('#marine')
    page.locator('.row').filter(has_text='Bathyscaphe').locator('button').tap()
    assert page.locator('dialog').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
    page.locator('.row').filter(has_text='Bathyscaphe nº').locator('button').tap()
    tap('#body .card')
    tap('#close')
    tap('#menu')
    tap('button:text-is("Créer une copie")')
    page.wait_for_selector('#archiveResult:has-text("conservé")')
    tap('#close')
    tap('#next')
    tap('#next')
    assert page.evaluate("JSON.parse(localStorage['flottaison-1-sandbox']).ocean.depths")==1
    tap('#menu')
    tap('button:text-is("Retrouver")')
    tap('#archiveResult button')
    assert 'Relève 1' in page.text_content('#date')
    tap('#marine')
    page.get_by_text('Plongée',exact=True).first.tap()
    tap('#return')
    tap('#marine')
    tap('button:text-is("Prévisions")')
    page.wait_for_selector('#outlook .row')
    assert page.locator('#outlook .row').count()==12
    assert not errors,errors
    browser.close()
