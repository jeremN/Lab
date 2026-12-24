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
        for name in ['Mica','Rune']:
            page.locator('aside button',has_text=name).tap()
            page.wait_for_selector('h1:text-is("'+name+'")')
            page.wait_for_selector('#stand[aria-pressed=true]')
            page.wait_for_selector('#paint[aria-pressed=true]')
            # Pause garde la pose à l'instant choisi. Les points du visage
            # et du costume doivent tous rester immobiles pendant l'export.
            page.wait_for_selector('#motion[aria-pressed=true]')
            page.wait_for_timeout(300)
            before=page.screenshot()
            page.wait_for_timeout(530)
            after=page.screenshot()
            assert before!=after,'Portrait immobile'
            page.tap('#motion')
            page.wait_for_timeout(200)
            frozen=page.screenshot()
            page.wait_for_timeout(260)
            assert frozen==page.screenshot(),'Pause instable'
            Path(f'/tmp/{name}{width}-pause.png').write_bytes(frozen)
            if name=='Mica':
                page.tap('#palette')
                assert page.get_attribute('#palette','aria-pressed')=='false'
                assert page.screenshot()!=frozen
                page.tap('#palette')
                assert page.get_attribute('#palette','aria-pressed')=='true'
            else:
                assert not page.is_visible('#palette')
            for button in ['#run','#turn','#reach','#stand']:
                page.tap(button)
                page.wait_for_load_state('networkidle')
                assert page.get_attribute(button,'aria-pressed')=='true'
            with page.expect_download() as save:
                page.tap('#png')
            assert save.value.suggested_filename.startswith(name.lower()+'-appui')
            path=Path(tmp)/'portrait.png'
            save.value.save_as(path)
            with Image.open(path) as image:
                assert image.getchannel('A').getextrema()==(0,255)
                image.save(f'/tmp/{name}{width}-paint.png')
            page.tap('#motion')
            page.wait_for_selector('#motion[aria-pressed=true]')
        page.emulate_media(reduced_motion='reduce')
        page.wait_for_selector('#motion[aria-pressed=false]')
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
