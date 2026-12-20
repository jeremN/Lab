"""Check historical playback and a separate local snapshot on mobile."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),
            args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 390, 'height': 844},
            has_touch=True, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    page.route(url+'**', lambda r: r.fulfill(path=root/r.request.url[len(url):].split('?')[0]))
    page.goto(url+'labs/emergence/monde.html?continent&reprise&orbite')
    page.tap('#openArchive')
    page.tap('[data-count="100"]')
    page.wait_for_function("document.querySelector('[data-next]').textContent.endsWith('G100')")
    page.tap('#openArchive')
    page.tap('#saveEpoch')
    page.wait_for_function("document.querySelector('#archiveStatus').textContent.includes('Copie locale')")
    page.tap('#readYears')
    assert page.inner_text('#epochDate') == 'An 25'
    assert page.locator('#historicalDate').get_attribute('max') == '5'
    page.select_option('#historicalCity', index=2)
    assert page.locator('#cityHistory').evaluate('e=>e.scrollWidth<=e.clientWidth')
    page.tap('#playHistory')
    page.wait_for_function("document.querySelector('#epochDate').textContent==='An 5'")
    page.tap('#cityHistory form button')
    page.tap('[data-next]')
    page.wait_for_function("document.querySelector('[data-next]').textContent.endsWith('G101')")
    page.tap('#openArchive')
    page.tap('#loadEpoch')
    page.wait_for_function("document.querySelector('[data-next]').textContent.endsWith('G100')")
    assert not errors, errors
    browser.close()
