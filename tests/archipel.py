"""Parcours navigateur de la campagne et du mode libre sur écran tactile ou bureau."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),
                                 args=['--enable-unsafe-swiftshader'])
    for mobile in (False, True):
        page = browser.new_page(viewport={'width': 390 if mobile else 1280, 'height': 844},
                                has_touch=mobile, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text[:900]) if m.type == 'error' else None)
        page.route(url+'**', lambda r: r.fulfill(path=root/r.request.url[len(url):].split('?')[0]))
        page.goto(url+'labs/flottaison/index.html')
        click = page.tap if mobile else page.click
        click('#radio')
        click('#body .card')
        click('[data-tab=course]')
        click('text=Carte des courants')
        assert page.locator('.chart button').count() == 36
        assert page.locator('dialog').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
        click('#close')
        for _ in range(3):
            click('#next')
        click('#body button')
        page.reload()
        page.wait_for_function("document.querySelector('#date').textContent.includes('Relève 4')")
        assert page.is_visible('#reset')
        click('#menu')
        click('button:has-text("Bac à sable")')
        click('#context')
        click('button:text-is("Voir")')
        click('button:text-is("Atelier")')
        click('button:text-is("Marine")')
        click('button:text-is("↶ Quart gauche")')
        click('button:text-is("Terminé")')
        click('#context')
        click('button:text-is("Expédition")')
        click('#body .card')
        page.reload()
        for _ in range(3):
            click('#next')
        game = page.evaluate("JSON.parse(localStorage['flottaison-1-sandbox'])")
        assert game['sea']['trips'] == 1
        assert game['docks'][1]['paint'] == 3 and game['docks'][1]['orientation'] == 3
        assert not errors, errors
        page.close()
    browser.close()
