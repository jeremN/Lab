"""Carte de raid, tir de chaîne et débarquement sans destruction."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
    page.set_default_timeout(45000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: errors.append(m.text[:1200]) if m.type=='error' else None)
    page.route(url+'**',lambda r:r.fulfill(path=root/r.request.url[len(url):].split('?')[0]))
    page.goto(url+'labs/havres/index.html?pixel=1#large')
    E=page.evaluate
    tap=page.tap
    page.wait_for_function('!!voxel && !!fleet.mail')
    tap('#battles')
    page.select_option('#objective','4')
    page.select_option('#flank','-1')
    page.screenshot(path='/tmp/plan100.png')
    tap('#dispatch')
    page.wait_for_function('lineBattle && !!campaign')
    assert E('campaign.flank===-1')
    page.reload()
    page.wait_for_function('lineBattle && !!campaign')
    assert E('campaign.flank===-1')
    page.set_viewport_size(dict(width=1120,height=740))
    page.select_option('#lineOrder',index=5)
    E("""()=>{
      for(const o of fleet.ships)if(!o.ally)o.hp=0
      $('autoGuns').checked=false
      const {x,y}=fleet.objective
      Object.assign(p,{x,y:y+44,v:0,a:0,reload:0})
      goal=null
      fleet.step(0)
    }""")
    assert page.is_disabled('#landParty')
    page.select_option('#ammo','chain')
    tap('#salvo')
    page.wait_for_function("!$('landParty').disabled")
    tap('#landParty')
    page.wait_for_function("fleet.party.progress>.32")
    page.screenshot(path='/tmp/rade100.png')
    E("for(let i=0;i<100&&!$('afterLine').open;i++){t+=.08;fleet.step(.08)}")
    assert E("fleet.guns[0].hp>0 && $('afterLine').open && $('resultLine').textContent.includes('Victoire')")
    tap('#returnLine')
    assert E("!lineBattle && trip.log.owners[4]===trip.log.banner")
    page.reload()
    page.wait_for_function('!lineBattle && trip.log.owners[4]===trip.log.banner')
    assert not errors,errors
    browser.close()
