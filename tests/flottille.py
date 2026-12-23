"""Direct links, mobile texture budget and reversible gallery controls."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/'
files = []
errors = []
def serve(route):
    path = root / route.request.url.removeprefix(url).split('?')[0]
    files.append(path.name)
    if path.is_file():
        route.fulfill(path=path)
    else:
        route.fulfill(status=404)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),
            args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    page.context.route(url+'**',serve)
    page.goto(url+'labs/sillage/index.html')
    page.tap('#hangars')
    page.tap('#gallery')
    names=['Essaim','Spectre','Prisme','Flèche']
    options=page.locator('#previewKind optgroup:first-child option').all_text_contents()
    assert [s.split(' · ')[0] for s in options]==names,options
    for name in names+['Citadelle','Foudre','Épervier']:
        assert page.locator('#hull option').filter(has_text=name).count()==1
    page.select_option('#previewKind','flagship')
    page.wait_for_selector('#dock[data-atlas="citadelle-1024"]')
    page.evaluate("location.hash='foudre'")
    page.wait_for_selector('#dock[data-atlas="foudre-1024"]')
    assert page.inner_text('#callsign')=='Foudre'
    print('Galerie et changement de lien OK',flush=True)
    for name,label in [
        ('spectre','Faire tourner l’anneau'),('prisme','Déployer le télescope'),
        ('fleche','Déployer les éventails'),('essaim','Lancer les drones'),
        ('soute','Déployer les conduites'),('nourrice','Sortir les bras'),('noria','Présenter le fret'),
        ('basalte','Lancer les trépans'),('etau','Ouvrir les mors'),('elingue','Sortir les fourches'),
        ('citadelle','Ouvrir les baies'),('foudre','Essai de recul'),('epervier','Déployer les ailes'),
        ('atlas','Sortir les raccords'),('cabestan','Manœuvrer les pinces'),('vigie','Balayage optique')]:
        page.goto('about:blank')
        files.clear()
        page.goto(url+'labs/sillage/index.html#'+('tanker' if name=='atlas' else name))
        key=name+'-1024'
        page.wait_for_selector(f'#dock[data-atlas="{key}"][data-relief="{key}"]')
        assert sorted(p for p in files if p.endswith('.bin'))==(['drone.bin','essaim.bin'] if name=='essaim' else [name+'.bin']),files
        assert not any(p.endswith(('-2048.webp','-4096.webp')) for p in files)
        page.tap('#toolsToggle')
        assert page.inner_text('#salute')==label
        page.tap('#salute')
        page.wait_for_selector('#dock[data-batteries=active]')
        if name=='essaim':page.wait_for_selector('#dock[data-drones]:not([data-drones="0"])')
        page.tap('#deploy')
        page.wait_for_selector('#deploy[data-position=open]')
        page.wait_for_selector('#dock[data-batteries=rest]')
        assert page.get_attribute('#dock','data-drones')=='0'
        assert not errors,errors
        print(name, 'OK',flush=True)
    page.goto('about:blank')
    page.add_init_script("localStorage.setItem('sillage-graphics','eco')")
    files.clear()
    page.goto(url+'labs/sillage/index.html#vigie')
    page.wait_for_selector('#dock[data-model=procedural]')
    assert 'vigie.bin' not in files
    assert not errors,errors
    browser.close()
