"""Integration checks with Chromium's software WebGPU adapter and WebGL."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
def serve(route):
    path=root/route.request.url.removeprefix(url).split('?')[0]
    if path.is_file():
        route.fulfill(path=path)
    else:
        route.fulfill(status=404)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which('chromium'),
            args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    t=browser.new_page(viewport={'width':960,'height':660},has_touch=True)
    errors=[]
    t.on('pageerror',lambda e: errors.append(str(e)))
    t.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    t.context.route(url+'**',serve)
    t.goto(url+'labs/havres/index.html#corail')
    t.wait_for_timeout(650)
    assert t.evaluate("!!voxel && p.x>1800"),errors
    t.screenshot(path='/tmp/corail.png')
    t.set_viewport_size({'width':390,'height':844})
    t.tap('#quay')
    t.locator('#works summary').tap()
    t.select_option('#bowKit',index=2)
    t.tap('#assemble')
    assert t.evaluate('trip.log.bowKit===2')
    t.tap('#quay')
    t.check('#raids')
    t.tap('#admiralty summary')
    t.tap('#siege')
    assert t.evaluate("fleet.battle.target?.fort===8"),errors
    t.tap("#harpoon")
    assert t.evaluate("!!fleet.battle.link")
    t.tap("#harpoon")
    assert t.evaluate("!fleet.battle.link")
    t.evaluate("""p.a=0;fleet.battle.update()
      $('ammo').value='chain';$('salvo').click()
      t+=2;fleet.battle.update();$('ammo').value='flame';$('salvo').click()
      t+=2.2;fleet.battle.update();t+=.8;fleet.battle.update()""")
    assert t.evaluate('fleet.battle.rigDamage>0&&fleet.battle.enemyFire>0&&fleet.battle.flood>0'),errors
    t.screenshot(path='/tmp/siege.png')
    t.evaluate("""$('pump').click();$('ammo').value='grape';$('salvo').click()
      t+=.8;fleet.battle.update();$('board').click();t+=2.1;fleet.battle.update()""")
    assert t.evaluate('trip.log.owners[8]===0&&trip.log.captured.length===1'),errors
    t.reload()
    assert t.evaluate('trip.log.bowKit===2')
    assert t.evaluate('trip.log.owners[8]===0&&trip.log.captured[0]===2&&trip.log.renown[0]===4')
    t.evaluate("p.x=1783;p.y=510;full=false;p.v=0")
    t.wait_for_timeout(600)
    t.screenshot(path='/tmp/cascade.png')
    assert not errors,errors
    browser.close()
