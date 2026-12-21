"""Parcours mobile Havres 7, anciens liens et reprise de campagne."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
    page.set_default_timeout(12000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: errors.append(m.text[:1200]) if m.type=='error' else None)
    page.route(url+'**',lambda r:r.fulfill(path=root/r.request.url[len(url):].split('?')[0]))
    page.goto(url+'labs/havres/index.html?pixel=1#large')
    E=page.evaluate
    tap=page.tap
    page.wait_for_timeout(650)
    assert not errors,errors
    assert E('voxel && ocean && !location.search && !document.getElementById("styleSea")')
    page.screenshot(path='/tmp/port7.png')
    tap('#quay')
    tap('#works summary')
    funds=E('coin')
    page.select_option('#deck',index=2)
    page.select_option('#armor',index=1)
    page.select_option('#mount',index=1)
    page.select_option('#canvasRig',index=2)
    tap('#assemble')
    assert E('trip.log.armor===1&&trip.log.mount===1&&trip.log.canvasRig===2')
    assert E('coin')==funds-5 and E('trip.log.deck===2')
    tap('#quay')
    tap('#sailingPrefs summary')
    for key in ['stick','aimHelp','autoGuns']:
        page.check('#'+key)
    tap('#back')
    session=page.context.new_cdp_session(page)
    for event,x,y in [('Start',258,411),('Move',166,401)]:
        session.send('Input.dispatchTouchEvent',dict(type='touch'+event,touchPoints=[dict(x=x,y=y)]))
    page.wait_for_function("helm?.drag && !$('joystick').hidden && goal[0]<p.x")
    session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
    assert E("!helm && !goal && $('joystick').hidden")
    # Interception d’un navire de blocus dans la même sauvegarde.
    E("""()=>{
      const f=trip.log.front
      trip.log.raids=true;f.next=t;simulate(.04)
      const ship=fleet.ships.find(o=>o.blockade)
      Object.assign(p,{x:ship.x+15,y:ship.y,v:0})
      trip.log.truce=0
      $('autoGuns').checked=false
      fleet.battle.assault(ship)
      $('ammo').value='grape'
      $('salvo').onclick();t+=.8;fleet.battle.update()
      $('board').onclick();t+=2.1;fleet.battle.update()
    }""")
    assert E("$('deckFight').open && fleet.battle.boarding")
    while E("$('deckFight').open"):
        text=page.inner_text('#deckStatus')
        tap('#shelter' if 'mousquets' in text else '#volley' if 'charge' in text else '#push')
    assert E('trip.log.front.port===-1&&trip.log.captured.length===3')
    E("p.x=40;p.y=1200;trip.log.front.next=t;trip.log.raids=false;save()")
    E('''()=>{const l=trip.log;l.raids=true;l.front.next=t;frontTick(.04);save()}''')
    port=E('trip.log.front.port')
    assert port>=3
    page.reload()
    assert E('trip.log.front.port')==port
    assert E("trip.log.deck===2&&$('stick').checked&&$('autoGuns').checked")
    E('''()=>{const f=trip.log.front;f.pressure=99.99;p.x=40;p.y=1200;frontTick(.1)}''')
    assert E('trip.log.front.port===-1&&trip.log.owners['+str(port)+']===trip.log.front.side')
    E('''()=>{trip.log.raids=false;[p.x,p.y]=trip.ports[10];save()}''')
    page.reload()
    page.wait_for_function('!!voxel')
    assert E('trip.log.deck===2&&ocean')
    page.wait_for_timeout(650)
    assert E('trip.log.mount===1&&trip.log.armor===1')
    page.screenshot(path='/tmp/port7gl.png')
    E('''()=>{const l=trip.log;l.owners[10]=l.banner;[p.x,p.y]=trip.ports[10];coin=20;$('quay').click()}''')
    tap('#front summary')
    tap('#portYard')
    tap('#sign')
    assert E('coin===6&&trip.log.yards[10]&&protectedFlag(trip.log.partner)')
    page.reload()
    assert E('coin===6&&trip.log.yards[10]&&protectedFlag(trip.log.partner)')
    assert not errors,errors
    page.goto(url+'labs/havres/index.html?pixel=1#escadre')
    page.wait_for_function('lineBattle && !!voxel && !location.search')
    E('''()=>{const q=fleet.battle.target;q.x=p.x+23;q.y=p.y;q.hp=2;goal=null;$('autoGuns').checked=false;fleet.step(.01)}''')
    tap('#board')
    assert E("$('deckFight').open")
    page.screenshot(path='/tmp/board7.png')
    while E("$('deckFight').open"):
        text=page.inner_text('#deckStatus')
        tap('#shelter' if 'mousquets' in text else '#volley' if 'charge' in text else '#push')
    assert E('fleet.ships.some(q=>!q.ally&&q.hidden)')
    page.set_viewport_size(dict(width=844,height=390))
    page.wait_for_timeout(450)
    page.screenshot(path='/tmp/line7.png')
    assert not errors,errors
    browser.close()
