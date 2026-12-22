"""Chromium mobile smoke test."""
from playwright.sync_api import sync_playwright
from shutil import which
import os

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    errors = []
    p = browser.new_page(viewport=dict(width=390,height=812),has_touch=True,is_mobile=True)
    p.on('pageerror', lambda e: errors.append(str(e)))
    from pathlib import Path
    base=Path(__file__).resolve().parents[1]
    p.route('http://127.0.0.1:8123/**',lambda r:r.fulfill(path=base/(r.request.url.split('8123/')[1]+('index.html' if r.request.url.endswith('/') else ''))))
    p.goto('http://127.0.0.1:8123/labs/braise/classique.html')
    p.set_default_timeout(5000)
    p.wait_for_function('game.time>0')
    if os.getenv('CAPTURE'):
        p.screenshot(path='/tmp/braise-mobile.png')
    def order_at(x,y):
        box=p.locator('canvas').bounding_box()
        p.touchscreen.tap(box['x']+box['width']*y/440,box['y']+box['height']*(1-x/640))
    box=p.locator('canvas').bounding_box()
    p.mouse.move(box['x']+box['width']*.28,box['y']+box['height']*.74)
    p.mouse.down()
    p.mouse.move(box['x']+box['width']*.5,box['y']+box['height']*.88,steps=4)
    p.mouse.up()
    assert p.evaluate("selected().length===1&&selected()[0].y===170&&!selected()[0].to")
    order_at(320,161)
    assert p.evaluate("selected().every(u=>u.to?.y===125)")
    order_at(80,220)
    order_at(445,310)
    assert p.evaluate('Math.abs(game.rally.x-445)<2')
    p.tap('[data-action=mine]')
    p.locator('canvas').tap(position=dict(x=345/440*386,y=(640-165)/640*562))
    assert p.evaluate("game.units.filter(u=>!u.team&&u.type==='mine').length===2")
    p.tap('[data-action=tank]')
    assert p.evaluate('selected()[0].to.x===game.rally.x')
    p.tap('[data-action=all]')
    p.locator('canvas').tap(position=dict(x=190,y=75))
    assert p.evaluate('selected().every(u=>u.to.x>500)')
    p.tap('#pause')
    p.reload()
    p.wait_for_function('game.time>0')
    assert p.evaluate("game.units.filter(u=>!u.team&&u.type==='tank').length===3")
    assert p.evaluate('!!game.rally')
    order_at(80,220)
    order_at(80,220)
    assert p.evaluate('!game.rally')
    for w,h in [(812,390),(320,640),(1100,800)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(250)
        assert p.evaluate('document.body.scrollHeight<=innerHeight+1 && document.body.scrollWidth<=innerWidth+1')
    if os.getenv('CAPTURE'):
        p.evaluate("game=start();game.money[0]=500;train(game,'air',0);train(game,'tank',0);all();selected().forEach((u,i)=>order(u,500,i%2?315:125));for(let i=0;i<237;i++)advance(game,.04,burst)")
        p.wait_for_timeout(120)
        p.locator('canvas').screenshot(path='/tmp/braise-cover.png')
    assert not errors, errors
    browser.close()
