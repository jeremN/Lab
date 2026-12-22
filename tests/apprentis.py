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
    t.add_init_script("""window.requestAnimationFrame=f=>{if(f.name==='frame')window.tick=f;else setTimeout(()=>f(performance.now()),20)}""")
    E=t.evaluate
    t.on('pageerror',lambda e: print(e.stack[:500],flush=True))
    t.goto(url+'labs/faubourgs/index.html?gpu=0')
    E("district.ready")
    E("tick(1000);document.querySelector('#marketScene').click();tick(1200)")
    assert E("!readVillage({format:'clairiere-2',village:JSON.parse(copy())}).borough.streets")
    E("document.querySelector('#ledger').click()")
    t.click('#nextDay')
    home="state.items.find(o=>o.kind==='Maison')"
    fold='#households details:first-of-type'
    t.click(fold+' summary')
    before=E('borough.book().coins')
    t.click(fold+' button:first-of-type')
    assert E('borough.book().coins')==before-2
    assert E(home+'.lesson.progress')==0
    t.click('#nextDay')
    assert E(home+'.lesson.progress')==1
    t.select_option('#households select >> nth=0',value='Bois')
    t.click('#nextDay')
    assert E(home+'.lesson.progress')==1
    t.select_option('#households select >> nth=0',value='Transport')
    t.click('#nextDay')
    assert E(home+'.lesson.progress')==2
    t.click('#council .close')
    E("tick(2100)")
    t.wait_for_timeout(600)
    t.set_viewport_size(dict(width=390,height=844))
    t.reload()
    E('district.ready')
    assert E(home+'.lesson.progress')==2
    E("tick(2500);document.querySelector('#ledger').click()")
    t.tap(fold+' summary')
    for _ in range(2): t.tap('#nextDay')
    assert E(home+'.lesson.progress')==4
    assert E("readVillage({format:'clairiere-2',village:JSON.parse(copy())}).items.find(o=>o.lesson).lesson.work==='Transport'")
    assert t.locator(fold).evaluate('e=>e.open&&e.scrollWidth<=e.clientWidth+1')
    t.locator(fold).evaluate("e=>e.scrollIntoView({block:'center'})")
    t.screenshot(path='/tmp/famille35.png')
    t.tap(fold+' button:last-child')
    E('tick(4800)')
    t.screenshot(path='/tmp/enseigne35.png')
    t.set_viewport_size(dict(width=1100,height=750))
    E('view();tick(6300)')
    t.screenshot(path='/tmp/metier35.png')
    assert not errors,errors
    browser.close()
