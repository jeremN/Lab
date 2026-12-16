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
    for game in ['clairiere','estran']:
        t.goto(url+'labs/'+game+'-next/index.html?gpu=0')
        assert not errors,errors
        if game=='clairiere':
            E("district.ready")
            E("window.prev=copy();domain.generate(271);tick(1000)")
            assert E("domain.spans.length===1&&valley.channels.length>0&&state.items.filter(o=>o.kind==='Maison').length>8")
            assert E("readVillage({format:'clairiere-2',village:JSON.parse(copy())}).items.some(o=>o.drawbridge)")
            E("document.querySelector('#raiseSpan').checked=true;for(let i=0;i<42;i++)animate(1+i/30);tick(2600)")
            assert E('domain.spans[0].angle>1')
            assert E("['Flandres','Hauts plateaux','Riviera'].every(s=>volumes.some(o=>o.style===s))")
            E("document.querySelector('#valleyStyle').value='mix';document.querySelector('#region').click();tick(2900)")
            assert E("""(()=>{const items=readVillage({format:'clairiere-2',village:JSON.parse(copy())}).items
              return Object.entries(regionalGardens).every(([style,[tree,prop]])=>
                volumes.some(o=>o.style===style)&&items.some(o=>o.style===style)&&
                [tree,prop].every(k=>items.some(o=>o.kind===k)))})()""")
            E("""window.sampleHouses=state.items.filter(o=>o.kind==='Maison').slice(0,2)
              sampleHouses.forEach(o=>selection.add(state.items.indexOf(o)))
              const panel=document.createElement('div')
              groupPanel(panel,document.createElement('p'))
              const picker=panel.querySelector('[aria-label="Région du quartier"]')
              picker.value='Nordique';picker.onchange();clearGroup()""")
            assert E("sampleHouses.every(o=>o.style==='Nordique')")
            E("document.querySelector('#weir').click();tick(3200)")
            assert E("Object.values(groups).every(g=>g.mesh.instanceMatrix.array.every(Number.isFinite))")
        else:
            E("document.querySelector('#beaches').click();document.querySelector('#custom').click()")
            for kind in ['estuary','grotto','stack']:
                E(f"document.querySelector('#shape').value='{kind}';document.querySelector('#trees').checked=true;document.querySelector('#createBoard').click();tick(1000);save()")
                print(kind,E('[archSand.dump().length,objects.length,board.margin]'),flush=True)
                assert E('heights.every(Number.isFinite)&&board.diorama')
                if kind!='estuary':assert E('archSand.dump().length>0')
                assert E("readBeach({...JSON.parse(localStorage.getItem(key)),format:'estran-1'}).vaults.length===archSand.dump().length")
            E("document.querySelector('#incidence').value='35';document.querySelector('#incidence').onchange();sea.step();tick(2100)")
            E("""const tide=document.querySelector('#tide')
              tide.value='spring';tide.dispatchEvent(new Event('change',{bubbles:true}))
              sea.phase=Math.PI/2;sea.step();controls();save();tick(3000)""")
            assert E("sea.level>.53&&readBeach({...JSON.parse(localStorage.getItem(key)),format:'estran-1'}).water.mode==='spring'")
            E("""document.querySelector('#sea').click();document.querySelector('#ages').click()""")
            t.wait_for_function("!document.querySelector('#tides').open",polling=80)
            assert E("heights.every(Number.isFinite)&&sea.roots.length===heights.length")
            assert E("sea.depth.every(Number.isFinite)&&sea.seed().incidence===35")
        t.screenshot(path='/tmp/'+game+'30.png')
        t.set_viewport_size({'width':390,'height':844})
        t.wait_for_timeout(200)
        E("window.onresize?.();tick(4100);tick(4300)")
        t.screenshot(path='/tmp/'+game+'30m.png')
        assert not errors,errors
        print(game,'OK',flush=True)
        t.set_viewport_size({'width':960,'height':660})
    browser.close()
