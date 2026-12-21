from playwright.sync_api import sync_playwright
from shutil import which
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=960,height=620))
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8123/labs/sillage/dominion.html#cale')
    page.wait_for_selector('#sectors button',timeout=8000)
    page.wait_for_timeout(800)
    page.screenshot(path='/tmp/cale.png')
    for title in ['Coupe','Salve','Espace','Cale']:
        page.get_by_text(title,exact=True).click()
    page.locator('#sectors button').first.click()
    page.get_by_text('Hangar',exact=True).click()
    page.get_by_text('Espace',exact=True).wait_for()
    assert not errors,errors
    browser.close()
