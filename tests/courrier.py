"""Sauvetage tactile, reprise de la traversée et paiement unique."""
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
    page.goto(url+'labs/havres/index.html?pixel=1#large')
    E=page.evaluate
    tap=page.tap
    page.wait_for_function('!!voxel && !!fleet.mail')
    tap('#chart')
    tap('#mailOrder')
    E('Object.assign(p,{x:1180,y:269,v:0});goal=null')
    tap('#rescue')
    tap('#push')
    tap('#freeCrew')
    page.wait_for_timeout(450)
    page.screenshot(path='/tmp/pont94.png')
    for action in ['shelter','volley','push']:
        tap('#'+action)
    page.wait_for_function('trip.log.courier.miles>2')
    assert E('trip.log.courier.freed && save()')
    page.reload()
    page.wait_for_function("trip.log.courier.phase==='sail' && !!voxel")
    assert E('trip.log.courier.miles>1 && trip.log.courier.freed')
    page.set_viewport_size(dict(width=1120,height=740))
    page.wait_for_timeout(700)
    page.screenshot(path='/tmp/convoi94.png')
    funds=E('coin')
    E("""()=>{
      for(let i=0;i<420&&fleet.mail.mark;i++){
        p.x=fleet.mail.mark.x-36;p.y=fleet.mail.mark.y
        fleet.mail.step(.1)
      }
    }""")
    assert E("trip.log.courier.phase==='paid'") and E('coin')==funds+32
    page.reload()
    page.wait_for_function("trip.log.courier.phase==='paid'")
    assert E('coin')==funds+32
    assert not errors,errors
    browser.close()
