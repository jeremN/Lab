from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
import sys
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    p=b.new_page(viewport=dict(width=1280,height=800),has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror',lambda e: (errors.append(str(e)),print(e,flush=True)))
    p.on('console',lambda m:(errors.append(m.text[:500]),print(m.text[:500],flush=True)) if m.type=='error' else None)
    p.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url.split('localhost/')[1]))
    p.goto('http://localhost/labs/braise/index.html')
    p.wait_for_function("document.querySelector('#stock').textContent.length>0")
    p.on('dialog',lambda d:d.accept())
    p.set_default_timeout(90000)
    for level in (2,5):
        p.tap('#pause')
        p.select_option('#level',index=level)
        p.tap('#skirmish')
        p.wait_for_function("id=>JSON.parse(localStorage['braise-vallee-3']).id===id",arg=level)
        p.tap('#out')
        p.wait_for_timeout(600)
        p.screenshot(path=f'/tmp/carte{level}.png')
    assert not errors,errors
    b.close()
