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
    t.set_default_timeout(12000)
    t.set_viewport_size({'width':390,'height':844})
    for game in ['clairiere-next','faubourgs']:
        t.goto(url+'labs/'+game+'/index.html')
        E("tick(1000);choose('Bâtir')")
        t.wait_for_timeout(450)
        before=E('state.items.length')
        t.touchscreen.tap(188,397)
        t.wait_for_selector('#confirmPose:visible')
        E('tick(1200);save()')
        assert E('JSON.parse(localStorage.getItem(key)).items.length')==before
        # Starting a two-finger camera gesture must preserve the proposed location.
        proposed=E("$('#finePose output').textContent")
        session=t.context.new_cdp_session(t)
        for event,coords in [('Start',[(120,345)]),('Start',[(120,345),(210,345)]),('Move',[(100,355),(245,355)]),('End',[])]:
            session.send('Input.dispatchTouchEvent',dict(type='touch'+event,touchPoints=[dict(id=i,x=x,y=y) for i,(x,y) in enumerate(coords)]))
        assert E("$('#finePose output').textContent")==proposed
        assert E('state.items.length')==before
        t.get_by_text('Pas · 0,1',exact=True).tap()
        assert t.get_by_text('Pas · 0,025',exact=True).count()==1
        t.tap('#finePose button[title="Décaler à droite"]')
        t.tap('#finePose button[title="Tourner de 5°"]')
        E('tick(1550)')
        t.screenshot(path='/tmp/'+game+'-precision.png')
        t.tap('#confirmPose')
        assert E('state.items.length')==before+1
        assert E('Math.abs(state.items.at(-1).a+PI/36)<.0001')
        E("$('#undo').click()")
        assert E('state.items.length')==before
        E("choose('Ajuster');selected=state.items.findIndex(o=>o.kind==='Maison');settings()")
        t.tap('.workshop button:nth-child(2)')
        t.tap('[aria-label="Bois · Sauge"]')
        t.tap('[aria-label="Verre · Azur"]')
        t.tap('.workshop button:nth-child(3)')
        t.get_by_text('Soubassement',exact=True).tap()
        assert E('state.items[selected].glass===2&&state.items[selected].beams===2&&state.items[selected].masonry')
        if game=='clairiere-next':
            t.get_by_text('Tailler le lierre',exact=True).tap()
            assert E('state.items[selected].ivy===0')
            E("state.season=0;$('#year').checked=true;valley.season(76)")
            assert E('state.items[selected].ivy>0')
            E("$('#wild').click();tick(1800);tick(2100);tick(2400)")
            assert E("state.wildlife.length>0")
    assert not errors,errors
    print('OK')
