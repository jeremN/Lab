"""Salve et double impact avec horloge contrôlée dans Chromium."""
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
      simulate=()=>{}
      for(const o of fleet.ships)o.reload=t+180
      $('hands').checked=false;$('autoGuns').checked=false
      const q=fleet.battle.target,r=fleet.ships.find(o=>!o.ally&&o!==q)
      Object.assign(q,{x:p.x+51,y:p.y,a:Math.PI/2})
      Object.assign(r,{x:p.x+74,y:p.y,a:Math.PI/2})
      p.a=Math.PI/2;p.reload=0;goal=null;fleet.battle.fx.length=0
      fleet.step(0)
    }""")
    page.select_option('#ammo','skip')
    page.tap('#salvo')
    E("t+=.36;fleet.step(0)")
    assert E("fleet.battle.fx[0].spray!=null")
    page.tap('#plus')
    page.wait_for_timeout(500)
    page.screenshot(path='/tmp/ricochet93.png')
    E("t+=.32;fleet.step(0)")
    assert E("fleet.battle.fx[0].struck.length===2")
    page.set_viewport_size(dict(width=1120,height=740))
    E("t+=3;fleet.step(0)")
    page.select_option('#ammo','ball')
    page.click('#salvo')
    E("t+=.32;fleet.step(0)")
    assert E("fleet.battle.fx.filter(f=>f.salvo).length===4")
    page.wait_for_timeout(600)
    page.screenshot(path='/tmp/bordee93.png')
    assert not errors,errors
    browser.close()
