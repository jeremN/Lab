"""Public works on touch devices and persistence after a cold reload."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),
                                 args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 390, 'height': 810},
                            reduced_motion='reduce', has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route(url + '**', lambda r: r.fulfill(path=root / r.request.url[len(url):].split('?')[0]))
    page.set_default_timeout(90000)
    try:
        page.goto(url + 'labs/emergence/monde.html?continent&reprise&orbite')
        page.wait_for_selector('#planet[open]')
        page.tap('#info')
        page.tap('#fund')
        page.tap('#enterBuild')
        page.tap('#findSite')
        assert page.is_enabled('#buildNow')
        page.tap('#buildNow')
        page.wait_for_function("document.querySelector('#plotName').textContent.includes('Escale')")
        assert page.locator('#pages').evaluate('el => el.clientHeight < 110 && el.scrollWidth <= el.clientWidth')
        page.tap('#parcelTitle')
        page.locator('#parcelGrid button:enabled').first.tap()
        assert 'nº' in page.inner_text('#parcelTitle')
        page.tap('#buildNow')
        assert page.is_disabled('#buildNow')
        page.reload()
        page.wait_for_selector('#planet[open]')
        page.tap('#info')
        assert page.is_disabled('#fund')
        page.tap('#enterBuild')
        page.select_option('#worldCity', label='Escale 1')
        assert '✓' in page.inner_text('#plotChoices')
        assert not errors, errors
    finally:
        browser.close()
