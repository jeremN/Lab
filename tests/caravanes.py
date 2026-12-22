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
    t.click('#province summary')
    t.check('#caravans')
    before=E('borough.book().coins')
    t.get_by_text('Commander une fois',exact=True).click()
    assert E('borough.book().coins+borough.book().cargo[1].paid')==before
    t.click('#nextDay')
    t.click('#nextDay')
    done=E('borough.book().cargo[1].done')
    assert 0<done<1
    t.get_by_text('Voir le chariot',exact=True).first.click()
    E('tick(2000)')
    t.screenshot(path='/tmp/chariot36.png')
    t.wait_for_timeout(600)
    t.set_viewport_size(dict(width=390,height=844))
    t.reload()
    E('district.ready')
    assert E('borough.book().cargo[1].done')==done
    assert E("readVillage({format:'clairiere-2',village:JSON.parse(copy())}).borough.cargo[1].qty===5")
    E("tick(2100);document.querySelector('#ledger').click()")
    t.tap('#province summary')
    assert t.is_checked('#caravans')
    t.locator('#estates .domainRow').nth(1).evaluate("e=>e.scrollIntoView({block:'center'})")
    t.screenshot(path='/tmp/commande36.png')
    t.uncheck('#caravans')
    for _ in range(5):
        if E('!borough.book().cargo[1]'):break
        t.tap('#nextDay')
    assert E("!borough.book().cargo[1]&&borough.book().news.includes('Lorme')")
    assert not errors,errors
    browser.close()
