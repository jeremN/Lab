"""Integration checks with Chromium's software WebGPU adapter and WebGL."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
def serve(route):
    path=root/route.request.url.removeprefix(url).split('?')[0]
    if path.is_file():
        route.fulfill(path=path)
    else:
        route.fulfill(status=404)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which('chromium'),
            args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    t=browser.new_page(viewport={'width':960,'height':660},has_touch=True)
    errors=[]
    t.on('pageerror',lambda e: errors.append(str(e)))
    t.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    t.context.route(url+'**',serve)
    t.add_init_script("""window.requestAnimationFrame=f=>{if(f.name==='frame')window.tick=f;else setTimeout(()=>f(performance.now()),20)}""")
    E=t.evaluate
    t.on('pageerror',lambda e: print(e.stack[:500],flush=True))
    t.goto(url+'labs/faubourgs/index.html?gpu=0')
    E("district.ready")
    E("tick(1000);document.querySelector('#ledger').click();document.querySelector('#nextDay').click()")
    assert E("key==='faubourgs-v1'&&borough.book().day===2&&borough.book().heads>0")
    E("""document.querySelector('#works button').click()
        action={p:{x:1,z:1},before:copy()};apply({x:1,z:1},true);action=null
        for(const [i,kind] of ['Cathédrale','Pagode','Aqueduc','Débarcadère','Abbaye'].entries())
           state.items.push({kind,x:i*4-8,z:9,w:.92,a:0})
        rebuild();tick(1200);save()""")
    assert E("readVillage({format:'clairiere-2',village:JSON.parse(copy())}).borough.wood===borough.book().wood")
    E("document.querySelector('#frontLocal').checked=true;state.weather=3;for(let i=0;i<30;i++)animate(2+i*.1);tick(5200)")
    assert E('valley.pack.some(a=>a>0)')
    t.screenshot(path='/tmp/faub.png',style='header,footer,#ledger,#arrival,#handles{visibility:hidden!important}')
    t.reload();E("district.ready");assert E("borough.book().day===2")
    E("borough.book().wood=0;choose('Jardin');kind='Halle';action={};apply({x:1,z:1})")
    assert E('action===null')
    E("""state.h.fill(.6);state.items=[];delete state.borough
      for(const [i,kind] of ['Maison','Cultures','Moulin à vent','Fournil','Habitat','Forêt'].entries())
        state.items.push({kind,x:i*4-10,z:0,a:0,w:1,d:2,h:2.4,roof:0,trade:'Culture'})
      state.season=1;state.time=12;terrain();rebuild();borough.book()
      for(let j=0;j<5;j++)borough.advance()
      tick(7300)""")
    assert E("state.items.some(o=>o.kind==='Chemin')&&state.items.filter(o=>o.kind==='Maison').length===2")
    assert E("borough.book().bread>0&&readVillage({format:'clairiere-2',village:JSON.parse(copy())}).items.some(o=>o.stock)")
    E("""state.h.fill(.6)
        for(let i=0;i<N;i++)for(let j=69;j<=73;j++)state.h[i*N+j]=-.6
        state.items=[{kind:'Cultures',x:-4,z:0,w:1,a:0,stock:3},{kind:'Moulin à vent',x:3,z:0,w:1,a:0}]
        lands.advance(borough.book(),[])""")
    assert E("state.items[0].stock===3")
    E("""state.items.push({kind:'Pont',points:[[-2,0],[2,0]],w:1})
        lands.advance(borough.book(),[])""")
    assert E("state.items[1].stock===3")
    E("document.querySelector('#ledger').click();document.querySelector('#zoning button').click()")
    assert E("kind==='Habitat'&&!canPreview()")
    E('''state.h.fill(.6);state.items=[];delete state.borough
       for(const [i,kind] of ['Maison','Puits','Halle','Entrepôt','Château','Monastère','Hôtel de ville'].entries())
         state.items.push({kind,x:i*3-9,z:0,w:1,a:0,h:2,d:2,roof:0,trade:'Transport',stage:0})
       Object.assign(borough.book(),{food:90,coins:40,claims:4,orders:4})
       for(let i=0;i<3;i++)borough.advance()
       tick(7500);document.querySelector('#ledger').click()''')
    assert E("state.items[3].stage===3&&state.items[3].stock===0&&borough.book().news.includes('Brume')")
    E("document.querySelector('#annexes button').click();borough.advance()")
    assert E("readVillage({format:'clairiere-2',village:JSON.parse(copy())}).items[4].annex===1&&state.items[0].days===4")
    E('''state.borough.calendar=true;state.borough.day=7;state.season=2
         state.items.push({kind:'Cultures',soil:10,x:5,z:6,a:0,w:1})
         borough.advance();tick(7900)''')
    assert E("state.season===3&&state.items.find(o=>o.kind==='Cultures').soil===24")
    E('''for(let i=0;i<N;i++)for(let j=69;j<=73;j++)state.h[i*N+j]=-.6
         state.items[4].stage=0;borough.advance()''')
    assert E('state.items[4].stage===0')
    E("state.items.push({kind:'Pont',points:[[-2,0],[2,0]],w:1});borough.advance()")
    assert E('state.items[4].stage===1')
    E("document.getElementById('marketScene').click();tick(9900)")
    assert E("readVillage({format:'clairiere-2',village:JSON.parse(copy())}).borough.heads===6")
    t.screenshot(path='/tmp/market25.png',style='header,footer,#ledger,#arrival,#handles{visibility:hidden!important}')
    E("document.getElementById('undo').click()")
    assert E('state.items[4].stage===1')
    E("""state.h.fill(.6);state.items=[{kind:'Entrepôt',stage:3,x:-9,z:0,w:1,stock:0},{kind:'Halle',x:9,z:0,w:1}]
        state.borough={haulDays:true,day:1,food:12,heads:1,coins:0,wood:0,joy:65,deliveries:[]}
        realm.advance(state.borough,[{kind:'Maison',x:0,z:2}],['Transport'])""")
    assert E("state.items[0].inTransit.qty===3&&state.borough.food===9")
    E("for(let i=0;i<2;i++)realm.advance(state.borough,[],[])")
    assert E("state.items[0].stock===0")
    E("realm.advance(state.borough,[],[])")
    assert E("state.items[0].stock===3&&!state.items[0].inTransit")
    assert not errors,errors
    print('Faubourgs OK')
    browser.close()
