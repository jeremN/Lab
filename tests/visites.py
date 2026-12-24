"""Check the pinned town at two scales and enter and leave a furnished room."""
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
    page.on('pageerror',lambda e: print(e))
    for w,h in [(390,844),(1120,790)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.goto(url+'labs/emergence/monde.html?continent&reprise&orbite')
        page.wait_for_selector('#transfer')
        page.screenshot(path='/tmp/orbit'+str(w)+'.jpg')
        print(page.inner_text('#telemetry'),errors)
        name=page.inner_text('#pinnedName')
        page.tap('#transfer')
        page.wait_for_function("document.querySelector('#transfer').textContent.includes('Orbite')")
        page.wait_for_timeout(3300)
        page.screenshot(path='/tmp/sol'+str(w)+'.jpg')
        assert page.inner_text('#pinnedName')==name
        page.tap('#transfer')
        page.wait_for_function("document.querySelector('#transfer').textContent.includes('Surface')")
        page.tap('[data-next]')
        assert page.inner_text('#pinnedName')==name
        page.goto(url+'labs/alcove/visite.html')
        page.wait_for_function("document.querySelector('#hint').textContent.startsWith('Touche')")
        page.tap('nav a:nth-child(2)')
        page.wait_for_selector('body.inside')
        page.wait_for_timeout(1600)
        page.screenshot(path='/tmp/alc'+str(w)+'.jpg')
        page.tap('#outside')
        page.wait_for_selector('body:not(.inside)')
        print('ok',w,errors)
        assert not errors,errors
    browser.close()
