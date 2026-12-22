"""Pignons de Clairière Next · édition, historique et reprise."""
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
    t.set_default_timeout(12000)
    t.set_viewport_size({'width':390,'height':844})
    t.goto(url+'labs/clairiere-next/index.html?gpu=0')
    E("""()=>{
      tick(1000)
      state.h.fill(.62);state.time=10;state.weather=0;state.season=1
      state.items=[-3.1,3.1,0].map((x,i)=>({x:x-4,z:-2,a:0,w:3,d:3,h:2.56,kind:'Maison',style:'Vallon',roof:0,frame:true,bow:i*.1,age:.31}))
      rebuild();choose('Ajuster');selected=1;settings()
      yaw=1.31;pitch=.38;zoom=6.9;cx=-.36;cz=-2;view();tick(1200)
    }""")
    assert E('volumes[2].seams?.length===2')
    t.tap('.workshop button:nth-child(3)')
    t.get_by_text('Pignon · Régional',exact=True).tap()
    t.get_by_text('Pignon · Ferme',exact=True).tap()
    E('tick(1500);save()')
    t.screenshot(path='/tmp/pignon55.png')
    assert E("readVillage({format:'clairiere-2',village:JSON.parse(copy())}).items[1].truss===2")
    t.tap('#undo')
    assert E('state.items[1].truss===1')
    t.tap('#redo')
    E('save()')
    t.reload()
    assert E('state.items[1].truss===2')
    t.set_viewport_size(dict(width=1120,height=740))
    E("tick(1800);choose('Vue');yaw=.84;pitch=.46;zoom=8;cx=-3;cz=-2;view();tick(2100)")
    t.wait_for_timeout(550)
    E('view();tick(2500)')
    t.screenshot(path='/tmp/toits55.png')
    assert not errors,errors
    browser.close()
