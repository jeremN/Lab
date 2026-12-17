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
    t.goto(url+'labs/havres/index.html')
    t.wait_for_timeout(600)
    t.screenshot(path='/tmp/havres.png',style='header,footer,#view,#ledger,#arrival,#handles{visibility:hidden!important}')
    t.set_viewport_size({'width':390,'height':844})
    t.wait_for_timeout(500)
    t.screenshot(path='/tmp/havres-m.png')
    assert t.evaluate('!!voxel')
    t.tap('#plus')
    t.tap('canvas',position={'x':300,'y':400})
    assert t.evaluate('goal[0]>p.x && goal[1]<p.y')
    t.tap('#minus')
    t.tap('#sail')
    assert t.evaluate('!full')
    t.evaluate("goal=[210,176];for(let i=0;i<130;i++)simulate(.04)")
    assert t.evaluate('p.load>0'),t.evaluate('({p,goal,helm,t,crate:crates[0]})')
    t.evaluate("goal=home;for(let i=0;i<300&&p.load;i++)simulate(.04)")
    assert t.evaluate('coin>0'),t.evaluate('({p,goal,helm,t,grounded})')
    t.tap('#quay')
    for rig in ['sloop','brig','galleon']:
        t.select_option('#boat',rig)
        assert t.evaluate('rig')==rig
    t.uncheck('#autoTrim')
    t.tap('#back')
    t.evaluate("document.getElementById('trim').value=45;for(let i=0;i<60;i++)simulate(.04)")
    assert t.evaluate('Math.abs(trim-Math.PI/4)<.01')
    t.screenshot(path='/tmp/galleon.png')
    t.reload()
    assert t.evaluate("rig==='galleon'")
    t.tap('#chart')
    assert t.locator('#routes button').count()==8
    assert t.evaluate("document.getElementById('atlas').scrollWidth<=document.getElementById('atlas').clientWidth")
    t.tap('#resume')
    seed=t.evaluate('trip.log.seed')
    t.evaluate('''coin=24;goal=null;p.v=0
        function dock(i){[p.x,p.y]=trip.ports[i];simulate(.04)}
        dock(1);document.querySelector('#chart').click()
        for(const i of [1,3,6,7])document.querySelectorAll('#routes button')[i].click()
        document.querySelector('#resume').click();dock(1);dock(0);save()''')
    assert t.evaluate('trip.log.cargo===2&&p.load===3&&trip.log.crew===3')
    t.reload()
    assert t.evaluate('trip.log.seed')==seed
    assert t.evaluate('trip.log.cargo===2&&p.load===3')
    assert t.evaluate('''()=>{const before=coin;[p.x,p.y]=trade;simulate(.04);return !p.load&&coin-before===31}''')
    assert t.evaluate('''()=>{const o=fleet.ships[2];p.x=o.x;p.y=o.y;p.load=2;fleet.step(.01);return p.load===2}''')
    t.tap('#quay');t.check('#raids');t.tap('#back')
    t.wait_for_selector('#battle:visible')
    t.tap('#salvo')
    t.screenshot(path='/tmp/battle15.png')
    t.evaluate('''for(let i=0;i<8&&fleet.battle.target;i++){
        t+=2.3;fleet.battle.update();document.querySelector('#salvo').click()
    }''')
    assert t.evaluate('trip.log.wins===1&&!fleet.battle.target&&p.load===2')
    t.evaluate('''trip.log.truce=0;p.x=fleet.ships[3].x;p.y=fleet.ships[3].y
        for(let i=0;i<9;i++){t+=5;fleet.battle.update()}''')
    assert t.evaluate('p.load===1&&trip.log.truce>t')
    t.tap('#chart')
    t.screenshot(path='/tmp/chart15.png')
    t.tap('#resume')
    assert t.evaluate('''()=>{const before=coin;[p.x,p.y]=trip.ports[5];simulate(.01)
        return coin===before+12&&!p.load&&W===2160&&H===800}''')
    t.evaluate("document.querySelector('#yard button').click();fleet.place([95,200]);save()")
    t.reload()
    assert t.evaluate('trip.log.raids&&trip.log.wins===1&&trip.log.docks.length===1&&p.x>1000&&p.y>600')
    t.goto('about:blank')
    t.goto(url+'labs/havres/index.html#large')
    t.wait_for_selector('#ashore:visible')
    # A passing ship must not turn back toward an expired waypoint.
    assert t.evaluate('''()=>{
        const before={...p}
        p.a=0;p.v=32;goal=[p.x+4,p.y]
        for(let i=0;i<60;i++)simulate(.04)
        const ok=!goal&&p.a===0&&p.x>before.x+5
        Object.assign(p,before)
        return ok
    }''')
    cdp=t.context.new_cdp_session(t)
    for end in ['touchEnd','touchCancel']:
        cdp.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=200,y=410)]))
        cdp.send('Input.dispatchTouchEvent',dict(type='touchMove',touchPoints=[dict(x=330,y=420)]))
        t.wait_for_function('helm?.drag&&goal[0]>p.x')
        cdp.send('Input.dispatchTouchEvent',dict(type=end,touchPoints=[]))
        t.wait_for_function('!helm&&!goal')
        assert t.evaluate('''()=>{
            const angle=p.a
            for(let i=0;i<30;i++)simulate(.04)
            return p.a===angle
        }''')
    t.goto(url+'labs/sillage/index.html#atlas')
    t.wait_for_selector('#map[open]')
    assert t.locator('#starChart button').count()==14
    for sector,hull in [('binary','miner'),('pulsar','supply'),('belt','supply'),('nebula','miner'),('giant','miner')]:
        t.select_option('#zone',sector)
        t.select_option('#vessel',hull)
        t.select_option('#module','drive')
        t.check('#commerce')
        t.tap('#depart')
        t.wait_for_timeout(1600)
        t.screenshot(path='/tmp/'+sector+'.png')
        assert t.evaluate("JSON.parse(localStorage['sillage-space']).module==='drive'")
        assert not errors,errors
        if sector=='belt':
            t.tap('#score')
            t.wait_for_selector('#galaxy[open]')
            t.locator('#systemsMap button[data-sector=giant]').tap()
            assert t.evaluate("JSON.parse(localStorage['sillage-space']).course==='giant'")
            t.screenshot(path='/tmp/atlas31.png')
            t.tap('#returnFlight')
            t.wait_for_selector('#galaxy[open]',state='hidden')
        t.reload()
        t.wait_for_selector('#map[open]')
    assert not errors,errors
    print('Havres et Sillage OK')
    browser.close()
