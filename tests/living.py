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
    t.goto(url+'labs/estran-next/index.html?gpu=0')
    E("""$('#beaches').click();$('#custom').click();$('#shape').value='falls';$('#soil').value='gravel';$('#shape').onchange();$('#createBoard').click();const now=performance.now();tick(now+200);tick(now+400);tick(now+600)""")
    assert E('sea.sources.length===1 && sea.depth[sea.sources[0].i]>.05 && heights.every(Number.isFinite) && sea.compaction.some(x=>x>.3)'),errors
    assert not errors,errors
    t.screenshot(path='/tmp/terraces.png')
    t.goto(url+'labs/clairiere-next/index.html?gpu=0')
    t.wait_for_function("!document.querySelector('#generate').disabled",polling=60)
    E("""state.items.push({kind:'Chemin',w:1,points:[[-7,-4],[-6,0],[-6,5]]});rebuild();$('#patina').click();walk(true);$('#ramble').click();tick(1300);tick(1500)""")
    assert E("walking && $('#ramble').getAttribute('aria-pressed')==='true' && Number.isFinite(walkX)"),errors
    assert not errors,errors
    print('Estran et Clairière OK',flush=True)
    t.goto(url+'labs/faubourgs/index.html?gpu=0')
    E("district.ready")
    E("$('#settlers').click();tick(1200)")
    assert E("borough.book().heads===3")
    E("borough.advance();tick(1700)")
    assert E("readVillage({format:'clairiere-2',village:JSON.parse(copy())}).borough.stores.length===3")
    assert not errors,errors
    print('Faubourgs OK',flush=True)
    t.goto(url+'labs/havres/index.html')
    E("[p.x,p.y]=home;document.querySelector('#chart').click();document.querySelector('#charters button').click()")
    assert E('trip.log.mail===0')
    E('[p.x,p.y]=trip.ports[3];trip.step(.05);save()')
    t.reload()
    assert E('trip.log.fame[0]===1&&trip.log.mail===-1&&fleet.ships.length===26')
    assert not errors,errors
    E("document.getElementById('keepPhoto').click()")
    t.wait_for_function("document.getElementById('keepPhoto').textContent.includes('✓')",polling=80)
    t.goto(url+"index.html")
    t.tap("#openPhotos")
    t.wait_for_selector("#localPhotos img")
    assert t.locator("#localPhotos img").first.get_attribute("alt")=="Havres"
    print('Havres OK',flush=True)
    t.wait_for_timeout(450)
    browser.close()
