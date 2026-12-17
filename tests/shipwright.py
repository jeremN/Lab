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
    t.goto(url+'labs/havres/index.html#passe')
    t.wait_for_timeout(650)
    assert t.evaluate("!!voxel"),errors
    t.evaluate("coin=18")
    t.tap('#quay')
    t.tap('#works summary')
    for key in ['plan','fabric','timber']:
        t.select_option('#'+key,index=2)
    t.tap('#assemble')
    t.reload()
    assert t.evaluate('trip.log.plan===2&&trip.log.fabric===2&&trip.log.timber===2&&coin===12')
    t.tap('#quay')
    t.tap('#works summary')
    t.tap('#tempest')
    t.evaluate("t+=7")
    t.wait_for_timeout(900)
    t.screenshot(path='/tmp/gale.png')
    t.evaluate("""const enemy=fleet.ships[2];p.x=enemy.x-20;p.y=enemy.y;p.a=Math.PI/2;trip.log.raids=true;fleet.battle.update()
        $('salvo').click();fleet.battle.update();$('board').click()""")
    assert t.evaluate('fleet.battle.boarding')
    t.evaluate('t+=2.1;fleet.battle.update()')
    assert t.evaluate('trip.log.wins===1&&!trip.log.wrecks.length')
    t.evaluate("""trip.log.truce=0;fleet.ships[2].away=0;fleet.battle.update()
        for(let i=0;i<4&&fleet.battle.target;i++){t+=1.65;fleet.battle.update();$('salvo').click()}""")
    assert t.evaluate('trip.log.wins===2&&trip.log.wrecks.length===1')
    t.screenshot(path='/tmp/sunken.png')
    t.evaluate("const wreck=trip.log.wrecks[0];p.x=wreck.x;p.y=wreck.y;t+=4;simulate(.01);save()")
    assert t.evaluate("!trip.log.wrecks.length")
    assert not errors,errors
    browser.close()
