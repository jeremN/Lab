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
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(f'http://127.0.0.1:{s.server_port}/labs/estampe/jardin.html')
  p.wait_for_function("document.querySelector('#round').textContent.length>0")
  p.screenshot(path=f'/tmp/es{w}.png')
  p.locator('#switch').tap()
  assert 'Renard' in p.inner_text('#switch')
  unit=w/(2*max(8.7,9.25*w/h))
  for x,z in [(0,-4.65),(4,2.32),(-4,2.32)]:
   p.touchscreen.tap(int(w/2+x*unit),int(h/2+z*.8*unit));p.wait_for_timeout(1050)
  p.wait_for_selector("dialog[open]",timeout=8000)
  p.locator("section button:first-child").tap()
  p.wait_for_function("document.querySelector('#round').textContent.includes('Vague 2')")
  print(w,p.inner_text('#round'),flush=True)
  # A broad sweep should consume ink and remain inside the stone platform.
  p.mouse.move(w/2-5*unit,h/2)
  p.mouse.down()
  p.mouse.move(w/2+5*unit,h/2,steps=6)
  p.screenshot(path=f'/tmp/es-ink{w}.png')
  p.mouse.up()
  assert p.evaluate("parseFloat(document.querySelector('#ink i').style.width)<100")
  assert not errors,errors
  p.close()
