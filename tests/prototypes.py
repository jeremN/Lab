"""Desktop and mobile inspection of the prototype deep links."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
def local(r):
    path=root/r.request.url.split('localhost/')[1].split('?')[0]
    if path.is_file():r.fulfill(path=path)
    else:r.fulfill(status=404)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    for width,height in ((1230,820),(390,844)):
        touch=width==390
        p=browser.new_page(viewport=dict(width=width,height=height),is_mobile=touch,has_touch=touch)
        p.route('http://localhost/**',local)
        p.set_default_timeout(120000)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.on('console',lambda m:errors.append(m.text[:400]) if 'Shader Error' in m.text else None)
        press=p.tap if touch else p.click
        for ship,a,b in [('isthme','hangars','pistes'),('vesper','anneau','ailettes')]:
            p.goto('http://localhost/labs/sillage/flotte.html?vue='+a+'#'+ship)
            p.wait_for_function("document.querySelector('output').textContent===''")
            for view in (a,b,ship):
                if view==b:press('#'+b)
                if view==ship:press('#reset')
                else:assert p.locator('#'+view).get_attribute('aria-pressed')=='true'
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
                p.screenshot(path=f'/tmp/{view}-{width}.png',full_page=True)
            assert p.locator('#planche').get_attribute('href')=='planches/'+ship+'.webp'
            assert p.locator('#concept').get_attribute('href')=='concepts/'+ship+'.png'
            assert not errors,errors
            print('OK',ship,width,flush=True)
        p.close()
    browser.close()
