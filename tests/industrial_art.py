"""Rendering regression checks for the two canvas games at phone density."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    for game in ('filon', 'braise'):
        page = browser.new_page(viewport=dict(width=390, height=844), has_touch=True,
                                is_mobile=True, device_scale_factor=2.75)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('http://localhost/**', lambda r: r.fulfill(
            path=root / r.request.url.split('localhost/')[1].split('?')[0]))
        page.add_init_script("localStorage.setItem('lab-graphics-v1','max')")
        page.goto(f'http://localhost/labs/{game}/' + ('classique.html' if game == 'braise' else 'index.html'))
        page.wait_for_function('rendered')
        if game == 'filon':
            page.evaluate("g.parts={11:'jet',13:'jet',6:'plate',8:'solar'}")
            page.mouse.move(110, 510)
            page.mouse.down()
            page.mouse.move(190, 510, steps=3)
            page.wait_for_function('wake.length>8')
            assert page.evaluate('wake.some(p=>p.vx<0)&&power()===1')
            page.mouse.move(110, 430)
            page.wait_for_function('wake.some(p=>p.vy>2)')
            page.mouse.up()
            page.wait_for_function('!wake.length')
            assert page.evaluate('power()===0')
        else:
            assert page.evaluate("""()=>{
                budget.choose("eco") // Explicitly exercise the baked sprite fallback.
                paint(game,[],null,fx)
                const prev=Array.from(factories.values())
                spawn(game,'air',0,320,220)
                for(let i=0;i<20;i++)burst(300,220,22)
                paint(game,[],null,fx)
                return prev.length===6 && prev.every(Number.isInteger) && prev.every(v=>Array.from(factories.values()).includes(v))
                    && fx.length<=440 && new Set(fx.map(p=>p.kind)).size===3
            }""")
            page.set_viewport_size(dict(width=844, height=390))
            page.wait_for_function('!portrait && fx.length===0')
        assert not errors, errors
        page.close()
    browser.close()
