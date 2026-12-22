"""Verify the advanced settlement controls on touch and desktop layouts."""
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
        t.select_option('#worldCity', label='Aube 3')
        click('#pages button:nth-child(4)')
        click('#street')
        assert t.input_value('#altitudeTrack') == '1000'
        assert t.is_visible('#switchWalk')
        click('#leaveFilm')
        click('#pages button:nth-child(7)')
        assert 'Forum solaire' in t.inner_text('#localReport')
        assert 'historiques' in t.inner_text('#neighbourhoods')
        assert 'en stock' in t.inner_text('#repairFlow')
        assert 'congestion' in t.inner_text('#commute')
        t.select_option('#transitPolicy', value='2')
        assert 'tronçon' in t.inner_text('#transitHint')
        t.select_option('#investment', value='2')
        assert 'pollution' in t.inner_text('#cost')
        assert t.locator('#inspector').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
        for link in ['runway', 'offshore', 'capital']:
            click('#'+link)
            t.wait_for_timeout(450)
            assert 'Aube 3' in t.inner_text('#rideStatus')
            assert t.locator('#earth').evaluate('(e)=>e.clientWidth===innerWidth && e.clientHeight===innerHeight')
            assert t.locator('#filmBar').evaluate('(e)=>e.getBoundingClientRect().right<=innerWidth+1')
            click('#leaveFilm')
            assert t.is_visible('#runway')
        click('[data-next]')
        assert t.input_value('#investment') == '2'
        assert t.input_value('#transitPolicy') == '2'
        t.close()
        assert not errors, errors
    browser.close()
