"""Depuis la racine du Lab, python tests/valbrume.py avec Playwright et Chromium."""
from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import threading, shutil
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'))
 for w,h in [(390,844),(1280,800)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=True)
  errors=[]
  p.on('pageerror',errors.append)
  p.set_default_timeout(20000)
  p.goto(f'http://127.0.0.1:{s.server_port}/labs/valbrume/')

  def tap(t):p.get_by_role('button',name=t).first.tap()
  p.wait_for_selector('#actions button');p.wait_for_timeout(500)
  for i,(act,ok) in enumerate([('Parler','Prendre'),('Recueillir','Garder'),('Accorder','Vers le bois'),('Affronter','')]):
   tap('Aller');p.get_by_role('button',name=act).wait_for();p.wait_for_timeout(400);tap(act)
   if ok:tap(ok)
   if i==1:
    p.reload();p.wait_for_selector('#actions button')

  for k in ['Frapper','Parer','Cloche','Frapper','Parer','Cloche']:
   tap(k);p.wait_for_timeout(600)
  tap('Revenir');tap('Aller');tap('Rendre');tap('Rejouer')
  assert not errors,errors
  p.close()
  print(w,'OK',flush=True)
