"""Smoke test tactile. """
from playwright.sync_api import sync_playwright
from shutil import which
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def local(r):
    path=root/r.request.url.split('8123/')[1].split('?')[0]
    if path.is_dir(): path=path/'index.html'
    if path.is_file():r.fulfill(path=path)
    else:r.fulfill(status=404)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=390, height=812), has_touch=True, is_mobile=True)
    page.route('http://127.0.0.1:8123/**',local)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8123/labs/filon/')
    page.set_default_timeout(12000)
    page.wait_for_function("g.bag.some(n=>n>0)")
    page.evaluate('g.bag=[50,40,20,0]')
    page.tap('#build')
    page.locator('dialog button').filter(has_text='Relais').tap()
    page.touchscreen.tap(251,462)
    assert page.evaluate("g.blocks['2,2']==='relay'")
    page.reload(); page.wait_for_function("t>0.04")
    assert page.evaluate("g.blocks['2,2']==='relay'")
    page.evaluate("select('gate');tap(-2,2);tap(-2,2)")
    page.locator('dialog button').first.tap()
    assert page.evaluate('g.stage===2')
    page.evaluate("tap(0,2)")
    page.locator('dialog button').first.tap()
    assert page.evaluate("g.stage===1&&g.blocks['2,2']==='relay'")
    page.evaluate("select('ore1');tap(1,1);extract(1,1);select();save()")
    assert page.evaluate("g.loot.some(f=>f.type===1)")
    page.reload(); page.wait_for_function("t>0.04")
    page.wait_for_function("g.bag[1]>=31")
    # Production sur une station connectée et récupération du stock.
    page.evaluate("""() => {
      select('panel')
      Object.assign(g.blocks,{'0,3':'store','1,3':'panel','2,3':'mill','3,3':'drill'})
      g.stock['0,3']=[2,1,0,0]
      produce()
      save()
    }""")
    page.reload(); page.wait_for_function("t>0.04")
    assert page.evaluate("g.stock['0,3'][3]===1")
    page.evaluate("tap(0,3)")
    page.get_by_text("Charger la soute").tap()
    assert page.evaluate("g.bag[3]===1")
    page.evaluate("g.x=6;g.y=-6;tap(8,-8);tap(8,-8)")
    page.wait_for_function("g.bag[3]===2")
    assert page.evaluate("g.discovered===1")
    page.tap('#craft')
    page.locator('dialog button').filter(has_text='Hangar').tap()
    page.evaluate("scatter(g.x+12,g.y,3);save()")
    page.reload(); page.wait_for_function("t>0.04")
    page.wait_for_function("g.bag[3]===1 && g.drones.length===2")
    page.tap('#craft')
    page.get_by_text('Réorganiser les modules').tap()
    page.get_by_text('Ailerons · Hangar').tap()
    page.get_by_text('Nez · Libre').tap()
    page.reload()
    assert page.evaluate("g.mounts[0]==='hangar'")
    page.evaluate("travel(2);travel(1)")
    assert page.evaluate("!wreck(8,-8)&&g.hangar&&g.bag[3]===1")
    page.tap('#craft')
    page.get_by_text('Châssis libre',exact=False).first.tap()
    page.locator('#chassis button').nth(7).tap()
    assert page.evaluate('g.parts[7]==="plate"')
    page.get_by_text('Reprendre',exact=True).tap()
    page.evaluate('g.inertial=true;g.vx=1;g.vy=0;advanceShip(.1,false)')
    assert page.evaluate('g.x>0')
    page.tap('#mine')
    page.evaluate('landing()')
    assert page.evaluate('g.berthed==="0,2"')
    # Ancienne partie sans alliage ni terrain nouvelle génération.
    page.evaluate("""stale=true;localStorage.setItem(key,JSON.stringify({
      seed:74,x:0,y:0,power:90,stage:1,bag:[2,3,1],
      gone:{'5,0':1},blocks:{'0,2':'base','1,3':'relay'}
    }))""")
    page.reload(); page.wait_for_function("t>0.04")
    assert page.evaluate("!g.terrain && g.bag[3]===0 && rock(5,0)===-1 && g.blocks['1,3']==='relay'")
    for width,height in [(320,640),(812,390),(390,812)]:
        page.set_viewport_size(dict(width=width,height=height))
        page.wait_for_timeout(120)
        assert page.evaluate("document.querySelector('#info').getBoundingClientRect().right<=innerWidth")
    page.goto('http://127.0.0.1:8123/labs/sillage/dominion.html')
    page.wait_for_selector('#sectors button')
    page.wait_for_timeout(500)
    page.touchscreen.tap(193,409)
    page.wait_for_function("document.querySelector('#status').innerText.includes('9 PV')")
    page.get_by_text('Arsenal',exact=True).tap()
    assert page.locator('#parts button').count()==2
    page.locator('#yard button').last.tap()
    page.get_by_text('Coupe',exact=True).tap()
    page.get_by_text('Salve',exact=True).tap()
    page.locator('#sectors button').first.tap()
    page.get_by_text('Cibler',exact=True).tap()
    page.wait_for_function("document.querySelector('#hint').innerText.includes('Suivi actif')")
    page.set_viewport_size(dict(width=812,height=390))
    page.wait_for_timeout(500)
    page.set_viewport_size(dict(width=360,height=740))
    page.wait_for_timeout(500)
    assert page.evaluate('innerWidth===360')
    assert not errors, errors
    browser.close()
