"""Vérifie les deux portraits et les cadrages sur mobile et bureau."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=1224,height=680),has_touch=True)
    page.route(url+'**',lambda route:route.fulfill(path=root/route.request.url.removeprefix(url).split("?")[0]))
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda e: errors.append(e.text) if e.type=='error' else None)
    for width,height in [(390,844),(1200,820)]:
        page.set_viewport_size(dict(width=width,height=height))
        page.goto(url+'labs/epreuves/portraits.html#mica')
        for person in ('Mica','Rune'):
            page.locator('aside button',has_text=person).tap()
            page.wait_for_selector('h1:text-is("'+person+'")')
            assert page.locator('#sheet').get_attribute('href')==person.lower()+'.webp'
            moods=page.locator('#moods button')
            moods.first.tap()
            shots=set()
            for i,button in enumerate(page.locator('nav button').all()):
                button.tap()
                assert button.get_attribute('aria-pressed')=='true'
                image=page.screenshot(path='/tmp/'+person+str(width)+'-'+str(i)+'.png')
                shots.add(image)
            assert len(shots)==4
            # Exclure les commandes de la comparaison des expressions.
            faces=set()
            for i,button in enumerate(moods.all()):
                button.tap()
                assert button.get_attribute('aria-pressed')=='true'
                faces.add(page.screenshot(path='/tmp/'+person+str(width)+'face'+str(i)+'.png',
                    clip=dict(x=width//2-122,y=height//2-100,width=244,height=235)))
            assert len(faces)==4
            assert not errors,errors
    browser.close()
