"""Contrôle du repère de la tête, du pavillon et des motifs dans le vrai Canvas."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'labs/miso'
def serve(route):
    file=root/route.request.url.split('/')[-1].split('?')[0]
    if file.name!='miso.js':
        return route.fulfill(path=file)
    route.fulfill(content_type='application/javascript',body=file.read_text().split('\nresize();update();save()')[0]+"""
    canvas.width=360;canvas.height=320
    ctx.translate(180,245)
    ctx.lineJoin=ctx.lineCap='round'
    const fill=ctx.fill.bind(ctx)
    let mats
    ctx.fill=p=>{
      if(mats.has(p))mats.get(p).push(ctx.getTransform())
      fill(p)
    }
    window.check=()=>{
      let poses=0
      for(const coat of ['black','ginger']){
        pet.coat=coat
        for(let i=0;i<=30;i++){
          const f=i/30
          for(const state of [{running:f},{sleep:f},{curl:f},{happy:f},{view:Math.abs(1-2*f)},{stretch:f},{eat:f}]){
            mats=new Map([[faceShape,[]],[earShape,[]],[earPatch,[]]])
            ctx.clearRect(-180,-245,360,320)
            kitten({...state,time:f*3,phase:f*2*PI})
            const face=mats.get(faceShape), ears=mats.get(earShape), patches=mats.get(earPatch)
            if(face.length!==2||ears.length!==4||patches.length!==(coat==='ginger'?2:0))throw Error('Tracé absent')
            const inv=face[1].inverse()
            for(let j=0;j<2;j++){
              const m=inv.multiply(ears[2+j])
              if(Math.abs(m.e-(j?35:-35))>1e-6||Math.abs(m.f+28)>1e-6)throw Error('Pivot déplacé')
              if(Math.abs(Math.hypot(m.a,m.b)-1)>1e-6||Math.abs(Math.hypot(m.c,m.d)-1)>1e-6)throw Error('Pavillon étiré')
              if(ears[j].toString()!==ears[j+2].toString())throw Error('Liseré déplacé')
              if(patches[j]&&patches[j].toString()!==ears[j+2].toString())throw Error('Motif déplacé')
            }
            if(Math.abs(Math.hypot(face[1].a,face[1].b)-1)>1e-6)throw Error('Échelle du crâne')
            poses++
          }
        }
      }
      return poses
    }
    """)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=browser.new_page()
    p.route('http://localhost/**',serve)
    p.goto('http://localhost/index.html?mode=2d')
    assert p.evaluate('window.check()')==434
    browser.close()
