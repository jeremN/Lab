"""Check WebGL volume budgets on desktop and emulated mobile viewports."""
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
    errors=[]
    for quality,width,height,touch in [('film',1180,720,False),('auto',390,844,True),('eco',390,844,True)]:
        t=browser.new_page(viewport=dict(width=width,height=height),has_touch=touch)
        t.context.route(url+'**',serve)
        t.on('pageerror',lambda e: errors.append(str(e)))
        t.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
        t.add_init_script("""localStorage.setItem('sillage-graphics','%s')
          const proto=WebGL2RenderingContext.prototype,draw=proto.drawElements
          window.sizes=[]
          proto.drawElements=function(...args){
            const v=this.getParameter(this.VIEWPORT)
            if(v[0]===0&&v[1]===0&&v[2]<this.drawingBufferWidth)window.sizes.push(Math.max(v[2],v[3]))
            return draw.apply(this,args)
          }"""%quality)
        t.goto(url+'labs/sillage/tactique.html#exode')
        t.wait_for_selector('#start:enabled')
        t.wait_for_timeout(600)
        t.screenshot(path='/tmp/ark-'+quality+'.png')
        sizes=t.evaluate('sizes.slice(0,10)')
        print(quality,sizes,errors,flush=True)
        assert not errors,errors
        if quality=='eco':assert not sizes
        else:assert sizes and max(sizes)<=(280 if touch else 900)
        act=t.tap if touch else t.click
        act('#switch')
        act('#start')
        act('#fire')
        t.wait_for_timeout(1100)
        t.screenshot(path='/tmp/dust-'+quality+'.png')
        assert not errors,errors
        t.close()
    browser.close()
