"""Pointer, keyboard, navigation and session checks on the local Lab files."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://local/'
def serve(route):
    path=root/route.request.url.split(url)[1].split('?')[0]
    if path.is_file():
        route.fulfill(path=path)
    else:
        route.fulfill(status=404)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    for width,height in [(390,844),(1366,820),(844,390)]:
        mobile=width<900
        p=browser.new_page(viewport=dict(width=width,height=height),has_touch=mobile,is_mobile=mobile)
        p.route(url+'**',serve)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.set_default_timeout(12000)
        click=p.tap if mobile else p.click
        p.goto(url+'index.html')
        click('a[href="labs/alcove/visite.html"]')
        click('a[href="index.html"]')
        p.wait_for_function("document.querySelector('#night').naturalWidth>0")
        assert p.evaluate("document.documentElement.scrollWidth===innerWidth")
        click('#clock')
        p.wait_for_selector('body.dusk')
        if mobile:
            session=p.context.new_cdp_session(p)
            def touch(event,points):
                session.send('Input.dispatchTouchEvent',dict(type='touch'+event,touchPoints=points))
            touch('Start',[dict(x=122,y=206)])
            touch('Move',[dict(x=122,y=145)])
            p.wait_for_selector('#stick:visible')
            p.wait_for_selector('#enter:visible')
            touch('Cancel',[])
            p.wait_for_selector('#stick',state='hidden')
        else:
            p.keyboard.down('ArrowUp')
            p.wait_for_selector('#enter:visible')
            p.keyboard.up('ArrowUp')
        assert 'Clairière' in p.inner_text('#enter')
        for label,target in [('Estran','estran-next'),('Sillage','sillage'),('Clairière','clairiere-next')]:
            click('nav a:text-is("'+label+'")')
            p.wait_for_selector('#enter:visible[href$="/'+target+'/index.html"]')
            p.wait_for_timeout(360)
            assert label in p.inner_text('#enter')
            assert (root/'labs'/target/'index.html').is_file()
            if label=='Estran':
                p.screenshot(path=str(root.parent/f'alcove-{width}.jpg'))
            # Check the browser destination without starting another game's renderer.
            dest=url+'labs/'+target+'/index.html'
            p.route(dest,lambda r:r.fulfill(content_type='text/html',body='<p>Lab</p>'))
            click('#enter')
            p.wait_for_url(dest)
            p.go_back()
            p.wait_for_selector('body.dusk #enter:visible[href$="/'+target+'/index.html"]')
        click('#clock')
        p.wait_for_selector('body:not(.dusk)')
        click('header a')
        p.wait_for_url(url+'index.html')
        assert not errors,errors
        print(width,'OK', flush=True)
        p.close()
    browser.close()
