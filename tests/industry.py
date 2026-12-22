"""Station de Filon, convoyeurs et automates."""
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
    page.evaluate("""() => {
      Object.assign(g.blocks,{'0,3':'store','1,3':'belt','2,3':'mill','-1,3':'belt','-2,3':'drill','0,4':'belt','0,5':'drill'})
      g.stock['0,3']=[10,4,0,0]
      g.bag=[15,15,4,0]
      cache.clear()
      for(let y=1;y<=7;y++)for(let x=-5;x<=2;x++)if(!g.blocks[x+','+y])cache.set(x+','+y,-1)
      for(let x=-4;x<1;x++)cache.set(x+',6',0)
      for(let y=2;y<=4;y++)cache.set('-4,'+y,1)
      save()
    }""")
    page.tap('#mine')
    page.touchscreen.tap(251,490)
    page.wait_for_selector('.gridPower')
    page.wait_for_timeout(350)
    assert page.evaluate("!g.rules['2,3']")
    page.get_by_text('Priorité · Normale',exact=True).tap()
    page.get_by_text('Quota · Illimité',exact=True).tap()
    assert page.evaluate("g.rules['2,3'].limit===1")
    page.screenshot(path='/tmp/station29.png')
    page.locator('[data-machine="0,5"]').tap()
    page.get_by_text('Cible · Tous les minerais').tap()
    assert page.evaluate("g.rules['0,5'].filter===0")
    page.get_by_text('Reprendre',exact=True).tap()
    page.evaluate("produce();save()")
    assert page.evaluate("transfers.some(e=>e.belt&&e.type===3)&&g.stock['0,3'][3]===1")
    page.reload()
    page.wait_for_function('t>.05')
    assert page.evaluate("g.rules['2,3'].priority===2&&g.rules['2,3'].limit===1")
    page.evaluate("travel(2);travel(1)")
    assert page.evaluate("g.rules['2,3'].limit===1")
    page.set_viewport_size(dict(width=1140,height=760))
    page.wait_for_timeout(450)
    page.evaluate("delete g.rules['2,3'];g.stock['0,3']=[12,10,0,0];produce()")
    page.wait_for_timeout(600)
    page.screenshot(path='/tmp/belts29.png')
    assert not errors,errors
    browser.close()
