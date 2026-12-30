"""Depuis la racine du Lab, lancer python3 -m http.server 8732."""
from playwright.sync_api import sync_playwright
from shutil import which
import json, struct

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
    for mobile in [True, False]:
        page = browser.new_page(viewport=dict(width=390 if mobile else 1280, height=844), has_touch=mobile)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text[:500]+str(m.location)) if m.type == 'error' else None)
        page.add_init_script('window.requestAnimationFrame = f => f.name==="animate"?0:setTimeout(f,20)')
        page.goto('http://localhost:8732/labs/epreuves/studio.html')
        page.wait_for_function('people.length===1',polling=80)
        page.click('#pair')
        page.wait_for_function('people.length===2',polling=80)
        page.evaluate('pause=true;update(current,.2);draw()')
        page.screenshot(path='/tmp/studio-'+str(mobile)+'.jpg')
        for who in ('rune','mica'):
            page.click('#'+who)
            page.wait_for_function('current.name==="'+who+'"',polling=80)
            page.click('#hair')
            page.click('#coat')
            page.select_option('#mood',index=3)
            page.select_option('#pose',index=2)
            page.wait_for_function('current.transition===1',polling=80)
            page.evaluate('''() => {
              const x=document.querySelector('#amount')
              x.value='53';x.dispatchEvent(new Event('input'))
            }''')
            page.wait_for_function('!current.busy',polling=80)
            assert page.evaluate('''() => {
              for(let i=0;i<8;i++)update(current,.1)
              draw()
              return current.to.every(Number.isFinite)&&current.short.visible&&current.amount===.53
            }''')
        for ext in ['glb','png']:
            with page.expect_download(timeout=60000) as dl:
                page.click('#'+ext)
            buf=dl.value.path().read_bytes()
            assert len(buf)>1000
            if ext=='glb':
                assert buf[:4]==b'glTF'
                size=struct.unpack_from('<I',buf,12)[0]
                doc=json.loads(buf[20:20+size])
                assert len(doc['meshes'])>=4
            print(mobile,ext,len(buf))
        assert not errors,errors
        page.close()
    browser.close()
