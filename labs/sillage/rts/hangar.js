import {veil} from './voile.mjs'
import {yards,hulls,refit,delegate} from './capitaines.mjs?v=220'
import {bodies} from './orbites.mjs?v=220'
import {mount} from './modules.js?v=220'
import {paint,equip,upgrade,freight,specialize} from './industrie.mjs?v=220'
import {zones} from './campagne.mjs'
const T=window.THREE,$=id=>document.getElementById(id)
export function hangar(get,models,load,pause,refresh){
 let renderer
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,2,.01,20)
 camera.position.set(0,-2,.94);camera.up.set(0,0,1);camera.lookAt(0,0,0)
 const light=new T.DirectionalLight(0xffefd2,3)
 light.position.set(-2,-1,4)
 scene.add(light,new T.HemisphereLight(0xcbeaff,0x90909b,1.8))
 const ring=new T.Mesh(new T.RingGeometry(.88,.9,64),new T.MeshBasicMaterial({color:0x29697b}))
 ring.position.z=-.42;scene.add(ring)
 const panel=$('hangar'),view=$('preview')
 $('outfit').onclick=()=>{
  pause();$('dock').close()
  const [g,q]=get()
  if(!q.hp||g.front?.result)return
  panel.showModal()
  $('unit').textContent=q.name
  if(!renderer&&window.WebGLRenderingContext){
   try{renderer=new T.WebGLRenderer({canvas:view,alpha:true,antialias:true});renderer.setSize(740,330,false)}catch{view.hidden=true}
  }
  let hull=q.hull||q.kind
  const picker=$('hull'),role=$('role')
  picker.replaceChildren()
  for(const key of (q.wing!=null?['drone']:yards[q.kind])){
   picker.add(new Option(hulls[key]?.[0]||'Chasseur',key))
  }
  picker.value=hull;role.value=q.doctrine||'';role.disabled=q.kind==='tanker'||q.wing!=null
  picker.onchange=()=>{hull=picker.value;load(hull);update()}
  load(hull)
  const kit={generator:0,paint:0,drive:0,armor:0,weapon:0,tank:0,cooler:0,...q.kit}
  const crew=$('crew')
  crew.value=q.crew||'';crew.onchange=()=>update()
  const keys=Object.keys(kit)
  let m,spin=.35
  view.onpointerdown=e=>view.setPointerCapture(e.pointerId)
  view.onpointermove=e=>{if(view.hasPointerCapture(e.pointerId))spin+=e.movementX*.017}
  function draw(){
   if(!panel.open){if(m){scene.remove(m);m.material.dispose()}return}
   if(m&&m.userData.kind!==hull){scene.remove(m);m.material.dispose();m=null}
   if(!m&&models.get(hull)){
    m=models.get(hull).clone();m.userData.kind=hull;m.material=m.material.clone()
    m.scale.setScalar(1.7/m.userData.length);scene.add(m)
   }
   if(m){mount(m,kit);m.rotation.z=spin;m.material.color.setHex(paint[kit.paint])}
   renderer?.render(scene,camera)
   requestAnimationFrame(draw)
  }
  draw()
  function update(){
   const p=veil({...q,hull,kit})
   $('fieldInfo').textContent=p.depth.toFixed(1)+' m · '+p.capacity+' pts · +'+p.rate+' pt/s après '+p.wait+' s'
   const cost=(crew.value!==(q.crew||'')?1500:0)+(hull===(q.hull||q.kind)?0:4000)+keys.filter(k=>k!=='paint'&&kit[k]!== (q.kit?.[k]||0)).length*2000
   $('fit').textContent='Équiper · '+cost/1000+' kt'
   $('fit').disabled=g.yard.metal<cost
   $('fit').onclick=()=>{g.yard.metal-=cost;q.crew=crew.value;equip(q,kit)
    if(hull!==(q.hull||q.kind))refit(q,hull)
    if(role.value!==(q.doctrine||''))delegate(g,q,role.value,bodies(g.time,g.front))
    refresh();panel.close()}
   $('stock').textContent=(g.yard.metal/1000).toFixed(1)+' kt · '+(kit.drive?'+26 % poussée, +40 % conso':'Propulsion standard')+(kit.cooler?' · dissipation +72 %':'')+(kit.tank?' · ergols +62 %':'')+(kit.armor?' · −30 % dégâts, +16 % masse':'')
   $('net').replaceChildren()
   function add(label,price,fn){
    const b=document.createElement('button');b.textContent=label;b.disabled=g.yard.metal<price
    b.onclick=()=>{fn();refresh();update()};$('net').append(b)
   }
   if(!g.yard.fast)add('Chantier II · 15 kt · durée −30 %',15000,()=>{g.yard.fast=true;g.yard.metal-=15000})
   g.front?.posts.forEach((p,i)=>{
    if(p.owner||p.contested)return
    const name=zones[i][0]
    if(!p.station)add('Station '+name+' · 10 kt',10000,()=>upgrade(g,i))
    else if(!p.role){
     add('Dépôt '+name+' · 6 kt · soins et ergols ×4',6000,()=>specialize(g,i,'depot'))
     add('Fonderie '+name+' · 6 kt · +7 t/s',6000,()=>specialize(g,i,'forge'))
    }else{
     const el=document.createElement('small')
     el.textContent=name+' · '+(p.role==='forge'?'Fonderie':'Dépôt')
     $('net').append(el)
    }
    if(p.station){
     for(const [k,text] of [['magazine','Arsenal · 25 t par missile · '+(p.rounds||0)+'/36'],['screen','Conduite de tir · interception +72 % à 240 km'],['slip','Cale · construction +22 %'],['clinic','Infirmerie · soigne à 240 km']]){
      if(!p[k])add(name+' · '+text+' · 5 kt',5000,()=>{p[k]=true;g.yard.metal-=5000})
      else $('net').append(' ✓ '+name+' · '+text)
     }
    }
    if(i&&g.ships[2].hp&&!g.front.posts[0].owner&&!g.front.posts[0].contested)
     add('Atlas · Rade ⇄ '+name,0,()=>{freight(g,i);panel.close()})
   })
  }
  for(const k of keys){
   const el=$(k);el.value=kit[k];el.disabled=k==='weapon'&&q.kind==='tanker'
   el.onchange=()=>{kit[k]=Number(el.value);update()}
  }
  update()
 }
 $('leave').onclick=()=>panel.close()
}
