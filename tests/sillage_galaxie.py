from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import threading
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 for w,h in [(390,844),(1280,800)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=True,ignore_https_errors=True)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.on('console',lambda msg: errors.append(msg.text) if 'Shader Error' in msg.text else None)
  p.goto(f'http://127.0.0.1:{s.server_port}/labs/sillage/rts/?campagne=1')
  def tap(id):p.locator('#'+id).tap(timeout=40000)
  p.wait_for_selector('#mission')
  # Migrate a 9.0 save, preserving its damaged hull.
  p.evaluate('''() => {
   const s=localStorage,g=JSON.parse(s['sillage.atlas.v1']).worlds[0]
   g.ships[0].hp=53
   s['sillage.nacre.campaign.v1']=JSON.stringify(g)
   s.removeItem('sillage.atlas.v1')
  }''')
  p.reload()
  tap('mission');tap('atlas')
  assert '82 %' in p.inner_text('#fleetPick')
  tap('fleetPick label:first-child')
  p.screenshot(path=f'/tmp/g10{w}.png')
  tap('launch')
  assert 'Accélération' in p.inner_text('#traffic')
  tap('traffic button:first-of-type');p.wait_for_timeout(1600);p.screenshot(path=f'/tmp/view101{w}.png');tap('crossing button:first-child')
  tap('visit');p.wait_for_url('**/*system=1')
  tap('time button:last-child')
  p.wait_for_function("JSON.parse(localStorage['sillage.atlas.v1']).flights.length===0",timeout=60000)
  p.reload();p.wait_for_selector('#mission')
  print(w,p.inner_text('#fleet'),flush=True)
  assert len(p.locator('#fleet button').all())==4
  assert not errors,errors
  p.close()
