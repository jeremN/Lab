"""Carte de pollution et installation de filtres sur mobile et bureau."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),
            args=['--enable-unsafe-swiftshader'])
    for mobile in (True, False):
        t = browser.new_page(viewport={'width': 390 if mobile else 1100, 'height': 790},
                             has_touch=mobile, reduced_motion='reduce')
        errors = []
        t.on('pageerror', lambda e: errors.append(str(e)))
        t.on('console', lambda m: errors.append(m.text[:900]) if m.type == 'error' else None)
        t.route(url+'**', lambda r: r.fulfill(path=root/r.request.url[len(url):].split('?')[0]))
        t.goto(url+'labs/emergence/monde.html?continent&reprise&orbite')
        click = t.tap if mobile else t.click
        click('#openArchive')
        click('[data-count="100"]')
        t.wait_for_function("document.querySelector('[data-next]').textContent.endsWith('G100')")
        if mobile:
            click('#info')
        click('#pages button:nth-child(7)')
        if not t.is_visible('#airPeak'):
            t.select_option('#worldCity', label='Aube 3')
        click('#airPeak')
        assert t.locator('#layerWorld').input_value() == 'Pollution'
        assert t.locator('#airTrend span').count()==8
        print(t.inner_text('#airPanel'),flush=True)
        click('#airInstall')
        assert '1/2' in t.inner_text('#airStock')
        click('[data-next]')
        assert '1/2' in t.inner_text('#airStock')
        assert t.locator('#inspector').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
        t.locator('#airPanel').evaluate("e=>e.scrollIntoView({block:'start'})")
        t.wait_for_timeout(650)
        assert t.locator('#airCity').bounding_box()['y'] >= t.locator('#pages').evaluate('e=>e.getBoundingClientRect().bottom')
        t.screenshot(path='/tmp/'+('airmobile' if mobile else 'airbureau')+'204.png')
        click('#airMap')
        assert t.input_value('#layerWorld')=='Peuples'
        assert not errors,errors
        t.close()
    browser.close()
