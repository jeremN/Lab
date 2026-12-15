"""Touch shortcuts and local exports, using a headless Chromium adapter."""
from pathlib import Path
from shutil import which
from struct import unpack
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
origin = 'http://localhost/'

def serve(route):
    file = root / route.request.url.removeprefix(origin).split('?')[0]
    if file.is_file():
        route.fulfill(path=file)
    else:
        route.fulfill(status=404)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
    for game in ['estran', 'clairiere']:
        page = browser.new_page(viewport={'width':390, 'height':780},
                                has_touch=True, is_mobile=True)
        page.context.route(origin+'**', serve)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type=='error' else None)
        page.add_init_script("""window.requestAnimationFrame=f=>{
           if(f.name==='frame')window.tick=f
           else setTimeout(()=>f(performance.now()),20)
        }""")
        page.goto(origin+'labs/'+game+'-next/index.html?gpu=0')
        session = page.context.new_cdp_session(page)
        run = page.evaluate
        if game=='clairiere':
            page.wait_for_function("!document.querySelector('#generate').disabled",polling=80)
        run('tick(1000)')
        session.send('Input.dispatchTouchEvent',dict(type='touchStart',
            touchPoints=[dict(x=130,y=345,id=0),dict(x=250,y=345,id=1)]))
        session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        assert run("!document.querySelector('#quickNext').hidden")
        run("document.querySelector('#quickNext button').click()")
        page.set_viewport_size({'width':886, 'height':660})
        run("window.onresize();tick(1200);document.querySelector('#filmStart').click()")
        if game=='estran':
            run("remember(snapshot());heights[900]+=.1;updateGround()")
        else:
            run("record(copy());state.weather=1;light()")
        run('tick(1500)')
        page.wait_for_function("!document.querySelector('#filmSave').disabled",polling=100)
        with page.expect_download(timeout=60000) as clip:
            run("document.querySelector('#filmSave').click()")
        assert clip.value.path().stat().st_size>1000
        with page.expect_download(timeout=180000) as photo:
            run("document.querySelector('#still4k').click()")
        with photo.value.path().open('rb') as png:
            header=png.read(24)
            assert header.startswith(b'\x89PNG') and unpack('>II',header[16:])==(3840,2160)
        assert not errors, errors
        print(game, 'OK')
        page.close()
