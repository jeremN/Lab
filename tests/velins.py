"""Depuis la racine du Lab, lancer python3 -m http.server 8732 puis ce script."""
from playwright.sync_api import sync_playwright
from shutil import which

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),
                                args=['--enable-unsafe-swiftshader'])
    for mobile in [True, False]:
        page = browser.new_page(viewport=dict(width=390 if mobile else 1280,
                                              height=844 if mobile else 800),
                                has_touch=mobile, is_mobile=mobile)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        client = page.context.new_cdp_session(page)
        # Avancer l'horloge de manière déterministe, une vraie image WebGL
        # par chargement puis une autre avec le geste pour les matières locales.
        page.add_init_script('window.requestAnimationFrame = f => f.name === "frame" ? 0 : setTimeout(f, 16)')
        page.goto('http://localhost:8732/labs/velins/')
        for i in range(13):
            assert page.evaluate('painter && painter.count > 0')
            assert page.evaluate('id') == i
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            if i == 0:
                son_x,son_y=page.evaluate('''() => {let r=son.getBoundingClientRect();return [r.x+12,r.y+12]}''')
                page.mouse.click(son_x,son_y)
                page.wait_for_function('audio?.ctx.state==="running"',polling=100)
                page.mouse.click(son_x,son_y)
            page.wait_for_function("document.elementFromPoint(innerWidth/2,innerHeight/2)===cv",polling=80)
            page.evaluate("Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{})))")
            rect = page.locator('canvas').bounding_box()
            x = rect['x'] + rect['width'] * .37
            y = rect['y'] + rect['height'] * (.52 if i in (3,10) else .39)
            dx, dy = (0, .29) if i in (0,4,6) else (0,-.29) if i==9 else (.29, 0)
            end = dict(x=x+dx*rect['width'], y=y+dy*rect['height'])
            if mobile:
                for kind, pt in [('touchStart', dict(x=x,y=y)), ('touchMove', end)]:
                    client.send('Input.dispatchTouchEvent', dict(type=kind, touchPoints=[pt]))
            else:
                page.mouse.move(x, y)
                page.mouse.down()
                page.mouse.move(**end)
            page.wait_for_function('target>.85',polling=50)
            page.evaluate('''() => {
                const render = painter.frame.bind(painter)
                painter.frame = () => {}
                for(let t=0;t<25;t++) frame(previous+20)
                if(local) render({t:time,sim})
            }''')
            assert page.evaluate('value>.8'), (i,page.evaluate('[value, target]'))
            if i in (2,3,10,11):
                assert page.evaluate('0.04<courant.activity && courant.activity<.8')
                assert page.evaluate('sim.state().uniforms.ouverture===0')
                assert page.evaluate('courant.texture.data.every(Number.isFinite)')
            if mobile:
                client.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
            else:
                page.mouse.up()
            page.wait_for_function('pointer===null',polling=50)
            page.evaluate('for(let t=0;t<50;t++) frame(previous+20)')
            assert page.evaluate('target===0 && value<.55')
            assert page.locator('#passage').is_visible()
            assert not errors, errors
            print('mobile' if mobile else 'bureau', i+1, 'OK')
            with page.expect_navigation():
                page.evaluate("document.getElementById('next').click()")
        assert page.evaluate('id===0')
        page.close()
    browser.close()
