"""Campaign screens, tower controls, wave resolution and saved orientation."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
import sys

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
    page.set_default_timeout(90000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda msg:errors.append(msg.text[:240]) if msg.type=='error' else None)
    page.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url.split('localhost/')[1]))
    page.goto('http://localhost/labs/veille/campaign.html')
    page.wait_for_selector('#level')
    def snap(name):
        if len(sys.argv)>1:
            page.wait_for_timeout(250)
            page.screenshot(path=Path(sys.argv[1])/(name+'.png'))
    def state():
        return page.evaluate("JSON.parse(localStorage['veille-long-1'])")
    snap('brasier')
    page.evaluate("""()=>{
      const v=JSON.parse(localStorage['veille-long-1'])
      v.day=20;v.oil=30;v.wood=30
      for(const field of ['tower','heat','lock','aim','sweep','split'])delete v[field]
      localStorage['veille-long-1']=JSON.stringify(v)
    }""")
    page.reload()
    page.tap('#furnace')
    assert state()['tower']==1
    page.tap('#upgrade')
    page.select_option('#spread',index=1)
    page.select_option('#aim',index=4)
    assert state()['aim']==4 and not state()['split']
    page.tap('#upgrade')
    page.select_option('#heat',index=3)
    snap('couronne')
    page.tap('#upgrade')
    page.select_option('#spread',index=1)
    page.tap('#works form button')
    assert state()['tower']==4 and state()['wood']==11
    snap('phare')
    page.tap('#night')
    page.wait_for_function("document.getElementById('date').textContent.includes('21/30')")
    snap('vague')
    page.reload()
    page.wait_for_selector('#level')
    assert state()['tower']==4 and state()['aim']==4 and not state()['sweep']
    page.set_viewport_size(dict(width=1200,height=800))
    snap('ville')
    assert not errors,errors
    browser.close()
