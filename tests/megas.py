"""Construction et visite des mégastructures sur le globe."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),
            args=['--enable-unsafe-swiftshader'])
    for mobile in (False, True):
        t = browser.new_page(viewport={'width': 390 if mobile else 1100, 'height': 790},
                             has_touch=mobile, reduced_motion='reduce')
        errors = []
        t.on('pageerror', lambda e: errors.append(e.stack))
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
        label='Tour des vents' if mobile else 'Jardins en spirale'
        t.select_option('#megaChoice', label=label)
        click('#megaBuild')
        click('#megaBuild')
        assert 'pause' in t.inner_text('#megaStatus')
        click('#megaBuild')
        for n in (2,3):
            click('[data-next]')
            print(t.inner_text('#megaSite'),flush=True)
            assert t.locator('#megaStage').evaluate('e=>e.value')==n
        assert t.locator('#inspector').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
        name='vents' if mobile else 'spirale'
        t.locator('#megaSite').evaluate("e=>e.scrollIntoView({block:'start'})")
        t.screenshot(path='/tmp/'+name+'menu210.png')
        click('#megaVisit')
        assert label in t.inner_text('#rideStatus')
        t.wait_for_timeout(900)
        t.select_option('#lighting',value='day')
        t.wait_for_timeout(900)
        t.screenshot(path='/tmp/'+name+'210.png')
        click('#models')
        t.select_option('#showroom select',label=label)
        t.wait_for_timeout(700)
        t.screenshot(path='/tmp/'+name+'modele210.png')
        click('#showroom form button:last-child')
        click('#leaveFilm')
        assert 'En service' in t.inner_text('#megaStatus')
        assert not errors,errors
        t.close()
    browser.close()
