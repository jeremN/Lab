"""Allées de Clairière Next · tracé, ajustement et reprise."""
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
      state.items=[{kind:'Maison',x:-2,z:-3,w:3,d:2.6,a:0,h:2.3,frame:true,roof:0,style:'Vallon'},
        {kind:'Pavés',w:1.28,points:[[-6,0],[6,0]]}]
      terrain();rebuild();choose('Tracer');yaw=0;pitch=.85;zoom=9;cx=cz=0;view();tick(1200)
    }""")
    def select(label,value):
        t.select_option('select[aria-label="'+label+'"]',label=value)
    select('Outil','Pavés')
    select('Pavage','Brique')
    select('Bordure','Lavande')
    session=t.context.new_cdp_session(t)
    for i in range(10):
        session.send('Input.dispatchTouchEvent',dict(type='touchStart' if not i else 'touchMove',touchPoints=[dict(x=214+2*i,y=295+32*i)]))
    session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
    assert E("state.items.at(-1).border===1&&state.items.at(-1).stonework===1&&state.items.length===3")
    E("choose('Ajuster');selected=1;settings()")
    select('Pavage','Ardoise')
    select('Bordure','Rosiers')
    assert E('rebuild();reuse.reused>0 && venelles.doors.length>0 && !venelles.free(-1.25,-.93)')
    E("tick(1400);save()")
    t.screenshot(path='/tmp/allee56.png')
    assert E("readVillage({format:'clairiere-2',village:JSON.parse(copy())}).items[1].border===2")
    t.tap('#undo')
    assert E('!state.items[1].border')
    t.tap('#redo')
    E('save()')
    t.reload()
    assert E('state.items[1].border===2')
    t.set_viewport_size(dict(width=1120,height=740))
    t.wait_for_timeout(500)
    E("tick(1800);choose('Vue');yaw=.61;pitch=.71;zoom=7;cx=cz=0;view();tick(2300)")
    t.wait_for_selector('#arrival',state='detached')
    E("view();tick(2700)")
    t.screenshot(path='/tmp/jardin56.png')
    assert not errors,errors
    browser.close()
