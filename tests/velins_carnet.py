"""Lancer python3 -m http.server 8732 à la racine."""
from playwright.sync_api import sync_playwright
from shutil import which

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=390, height=844), has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://localhost:8732/labs/velins/?v=19')
    page.click('#book')
    assert page.locator('#pages a').count() == 19
    page.select_option('#season', '4')
    assert page.evaluate('saison === 4')
    with page.expect_download(timeout=60000) as dl:
        page.click('#record')
    assert dl.value.path().stat().st_size > 1000
    assert not errors, errors
    print(dl.value.suggested_filename, dl.value.path().stat().st_size)
    browser.close()
