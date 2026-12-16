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
    E("tick(1000);document.querySelector('#ledger').click();document.querySelector('#nextDay').click()")
    assert E("key==='faubourgs-v1'&&borough.book().day===2&&borough.book().heads>0")
    E("""document.querySelector('#works button').click()
        action={p:{x:1,z:1},before:copy()};apply({x:1,z:1},true);action=null
        for(const [i,kind] of ['Cathédrale','Pagode','Aqueduc','Débarcadère','Abbaye'].entries())
           state.items.push({kind,x:i*4-8,z:9,w:.92,a:0})
        rebuild();tick(1200);save()""")
    assert E("readVillage({format:'clairiere-2',village:JSON.parse(copy())}).borough.wood===borough.book().wood")
    E("document.querySelector('#frontLocal').checked=true;state.weather=3;for(let i=0;i<30;i++)animate(2+i*.1);tick(5200)")
    assert E('valley.pack.some(a=>a>0)')
    t.screenshot(path='/tmp/faub.png',style='header,footer,#ledger,#arrival,#handles{visibility:hidden!important}')
    t.reload();E("district.ready");assert E("borough.book().day===2")
    E("borough.book().wood=0;choose('Jardin');kind='Halle';action={};apply({x:1,z:1})")
    assert E('action===null')
    assert not errors,errors
    print('Faubourgs OK')
    browser.close()
