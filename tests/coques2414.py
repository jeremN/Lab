"""Inspect the three production ships on a phone and exercise the moving parts."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
def local(route):
    path=root/route.request.url.split(url)[1].split('?')[0]
    if path.is_file():route.fulfill(path=path)
    else:route.fulfill(status=404)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    p=browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
    p.route(url+'**',local)
    p.set_default_timeout(120000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text[:340]) if 'Shader Error' in m.text else None)
    p.goto(url+'labs/sillage/index.html#bastide')
    for kind in ('bastide','orque','cathedrale'):
        if kind!='bastide':p.select_option('#previewKind',kind)
        p.wait_for_selector(f'#dock[data-model="blender"][data-hull="{kind}"][data-relief^="{kind}"]')
        for link,path in [('sketch',f'concepts/{kind}.png'),('elevations',f'planches/{kind}.webp')]:
            assert p.locator('#'+link).get_attribute('href')==path
            assert p.locator('#'+link).is_visible()
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.screenshot(path='/tmp/'+kind+'-phone41.png')
        p.tap('#toolsToggle')
        if p.locator('#spin').get_attribute('aria-pressed')=='true':p.tap('#spin')
        p.tap('#deploy')
        p.wait_for_selector('#deploy[data-position="open"]')
        if kind!='orque':
            p.tap('#salute')
            p.wait_for_function("document.querySelector('#dock').dataset.transit.length>0")
        p.tap('#deploy')
        p.wait_for_selector('#deploy[data-position="closed"]')
        p.tap('#toolsToggle')
        assert not errors,errors
        print(kind,'OK',flush=True)
    browser.close()
