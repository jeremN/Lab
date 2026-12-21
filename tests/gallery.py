"""Hangar et dernière vague de Nacre en WebGL réel sous Chromium."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'

def serve(route):
    path = root / route.request.url.removeprefix(url).split('?')[0]
    if path.name == 'tactique.js':
        route.fulfill(content_type='application/javascript',
                      body=path.read_text()+'\nwindow.fleetTest=()=>g;')
    elif path.is_file():
        route.fulfill(path=path)
    else:
        route.fulfill(status=404)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),
            args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width':390,'height':844},has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type=='error' else None)
    page.context.route(url+'**',serve)
    page.goto(url+'labs/sillage/index.html')
    page.tap('#hangars')
    page.tap('#gallery')
    page.wait_for_selector('#dock:visible')
    page.wait_for_selector('#dock[data-model=blender]')
    assert page.inner_text('#callsign') == 'Rempart Mk III'
    assert page.get_attribute('#spin','aria-pressed') == 'true'
    page.mouse.move(110,410)
    page.mouse.down()
    page.mouse.move(260,380)
    page.mouse.up()
    assert page.get_attribute('#spin','aria-pressed') == 'false'
    page.tap('#toolsToggle')
    page.wait_for_selector('#dock[data-atlas="rempart-1024"]')
    page.tap('#salute')
    page.wait_for_selector('#dock[data-batteries=active]')
    page.wait_for_selector('#dock[data-batteries=rest]')
    page.tap('#inspectTech')
    page.tap('#explode')
    page.tap('#exitTech')
    page.select_option('#previewKind','dread')
    page.wait_for_selector('#dock[data-hull=dread][data-model=blender]')
    page.wait_for_function("document.querySelector('#callsign').textContent==='Zénith'")
    page.wait_for_selector('#dock[data-atlas="zenith-1024"]')
    page.tap('#salute')
    page.wait_for_selector('#dock[data-batteries=active]')
    page.select_option('#previewKind','hive')
    page.wait_for_function("document.querySelector('#callsign').textContent==='Chrysalide'")
    assert not page.is_visible('#deploy')
    page.wait_for_selector('#dock[data-atlas="chrysalide-1024"]')
    page.evaluate("""() => {
      const dock=document.querySelector('#dock')
      new MutationObserver(()=>{if(dock.dataset.larvae==='3')window.sawBrood=true})
        .observe(dock,{attributes:true,attributeFilter:['data-larvae']})
    }""")
    page.tap('#salute')
    page.wait_for_selector('#dock[data-batteries=active]')
    page.wait_for_function('window.sawBrood')
    page.wait_for_selector('#dock[data-batteries=rest]')
    assert page.get_attribute('#dock','data-larvae')=='0'
    page.tap('#heal')
    page.wait_for_function("document.querySelector('#wear').value>0")
    page.wait_for_function("document.querySelector('#wear').value==='0'")
    page.select_option('#previewKind','hangarship')
    page.wait_for_selector('#dock[data-relief="alveole-1024"]')
    assert page.inner_text('#salute')=='Ouvrir les hangars'
    page.tap('#salute')
    page.wait_for_selector('#dock[data-batteries=active]')
    page.select_option('#previewKind','halo')
    page.wait_for_selector('#dock[data-relief="halo-1024"]')
    assert not page.is_visible('#deploy')
    assert not page.is_visible('#heal')
    page.tap('#back')
    assert page.input_value('#hull') == 'frigate'
    assert not errors,errors
    page.goto(url+'labs/sillage/tactique.html#orbite')
    page.tap('#start')
    page.select_option('#support15','scan')
    page.wait_for_function('fleetTest().wing.scanUntil>0')
    page.tap('#fire')
    page.wait_for_function('fleetTest().wing.ammo===2')
    page.wait_for_function("!document.querySelector('#support15').options[2].disabled")
    page.select_option('#support15','supply')
    page.wait_for_function('fleetTest().wing.scrap===4')
    page.screenshot(path='/tmp/nacre15.png')
    # Advance wave timers without waiting for the entire battle on SwiftShader.
    page.evaluate("""() => {
      const g=fleetTest()
      g.time=14;g.wing.update()
      g.time=29;g.wing.update()
      g.time=31;g.wing.update()
      g.p.armor[0]=0
    }""")
    page.wait_for_function("fleetTest().time>31.08")
    assert page.evaluate('fleetTest().ships.filter(q=>q.larva).length') == 3
    assert not errors,errors
    print('Galerie et essaim OK')
    browser.close()
