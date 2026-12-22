"""Visite au doigt, déplacement, sortie et reprise."""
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
      state.h.fill(.62);state.time=10;state.weather=0;state.season=1;state.cycle=false
      state.items=[{kind:'Maison',x:0,z:0,w:4,d:3.7,a:.2,h:2.55,frame:true,roof:0,style:'Vallon'}]
      terrain();rebuild();rebuild();save();choose('Ajuster');selected=0;settings()
    }""")
    t.tap('.workshop button:nth-child(3)')
    t.get_by_text('Visiter',exact=True).tap()
    t.wait_for_selector('#arrival',state='detached')
    E("tick(1400)")
    assert E("walking&&!!hearth.current")
    t.screenshot(path='/tmp/foyer60.png')
    start=E('[walkX,walkZ]')
    session=t.context.new_cdp_session(t)
    b=t.locator('[data-step=ArrowUp]').bounding_box()
    session.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=b['x']+16,y=b['y']+16)]))
    E('stepCamera(.42)')
    session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
    assert E('walkZ')<start[1]-.5
    t.tap('#roomDoor')
    assert E('!hearth.current&&walking')
    t.keyboard.down('ArrowUp')
    E("for(let i=0;i<16;i++)stepCamera(.05)")
    t.keyboard.up('ArrowUp')
    assert E("!footprintAt(volumes[0],walkX,walkZ,.15)")
    outside=E('[walkX,walkZ,heading]')
    t.tap('#roomDoor')
    assert E('!!hearth.current')
    t.set_viewport_size(dict(width=1120,height=740))
    t.wait_for_timeout(450)
    E("state.time=18;view();tick(1900)")
    t.screenshot(path='/tmp/salon60.png')
    t.tap('#roomDoor')
    assert E('[walkX,walkZ,heading]')==outside
    t.tap('#roomDoor')
    t.keyboard.press('Escape')
    assert E('!walking&&!hearth.current')
    t.reload()
    assert E('!walking && state.items[0].a===.2 && !hearth.current')
    t.goto(url+'labs/faubourgs/index.html?gpu=0')
    E('tick(1000)')
    assert E('venelles.doors.length>0')
    E('hearth.enter(venelles.doors[0]);tick(1400)')
    assert E('walking&&!!hearth.current')
    t.tap('#roomDoor')
    assert E('walking&&!hearth.current')
    assert not errors,errors
    browser.close()
