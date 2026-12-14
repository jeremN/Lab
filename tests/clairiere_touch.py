"""Test des interactions tactiles de Clairière avec Playwright et Chromium."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
with TemporaryDirectory() as temp, sync_playwright() as p:
    b=p.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    t=b.new_page(is_mobile=True,has_touch=True,viewport={'width':390,'height':760})
    t.on('pageerror',lambda e: print(e,flush=True))
    t.on('console',lambda msg:print(msg.text[:600]) if msg.type=='error' else None)
    def serve(r):
        f=Path(__file__).resolve().parents[1]/Path(r.request.url.split('http://localhost/Lab/')[1].split('#')[0])
        if f.is_file():r.fulfill(path=f)
        else:r.fulfill(status=404)
    t.context.route('http://localhost/Lab/**',serve)
    errors=[]
    t.on('pageerror',lambda e: errors.append(str(e)))
    t.add_init_script('window.requestAnimationFrame=f=>{if(f.name==="frame")window.tick=f;else setTimeout(f,10)}')
    # Freeze the render loop for deterministic interaction checks.
    t.goto('http://localhost/Lab/labs/clairiere/index.html')
    E=t.evaluate
    t.set_default_timeout(10000)
    E('tick(1000)')
    E("readVillage({format:'clairiere-2',village:JSON.parse(copy())})")
    def click(id):t.tap('#'+id)
    def choose(name):t.tap('#tools button[title="'+name+'"]')
    def at(x,z,h=0):
        return E(f'()=>{{let v=new T.Vector3({x},height({x},{z})+{h},{z}).project(camera);return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]}}')
    session=t.context.new_cdp_session(t)
    def fingers(kind,*points):
        touches=[dict(x=x,y=y,id=i) for i,(x,y) in enumerate(points)]
        session.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=touches))
    def drag(a,b):
        fingers('Start',a)
        fingers('Move',b)
        fingers('End')
    def target(x,y):
        E(f'window.landmark=point({{clientX:{x},clientY:{y}}}).clone()')
    def check_target(x,y):
        pixel=E('()=>{const p=landmark.clone().project(camera);return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]}')
        assert abs(pixel[0]-x)<1 and abs(pixel[1]-y)<1,pixel
    click('menu');click('empty')
    target(155,350)
    drag((155,350),(200,370))
    check_target(200,370)
    click('center');choose('Bâtir')
    target(130,300)
    before=E('past.length')
    fingers('Start',(70,300))
    assert E('!state.items.length')
    fingers('Start',(70,300),(190,300))
    fingers('Move',(100,220),(220,400))
    check_target(160,310)
    fingers('End')
    assert E("!state.items.length&&yaw>1.3&&zoom<12&&tool==='Bâtir'")
    assert E('past.length')==before
    click('center')
    fingers('Start',(110,310))
    t.wait_for_function("action?.preview===true")
    fingers('Move',(190,360))
    assert E("state.items.length===1&&state.items[0].w===3.6")
    assert E('save();JSON.parse(localStorage.getItem(key)).items.length===0')
    fingers('Start',(190,360),(255,390))
    fingers('End')
    assert E("!state.items.length") and E('past.length')==before
    click('orbit')
    drag((120,300),(190,330))
    assert E("yaw<0&&pitch>.7&&!state.items.length")
    click('orbit');click('center')
    t.tap('.bearing button:first-child')
    t.touchscreen.tap(*at(0,0))
    assert E("state.items.length===1&&Math.abs(state.items[0].a+Math.PI/4)<.001")
    choose('Ajuster')
    t.touchscreen.tap(*at(0,0,3.2))
    E('tick(1400)')
    rot=t.locator('#handles button[title=Pivoter]')
    rot.tap()
    assert E("Math.abs(state.items[0].a+Math.PI/2)<.001")
    r=rot.bounding_box()
    drag((r['x']+21,r['y']+21),(180,225))
    assert E("Math.abs(state.items[0].a+Math.PI/2)>.1&&Math.hypot(state.items[0].x,state.items[0].z)<.001")
    click('undo')
    assert E("Math.abs(state.items[0].a+Math.PI/2)<.001")
    choose('Ajuster')
    t.select_option('#settings select[aria-label=Outil]',label='Fenêtre')
    village=E('copy()')
    fingers('Start',at(0,0,3))
    fingers('Start',at(0,0,3),(300,260))
    fingers('Move',(155,360),(336,295))
    fingers('End')
    assert E('copy()')==village
    assert E("!action&&!pointers.size")
    assert not errors,errors
    print('OK')
