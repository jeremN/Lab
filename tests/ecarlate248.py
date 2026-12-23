"""Inspect Écarlate variants on both viewports and exercise the Dominion handoff."""
from pathlib import Path
from argparse import ArgumentParser
from shutil import which
from playwright.sync_api import sync_playwright

parser=ArgumentParser()
parser.add_argument('model',choices=['ecarlate','ecarlate-b','ecarlate-c','ecarlate-ii-a','ecarlate-ii-b','ecarlate-ii-c'],nargs='?',default='ecarlate')
model=parser.parse_args().model
dock=model=='ecarlate-b'
lance=model=='ecarlate-c'
flagship=model=='ecarlate-ii-a'
chisel=model=='ecarlate-ii-b'
cleaver=model=='ecarlate-ii-c'
second=flagship or chisel or cleaver
views=['tranchant','fourche'] if cleaver else ['biseau','passerelle'] if chisel else ['dock'] if dock else ['lame','radiateurs'] if lance else ['etrave','verins'] if flagship else []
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
        query=('?vue=cale' if dock else '?vue=lame' if lance else '?vue=tranchant' if cleaver else '?vue=biseau' if chisel else '?vue=etrave' if flagship else '') if touch else ''
        p.goto('http://localhost/labs/sillage/flotte.html'+query+'#'+model)
        def ready():
            p.wait_for_function("document.querySelector('output').textContent===''")
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        ready()
        if query:
            assert p.locator('#'+views[0]).get_attribute('aria-pressed')=='true'
            p.tap('#reset')
        p.screenshot(path=f'/tmp/{model}-{width}.png',full_page=True)
        action=p.tap if touch else p.click
        assert p.locator('#dock').is_visible()==dock
        assert p.locator('#lance').is_visible()==lance
        assert p.locator('#flagship').is_visible()==flagship
        assert p.locator('#chisel').is_visible()==chisel
        for view in views:
            action('#'+view)
            p.screenshot(path=f'/tmp/{view}-{width}.png')
            assert p.locator('#'+view).get_attribute('aria-pressed')=='true'
            action('#reset')
            assert p.locator('#'+view).get_attribute('aria-pressed')=='false'
        if touch:
            p.tap('#series button:first-child' if second else '#series button:last-child')
            ready()
            assert p.locator('#concept').is_visible()==(second or model=='ecarlate' or dock)
            p.tap('#series button:last-child' if second else '#series button:first-child')
            ready()
            for key,path in [('concept',f'concepts/{model}.png'),('planche',f'planches/{model}.webp')]:
                assert p.locator('#'+key).get_attribute('href')==path
                p.tap('#'+key)
                p.wait_for_function('document.images.length===1 && document.images[0].naturalWidth>1500')
                p.go_back()
                ready()
        action('#retro')
        action('#dominion')
        p.wait_for_url('**/dominion.html#'+model)
        p.wait_for_function("name=>document.getElementById('status').textContent.includes(name)",
                            arg='Écarlate II C ·' if cleaver else 'Écarlate II B ·' if chisel else 'Écarlate II A ·' if flagship else 'Écarlate B ·' if dock else 'Écarlate C ·' if lance else 'Écarlate ·')
        for title in ('Coupe','Rétros'):
            button=p.get_by_text(title,exact=True)
            if touch:button.tap()
            else:button.click()
        p.screenshot(path=f'/tmp/dominion-{width}.png')
        assert not errors,errors
        p.close()
        print('OK',width,flush=True)
    browser.close()
