"""Smoke test and optional UI-free Lab cover capture."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
import sys
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=1224,height=680),has_touch=True)
    page.route(url+'**',lambda route:route.fulfill(path=root/route.request.url.removeprefix(url)))
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda e: errors.append(e.text) if e.type=='error' else None)
    page.goto(url+'labs/epreuves/index.html')
    if '--cover' in sys.argv:
        css=page.add_style_tag(content='header,aside,nav,#scenes{display:none}')
        page.wait_for_timeout(900)
        page.screenshot(path='/tmp/relais.png')
        css.evaluate('s=>s.remove()')
    for w,h in [(1224,680),(390,805)]:
        page.set_viewport_size(dict(width=w,height=h))
        for button in page.locator('nav button').all():
            button.tap()
            assert button.get_attribute('aria-pressed')=='true'
        page.wait_for_selector('svg text')
        assert page.locator('svg text').count()==3
        page.mouse.move(160,420)
        page.mouse.down()
        page.mouse.move(310,510,steps=4)
        page.mouse.up()
        page.mouse.wheel(0,-230)
        page.tap('#home')
        page.locator('nav button').first.tap()
        page.tap('#light')
        assert page.locator('body.dark').count()
        page.tap('#light')
        assert not errors,errors
    for room in ['atelier','chambre']:
        page.locator('#scenes a[href="#'+room+'"]').tap()
        page.wait_for_function("document.title!=='Épreuves · Relais des marées' && document.querySelector('#scenes [aria-current]')?.hash===location.hash")
        page.wait_for_timeout(600)
        if room=='atelier':
            page.tap('#split')
            page.wait_for_timeout(1300)
            page.tap("#detail")
            assert page.inner_text("#detail")=="Tout le banc"
            assert page.inner_text('#split')=='Réassembler'
        page.tap('nav button:last-child')
        page.wait_for_selector('svg text')
        assert page.locator('svg text').count()==3
        page.locator('nav button').first.tap()
        assert not errors,errors
        if '--cover' in sys.argv:
            if room=="atelier":page.tap("nav button:nth-child(2)")
            page.set_viewport_size(dict(width=1250,height=800))
            css=page.add_style_tag(content='header,aside,nav,#split,#detail,#scenes{display:none}')
            page.wait_for_timeout(950)
            page.screenshot(path='/tmp/'+room+'56.png')
            css.evaluate('s=>s.remove()')
    browser.close()
