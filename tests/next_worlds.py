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
    t.goto(url+'labs/clairiere-next/index.html?gpu=0')
    t.wait_for_function("!document.querySelector('#generate').disabled",polling=60)
    assert not errors,errors
    E("fresh(false);load();center();choose('Bâtir');kind='Cour libre';settings();tick(1100)")
    def pos(x,z):
        return E(f"()=>{{const p=new T.Vector3({x},height({x},{z}),{z}).project(camera);return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]}}")
    t.mouse.move(*pos(-4,-3));t.mouse.down()
    for x,z in [(3,-3),(4,1),(3,3),(-4,3),(-4,-3)]:
        t.mouse.move(*pos(x,z),steps=4)
    t.mouse.up()
    assert not errors,errors
    assert E("state.items.at(-1)?.kind==='Cour libre'"),E("state.items.map(q=>q.kind)")
    assert E("readVillage({format:'clairiere-2',village:JSON.parse(copy())}).items.at(-1).points.length>=4")
    assert E("parcel.distance(state.items.at(-1).points)(0,0)>1")
    E("""state.items.push({kind:'Ruisseau',w:1,points:[[-7,-4],[-6,0],[-6,5]]},{kind:'Moulin à eau',w:1,a:0,x:-6,z:0})
    rebuild();tick(1400);for(let i=0;i<30;i++)valley.advance(.08);tick(1600)""")
    assert E("valley.channels[0].some(q=>q.flow>0)&&millParts.some(m=>m.cell)")
    assert E("groups.rill.mesh.instanceMatrix.array.every(Number.isFinite)")
    t.screenshot(path='/tmp/cour20.png')
    assert E("()=>{const before=state.season;document.querySelector('#year').checked=true;valley.season(76);return state.season===(before+1)%4}")
    assert not errors,errors
    print('Village OK')
    t.goto(url+'labs/estran-next/index.html?gpu=0')
    assert E('async()=>!!(await archSand.ready)&&!!(await soilReady)')
    E("""objects=[];heights.fill(1.6);sea.depth.fill(0);archSand.load();rebuild()
    archSand.sculpt(0,0,.39,.7,false);archSand.check();updateGround();tick(1400)""")
    assert E("archSand.dump().length>0&&!sea.blocked[80*N+80]&&heights[80*N+80]<.5")
    E("""heights.fill(.25);archSand.load();document.querySelector('#sandOnly').checked=true
    objects=archSand.convert([{kind:'tower',size:1,x:0,z:0,angle:0},{kind:'wall',size:1,len:2,x:1.6,z:0,angle:0}])
    rebuild();archSand.check();updateGround();tick(1700);save()""")
    assert E("!objects.length&&archSand.mesh.userData.cells>1300")
    assert E("readBeach({...JSON.parse(localStorage.getItem(key)),format:'estran-1'}).vaults.length===archSand.dump().length")
    t.screenshot(path='/tmp/volume20.png')
    E("document.querySelector('#quality').value='2';graphics.choose();sea.depth.fill(.22);sea.east.fill(.034);swellShape.array.fill(.15);surfNext.breakers(.1)")
    assert E('rollers.count>0')
    E('rollers.reset()')
    assert E('rollers.count===0')
    assert not errors,errors
    print('Volume OK')
