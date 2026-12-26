"""Vérifier le chantier, la reprise et la caméra au toucher."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    for width,height in [(390,844),(1280,800)]:
        t=browser.new_page(viewport=dict(width=width,height=height),has_touch=True,reduced_motion='reduce')
        errors=[]
        t.on('pageerror',lambda e: errors.append(str(e)))
        t.route(url+'**',lambda r:r.fulfill(path=root/r.request.url[len(url):].split('?')[0]))
        t.goto(url+'labs/emergence/monde.html?continent&reprise&orbite')
        def panel():
            t.wait_for_selector('#planet[open]')
            if not t.is_visible('#inspector'):t.tap('#info')
            t.tap('#pages button:nth-child(2)')
        panel()
        t.tap('#rAction')
        t.tap('[data-next]')
        t.screenshot(path=f'/tmp/relay{width}.png')
        print(width,t.inner_text('#rCard'),errors,flush=True)
        t.reload()
        panel()
        assert t.locator('#rSites button').count()==1
        t.evaluate('''() => {
            const next=document.querySelector('[data-next]')
            for(let i=0;i<22&&document.querySelector('#rProgress').value<10;i++)next.click()
        }''')
        print(width,t.inner_text('#rCard'),errors,flush=True)
        assert t.inner_text('#rAction')=='Observer l’eau'
        t.tap('#rAction')
        assert t.inner_text('#rAction')=='Passer au solaire'
        t.tap('#rSites button')
        assert not t.is_visible('#inspector')
        t.wait_for_timeout(1200)
        t.screenshot(path=f'/tmp/active{width}.png')
        assert not errors,errors
        t.close()
