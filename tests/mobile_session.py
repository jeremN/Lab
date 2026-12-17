"""Reprise des scènes, geste à deux doigts et bataille au tour par tour."""
from pathlib import Path
from shutil import which
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/labs/'
def serve(route):
    path = root / urlsplit(route.request.url).path.lstrip('/')
    route.fulfill(path=path) if path.is_file() else route.fulfill(status=404)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),
        args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    t=browser.new_page(viewport=dict(width=360,height=740),is_mobile=True,has_touch=True)
    t.route('http://localhost/**',serve)
    errors=[]
    t.on('pageerror',lambda e: errors.append(str(e)))
    t.set_default_timeout(65000)
    t.goto(url+'iles-ambre/index.html')
    t.tap('#actions button:nth-child(3)')
    t.reload()
    t.wait_for_selector('#actions button:nth-child(3).sel')
    assert t.evaluate('active.id===0&&units[4].cast.target===active')
    print('Ambre OK',flush=True)
    for game,key in [('strates','strates-scene-3'),('strates-worlds','strates-worlds-scene-5')]:
        t.goto(url+game+'/index.html')
        assert not errors,errors
        t.wait_for_selector('nav button')
        t.evaluate("""()=>{
            document.querySelector('#play').click()
            document.querySelector('#mist').value='67'
            document.querySelector('#mist').dispatchEvent(new Event('input'))
            window.dispatchEvent(new Event('pagehide'))
        }""")
        before=t.evaluate("key=>JSON.parse(localStorage[key])",key)
        t.evaluate("""()=>{
            const c=document.querySelector('canvas')
            c.setPointerCapture=()=>{}
            for(const [type,id,x] of [['down',1,110],['down',2,220],['move',2,280],['up',2,280],['up',1,110]])
                c.dispatchEvent(new PointerEvent('pointer'+type,{pointerId:id,clientX:x,clientY:360}))
            delete c.setPointerCapture
            window.dispatchEvent(new Event('pagehide'))
        }""")
        assert t.evaluate("""([key,s])=>{
            const dist=o=>o.scene?Number(new URLSearchParams(o.scene).get('distance')):o.distance
            return dist(JSON.parse(localStorage[key]))<dist(s)
        }""",[key,before])
        t.reload(timeout=90000)
        assert t.input_value('#mist')=='67'
        assert t.get_attribute('#play','aria-label')=='Lecture'
        assert not errors,errors
        print(game,'OK',flush=True)
    t.goto('about:blank')
    t.goto(url+'strates-worlds/index.html#worlds=50&mist=12&run=0')
    assert t.input_value('#mist')=='12'
    t.goto('about:blank')
    t.goto(url+'strates-worlds/index.html')
    assert t.input_value('#mist')=='67'
    assert not errors,errors
    browser.close()
