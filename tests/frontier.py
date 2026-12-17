"""Integration checks with Chromium's software WebGPU adapter and WebGL."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
def serve(route):
    path=root/route.request.url.removeprefix(url).split('?')[0]
    if path.name=='frontiere.js':
        # Only the test server exposes the active sortie. Use the real hit handler.
        route.fulfill(content_type='application/javascript',
                      body=path.read_text()+'\nwindow.sortieUnderTest=()=>g;')
    elif path.is_file():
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
    # Count completed WebGL draws on distinct frames, not just animation callbacks.
    t.add_init_script("""{
        const gl=WebGL2RenderingContext.prototype, clear=gl.clear, draw=gl.drawElementsInstanced
        let fresh=false
        window.rendered=0
        window.addEventListener("error",()=>window.frameError=true)
        gl.clear=function(...args){
            fresh=true
            return clear.apply(this,args)
        }
        gl.drawElementsInstanced=function(...args){
            draw.apply(this,args)
            if(fresh && this.canvas.id==='models' && args[1]>0 && args[4]>0){
                window.rendered++
                fresh=false
            }
        }
    }""")
    t.goto(url+'labs/sillage/frontiere.html')
    t.wait_for_selector('#build button')
    t.click('#build button')
    t.screenshot(path='/tmp/port9.png')
    t.set_viewport_size({'width':390,'height':844})
    t.tap('#launch')
    t.keyboard.down('Space')
    t.keyboard.down('l')
    t.wait_for_timeout(1200)
    t.screenshot(path='/tmp/flight9.png')
    t.wait_for_selector('#port:visible',timeout=55000)
    t.reload()
    t.wait_for_function("document.getElementById('day').textContent.includes('JOUR 2')")
    assert '✓' in t.inner_text('#build')
    t.select_option('#kind','cruiser')
    t.tap('#launch')
    for side,mask in [(1,1),(-1,3)]:
        before=t.evaluate("""side=>{
            const g=sortieUnderTest(), a=g.p.a
            g.enemy.cool=60
            g.hit(g.p,-Math.cos(a)-side*Math.sin(a),-Math.sin(a)+side*Math.cos(a))
            return rendered
        }""",side)
        t.wait_for_function("""n=>rendered>=n+4 || window.frameError""",arg=before,timeout=12000)
        assert not errors,errors
        assert t.evaluate('sortieUnderTest().p.lost')==mask
        assert t.evaluate('sortieUnderTest().result===null && !document.querySelector("#controls").hidden')
    assert not errors,errors
    browser.close()
