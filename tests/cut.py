"""Atelier tactile et excavation de Filon."""
from playwright.sync_api import sync_playwright
from shutil import which
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def local(r):
    path=root/r.request.url.split('8123/')[1].split('?')[0]
    if path.is_dir(): path=path/'index.html'
    if path.is_file():r.fulfill(path=path)
    else:r.fulfill(status=404)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=390, height=812), has_touch=True, is_mobile=True)
    page.route('http://127.0.0.1:8123/**',local)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8123/labs/filon/')
    page.set_default_timeout(25000)
    page.tap('#cut')
    page.evaluate("g.bag[0]=40;save()")
    page.tap('#craft')
    page.get_by_text('Châssis libre',exact=False).first.tap()
    grid=page.locator('#chassis button')
    def coords(i):
        b=grid.nth(i).bounding_box()
        return (b['x']+b['width']/2,b['y']+b['height']/2)
    def paint(i,j):
        page.mouse.move(*coords(i))
        page.mouse.down()
        page.mouse.move(*coords(j),steps=8)
        page.mouse.up()
    page.tap('#mirror')
    paint(11,10)
    assert page.evaluate('g.bag[0]===36 && Object.keys(g.parts).length===4')
    page.tap('#undo')
    assert page.evaluate('g.bag[0]===40 && !Object.keys(g.parts).length')
    grid.nth(0).tap()
    assert page.evaluate('g.bag[0]===40')
    grid.nth(11).tap()
    page.get_by_text('Panneau · 2',exact=True).tap()
    paint(10,5)
    page.get_by_text('Tuyère · 3',exact=True).tap()
    grid.nth(16).tap()
    assert page.evaluate("g.parts[18]==='jet' && g.parts[9]==='solar' && g.bag[0]===24")
    page.wait_for_timeout(350)
    page.screenshot(path='/tmp/hull28m.png')
    page.get_by_text('Reprendre',exact=True).tap()
    page.reload()
    page.tap('#cut')
    assert page.evaluate("g.parts[9]==='solar'")
    page.set_viewport_size(dict(width=1130,height=740))
    page.wait_for_timeout(300)
    page.evaluate("for(let i=2;i<=5;i++)g.blocks[i+',0']='ore0'")
    x,y,u=page.evaluate('[w/2,h/2,u]')
    page.mouse.move(x+2*u,y)
    page.mouse.down()
    page.mouse.move(x+5*u,y,steps=6)
    page.wait_for_timeout(200)
    page.screenshot(path='/tmp/cut28.png')
    page.mouse.up()
    page.wait_for_function("rock(5,0)===-1 && cut.length===0")
    assert page.evaluate("g.x===0&&g.y===0&&[2,3,4,5].every(i=>g.gone[i+',0'])")
    page.tap('#mine')
    assert page.evaluate("mode==='mine'")
    assert not errors,errors
    browser.close()
