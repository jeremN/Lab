"""Browser regression checks for the RTS camera. Requires Playwright and Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(browser, url, width, height):
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.goto(url)
    page.wait_for_selector("body.space", state="attached")
    page.locator("#tilt").tap()
    page.wait_for_selector("body:not(.space)", state="attached")
    page.locator("#tilt").tap()
    page.wait_for_selector("body.space", state="attached")

    # A fast swipe starting over Nacre must orbit the camera, never issue a move.
    before = page.locator("#guide").inner_text()
    cdp = page.context.new_cdp_session(page)
    for event, points in [
        ("touchStart", [(width // 2, height // 2)]),
        ("touchMove", [(width // 2 + 95, height // 2 + 55)]),
        ("touchEnd", []),
    ]:
        cdp.send("Input.dispatchTouchEvent", dict(
            type=event, touchPoints=[dict(x=x, y=y) for x, y in points]))
    assert page.locator("#guide").inner_text() == before
    page.locator("#wide").tap()
    if width == 390:
        page.locator("#time button").last.tap()
        page.wait_for_selector("#missile.live", timeout=160000)
        page.locator("#missile").tap()
        page.wait_for_selector("#missile.active")
        assert "Suivi du missile" in page.locator("#guide").inner_text()
    else:
        page.locator("#fleet button").nth(1).tap()
        page.get_by_text("Coque", exact=True).tap()
        page.wait_for_function("document.querySelector('#stats').innerText.includes(' m / 100 px')")
    assert not errors, errors
    page.close()


root = Path(__file__).resolve().parents[1]
handler = partial(QuietHandler, directory=str(root))
with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=which("chromium"), args=["--enable-unsafe-swiftshader"])
    for width, height in [(390, 844), (1280, 800)]:
        check(browser, f"http://127.0.0.1:{server.server_port}/labs/sillage/rts/", width, height)
    browser.close()
    server.shutdown()
