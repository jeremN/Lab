'use strict'
const selection=new Set(),markers=new T.Group()
scene.add(markers)
const marks=[],badge=new T.MeshBasicMaterial({color:0xffbe56,depthTest:false,transparent:true,opacity:.94})
const ringShape=new T.TorusGeometry(.24,.044,6,24)
let stack=false,stamp=null,modelIndex=-1
function anchor(o){
 if(!o.points)return [o.x,o.z]
 const [x,z]=o.points[0],[u,v]=o.points.at(-1)
 return [(x+u)/2,(z+v)/2]
}
function mark(){
 let n=0
 for(const i of selection){
  const o=state.items[i]
  if(!o)continue
  if(n===marks.length){
   const b=new T.Mesh(ringShape,badge)
   b.renderOrder=111;markers.add(b);marks.push(b)
  }
  const b=marks[n++],[x,z]=anchor(o)
  b.position.set(x,height(x,z)+(o.h||.25)+.2,z);b.quaternion.copy(camera.quaternion);b.visible=true
 }
 for(;n<marks.length;n++)marks[n].visible=false
 dirty=true
}
function clearGroup(){selection.clear();mark();stamp=null;modelIndex=-1}
function shifted(q,dx,dz){
 return q.points?{...q,points:q.points.map(([x,z])=>[x+dx,z+dz])}:{...q,x:q.x+dx,z:q.z+dz}
}
function movable(items){
 return items.every(o=>(o.points||[anchor(o)]).every(([x,z])=>max(abs(x),abs(z))<=18&&inside(x,z)))
}
function placeStamp(p){
 const moved=stamp.map(o=>shifted(o,p.x,p.z))
 if(!movable(moved)){$('#hint').textContent='Essaie plus près du centre';return}
 const before=copy()
 selection.clear()
 for(const o of structuredClone(moved)){selection.add(state.items.length);state.items.push(o)}
 modelIndex=-1;stamp=null;record(before);rebuild();mark();settings()
}
function template(){
 const items=[...selection].map(i=>state.items[i])
 const centers=items.map(anchor)
 const avg=k=>centers.reduce((sum,c)=>sum+c[k],0)/items.length
 const x=avg(0),z=avg(1)
 return items.map(o=>shifted(o,-x,-z))
}
function models(){
 try{return JSON.parse(localStorage.getItem(storagePrefix+'models')||'[]')}catch{return []}
}
function saveModel(){
 const name=prompt('Nom de la construction')
 if(!name?.trim())return
 try{
  localStorage.setItem(storagePrefix+'models',JSON.stringify([...models(),{name:name.slice(0,40),items:template()}]))
  settings()
 }catch{$('#hint').textContent='Stockage local plein'}
}
function control(parent,label,fn,active){
 const b=document.createElement('button');b.textContent=label;b.onclick=fn
 if(active!=null)b.setAttribute('aria-pressed',String(active))
 if(icons[label]){b.innerHTML=icon(label);b.title=label;b.setAttribute('aria-label',label)}
 parent.append(b)
}
function groupPanel(el,hint){
 hint.textContent=stamp?'Touche le sol pour poser le modèle':selection.size?selection.size+' sélectionné(s) · Glisse pour déplacer':'Touche les éléments à regrouper'
 if(stamp){
  control(el,'Tourner',()=>turnStamp(false))
  control(el,'Miroir',()=>turnStamp(true))
 }
 if(selection.size){
  control(el,'Dupliquer',()=>{modelIndex=-1;stamp=template();settings()})
  control(el,'Conserver',saveModel)
  control(el,'Effacer',()=>{
   const before=copy();state.items=state.items.filter((o,i)=>!selection.has(i))
   clearGroup();rebuild();record(before);settings()
  })
 }
 if(selection.size||stamp)control(el,'Terminer',()=>{clearGroup();settings()})
 const entries=models()
 if(entries.length){
  const list=document.createElement('select')
  list.setAttribute('aria-label','Bibliothèque');list.add(new Option('Mes modèles',''))
  entries.forEach((v,i)=>list.add(new Option(v.name,i)))
  list.value=modelIndex<0?'':String(modelIndex)
  list.onchange=()=>{
   modelIndex=list.value===''?-1:+list.value
   stamp=entries[modelIndex]?.items||null;settings()
  }
  el.append(list)
  if(entries[modelIndex])control(el,'Oublier le modèle',()=>{
   if(!confirm('Retirer « '+entries[modelIndex].name+' » de la bibliothèque ?'))return
   entries.splice(modelIndex,1)
   localStorage.setItem(storagePrefix+'models',JSON.stringify(entries))
   clearGroup();settings()
  })
 }
}
function beginGroup(i,p){
 if(stamp){placeStamp(p);action=null;return}
 if(i<0){clearGroup();action=null;settings();return}
 action.was=selection.has(i);action.target=i;selection.add(i)
 action.batch=[...selection].map(j=>[j,state.items[j]])
 mark()
}
function moveGroup(dx,dz){
 if(hypot(dx,dz)<.1)return
 const items=action.batch.map(([,o])=>shifted(o,dx,dz))
 if(!movable(items))return
 action.batch.forEach(([j],k)=>state.items[j]=items[k]);mark()
 action.changed=deferred=dirty=true
}
function sample(o){
 if(!o?.kind||o.roof==null){$('#hint').textContent='Choisis une maison ou une tour';return}
 const keys=['style','age','form','slope','eave','bow','wood','jetty','noIvy','beams','glass','masonry','roof','faces','frame']
 finish=Object.fromEntries(keys.filter(k=>o[k]!=null).map(k=>[k,o[k]]))
 roof=o.roof;profile=o.form||forms[0];selectedStyle=o.style||'Vallon';age=o.age??.12
 choose('Bâtir')
 $('#hint').textContent='Aspect prélevé · Dessine le nouveau bâtiment'
}
function describeGesture(o,hit,e){
 const v=facadePoint(o,hit)
 const n=max(1,Math.floor(o.w/1.26)),index=clamp(Math.floor((v.x/o.w+.5)*n),0,n-1)
 const sign=Math.sign(v.z),detail=o.openings?.[sign+','+index]
 const entry=entrance(o,sign)
 const slot=entry==null?Math.floor(n/2):clamp(Math.floor((entry/o.w+.5)*n),0,n-1)
 const door=detail?detail==='Porte':(sign===1||entry!=null)&&index===slot&&!o.closed
 const startY=e.clientY
 return {v,door,startY,sign}
}
function pull(e){
 const {v,door,startY,sign}=action.pull,o=state.items[selected],q=action.original
 const delta=(startY-e.clientY)*2*camera.top/innerHeight
 if(v.y>q.h+(q.levels||0)*1.55-.18)o.levels=clamp((q.levels||0)+Math.round(delta/1.12),0,4)
 else if(door)o.arch=delta>.32
 else{o.balcony=delta<-.24;o.back=sign<0}
 action.changed=dirty=deferred=true
}
function constructionOptions(el,o,list,slider){
 if(typeof parcel!=='undefined'&&parcel.is(kind))return
 if(tool==='Bâtir'||tool==='Mur'&&kind!=='Clôture'||o?.kind==='Mur'){
  control(el,'Aimant',()=>{snap=!snap;settings()},snap)
 }
 if(tool==='Bâtir'){
  if(kind==='Maison')control(el,'Empiler',()=>{stack=!stack;settings()},stack)
  if(finish)control(el,'Réinitialiser',()=>{finish=null;age=.24;profile=forms[0];settings()})
 }
 if((tool==='Bâtir'&&!kind.startsWith('Tour'))||o?.kind==='Maison'){
  list('Forme du toit',forms,o?.form||profile,v=>{
   profile=v
   if(o){const before=copy();o.form=v;record(before);rebuild()}
  })
 }
 if(o?.kind==='Maison'){
  if(!o.plan){
   slider('Courbure du mur',-1.8,1.8,o.arc||0,v=>{o.arc=v;rebuild()})
   list('Extension',['Aucune','Aile','Tour intégrée'],o.extra||'Aucune',v=>{
    const before=copy()
    if(v==='Aucune')delete o.extra
    else o.extra=v
    record(before);rebuild()
   })
  }
  slider('Débord',.05,.64,o.eave??.32,v=>{o.eave=v;rebuild()})
  slider('Courbe du toit',-.65,.65,o.bow||0,v=>{o.bow=v;rebuild()})
  if(typeof craft!=='undefined'){
   for(const [name,field,min,max,base] of [['Creux du faîtage','sag',-.55,.55,.067],['Torsion','twist',-.45,.45,.027],['Inclinaison','lean',-.55,.55,0],['Galbe des murs','bulge',0,2,1],['Encorbellement','overhang',0,.72,o.jetty?.29:0]]){
    slider(name,min,max,o[field]??base,v=>{o[field]=v;if(field==='overhang')o.jetty=v>0;rebuild()})
   }
  }
  slider('Étages',0,4,o.levels||0,v=>{o.levels=Math.round(v);rebuild()},1)
  control(el,'Arche',()=>{const before=copy();o.arch=!o.arch;rebuild();record(before);settings()},o.arch||false)
 }
}
function stackOn(o){
 const support=volumes.filter(q=>q.id!==action.index&&q.kind==='Maison'&&footprintAt(q,o.x,o.z)).sort((a,b)=>b.floor+b.h-a.floor-a.h)[0]
 if(!support||support.w<1.6||support.d<1.6)return
 const q=state.items[support.id]
 q.form='Terrasse';q.noChimney=true
 o.w=min(o.w,support.w-.18);o.d=min(o.d,support.d-.18)
 o.x=support.x;o.z=support.z;o.a=support.a
 o.onTop=support.floor+support.h+.18-wallBase(o)
}

