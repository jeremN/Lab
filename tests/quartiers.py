"""Chromium smoke test for the two neighbourhoods and the fleet prototypes."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'
def local(route):
    path = root / route.request.url.removeprefix(url).split('?')[0]
    if path.is_file():
        route.fulfill(path=path)
    else:
        route.fulfill(status=404)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=390, height=844), has_touch=True, is_mobile=True)
    page.route(url+'**', local)
    page.set_default_timeout(90000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text[:256]) if m.type=='error' else None)
    page.goto(url+'labs/alcove/visite.html')
    for area in [('estran-next','clairiere-next','sillage'), ('havres','flottaison','emergence')]:
        page.wait_for_function("document.querySelector('#hint').textContent.startsWith('Touche')")
        assert page.evaluate("document.querySelector('nav').getBoundingClientRect().width <= innerWidth")
        for i,name in enumerate(area):
            assert '/'+name+'/' in page.locator('nav a').nth(i).get_attribute('href')
        page.tap('nav a:nth-child(2)')
        page.wait_for_selector('#enter:visible')
        assert '/'+area[1]+'/' in page.locator('#enter').get_attribute('href')
        page.wait_for_selector('body.inside')
        page.wait_for_timeout(1450)
        page.tap('#outside')
        page.wait_for_selector('body:not(.inside)')
        page.tap('#weather')
        page.wait_for_selector('#weather[aria-pressed=true]')
        if area[0]=='estran-next':
            page.tap('#change')
    for ship in ['vesper','palan']:
        page.goto(url+'labs/sillage/flotte.html#'+ship)
        page.wait_for_function("document.querySelector('output').textContent===''")
        page.wait_for_selector("#retro[aria-pressed=false]")
        page.tap('#retro')
        page.wait_for_selector('#retro[aria-pressed=true]')
        assert page.locator('#concept').get_attribute('href')=='concepts/'+ship+'.png'
        page.wait_for_timeout(700)
    assert not errors,errors
    browser.close()
