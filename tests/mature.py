"""Gréement en escadre, tir, contrôle tactile et réparations."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
    page.set_default_timeout(45000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: errors.append(m.text[:1200]) if m.type=='error' else None)
    page.route(url+'**',lambda r:r.fulfill(path=root/r.request.url[len(url):].split('?')[0]))
    page.goto(url+'labs/havres/index.html#escadre')
    E=page.evaluate
    page.wait_for_function('lineBattle && !!voxel')
    E("""()=>{
      for(const o of fleet.ships)o.reload=t+180
      $('hands').checked=false;$('autoGuns').checked=false
      const q=fleet.battle.target;q.x=p.x+52;q.y=p.y
      goal=null
    }""")
    page.select_option('#ammo','chain')
    page.tap('#salvo')
    page.wait_for_function("fleet.ships.some(o=>o.rigHits===1)")
    E('dismast(p,p.x,p.y)')
    page.wait_for_function("p.disabled<t && $('battleStatus').textContent.includes('Mâts 2/3')")
    page.screenshot(path='/tmp/casse92.png')
    assert E("rigFactor(p)<1")
    page.tap('#pump')
    assert E("rigFactor(p)===1&&p.disabled===0")
    page.set_viewport_size(dict(width=1120,height=740))
    page.tap('#plus')
    page.tap('#plus')
    page.wait_for_timeout(650)
    page.screenshot(path='/tmp/mature92.png')
    assert not errors,errors
    browser.close()
