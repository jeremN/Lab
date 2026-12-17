"""World, independent saves, time controls and touch navigation."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    t=browser.new_page(viewport={'width':1366,'height':900},has_touch=True)
    errors=[]
    t.on('pageerror',lambda e: errors.append(str(e)))
    t.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    t.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url.removeprefix('http://localhost/').split('?')[0]))
    t.goto('http://localhost/labs/emergence/monde.html?continent')
    t.wait_for_timeout(950)
    assert t.inner_text('#season'),errors
    t.screenshot(path='/tmp/civ3.png')
    t.tap('#nation')
    t.select_option('#town',index=1)
    t.select_option('#pact',index=1)
    t.tap('#hundred')
    t.wait_for_function("document.querySelector('#season').textContent.endsWith('G100')")
    assert 'Confiance' in t.inner_text('#local')
    t.reload()
    assert t.evaluate("JSON.parse(localStorage['emergence-continent-3']).links[0].policy===3")
    assert not errors,errors
    t.goto('http://localhost/labs/sillage/tactique.html#orbite')
    t.wait_for_selector('#start:enabled')
    t.tap('#start')
    t.tap('#form')
    t.tap('#launch12')
    t.select_option('#build12','battery')
    t.wait_for_timeout(950)
    t.screenshot(path='/tmp/orbit12.png')
    t.tap('#plus12')
    t.tap('#free12')
    t.set_viewport_size({'width':390,'height':844})
    t.tap('#multi')
    t.screenshot(path='/tmp/mobile12.png')
    assert not errors,errors
    t.goto('http://localhost/labs/havres/index.html#large',timeout=90000)
    t.wait_for_timeout(1300)
    assert not errors,errors
    assert t.evaluate("!!voxel&&trip.ports.length===13")
    t.screenshot(path='/tmp/harbor5.png')
    t.tap('#quay')
    t.tap('#barter')
    t.tap('#back')
    t.tap('#ashore')
    assert t.evaluate('!!ashore'),errors
    t.keyboard.down('ArrowUp')
    t.wait_for_function('trip.log.visits.length===1',timeout=25000)
    t.keyboard.up('ArrowUp')
    t.screenshot(path='/tmp/walk5.png')
    t.reload()
    t.wait_for_timeout(500)
    assert t.evaluate("!ashore&&trip.log.lot===10&&trip.log.visits.length===1&&p.y>210")
    t.set_viewport_size({'width':1150,'height':750})
    t.evaluate("""()=>{
        for(const [kind,x,y] of [[0,2445,183],[1,2460,165],[3,2465,146]]){
            document.querySelectorAll('#yard button')[kind].click()
            fleet.place([x,y])
        }
        Object.assign(p,{x:2468,y:194})
    }""")
    assert t.evaluate('trip.log.docks.length===3')
    t.tap('#quay')
    assert 'Port franc' in t.inner_text('#marketInfo'),t.inner_text('#marketInfo')
    t.tap('#barter')
    assert t.evaluate("trip.log.lot===-1")
    t.eval_on_selector('#tempest',"b=>b.closest('details').open=true")
    t.tap('#tempest')
    t.wait_for_timeout(1800)
    t.screenshot(path='/tmp/sea5.png')
    assert not errors,errors
    browser.close()
