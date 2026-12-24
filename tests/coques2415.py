"""Exercise articulated rigs with touch and keyboard at production URLs."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
def local(route):
    path=root/route.request.url.split(url)[1].split('?')[0]
    if path.is_file():route.fulfill(path=path)
    else:route.fulfill(status=404)

rigs={'dard':'dard','cabestan':'hauler','etau':'salvager','basalte':'miner','elingue':'fork','spectre':'lab','prisme':'survey','fleche':'courier','essaim':'carrier','soute':'cistern','nourrice':'tender','noria':'supply','foudre':'destroyer','citadelle':'flagship','epervier':'corvette','vigie':'frigate','vigie-a':'vigie-a','vigie-c':'vigie-c','atlas':'tanker'}
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    for mobile in (True,False):
        screen='phone' if mobile else 'desktop'
        p=browser.new_page(viewport=dict(width=390,height=844) if mobile else dict(width=1320,height=880),
                           is_mobile=mobile,has_touch=mobile,reduced_motion='reduce')
        p.route(url+'**',local)
        p.set_default_timeout(120000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('console',lambda m:errors.append(m.text[:340]) if 'Shader Error' in m.text else None)
        click=p.tap if mobile else p.click
        for ship in sys.argv[1:] or rigs:
            kind=rigs[ship]
            p.goto(url+'labs/sillage/index.html#'+('tanker' if ship=='atlas' else ship))
            p.wait_for_selector(f'#dock[data-model="blender"][data-hull="{kind}"][data-relief^="{ship}"][data-grip="0"]')
            for link,path in [('sketch',f'concepts/{ship}.png'),('elevations',f'planches/{ship}.webp')]:
                assert p.locator('#'+link).get_attribute('href')==path
                assert p.locator('#'+link).is_visible()
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert not p.locator("dialog[open]").count(), "Dialogue devant le hangar"
            click('#toolsToggle')
            grip=p.locator('#grip')
            assert grip.is_visible()
            click('#deploy')
            p.wait_for_selector('#deploy[data-position="open"]')
            click('#deploy')
            p.wait_for_selector('#deploy[data-position="closed"]')
            if mobile:grip.tap()
            else:grip.press('End')
            p.wait_for_function("Number(document.querySelector('#dock').dataset.grip)>30")
            grip.press('End')
            p.wait_for_selector('#dock[data-grip="100"]')
            click('#toolsToggle')
            p.screenshot(path='/tmp/'+ship+'-'+screen+'42.png')
            click('#toolsToggle')
            grip.press('Home')
            p.wait_for_selector('#dock[data-grip="0"]')
            click('#salute')
            p.wait_for_selector('#dock[data-batteries="active"]')
            if kind=='carrier':
                p.wait_for_function("document.querySelector('#dock').dataset.drones==='6'")
            p.wait_for_selector('#dock[data-batteries="rest"][data-grip="0"]')
            click('#toolsToggle')
            if ship.startswith('vigie'):
                click('#back')
                assert p.evaluate("localStorage.getItem('sillage-vigie')")==kind
                assert p.locator('#hull').input_value()=='frigate'
                p.evaluate("document.getElementById('cinema').click()")
                p.wait_for_selector(f'#dock[data-hull="{kind}"][data-model="blender"]')
            assert not errors,errors
            print(screen,ship,'OK',flush=True)
        p.close()
    browser.close()
