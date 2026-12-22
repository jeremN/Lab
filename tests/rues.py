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
    t.check('#streets')
    t.click('#nextDay')
    print(E("document.querySelector('#streetReport').textContent"),flush=True)
    assert E("state.items.some(o=>o.frontage&&o.stage===1)")
    t.click('#nextDay')
    assert E("state.items.some(o=>o.frontage&&o.stage===2)")
    t.click('#streetView')
    E("tick(2000)")
    assert E("cx===state.items.find(o=>o.frontage).x")
    t.screenshot(path='/tmp/rues34.png')
    t.set_viewport_size(dict(width=390,height=844))
    t.reload()
    E('district.ready')
    assert E("borough.book().streets&&state.items.some(o=>o.frontage&&o.stage===2)")
    E("tick(2500);document.querySelector('#ledger').click()")
    assert t.is_checked('#streets')
    t.tap('#nextDay')
    assert E("state.items.some(o=>o.frontage&&o.kind==='Maison')")
    assert E("readVillage({format:'clairiere-2',village:JSON.parse(copy())}).items.some(o=>o.frontage)")
    t.locator('#streets').evaluate("e=>e.scrollIntoView({block:'center'})")
    t.screenshot(path='/tmp/conseil34.png')
    t.tap('#streetView')
    E("tick(3700)")
    t.screenshot(path='/tmp/bourg34.png')
    E("document.querySelector('#undo').click()")
    assert E("state.items.some(o=>o.frontage&&o.stage===2)")
    assert not errors,errors
    browser.close()
