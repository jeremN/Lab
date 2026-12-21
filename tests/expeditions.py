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
    t.set_viewport_size(dict(width=390,height=844))
    t.set_default_timeout(14500)
    t.goto(url+'labs/emergence/monde.html?continent&reprise')
    t.tap('#globe')
    t.tap('#planet [data-next]')
    assert 'G1' in t.inner_text('#planet [data-next]')
    assert t.locator('#worldCity option').count()>30
    t.select_option('#worldCity',index=2)
    assert 'récoltés' in t.inner_text('#production')
    t.tap('#pages button:text-is("Val")')
    t.check('#worldTrade')
    t.screenshot(path='/tmp/peuples.png')
    t.select_option('#planet select:first-of-type',index=2)
    t.screenshot(path='/tmp/planet.png')
    t.tap('#planet form button')
    t.tap('#step')
    t.wait_for_function("JSON.parse(localStorage['emergence-reprise-31']).globe.rain.length===4608")
    t.goto(url+'labs/havres/index.html#escadre')
    t.wait_for_timeout(600)
    assert not errors,errors
    assert t.evaluate("!!voxel&&fleet.ships.length===11&&fleet.ships.filter(o=>o.ally).length===5")
    t.select_option('#lineOrder',index=1)
    t.tap('#harpoon')
    t.screenshot(path='/tmp/battleline.png')
    t.evaluate("fleet.ships.filter(o=>!o.ally).forEach(o=>o.hp=0);simulate(.04)")
    t.wait_for_selector('#afterLine[open]')
    assert 'Victoire' in t.inner_text('#resultLine')
    t.evaluate('save()')
    assert not t.evaluate("localStorage['havres-ocean-5']")
    t.tap('#returnLine')
    t.wait_for_function("typeof lineBattle!=='undefined'&&!lineBattle")
    t.tap('#quay')
    port=int(t.input_value('#objective'))
    balance=t.evaluate("coin")
    t.evaluate('window.sceneBefore=voxel')
    t.tap('#dispatch')
    t.wait_for_function("typeof campaign!=='undefined'&&!!campaign")
    assert t.evaluate('window.sceneBefore===voxel && fleet.ships.length===11 && rig===campaign.rig')
    t.reload()
    t.wait_for_function("typeof campaign!=='undefined'&&!!campaign")
    t.wait_for_timeout(600)
    assert t.evaluate("fleet.objective.x===trip.ports[campaign.sortie][0] && trip.log.seed===campaign.seed && fleet.guns.length>0")
    t.screenshot(path='/tmp/siegeport.png')
    t.evaluate("fleet.ships.filter(o=>!o.ally).forEach(o=>o.hp=0);simulate(.04)")
    assert t.evaluate("fleet.battle.target.fort && !$('afterLine').open")
    t.evaluate('''window.sceneBefore=voxel
      fleet.buildings[0].hp=0
      fleet.guns.forEach(o=>o.hp=0)
      Object.assign(p,{x:fleet.objective.x,y:fleet.objective.y+48,v:0})
      simulate(.04)''')
    assert not t.evaluate("$('afterLine').open")
    t.tap('#landParty')
    t.evaluate("for(let i=0;i<50;i++)simulate(.08)")
    t.wait_for_timeout(900)
    t.screenshot(path='/tmp/landing.png')
    t.evaluate("for(let i=0;i<45;i++)simulate(.08)")
    t.wait_for_selector('#afterLine[open]')
    assert t.evaluate("JSON.parse(localStorage['havres-ocean-5']).sortie===null")
    t.tap('#returnLine')
    t.wait_for_function("typeof lineBattle!=='undefined'&&!lineBattle")
    assert t.evaluate(f"trip.log.owners[{port}]===trip.log.banner&&coin==={balance}+15+{port}&&trip.log.wins===1")
    assert t.evaluate('window.sceneBefore===voxel && trip.log.repairs['+str(port)+'].damage.includes(1)')
    t.reload()
    t.wait_for_function('typeof trip!=="undefined"&&!!trip.log.repairs['+str(port)+']')
    t.tap('#quay')
    assert 'Reconstruction' in t.inner_text('#rebuilding')
    t.tap('#back')
    t.evaluate("Object.assign(p,{x:2400,y:300,v:0});simulate(.04)")
    t.tap('#approach')
    assert t.input_value('#objective')=='10'
    t.tap('#dispatch')
    assert t.evaluate("campaign.sortie===10 && Math.hypot(p.x-2400,p.y-300)<6")
    t.tap('#quay')
    t.tap('#returnLine')
    assert t.evaluate('!lineBattle && fleet===cruising && !campaign')
    assert not errors,errors
    print('OK')
    browser.close()
