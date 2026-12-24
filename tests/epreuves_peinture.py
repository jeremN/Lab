"""Contrôles des deux rendus et du bureau sur deux formats."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from PIL import Image
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = "http://localhost/"
def serve(route):
    path = root / route.request.url.removeprefix(url).split("?")[0]
    route.fulfill(path=path) if path.is_file() else route.fulfill(status=404)

with TemporaryDirectory() as tmp, sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
    for width,height in [(390,844),(1200,820)]:
        page = browser.new_page(viewport=dict(width=width,height=height),has_touch=True)
        page.route(url+'**',serve)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
        page.goto(url+'labs/epreuves/portraits.html')
        page.wait_for_selector('h1:text-is("Mica")')
        page.tap('#paint')
        page.wait_for_selector('#paint[aria-pressed=true]')
        page.tap('#turn')
        page.wait_for_load_state('networkidle')
        with page.expect_download() as save:
            page.tap('#png')
        path=Path(tmp)/'portrait.png'
        save.value.save_as(path)
        with Image.open(path) as image:
            assert image.getchannel('A').getextrema()==(0,255)
        page.tap('#ink')
        assert page.get_attribute('#paint','aria-pressed')=='false'
        page.tap('a[href="bureau.html"]')
        page.wait_for_selector('nav [aria-pressed=true]')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=f'/tmp/bureau{width}.png')
        for button in page.locator('nav button').all():
            button.tap()
            assert button.get_attribute('aria-pressed')=='true'
        before=page.screenshot()
        page.tap('#lamp')
        assert page.get_attribute('#lamp','aria-pressed')=='false'
        assert before!=page.screenshot()
        assert not errors,errors
        page.close()
    browser.close()
