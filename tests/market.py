"""Visite du marché, repas et persistance."""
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
    page.set_default_timeout(45000)
    def action(label):
        page.locator('#body button').filter(has_text=label).first.tap()
    def save():
        return page.evaluate("JSON.parse(localStorage['flottaison-1-sandbox'])")
    tap('[data-tab=people]')
    action('Marché du quai')
    page.wait_for_timeout(800)
    print(errors,flush=True)
    page.screenshot(path='/tmp/market113m.png')
    tap('#return')
    tap('[data-tab=people]')
    action('Partager 2 vivres')
    assert save()['morale']==84
    page.set_viewport_size({'width':1140,'height':750})
    page.reload()
    tap('[data-tab=people]')
    assert page.get_by_text('Partager 2 vivres',exact=False).is_disabled()
    action('Marché de nuit')
    page.wait_for_timeout(800)
    page.screenshot(path='/tmp/market113.png')
    assert save()['morale']==84
    page.evaluate("""() => {
      const key='flottaison-1-sandbox', game=JSON.parse(localStorage[key])
      game.morale=36
      delete game.meal
      localStorage[key]=JSON.stringify(game)
    }""")
    page.emulate_media(reduced_motion='no-preference')
    page.reload()
    tap('[data-tab=people]')
    action('Manifestation')
    page.wait_for_timeout(1200)
    page.screenshot(path='/tmp/demo113.png')
    tap('#return')
    tap('[data-tab=people]')
    action('Partager 2 vivres')
    assert save()['morale']==42
    assert page.get_by_text('Repas partagé',exact=False).count()
    assert not errors,errors
    browser.close()
