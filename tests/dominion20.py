"""Contrôle du passage d'un vaisseau adverse à l'escadre et du solde après victoire."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
root=Path(__file__).resolve().parents[1]
def route(r):
 path=root/r.request.url.removeprefix('http://localhost/')
 if path.name=='dominion.js':
  r.fulfill(content_type='application/javascript',body=path.read_text()+"""
  window.drill=()=>{
   reset(0)
   const enemy=ships.find(s=>s.userData.enemy)
   enemy.position.set(0,20,0)
   enemy.userData.hp=1
   boarding=true
   for(let i=0;i<42;i++)flight(.05)
   if(enemy.userData.enemy||captures!==1)return false
   for(const s of ships)if(s.userData.enemy)s.visible=false
   flight(.01)
   return ledger.balance===10
  }""")
 else:r.fulfill(path=path)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.route('http://localhost/**',route)
 p.goto('http://localhost/labs/sillage/dominion.html')
 p.wait_for_function('!!window.drill')
 assert p.evaluate('drill()'),errors
 p.get_by_text('Arsenal',exact=True).tap()
 p.locator('#parts button').first.tap()
 p.reload()
 p.wait_for_function('!!window.drill')
 assert p.evaluate('JSON.parse(localStorage.dominionYard).balance===5')
 p.wait_for_function("document.getElementById('status').textContent.includes('12 PV')")
 assert not errors,errors
 b.close()
