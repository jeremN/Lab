"""Generate the six-view ship sheets from the production WebGL assets.
Run python models/sillage/planches.py [ship ...] with Playwright and Chromium.
"""
import base64
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[2]
folder = root / 'labs/sillage'
output = folder / 'planches'
output.mkdir(exist_ok=True)
ships = sys.argv[1:] or [f.stem for family in ('salve', 'ecarlate')
                         for f in sorted(folder.glob(family + '*.json'))]

# Only expose the scene to the offline renderer, never to the live site.
def route(request):
    path = root / request.request.url.split('localhost/')[1].split('?')[0]
    if path == folder / 'flotte.js':
        request.fulfill(content_type='application/javascript',
                        body=path.read_text()+'\n'+Path(__file__).with_suffix('.js').read_text())
    elif path.is_file():
        request.fulfill(path=path)
    else:
        request.fulfill(status=404)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=1420,height=960))
    page.route('http://localhost/**',route)
    for ship in ships:
        page.goto('http://localhost/labs/sillage/flotte.html?sheet='+ship+'#'+ship)
        page.wait_for_function("window.sheetReady && document.querySelector('output').textContent===''",timeout=90000)
        data = page.evaluate('window.sheetReady()')
        assert data.startswith('data:image/webp;base64,')
        (output / (ship+'.webp')).write_bytes(base64.b64decode(data.split(',')[1]))
        print(ship,flush=True)
    browser.close()
