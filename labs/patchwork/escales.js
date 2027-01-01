import {foods,dishes,prizes,needs,order,island,stars,ready,bed,gifts} from './ile.mjs'
const T=THREE
const drawings=[
 '<path fill="#f3a43a" d="M5 10Q2 21 9 21H16Q23 19 19 10Q14 5 5 10Z"/><path d="M12 9Q13 4 9 3M10 10Q6 16 11 21M14 10Q18 16 13 21"/>',
 '<path fill="#ed7464" d="M4 10Q9 4 19 9Q22 15 12 22Q3 16 4 10Z"/><path fill="#7eaf55" d="M5 6L10 7V2L14 7L20 5L14 11L11 9L7 11Z"/>',
 '<circle cx="12" cy="14" r="8" fill="#be9bda"/><path fill="#90be5d" d="M11 7Q12 1 19 3Q16 8 11 7L8 3"/>',
 '<path fill="#ffca4b" d="M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z"/>',
 '<path fill="#89c8bd" d="M2 7L7 11Q16 2 22 12Q16 21 7 13L2 17Z"/><path d="M17 11v1M13 8Q10 11 13 15"/>',
 '<path fill="#ffac6a" d="M2 11L12 2L22 11L20 11V21H4V11Z"/><path d="M9 21V13H15V21"/>',
 '<path fill="#ffc16c" d="M2 10L22 10Q22 18 12 19Q3 19 2 10Z"/><path d="M7 7Q4 4 8 2M14 7Q11 4 15 2M8 21H16"/>'
]
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24" style="stroke-width:1.5">'+drawings[i]+'</svg>'
const places=['L’île de Miso','Potager','Rivière','Fourneau','Maison']
const links=[0,0,4,6,5]
const pin=['','noeud','fleur','couronne','etoile']
export function village({world,models,wool,cat,face,home,ground,stream,go,view,panorama,clear,wave,renderer}){
 const store=island(),g=store.g
 const dock=document.querySelector('#voyage'),open=document.querySelector('#carte')
 const group=(parent,x,y,z)=>{
   const q=new T.Group();q.position.set(x,y,z);parent.add(q);return q
 }
 function put(parent,name,x=0,y=0,z=0,k=1){
   const o=new T.Mesh(models[name],wool);o.position.set(x,y,z);o.scale.setScalar(k)
   o.castShadow=o.receiveShadow=true;parent.add(o);return o
 }
 const farm=group(world,1.79,ground(1.79,-1.23),-1.23)
 const pier=group(world,1.45,.367,stream(1.45)-.43)
 const fire=group(world,-1.92,ground(-1.92,-1.13),-1.13)
 const sites=[null,farm,pier,fire,home]
 const paths=[[0,0],[1.06,-.32],[1.04,1.04],[-1.79,-.29],[0,-1.77]]
 const trays=g.beds.map((p,i)=>{
   const x=(i%2-.5)*.75,z=(Math.floor(i/2)-.5)*.68
   const o=group(farm,x,ground(x+farm.position.x,z+farm.position.z)-farm.position.y+.025,z)
   put(o,'terreau')
   const sprout=put(o,'pousse',0,.106,0),fruit=put(o,'courge',0,.179,0)
   return {fruit,sprout}
 })
 put(pier,'ponton')
 const bob=put(pier,'flotteur',.52,.04,.65)
 const fish=put(pier,'truite',.5,-.05,.65,1.5)
 put(fire,'camp')
 const glow=new T.PointLight(0xff8238,1,2.4)
 glow.position.y=.57;fire.add(glow)
 const tongues=Array.from({length:6},(_,i)=>{
   const o=new T.Mesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:i%2?0xff8045:0xffda65}))
   o.position.set(.13*Math.sin(i),.33,.13*Math.cos(i));fire.add(o);return o
 })
 const outfit=group(face,0,0,0)
 function dress(){
   outfit.clear()
   if(!g.look)return
   const crown=g.look===3
   const o=put(outfit,pin[g.look],crown?0:-.273,crown?.308:.194,crown?0:.235,crown?.95:.63)
   if(g.look===4)o.rotation.x=Math.PI/2
 }
 dress()
 // Each discovered recipe lights one more lamp on the cottage.
 const bulbs=dishes.map((_,i)=>{
   const o=new T.Mesh(new T.SphereGeometry(.067,9,7),new T.MeshBasicMaterial({color:i%2?0xffb88f:0xffed94}))
   o.position.set((i-2.5)*.327,home.position.y+1.23+.065*Math.abs(i-2.5),home.position.z+.86)
   o.visible=!!g.book[i];world.add(o);return o
 })
 const finale=stars(g)===6
 const fireflies=finale?new T.InstancedMesh(new T.SphereGeometry(.027,6,4),new T.MeshBasicMaterial({color:0xfffa93}),60):null
 if(fireflies){world.add(fireflies);fireflies.frustumCulled=false}
 const fly=new T.Object3D()
 let place=-1,seed=0,bite=0,landed=0,last='',message='',clock=0,slow=false
 const available=()=>{try{return Math.max(0,gifts(localStorage.getItem('florilege.v1'))-g.imported)}catch{return 0}}
 function sync(now){
   trays.forEach(({fruit,sprout},i)=>{
     const p=g.beds[i];fruit.visible=!!p?.until&&now>=p.until;sprout.visible=!!p
     if(!p)return
     sprout.scale.setScalar(p.until?.95:.52)
     fruit.geometry=models[['courge','fraise','prune'][p.seed]]
   })
   renderer.shadowMap.needsUpdate=true
 }
 const action=(id,label,c='')=>'<button class="'+c+'" data-act="'+id+'">'+label+'</button>'
 function render(){
   const now=Date.now(),guest=order(g)
   let body=''
   if(place===0){
     body='<p>'+guest.cat+' aimerait goûter « '+dishes[guest.dish].name+' ». Une commande livrée donne un fruit arc-en-ciel.</p><div class="grille">'+places.slice(1).map((label,i)=>action('p'+(i+1),icon(links[i+1])+label,'dest')).join('')+'</div><p>'+stars(g)+' / 6 recettes · '+g.tasks+' commandes · '+g.fish+' prises</p>'+action('wide','Voir toute l’île','large go')
   }else if(place===1){
     body='<p>Choisis une graine. Touche un carré pour semer, arroser puis récolter.</p><div class="choix">'+foods.slice(0,3).map((v,i)=>action('s'+i,icon(i)+v)).join('')+'</div><div class="grille">'+g.beds.map((p,i)=>action('b'+i,p?foods[p.seed]+'<small id="bed'+i+'">'+label(p,now)+'</small>':'Semer · '+(i+1),p?.until&&now>=p.until?'go':'')).join('')+'</div>'
     if(available())body+=action('import','Florilège · Recevoir '+available()+' fruits arc-en-ciel','large')
   }else if(place===2){
     body='<p>Observe le bouchon. Ferre dès qu’il plonge !</p><div class="temps"><div></div></div>'+action('fish','Lancer la ligne','large go')+action('slow',slow?'Détente · délai doublé':'Activer la pêche tranquille','large')+'<p>Record · '+(g.record?g.record+' cm':'—')+'</p>'
   }else if(place===3){
     body='<p>'+guest.cat+' attend « '+dishes[guest.dish].name+' ». Les ingrédients sont utilisés à la fin de la cuisson.</p><div class="grille">'+dishes.map(({name,cost},i)=>{
       const inner=(g.book[i]?'✓ ':'')+name+'<small>'+(cost.map(k=>foods[k]).join(' + ')||'Réserve illimitée')+'</small>'
       return ready(g,i)?'<a class="go" href="feu.html?plat='+i+'">'+inner+'</a>':action('need'+i,inner)
     }).join('')+'</div>'
   }else if(place===4){
     body='<p>Chaque recette découverte illumine la maison. '+stars(g)+' / 6 lanternes · '+(stars(g)===6?'Fête des lucioles !':'Collectionne les accessoires.')+'</p><div class="grille">'+prizes.map((v,i)=>action('a'+i,v+(needs[i]>stars(g)?'<small>'+needs[i]+' recettes</small>':''),g.look===i?'go':'')).join('')+'</div><p>Caresses · Nori '+g.visits[0]+' · Suie '+g.visits[1]+'</p>'
   }
   dock.innerHTML='<div class="ligne">'+(place?action('p0','‹'):'')+'<h2>'+places[place]+'</h2>'+action('close','×')+'</div>'+body+'<output aria-live="polite"></output><div class="sac">'+g.bag.map((n,i)=>'<span title="'+foods[i]+'" aria-label="'+foods[i]+' '+n+'">'+icon(i)+n+'</span>').join('')+'</div>'
   dock.querySelector('output').textContent=store.blocked?'Sauvegarde suspendue · Recharge avant de continuer':message
   if(place===1)dock.querySelector('[data-act=s'+seed+']').setAttribute('aria-pressed','true')
   dock.querySelector('[data-act=close]').setAttribute('aria-label','Fermer')
   dock.querySelector('[data-act=p0]')?.setAttribute('aria-label','Retour à la carte')
 }
 function label(p,now){return !p.until?'Arroser':now>=p.until?'Cueillir':Math.ceil((p.until-now)/1000)+' s'}
 function show(i){
   bite=landed=0;message='';place=i;dock.hidden=i===-1
   document.body.classList.toggle('ouvert',!dock.hidden)
   if(dock.hidden){clear();open.focus();return}
   if(i){const [x,z]=paths[i];go(new T.Vector3(x,0,z))}
   view(sites[i]?.position||cat.position,i)
   render();dock.scrollTop=0
 }
 open.onclick=()=>show(0)
 addEventListener("resize",()=>{if(place>=0)view(sites[place]?.position||cat.position,place)})
 addEventListener('keydown',e=>{if(e.key==='Escape'&&place>=0)show(-1)})
 const windowMs=()=>slow?3200:1600
 dock.onclick=e=>{
   const id=e.target.closest('button')?.dataset.act
   if(!id)return
   const n=Number(id.slice(1))
   message=''
   if(id==='close')return show(-1)
   if(id==='wide'){show(-1);panorama();return}
   if(id[0]==='p')return show(n)
   if(id==='slow'){slow=!slow;bite=0}
   else if(id[0]==='s')seed=n
   else if(id[0]==='a'){
     if(stars(g)>=needs[n]){g.look=n;dress()}
     else message='Encore '+(needs[n]-stars(g))+' recette(s) à découvrir'
   }else if(id[0]==='b')message=bed(g,n,seed,Date.now())
   else if(id==='import'){
     const qty=available();g.imported+=qty;g.bag[3]+=qty;message='Cadeau de Florilège reçu'
   }else if(id.startsWith('need')){
     const missing=dishes[Number(id.slice(4))].cost.filter(k=>!g.bag[k])
     message='Il manque · '+missing.map(k=>foods[k]).join(' et ')+(missing.includes(3)?' · Livre une commande':'')
   }else if(id==='fish'){
     const t=performance.now()
     if(!bite){bite=t+1200+Math.random()*1800;landed=0;wave(bob.getWorldPosition(new T.Vector3()))}
     else{
       if(t>=bite&&t<=bite+windowMs()){
         const cm=17+Math.floor(Math.random()*22+18*(1-(t-bite)/windowMs()))
         message='Truite de '+cm+' cm !';g.bag[4]++;g.fish++;g.record=Math.max(cm,g.record)
         landed=t;wave(bob.getWorldPosition(new T.Vector3()))
       }else message=t<bite?'Trop tôt !':'Elle file !'
       bite=0
     }
   }
   store.save();sync(Date.now());render()
 }
 function tick(t){
   const now=Date.now(),ms=performance.now()
   const second=Math.floor(now/1000)
   if(second!==clock){
     clock=second
     const next=g.beds.map(p=>p?label(p,now):'').join('/')
     if(next!==last){
       last=next;sync(now)
       if(place===1)g.beds.forEach((p,i)=>{
         if(!p)return
         const el=dock.querySelector('#bed'+i);el.textContent=label(p,now)
         el.parentElement.classList.toggle('go',!!p.until&&p.until<=now)
       })
     }
   }
   if(bite&&ms>bite+windowMs()){bite=0;message='Le poisson s’est échappé';render()}
   if(bite){
     const pulling=ms>=bite,btn=dock.querySelector('[data-act=fish]')
     const txt=pulling?'Ferre maintenant !':'Patiente…'
     if(txt!==btn.textContent){btn.textContent=txt;btn.classList.toggle('prise',pulling)}
     dock.querySelector('.temps div').style.transform='scaleX('+Math.min(1,1-(ms-bite)/windowMs())+')'
   }
   bob.position.y=-.095+.038*Math.sin(t*5)-(bite&&ms>=bite?.147:0)
   fish.visible=!!landed&&ms-landed<1100
   if(fish.visible){
     const f=(ms-landed)/1100
     fish.position.set(.52-f,.05+1.3*4*f*(1-f),.65-f*.54)
     fish.rotation.z=f*Math.PI*2
   }
   tongues.forEach((o,i)=>o.scale.set(.105,.156+.105*Math.sin(t*6+i),.091))
   glow.intensity=.7+.16*Math.sin(7*t)
   if(finale)for(let i=0;i<60;i++){
     const a=t*.22+i*1.67,r=1.6+i%5
     fly.position.set(r*Math.cos(a),1.4+.55*Math.sin(a*3+i),r*Math.sin(a))
     fly.scale.setScalar(1+Math.sin(2*t+i));fly.updateMatrix()
     fireflies.setMatrixAt(i,fly.matrix)
   }
   if(finale)fireflies.instanceMatrix.needsUpdate=true
   if(finale)bulbs.forEach((b,i)=>b.scale.setScalar(1+.36*Math.sin(i+t*3)))
 }
 sync(Date.now())
 const start=new URLSearchParams(location.search).get('lieu')
 if(start==='cuisine')show(3)
 return {tick,hit(ray){
   if(place>=0){show(-1);return true}
   for(let i=1;i<sites.length;i++)if(ray.intersectObject(sites[i],true).length){show(i);return true}
   return false
 },get place(){return place}}
}
