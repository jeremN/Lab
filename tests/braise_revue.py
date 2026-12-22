from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    p=b.new_page(viewport=dict(width=1280,height=800),has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror',lambda e: (errors.append(str(e)),print(e,flush=True)))
    p.on('console',lambda m:(errors.append(m.text[:500]),print(m.text[:500],flush=True)) if m.type=='error' else None)
    p.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url.split('localhost/')[1]))
    p.set_default_timeout(90000)
    p.goto('http://localhost/labs/braise/index.html#revue')
    p.wait_for_function("document.querySelector('#stock').textContent.length>0")
    p.tap('#stop')
    for w,h in [(1120,740),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(900)
        p.screenshot(path=f'/tmp/revue{w}.png')
    p.tap('#train')
    p.locator('#tray button').filter(has_text='Bison').tap()
    p.wait_for_function("parseInt(document.querySelector('#stock').textContent)<850")
    p.evaluate("dispatchEvent(new Event('pagehide'))")
    assert p.evaluate("localStorage.getItem('braise-vallee-3')") is None
    p.tap('#pause')
    p.wait_for_url('http://localhost/labs/braise/index.html')
    p.wait_for_function("parseInt(document.querySelector('#stock').textContent)<400")
    assert not errors,errors
    b.close()
