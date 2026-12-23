"""Inspect the split bow on both viewports and exercise the Dominion handoff."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
def local(route):
    path=root/route.request.url.split('localhost/')[1].split('?')[0]
    if path.is_file():route.fulfill(path=path)
    else:route.fulfill(status=404)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    for touch,width,height in [(False,1980,1370),(True,390,844)]:
        p=browser.new_page(viewport=dict(width=width,height=height),is_mobile=touch,has_touch=touch)
        p.set_default_timeout(150000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('console',lambda m:errors.append(m.text[:450]) if 'Shader Error' in m.text else None)
        p.route('http://localhost/**',local)
        p.goto('http://localhost/labs/sillage/flotte.html#ecarlate')
        def ready():
            p.wait_for_function("document.querySelector('output').textContent===''")
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        ready()
        p.screenshot(path=f'/tmp/ecarlate-{width}.png',full_page=True)
        if touch:
            p.tap('#series button:last-child')
            ready()
            assert p.locator('#concept').is_hidden()
            p.tap('#series button:first-child')
            ready()
            for key,path in [('concept','concepts/ecarlate.png'),('planche','planches/ecarlate.webp')]:
                assert p.locator('#'+key).get_attribute('href')==path
                p.tap('#'+key)
                p.wait_for_function('document.images.length===1 && document.images[0].naturalWidth>1500')
                p.go_back()
                ready()
        action=p.tap if touch else p.click
        action('#retro')
        action('#dominion')
        p.wait_for_url('**/dominion.html#ecarlate')
        p.wait_for_function("document.getElementById('status').textContent.includes('Écarlate ·')")
        for title in ('Coupe','Rétros'):
            button=p.get_by_text(title,exact=True)
            if touch:button.tap()
            else:button.click()
        p.screenshot(path=f'/tmp/dominion-{width}.png')
        assert not errors,errors
        p.close()
        print('OK',width,flush=True)
    browser.close()
