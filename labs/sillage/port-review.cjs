// Run with node labs/sillage/port-review.cjs from the repository root.
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--no-sandbox']})
let phone=process.argv.includes('m'),p=await b.newPage({viewport:phone?{width:390,height:805}:{width:960,height:564},hasTouch:phone,reducedMotion:'reduce'})
p.on('pageerror',console.error);p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(-750))})
await p.route('**/*',r=>{let f=process.cwd()+new URL(r.request().url()).pathname;if(f.endsWith('/dock.js'))return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(f,'utf8').replace('renderer.render(world,camera)','renderer.render(world,camera); if(window.review)window.review.mesh=mesh')});if(f.endsWith('/port.js'))return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(f,'utf8').replace('root.visible=mode===5','window.review={station,camera,slice};root.visible=mode===5').replace('const glide=',"if(state==='berthed')p=window.captureP||1;const glide=")});return fs.existsSync(f)?r.fulfill({path:f}):r.abort()})
await p.goto('http://lab.test/labs/sillage/index.html')
const snap=async n=>{await p.waitForTimeout(1000);console.log(n,await p.evaluate(()=>[document.body.className,document.querySelector('#dock').dataset.phase,document.querySelector('#dock').dataset.berth,document.body.innerText.slice(0,160)]));await p.screenshot({path:'/tmp/bake28'+(phone?'m':'')+n+'.jpg',timeout:180000})}
async function snapshot(name){
 const data=await p.evaluate(()=>{
 const {station,mesh,camera,slice}=window.review
 const T=THREE,shapes={},items=[],v=new T.Matrix4(),local=station.matrixWorld.clone().invert()
 function take(m,ship=false){
 if(!m.isMesh)return
 const g=m.geometry
 if(!shapes[g.id])shapes[g.id]={p:Array.from(g.attributes.position.array),idx:g.index?Array.from(g.index.array):null,c:g.attributes.color?Array.from(g.attributes.color.array):null}
 const mats=[]
 for(let i=0;i<(m.isInstancedMesh?m.count:1);i++){
 v.multiplyMatrices(local,m.matrixWorld)
 if(m.isInstancedMesh)v.multiply(new T.Matrix4().fromArray(m.instanceMatrix.array,i*16))
 mats.push(v.toArray())
 }
 items.push({shape:g.id,col:m.material.color.toArray(),lit:!!m.material.isMeshBasicMaterial,ship,mats})
 }
 station.traverseVisible(m=>take(m))
 take(mesh,true)
 const plane=slice.clone().applyMatrix4(local)
 return {shapes,items,eye:camera.position.clone().applyMatrix4(local).toArray(),dir:camera.getWorldDirection(new T.Vector3()).toArray(),fov:camera.fov,normal:plane.normal.toArray(),constant:plane.constant}
 })
 fs.writeFileSync('/tmp/'+name+'.json',JSON.stringify(data))
}
const click=id=>p.evaluate(id=>document.getElementById(id).click(),id)
await p.waitForFunction(()=>document.querySelector('#dock').dataset.phase==='approach')
await p.addStyleTag({content:'body>*:not(canvas){display:none!important}'})
await snap('cover');await snapshot('approach')
await click('hangars')
await snap('details');await snapshot('bay'); await p.evaluate(()=>{window.captureP=.46;window.dispatchEvent(new Event('resize'))})
await snap('sas');await snapshot('gate')
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
