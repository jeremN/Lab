"""Vérifie les départs, le partage et la création sur mobile dans Estran Next."""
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
    E("$('#beaches').click();$('#custom').click()")
    for m in (0,20,40):
        for opening in (0,6,42,90):
            assert E("""([m,opening])=>{
             $('#inlet').value=opening
             for(const seed of [0,42,352,99999]){
              const {h,connected}=littoral.design('spit',m,seed,.8,.6)
              const k=80*N+91
              if(h[k]>=0||!!connected()[k]!==!!opening||!h.every(Number.isFinite))return false
             }
             return true
            }""",[m,opening]),(m,opening)
    t.tap('[data-start=spit]')
    t.click('#projection')
    E("$('#inlet').value=0;$('#inlet').dispatchEvent(new Event('input',{bubbles:true}))")
    assert 'à sec' in t.inner_text('#basinNote')
    t.select_option('#landBrush',index=1)
    b=t.locator('#plan').bounding_box()
    t.mouse.move(b['x']+.59*b['width'],b['y']+.5*b['height'])
    t.mouse.down()
    t.mouse.move(b['x']+.94*b['width'],b['y']+.5*b['height'],steps=6)
    t.mouse.up()
    t.wait_for_function("$('#basinNote').textContent.includes('relié')")
    t.tap('#undoLand')
    assert 'à sec' in t.inner_text('#basinNote')
    link=E("seedLink()")
    t.click('#createBoard')
    assert E('height(1.1,0)<0&&height(1.1,0,sea.depth)===0&&height(7,0,sea.depth)>.1')
    t.goto('about:blank')
    t.goto(link)
    assert E("$('#inlet').value==='0'&&$('#shape').value==='spit'")
    t.tap('[data-start=spit]')
    t.tap('#createBoard')
    assert E('height(1.1,0,sea.depth)>.1&&objects.some(o=>o.kind==="pine")')
    E('paused=true;distance=30;cameraView();tick(1000)')
    t.wait_for_selector('#arrival',state='detached')
    t.screenshot(path='/tmp/cordon58.png')
    t.set_viewport_size(dict(width=390,height=844))
    E("$('#beaches').click();$('#custom').click()")
    t.tap('[data-start=amphitheatre]')
    t.tap('#trees')
    t.tap('#createBoard')
    assert E('objects.length===0')
    E("$('#beaches').click();$('#custom').click()")
    t.tap('[data-start=amphitheatre]')
    t.tap('#createBoard')
    assert E('objects.length>15&&objects.every(o=>height(o.x,o.z)>.13)&&height(-1,0)>.2')
    E("paused=true;distance=26;cameraView();tick(1600);save()")
    t.wait_for_selector('#arrival',state='detached')
    t.screenshot(path='/tmp/anse58.png')
    count=E('objects.length')
    t.reload()
    assert E('objects.length')==count
    assert not errors,errors
    browser.close()
