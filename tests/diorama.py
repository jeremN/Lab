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
    for start in ['dry','pool','reef','bar','black','beach']:
        t.click(f'[data-start={start}]')
        assert E("$('#plan').src.startsWith('data:image/')")
        if start=='pool':
            t.click('#createBoard')
            assert E('height(-1.6,0,sea.depth)>.3')
            E("$('#beaches').click();$('#custom').click()")
    t.click('#projection')
    t.select_option('#landBrush',index=1)
    t.tap('#plan')
    t.wait_for_selector('#undoLand:enabled')
    assert E("$('#shareSeed').hidden")
    t.click('#undoLand')
    assert not E("$('#shareSeed').hidden")
    t.click('#projection')
    E("$('#landShare').value=73;$('#curves').value=0")
    link=E('seedLink()')
    t.goto('about:blank')
    t.goto(link)
    t.wait_for_selector('#strandOptions:visible')
    assert E("$('#landShare').value==='73' && $('#curves').value==='0'")
    t.screenshot(path='/tmp/estran51.png')
    t.set_viewport_size({'width':390,'height':844})
    t.screenshot(path='/tmp/estran51mobile.png')
    t.select_option('#landBrush',index=1)
    plan=t.locator('#plan').bounding_box()
    t.touchscreen.tap(plan['x']+plan['width']/2,plan['y']+plan['height']*200/390)
    t.wait_for_selector('#undoLand:enabled')
    t.click('#createBoard')
    assert E('height(0,0)<-.2')
    assert E("board.diorama && board.margin===20 && sea.eastOnly")
    assert E("height(3,0)>0 && height(4,0)<0")
    E("tick(1400);cameraView()")
    assert E("""()=>{
      const a=beachAnchor(175,395)
      zoom(.82);anchorBeach(a,175,395)
      const pixel=a.point.clone().project(camera)
      return Math.hypot((pixel.x+1)*innerWidth/2-175,(1-pixel.y)*innerHeight/2-395)<1
    }""")
    assert E("""()=>{
      choose('rake');$('#rakeDepth').value=8
      action={before:snapshot()}
      const p={x:-3,z:0}
      rakeSand(p,p)
      action=null
      return Math.max(...sea.ridges)>.07
    }""")
    assert not errors,errors
    browser.close()
