"""Paired trials, adoption, responsive layout and save continuity."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    t=browser.new_page(viewport={'width':1180,'height':920},has_touch=True)
    errors=[]
    t.on('pageerror',lambda e: errors.append(str(e)))
    t.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url.removeprefix('http://localhost/')))
    t.goto('http://localhost/labs/emergence/index.html')
    t.locator('canvas').screenshot(path='/tmp/garden.png')
    t.set_viewport_size({'width':375,'height':812})
    assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
    t.select_option('#factor','1')
    for _ in range(3): t.tap('#next')
    assert t.evaluate("data.history.every(o=>o.trial>o.control)")
    t.tap('#apply')
    t.reload()
    assert t.evaluate("data.practice.includes(1)&&data.turn===3")
    t.screenshot(path='/tmp/e01.png')
    assert not errors,errors
    browser.close()
