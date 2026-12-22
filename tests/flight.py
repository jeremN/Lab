"""Vol inertiel, autonomie, retour à la base et reprise."""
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
    for width,height in [(320,640),(812,390),(390,812)]:
        page.set_viewport_size(dict(width=width,height=height))
        page.wait_for_timeout(120)
        assert page.evaluate("document.querySelector('#info').getBoundingClientRect().right<=innerWidth")
    page.tap('#flight')
    assert page.evaluate('!g.gravity&&!g.survival')
    page.get_by_text('Gravité · inactive',exact=False).tap()
    page.get_by_text('Survie · inactive',exact=False).tap()
    page.get_by_text('Reprendre',exact=True).tap()
    page.tap('#cut')
    before=page.evaluate('[g.x,g.y]')
    page.wait_for_timeout(450)
    assert page.evaluate('[g.x,g.y]')==before
    page.evaluate('g.air=46;g.integrity=63;g.bag=[7,5,0,0];save()')
    page.tap('#flight')
    page.wait_for_timeout(300)
    page.screenshot(path='/tmp/flight30.png')
    page.get_by_text('Oxygène +40',exact=False).tap()
    page.get_by_text('Coque +30',exact=False).tap()
    assert page.evaluate('g.bag[0]===5&&g.bag[1]===4')
    page.reload()
    page.wait_for_function('t>.05')
    assert page.evaluate('g.gravity&&g.survival')
    page.set_viewport_size(dict(width=1120,height=740))
    page.wait_for_timeout(350)
    page.mouse.move(560,370)
    page.mouse.down()
    page.mouse.move(598,420,steps=5)
    page.wait_for_timeout(420)
    page.mouse.up()
    page.wait_for_function('Math.hypot(g.vx,g.vy)>0.1')
    page.screenshot(path='/tmp/orbit30.png')
    page.evaluate("g.air=0;g.berthed=null;g.y=7;g.vx=g.vy=0")
    page.wait_for_function("g.berthed==='0,2'")
    assert page.evaluate("g.air===100&&g.integrity===100&&g.x===0&&g.y===2")
    page.tap('#flight')
    page.get_by_text('Survie · active',exact=False).tap()
    page.get_by_text('Gravité · active',exact=False).tap()
    page.reload()
    page.wait_for_function('t>.04')
    assert page.evaluate("!g.gravity&&!g.survival")
    assert not errors,errors
    browser.close()
