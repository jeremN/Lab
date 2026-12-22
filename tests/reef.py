"""Plongée, récolte et persistance."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 390, 'height': 844},
                            has_touch=True, reduced_motion='reduce', is_mobile=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text[:900]) if m.type == 'error' else None)
    page.route(url+'**', lambda r: r.fulfill(path=root/r.request.url[len(url):].split('?')[0]))
    page.goto(url+'labs/flottaison/index.html#libre')
    tap=page.tap
    page.set_default_timeout(22000)
    def action(label):
        page.locator("#body button").filter(has_text=label).first.tap()
    def save():
        return page.evaluate("JSON.parse(localStorage['flottaison-1-sandbox'])")
    tap('#menu')
    action('Plongée')
    page.get_by_text('Récif',exact=True).tap()
    tap('#sink')
    tap('#sink')
    assert page.is_disabled('#extract')
    tap('#sink')
    page.wait_for_timeout(650)
    print(errors,flush=True)
    page.screenshot(path='/tmp/reef114m.png')
    assert not page.is_disabled('#mine')
    tap('#extract')
    assert save()['world']['reefs'][0]['choice']=='study'
    tap('#return')
    page.set_viewport_size({'width':1120,'height':750})
    page.emulate_media(reduced_motion='no-preference')
    page.reload()
    tap('#menu')
    action('Plongée')
    page.wait_for_function("document.querySelector('#depth').textContent.includes('préservée')")
    assert page.is_disabled('#extract')
    assert not page.is_visible('#mine')
    page.wait_for_timeout(650)
    page.screenshot(path='/tmp/reef114.png')
    page.get_by_text('Épave',exact=True).tap()
    page.wait_for_function("!document.querySelector('#extract').disabled && document.querySelector('#extract').textContent==='Extraire'")
    tap('#extract')
    assert save()['ocean']['ports'][0]['visits']==1
    page.get_by_text('Ruines',exact=True).tap()
    page.wait_for_function("!document.querySelector('#extract').disabled && document.querySelector('#extract').textContent==='Explorer'")
    tap('#extract')
    assert 0 in save()['society']['sites']
    assert not errors,errors
    browser.close()
