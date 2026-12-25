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
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=True)
  errors=[]
  p.on('pageerror',lambda e: (errors.append(str(e)),print(e.stack,flush=True)))
  p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
  p.on('console',lambda msg:errors.append(msg.text[:240]) if msg.type=='error' else None)
  p.goto(f'http://127.0.0.1:{s.server_port}/labs/sillage/rts/?campagne=1')
  def tap(s):p.locator('#'+s).tap()
  def snap(s):
   p.wait_for_timeout(850);p.screenshot(path=f'/tmp/{s}70{w}.png')
  p.wait_for_selector('#mission')
  snap('start')
  tap('mission');snap('map')
  tap('dismiss');tap('multi');tap('fleet button:nth-child(2)');tap('sectors button:nth-child(2)')
  tap('time button:last-child')
  p.wait_for_selector('#forge',timeout=130000)
  snap('choice')
  tap('forge')
  p.reload()
  p.wait_for_function('document.querySelector("#mission").textContent.includes("Tenir Forge")')
  assert not errors,errors
  print(w,'restored',p.locator('#mission').inner_text(),flush=True)
  p.close()
