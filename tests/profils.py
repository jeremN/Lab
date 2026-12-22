"""Contrôles communs des deux villes 3D sur mobile et bureau."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
def local(r):
    path=root/r.request.url.split('localhost/')[1].split('?')[0]
    if path.is_file():r.fulfill(path=path)
    else:r.fulfill(status=404)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    for w,h in [(390,844),(1024,720)]:
        for name,entry in [('flottaison','index.html#libre'),('emergence','monde.html?continent&reprise&orbite')]:
            p=browser.new_page(viewport=dict(width=w,height=h),is_mobile=w<600,has_touch=True)
            errors=[]
            p.on('pageerror',lambda e: errors.append(str(e)))
            p.on('console',lambda m:errors.append(m.text[:330]) if 'Shader Error' in m.text else None)
            p.route('http://localhost/**',local)
            p.set_default_timeout(65000)
            p.goto('http://localhost/labs/'+name+'/'+entry)
            if name=='flottaison':
                p.tap('#menu')
            else:
                p.wait_for_selector('#planet[open]')
                if not p.is_visible('#inspector'):p.tap('#info')
                p.locator('#pages button').first.tap()
            q=p.locator('#quality select')
            q.select_option('max')
            p.locator('#quality input').check()
            q.scroll_into_view_if_needed()
            assert p.evaluate("localStorage['lab-quality-v2']==='max'")
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            p.wait_for_timeout(450)
            p.screenshot(path=f'/tmp/{name}{w}max52.png')
            q.select_option('balanced')
            p.locator('#quality input').uncheck()
            assert p.evaluate("localStorage['lab-quality-v2']==='balanced'")
            assert not errors,errors
            print(name,w,'OK',flush=True)
            p.close()
    browser.close()
