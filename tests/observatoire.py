"""Chronology, political map, local policy and launches on a phone viewport."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
    t = browser.new_page(viewport={'width': 390, 'height': 844}, has_touch=True)
    t.set_default_timeout(16000)
    errors = []
    t.on('pageerror', lambda e: errors.append(str(e)))
    t.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    t.route(url+'**', lambda r: r.fulfill(path=root/r.request.url[len(url):].split('?')[0]))
    t.goto(url+'labs/emergence/monde.html?continent&reprise&orbite')
    t.select_option('#layerWorld', index=5)
    t.select_option('#worldCity', index=30)
    t.tap('#strategy button:has-text("Restaurer")')
    assert t.get_attribute('#strategy button:has-text("Restaurer")','aria-pressed') == 'true'
    t.tap('#strategy button:has-text("Solaire")')
    t.tap('[data-next]')
    assert 'Thermique 0' in t.inner_text('#grids')
    t.evaluate('for(let i=0;i<7;i++)document.querySelector("[data-next]").click()')
    t.tap('#pages button:nth-child(5)')
    assert 'G8 ·' in t.inner_text('#reading')
    t.focus('#era')
    t.keyboard.press('Home')
    assert 'G1 ·' in t.inner_text('#reading')
    t.screenshot(path='/tmp/observatoire-mobile.png')
    t.tap('#pages button:nth-child(2)')
    t.tap('#follow')
    assert not t.is_visible('#inspector')
    t.reload()
    t.tap('#info')
    t.select_option('#layerWorld',index=6)
    t.select_option('#worldCity',index=30)
    assert t.get_attribute('#strategy button:has-text("Solaire")','aria-pressed') == 'true'
    t.select_option('#layerWorld',index=4)
    assert 'Retenue' in t.inner_text('#grids')
    assert not errors,errors
    browser.close()
    print('Émergence 5.0 · politiques, réseau, orbite, chronologie et reprise OK')
