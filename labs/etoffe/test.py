from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--enable-unsafe-webgpu','--use-angle=swiftshader','--enable-features=Vulkan'])
 for w,h in [(1200,820),(390,844)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=w<500)
  p.set_default_timeout(40000)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.on('console',lambda m:print(m.text[:300]) if m.type=='error' else None)
  if len(sys.argv)>1: p.route("**/atelier-test",lambda route:route.fulfill(content_type="text/html",body=open(sys.argv[1]).read()))
  p.goto("http://127.0.0.1:8490/"+("atelier-test" if len(sys.argv)>1 else "labs/etoffe/"))
  p.wait_for_timeout(950);print(errors,flush=True)
  p.evaluate("$('#pause').click()")
  p.screenshot(path=f'./Etoffe-{w}.png')
  p.mouse.move((880 if w>500 else 390)/2,h*(.59 if w>500 else .36))
  p.mouse.down()
  assert p.evaluate("!!grab")
  p.mouse.move(300,300)
  p.mouse.up()
  p.evaluate("tabs[3].click();$('#save').click()")
  if w>500:
   with p.expect_download() as dl:p.click('#glb')
   dl.value.save_as('./Etoffe.glb')
  p.evaluate("tabs[1].click();$('#sew').click()")
  assert p.evaluate("parts[0].open")
  box=p.locator('#pattern').bounding_box()
  p.mouse.click(box['x']+box['width']*.75,box['y']+box['height']*.64)
  p.screenshot(path=f'./Patron-{w}.png')
  p.evaluate("tabs[3].click();$('#library button').click()")
  assert p.evaluate('state.joined && state.length===216')
  p.evaluate("$('#play').click();$('#play').click();tabs[2].click();$('#gpu').click()")
  p.wait_for_function("!$('#gpu').disabled")
  print(w,p.inner_text('#engine'),p.evaluate('clock'),errors,flush=True)
  p.wait_for_timeout(600)
  print(p.evaluate('clock'),errors,flush=True)
  assert not errors
  p.close()
