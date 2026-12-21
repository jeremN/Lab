"""Mobile controls and bilateral policy persistence on the two new layers."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.route(url+'**',lambda r:r.fulfill(path=root/r.request.url[len(url):].split('?')[0]))
    page.goto(url+'labs/emergence/monde.html?continent&reprise&orbite')
    try:
        page.tap('#openArchive')
        page.tap('[data-count="12"]')
        page.wait_for_function("document.querySelector('[data-next]').textContent.endsWith('G12')")
        page.select_option('#layerWorld',label='Influence')
        page.select_option('#stateList',index=1)
        page.select_option('#neighbour',value='3')
        page.select_option('#mandate',value='2')
        assert 'crédit' in page.inner_text('#foreignOrder')
        page.tap('#showCommerce')
        assert page.input_value('#layerWorld')=='Commerce'
        assert 'Exports' in page.inner_text('#nationalTrade')
        assert page.locator('#inspector').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        page.tap('[data-next]')
        assert page.input_value('#mandate')=='2'
        page.reload()
        page.select_option('#layerWorld',label='Commerce')
        page.select_option('#stateList',index=1)
        page.select_option('#neighbour',value='3')
        assert page.input_value('#mandate')=='2'
        assert not errors,errors
    finally:
        print(errors)
        browser.close()
