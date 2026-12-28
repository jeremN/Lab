import {forecastStorm} from './tempests.js'

// The diver starts at the hatch. Every step spends air, including backtracking.
export function explore(g,i){
 const f=g.recon
 if(!f||!Number.isInteger(i)||i<0||i>8)return false
 const at=f.at??4,seen=f.seen??16
 if(Math.abs(at%3-i%3)+Math.abs(Math.floor(at/3)-Math.floor(i/3))!==1)return false
 const hazard=(i+f.site)%4===0,cost=hazard?2:1
 if((f.air??6)<cost)return false
 f.at=i;f.air=(f.air??6)-cost
 if(!(seen&(1<<i))){
  if((i+f.site)%2)f.archives=(f.archives||0)+1
  else f.steel=(f.steel||0)+1
 }
 f.seen=seen|(1<<i)
 return true
}
export function chartWreck(g,act,finish){
 const f=g.recon,at=f.at??4
 let html='<h3>Épave · '+(f.air??6)+' air · +'+(f.archives||0)+' savoir · +'+(f.steel||0)+' métal</h3><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px">'
 for(let i=0;i<9;i++){
  const k=(i+f.site)%4,seen=(f.seen??16)&(1<<i)
  const open=Math.abs(at%3-i%3)+Math.abs(Math.floor(at/3)-Math.floor(i/3))===1
  html+=act(i===at?'◉ Ici':(seen?'✓':k%2?'Journal':'Acier')+(k?' −1':' −2'),()=>{if(explore(g,i))finish('horizon','Fouille en cours')},!open||(f.air??6)<(k?1:2))
 }
 return html+'</div><p>Traverse une case voisine. La chaloupe récupère tes trouvailles au retour.</p>'
}

export function coastline(T,scene,invalidate){
 const harbor=new T.Group()
 scene.add(harbor)
 let foundry,loading=false
 function works(){
  if(loading)return
  loading=true
  fetch(new URL('./phare.json',import.meta.url)).then(r=>r.json()).then(([palette,faces])=>{
   const geo=new T.BufferGeometry(),points=[],colors=[],tint=new T.Color()
   for(const [k,a,b,c,d] of faces){
    tint.setHex(palette[k]).multiplyScalar(k===3?2:1)
    for(const v of [a,b,c,a,c,d]){points.push(...v);colors.push(tint.r,tint.g,tint.b)}
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
   foundry=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72}))
   foundry.position.set(0,.35,2);harbor.add(foundry)
   for(const s of [-1,1]){
    const tower=foundry.clone();tower.position.set(s*4.82,.36,2.52);tower.scale.setScalar(.66);harbor.add(tower)
   }
   invalidate()
  }).catch(()=>loading=false)
 }
 const city=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),190)
 const crest=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial(),120)
 const dummy=new T.Object3D(),color=new T.Color()
 for(const m of [city,crest]){scene.add(m);m.frustumCulled=false}
 function put(m,x,y,z,w,h,d,c){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix()
  m.setColorAt(m.count,color.setHex(c));m.setMatrixAt(m.count++,dummy.matrix)
 }
 let front,neighbor
 return {
  refresh(g){
   front=forecastStorm(g)
   neighbor=g.society.cities.find(c=>c.id===g.sea.id)
   harbor.visible=!!neighbor;city.count=0
   if(!neighbor)return
   works()
   const c=neighbor.ally?0x3f9184:neighbor.relation?0xb88245:0xb54b37
   for(let i=-5;i<=5;i++){
    const x=i*1.63,z=.23*Math.abs(i)**1.5,h=1.3+Math.cos(i*5+neighbor.people)*.86+3/(1+i*i)
    put(city,x,0,z,1.64,.85,3.8,0x354352)
    put(city,x,h*.5,z,1.39,h,2,0xa0a5a0)
    put(city,x,h+.13,z,1.52,.26,2.2,c)
    put(city,x,h+.6,z,.24,1.2,.26,0x483a36)
    for(let n=1;n<h/.54;n++)put(city,x,n*.54,z+1.01,1.21,.13,.06,0xffd26d)
    put(city,x,.68,z+1.43,1.2,.56,.63,c)
   }
   city.instanceMatrix.needsUpdate=city.instanceColor.needsUpdate=true
  },
  draw(r,t){
   city.visible=!!neighbor
   city.position.set(0,.1*Math.sin(t),-r-7)
   harbor.position.copy(city.position)
   if(foundry&&neighbor)foundry.scale.setScalar(.84+neighbor.people*.003)
   crest.visible=!!front&&front.delay>=0&&front.height>=9
   if(!crest.visible)return
   const d=r+3+front.delay*2.7
   crest.position.set(-Math.cos(front.angle)*d,0,-Math.sin(front.angle)*d)
   crest.rotation.y=-front.angle;crest.count=0
   for(let i=-29;i<=29;i++){
    const z=i*.84,h=front.height*.17*(1-i*i/1000)*(.9+.12*Math.sin(i*.62+t*2)+.09*Math.cos(i*3+t))
    put(crest,0,0,z,1.7,h,1.5,0x237585)
    put(crest,.51,h*.94,z,.52,.24,.92,0xbcebed)
   }
   crest.instanceMatrix.needsUpdate=crest.instanceColor.needsUpdate=true
  }
 }
}
