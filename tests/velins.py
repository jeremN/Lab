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
        page.goto('http://localhost:8732/labs/velins/')
        for i in range(6):
            page.wait_for_function('typeof painter !== "undefined" && painter && painter.count > 0')
            assert page.evaluate('id') == i
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            if i == 0:
                page.locator('button').click()
                page.wait_for_function('audio?.ctx.state==="running"')
                page.locator('button').click()
            rect = page.locator('canvas').bounding_box()
            x = rect['x'] + rect['width'] * .37
            y = rect['y'] + rect['height'] * .39
            dx, dy = (0, .29) if i in (0,4) else (.29, 0)
            end = dict(x=x+dx*rect['width'], y=y+dy*rect['height'])
            if mobile:
                for kind, pt in [('touchStart', dict(x=x,y=y)), ('touchMove', end)]:
                    client.send('Input.dispatchTouchEvent', dict(type=kind, touchPoints=[pt]))
            else:
                page.mouse.move(x, y)
                page.mouse.down()
                page.mouse.move(**end)
            page.wait_for_function('value>.8', timeout=45000)
            if mobile:
                client.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
            else:
                page.mouse.up()
            page.wait_for_function('target===0 && value<.55', timeout=45000)
            assert page.locator('#passage').is_visible()
            assert not errors, errors
            print('mobile' if mobile else 'bureau', i+1, 'OK')
            page.locator('#next').click()
        page.wait_for_function('id===0')
        page.close()
    browser.close()
