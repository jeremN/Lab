"""Verify the environment viewer, mobile controls and detailed Atlas flight."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'
errors,files=[],[]
def serve(route):
    path=root/route.request.url.removeprefix(url).split('?')[0]
    files.append(path.name)
    if path.name=='render.js':
        src=path.read_text().replace('if(capture){capture(mesh,','if(capture){if(mesh.decor)window.seen.add(mesh.decor);capture(mesh,')
        route.fulfill(content_type='application/javascript',body=src)
    elif path.is_file():
        route.fulfill(path=path)
    else:
        route.fulfill(status=404)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),
            args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    page.context.route(url+'**',serve)
    page.add_init_script('window.seen=new Set()')
    page.goto(url+'labs/sillage/index.html')
    page.tap("#hangars")
    page.get_by_role('button',name='Décors 3D').tap()
    page.wait_for_selector('canvas[data-decor=anneau]')
    page.wait_for_load_state('networkidle')
    assert 'anneau-1024.webp' in files and 'convoi.bin' not in files
    page.tap('#next')
    page.wait_for_selector('canvas[data-decor=relais]')
    page.tap('#more')
    page.tap('#prev')
    page.wait_for_selector('canvas[data-decor=anneau]')
    assert page.evaluate('document.body.scrollWidth <= innerWidth')
    assert not errors,errors
    for name in ['convoi','epave','fer','carbone','silice','tuyere','panneau','breche']:
        page.select_option('select',name)
        page.wait_for_selector(f'canvas[data-decor="{name}"]')
        page.wait_for_timeout(250)
        assert not errors,errors
    assert not any('-4096.' in p or '-2048.' in p for p in files)
    print('Décors tactiles OK',flush=True)
    page.set_viewport_size({'width':900,'height':600})
    page.add_init_script("localStorage.setItem('sillage-graphics','high')")
    page.goto(url+'labs/sillage/index.html#escale')
    page.tap('#depart')
    page.tap('#cameraMode')
    page.wait_for_function("seen.has('anneau') && seen.has('convoi')")
    page.wait_for_timeout(900)
    page.screenshot(path='/tmp/atlas140.png')
    assert not errors,errors
    print('Atlas et convoi en vol OK')
    for sector,expected in [('wreck',['epave','tuyere','panneau','breche']),('flare',['fer','carbone','silice']),('relay',['relais'])]:
        page.reload()
        page.select_option('#zone',sector)
        page.tap('#depart')
        page.tap('#cameraMode')
        page.wait_for_function('keys=>keys.every(key=>seen.has(key))',arg=expected)
        page.wait_for_timeout(350)
        page.screenshot(path='/tmp/'+sector+'140.png')
        assert not errors,errors
        print(sector,'OK',flush=True)
    browser.close()