const finishes={Chaux:0xfff0cc,Argile:0xe8936f,Sauge:0x9cba9d,Azur:0x91b3c5,Pierre:0xb1a692,Bois:0xab7149,Région:null}
let paint='Chaux'
function recipe(){
 const pick=list=>list[Math.floor(Math.random()*list.length)]
 return {style:pick(Object.keys(styles)),form:pick(forms.slice(0,3)),roof:pick([0,1,2,3]),
  frame:Math.random()<.6,gallery:Math.random()<.3,age:Math.random()*.54,h:1.88+Math.random()*1.76,slope:.68+Math.random()*.63}
}
function traceHouses(a,x,z){
 const [u,v]=a.line.at(-1),d=hypot(x-u,z-v)
 if(d<.1||a.line.length>48)return
 const w=2.35*size
 const o={kind:'Maison',x:(u+x)/2,z:(v+z)/2,w:max(1.54,d+.43),d:w,h:2.4*size,
  a:-Math.atan2(z-v,x-u),roof,style:selectedStyle,age,form:profile,noChimney:a.line.length%3!==1}
 state.items[a.index+a.line.length-1]=o
 if(d>max(2,w))a.line.push([x,z])
 a.changed=dirty=deferred=true
}
function turnStamp(mirror){
 const map=([x,z])=>mirror?[-x,z]:[z,-x]
 stamp=structuredClone(stamp)
 for(const o of stamp){
  if(o.points){o.points=o.points.map(map);continue}
  ;[o.x,o.z]=map([o.x,o.z])
  const a=o.a||0
  o.a=mirror?-a:Math.atan2(cos(a),-sin(a))
  if(mirror&&o.kind==='Maison'){
   o.chimney=-(o.chimney??(o.leftChimney?-.29:.23))
   o.dormer=-(o.dormer??.14)
   if(o.faces){
    const faces={}
    for(const [k,v] of Object.entries(o.faces))faces[(4-k)%4]=v
    o.faces=faces
   }
   const n=max(1,Math.floor(o.w/1.26))
   for(const field of ['openings','placements'])if(o[field]){
    const slots={}
    for(const [key,value] of Object.entries(o[field])){
     const [sign,i]=key.split(',')
     slots[sign+','+max(0,n-1-i)]=field==='placements'?{...value,u:-value.u}:value
    }
    o[field]=slots
   }
  }
 }
 $('#hint').textContent=(mirror?'Miroir':'Quart de tour')+' · Touche le sol pour poser'
}
