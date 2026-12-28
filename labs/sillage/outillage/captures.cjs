const {chromium}=require('playwright'),fs=require('fs'),path=require('path')
;(async()=>{
const mode=process.argv[2]||'after',mobile=mode.includes('phone')
const out=path.resolve(process.argv[3]||'.')
const before=mode==='before'
fs.mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']})
let p=await browser.newPage({viewport:mobile?{width:390,height:830}:{width:1320,height:780},reducedMotion:'reduce',hasTouch:mobile})
p.on('pageerror',console.error)
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(-1100))})
await p.route('**/*',r=>{
let u=new URL(r.request().url()),a=u.pathname,f=path.resolve('../..','.'+a)
if(u.host!=='lab.test'||!f.startsWith(path.resolve('../..')+'/')||!fs.existsSync(f))return r.abort()
if(a.endsWith('/dock.js'))return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(before?path.resolve(out,'before.js'):'dock.js','utf8').replace('  const clearance=', '  window.pose=(a,e,z)=>{angle=a;elevation=e;zoom=z;request()};const clearance=').replace('  renderer.render(world,camera)','  renderer.render(world,camera);window.frameCount=(window.frameCount||0)+1')})
return r.fulfill({path:f})
})
await p.goto('http://lab.test/labs/sillage/index.html#rempart')
await p.waitForFunction(old=>(old||document.querySelector('#dock').dataset.service)&&window.pose&&document.querySelector('#dock').dataset.relief?.startsWith('rempart'),before,{timeout:90000})
console.log(await p.evaluate(()=>document.querySelector('#dock').dataset.atlas))
await p.addStyleTag({content:'#serviceLink{display:none!important}' });let i=0
for(let [a,e,z] of [[.62,.49,1.08],[-1.02,.34,1.06],[.24,.39,2.1]]){
await p.evaluate(([a,e,z])=>{window.frameCount=0;window.pose(a,e,z)},[a,e,z])
await p.waitForFunction(()=>window.frameCount>0)
await p.waitForTimeout(300)
await p.screenshot({path:path.join(out,mode+(i++)+'.png'),timeout:20000})
if(mobile)break
}
await browser.close()})().catch(e=>{console.error(e);process.exit(1)})
