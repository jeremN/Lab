from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror',lambda e: (errors.append(str(e)),print(e,flush=True)))
    p.on('console',lambda m:(errors.append(m.text[:500]),print(m.text[:500],flush=True)) if m.type=='error' else None)
    p.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url.split('localhost/')[1].split('?')[0]))
    p.set_default_timeout(90000)
    url='http://localhost/labs/veille/campaign.html'
    def read():
        return p.evaluate("JSON.parse(localStorage['veille-long-1'])")
    p.goto(url+'#journal')
    p.wait_for_selector('#caption:not(:empty)')
    assert 'train' in p.inner_text('#caption')
    p.screenshot(path='/tmp/journal390.png')
    p.locator('#pages button').first.tap()
    assert read()['oil']==8
    p.tap('#journey')
    p.locator('#pages button').first.tap()
    assert read()['scouts']==2
    p.tap('#night')
    p.reload()
    p.wait_for_selector('#caption:not(:empty)')
    assert read()['scouts']==1 and p.locator('#pages button').first.is_disabled()
    p.set_viewport_size(dict(width=1200,height=800))
    p.tap('#journey')
    p.screenshot(path='/tmp/journal1200.png')
    p.tap('#book form button')
    p.tap('#night')
    assert read()['visits']==1 and not read()['scouts']
    p.evaluate("""()=>{
      const save=JSON.parse(localStorage['veille-long-1'])
      Object.assign(save,{day:30,tower:5,heat:3,oil:40,sun:2,dawn:true})
      localStorage['veille-long-1']=JSON.stringify(save)
    }""")
    p.goto(url+'?fin')
    p.wait_for_selector('#level:not(:empty)')
    p.tap('#night')
    assert p.inner_text('#caption')=='Le jour fabriqué'
    assert not errors,errors
    b.close()
