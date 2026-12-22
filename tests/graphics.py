"""Exercise the actual quality controls. Pass a directory to save comparisons."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
    for width, height, dpr in [(390, 844, 2.75), (1280, 800, 1)]:
        for game, menu in [('filon', '#info'), ('braise', '#pause'), ('veille', '#menu')]:
            page = browser.new_page(viewport=dict(width=width, height=height),
                                    device_scale_factor=dpr, has_touch=True)
            page.set_default_timeout(120000)
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.route('http://localhost/**', lambda r: r.fulfill(
                path=root / r.request.url.split('localhost/')[1].split('?')[0]))
            page.goto('http://localhost/labs/' + game +
                      ('/campaign.html' if game == 'veille' else '/index.html'))
            canvas = page.locator('canvas').first
            resume='#resume' if game != 'filon' else 'dialog button:text-is("Reprendre")'
            page.tap(menu)
            for profile in ['auto', 'balanced', 'high', 'eco', 'ultra', 'max']:
                select = page.locator('#quality')
                if profile == 'auto':
                    assert select.input_value() == 'auto'
                else:
                    select.select_option(profile)
                if profile in ('auto','max'):
                    page.tap(resume)
                    page.wait_for_timeout(350)
                scale = canvas.evaluate('e=>e.width/e.clientWidth')
                print(width, game, profile, round(scale, 3), errors, flush=True)
                if profile != 'auto':
                    expected = dict(balanced=min(1.75,dpr), ultra=min(2.65,max(1.4,dpr)), max=max(1.5, dpr), high=min(2.5, max(1.25, dpr)), eco=1)
                    assert abs(scale - expected[profile]) < .02
                if len(sys.argv)>1 and profile in ('auto', 'max'):
                    page.screenshot(path=Path(sys.argv[1]) / f'{game}-{width}-{profile}.png')
                if profile == 'auto':page.tap(menu)
                if profile == 'max':
                    page.reload()
                    page.tap(menu)
                    assert page.input_value('#quality') == 'max'
                    page.tap(resume)
            assert not errors, errors
            page.close()
    browser.close()
