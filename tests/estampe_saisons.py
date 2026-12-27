"""Render each leaf, drag, check for a change, and reset."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import threading
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), Quiet)
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',
                                 args=['--enable-unsafe-swiftshader'])
    for w, h in [(390, 810), (980, 740)]:
        page = browser.new_page(viewport=dict(width=w, height=h), has_touch=True)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{server.server_port}/labs/estampe/')
        clip = dict(x=w//2-100, y=h//2-90, width=200, height=180)
        for i in range(4):
            leaf = page.locator('nav button').nth(i)
            leaf.tap()
            assert leaf.get_attribute('aria-pressed') == 'true'
            before = page.screenshot(clip=clip)
            page.mouse.move(w*.5, h*.49)
            page.mouse.down()
            page.mouse.move(w*.75, h*.57, steps=3)
            page.mouse.up()
            page.wait_for_timeout(300)
            assert page.screenshot(clip=clip) != before, (w, i)
            page.locator('#reset').tap()
        page.locator('header a').last.tap()
        page.wait_for_selector('#round')
        assert not errors, errors
        print(w, 'Quatre saisons et Encrier OK', flush=True)
        page.close()
    browser.close()
server.shutdown()
