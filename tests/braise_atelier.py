"""Braise · projection, gros plan, pause tactique et sauvegarde des missions."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from shutil import which
import sys
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    p=b.new_page(viewport=dict(width=1280,height=800),has_touch=True,is_mobile=True,device_scale_factor=1.5)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text[:700]) if m.type=='error' else None)
    p.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url.split('localhost/')[1]))
    p.goto('http://localhost/labs/braise/classique.html')
    p.wait_for_function('!!atelier && plateau.naturalWidth===2048')
    for w,h in [(1280,800),(390,844),(320,640),(812,390)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(550)
        print(w,p.evaluate('({portrait,t:game.time,w:document.body.scrollWidth,h:document.body.scrollHeight})'),flush=True)
        assert p.evaluate('document.body.scrollWidth<=innerWidth+1&&document.body.scrollHeight<=innerHeight+1')
        if len(sys.argv)>1:
            p.screenshot(path=Path(sys.argv[1])/f'bb{w}.png')
    p.set_viewport_size(dict(width=390,height=844))
    p.tap('#pause')
    p.get_by_text('Pause tactique',exact=False).tap()
    p.tap('#zoom')
    t=p.evaluate('game.time')
    p.wait_for_timeout(500)
    box=p.locator('canvas').bounding_box()
    p.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2)
    assert p.evaluate('zoom && tactical && Math.abs(selected()[0].to.x-zoom.x+14)<2')
    assert t==p.evaluate('game.time')
    if len(sys.argv)>1:
        p.screenshot(path=Path(sys.argv[1])/'close.png')
    p.tap('#pause')
    p.tap('#pause')
    p.on('dialog',lambda d:d.accept())
    p.get_by_text('2 · Le blocus').tap()
    p.reload()
    assert p.evaluate('game.mission===1')
    assert not errors,errors
    b.close()
