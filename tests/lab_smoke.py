"""Load every published card on a desktop and a touch phone."""
from pathlib import Path
from shutil import which
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'
errors = []

def serve(route):
    path = (root / unquote(urlsplit(route.request.url).path).lstrip('/')).resolve()
    if path.is_dir():
        path /= 'index.html'
    if root in path.parents and path.is_file():
        route.fulfill(path=path)
    else:
        route.fulfill(status=404)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),
        args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu'])
    for width,height in [(390,844),(1200,780)]:
        mobile = width < 500
        context = browser.new_context(viewport=dict(width=width,height=height),has_touch=mobile,is_mobile=mobile)
        context.route(url+'**',serve)
        t = context.new_page()
        t.on('pageerror',lambda e: errors.append((width,t.url,str(e)[:250])))
        t.on('console',lambda m: errors.append((width,t.url,m.text[:250])) if m.type=='error' else None)
        t.on('response',lambda r: errors.append((width,r.url,r.status)) if r.status>=400 else None)
        t.goto(url+'index.html')
        links=t.locator('a.lab').evaluate_all('els=>els.map(e=>e.href)')
        assert links
        for link in links:
            t.goto(link,timeout=60000)
            t.wait_for_timeout(1200)
            if t.evaluate('document.documentElement.scrollWidth>innerWidth+2'):
                errors.append((width,link,'horizontal overflow'))
            print(width,link,len(errors),flush=True)
        context.close()
    browser.close()
assert not errors,errors
