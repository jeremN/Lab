"""Playwright smoke test for production, fleet selection and resetting a new hull."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(browser, url, width, height):
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.goto(url)
    page.locator("#fleet button").nth(2).tap()
    page.locator("#industry").tap()
    assert page.locator("#cruiser").is_disabled()
    page.locator("#mine4").tap()
    page.locator("#industry").tap()
    page.locator("#corvette").tap()
    page.locator("#industry").tap()
    assert page.locator("#corvette").is_disabled()
    page.locator('[data-site="3"]').tap()
    page.wait_for_selector("body.inspection", state="attached")
    page.locator("#wide").tap()
    page.locator("#time button").last.tap()
    page.wait_for_function("document.querySelectorAll('#fleet button').length===4", timeout=90000)
    page.locator("#time button").first.tap()
    page.locator("#fleet button").last.tap()
    page.locator("#restart").tap()
    page.wait_for_function("document.querySelectorAll('#fleet button').length===3")
    page.wait_for_function("document.querySelector('#stats').innerText.includes('T+0 s')")
    assert not errors, errors
    page.close()


root = Path(__file__).resolve().parents[1]
handler = partial(Quiet, directory=str(root))
with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=which("chromium"), args=["--enable-unsafe-swiftshader"])
    for w, h in [(390, 844), (1280, 800)]:
        check(browser, f"http://127.0.0.1:{server.server_port}/labs/sillage/rts/", w, h)
    browser.close()
    server.shutdown()
