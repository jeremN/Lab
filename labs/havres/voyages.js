'use strict'
function voyage(s,isles){
 const seed=Number.isInteger(s.seed)?s.seed>>>0:Math.floor(Math.random()*4294967296)
 let r=seed
 const roll=n=>floor(((r=Math.imul(r,1664525)+1013904223>>>0)/4294967296)*n)
 const salt=[148+roll(48),95+roll(15)]
 isles.push([salt[0],salt[1]-43,32,28],[274+roll(36),353,24+roll(15),19])
 // A coral rim open towards the west, with a navigable inner lagoon.
 const x=503+roll(24),y=195+roll(30)
 for(let i=-3;i<=3;i++)isles.push([x+round(43*cos(i*.7)),y+round(44*sin(i*.7)),10+roll(5),11+roll(4)])
 const ports=[home,salt,trade,[895,173],[306,653],[1038,685],[1240,210],[1240,550],[1830,203],[2040,617]]
 const names=['Alizés','Salines','Crique','Opale','Sirocco','Ébène','Sentinelle','Bastion','Corail','Mandragore']
 for(const [u,v] of ports.slice(3,6))isles.push([u,v-51,56,35])
 for(const [u,v] of [[709,89],[1106,104],[747,325],[972,408],[1129,327],[85,635],[457,491],[592,739],[723,554],[923,727],[1137,500]]){
  isles.push([u+roll(30),v+roll(25),25+roll(25),19+roll(20)])
 }
 for(let i=0;i<8;i++)isles.push([715+i*26,434+round(22*sin(i*.66)),8+roll(6),9+roll(5)])
 if(ocean){
  ports.push([2400,220],[3140,220],[3140,1030])
  names.push('Amarante','Levant','Caldeira')
  for(const [x,y] of ports.slice(10))isles.push([x,y-68,57,43])
  // Keep the trading lanes and approaches clear, including the eastern bypass.
  for(let i=0,n=0;i<320&&n<44;i++){
   const x=90+roll(W-180),y=90+roll(H-180)
   if(x<2220&&y<890||x>2210&&y<340||x>3010&&y<1140)continue
   if(isles.some(([a,b])=>hypot(a-x,b-y)<160))continue
   isles.push([x,y,26+roll(40),23+roll(32)]);n++
  }
 }
 const valid=(n,lo,hi,d=0)=>Number.isFinite(n)&&n>=lo&&n<=hi?n:d
 const count=(n,hi)=>floor(valid(n,0,hi))
 const log={seed,found:1|count(s.found,(1<<ports.length)-1),built:count(s.built,7),crew:count(s.crew,3),stock:count(s.stock,8),cargo:count(s.cargo,2),pin:valid(s.pin,0,ports.length-1,-1)}
 log.visits=Array.isArray(s.visits)?s.visits.filter(Number.isInteger).slice(0,200):[]
 log.lot=Number.isInteger(s.lot)?valid(s.lot,0,ports.length-1,-1):-1
 log.bowKit=count(s.bowKit,2)
 log.fabric=count(s.fabric,3);log.timber=count(s.timber,2)
 log.plans=count(s.plans,15)|1
 log.plan=log.plans&1<<count(s.plan,3)?count(s.plan,3):0
 log.wrecks=(Array.isArray(s.wrecks)?s.wrecks:[]).filter(o=>o&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&o.x>=0&&o.y>=0&&o.x<W&&o.y<H&&Number.isFinite(o.a)&&o.born<=s.t&&o.born>s.t-90).slice(-6)
 if(!Number.isInteger(log.pin))log.pin=-1
 if(s.p){
  p.x=valid(s.p.x,14,W-14,164);p.y=valid(s.p.y,14,H-14,213)
  p.a=valid(s.p.a,-1e6,1e6,.64);p.v=valid(s.p.v,0,100)
  p.load=count(s.p.load,level+rigs[rig].capacity+(log.plan===3?2:0));t=valid(s.t,0,1e9)
  full=s.full!==false;delivery=!!s.delivery
  if(!p.load)log.cargo=0
  crates.forEach((q,i)=>{
   const a=s.crates?.[i]
   q.x=valid(a?.x,14,W-14,q.x);q.y=valid(a?.y,14,H-14,q.y)
  })
 }
 const weather=()=>{const [a,b]=LabWeather.front(t*.64,seed%9);if(ocean)return [2700+520*a,490+320*b];return [310+240*a,194+164*b]}
 const distance=([u,v])=>hypot(u-p.x,v-p.y)
 const companies=['République d’Opale','Ligue de Sirocco','Couronne d’Ébène']
 log.fame=companies.map((_,i)=>count(s.fame?.[i],30))
 log.goods=ports.map((_,i)=>Number.isInteger(s.goods?.[i])?count(s.goods[i],16):6)
 log.mail=Number.isInteger(s.mail)&&s.mail>=0&&s.mail<3?s.mail:-1
 const fee=i=>8+2*i+min(8,log.fame[i])
 function letters(){
  const panel=$('charters');panel.replaceChildren()
  $('letters').textContent=log.mail<0?'Prends une dépêche dans un des trois ports de départ. Le compas indique le port destinataire.':'Dépêche à remettre à '+names[log.mail+3]
  companies.forEach((name,i)=>{
   const b=document.createElement('button')
   b.textContent=name+' · Renom '+log.fame[i]+' · '+log.goods[i+3]+'/16 lots · '+(log.mail===i?'Reprendre le cap':fee(i)+' écus')
   b.disabled=log.mail===i?false:log.mail>=0||!ports.slice(0,3).some(q=>distance(q)<22)
   b.onclick=()=>{log.mail=i;log.pin=i+3;save();$('atlas').close();report('Courrier pour '+names[i+3])}
   panel.append(b)
  })
 }
 let squall=0
 const storm=()=>max(0,1-distance(weather())/(ocean?190:76),min(1,(squall-t)/6,(t-squall+45)/5))
 $('tempest').onclick=()=>{squall=t+45;$('port').close();report('Grain en approche · Réduis la voile')}
 let saved=t
 function step(dt){
  if(floor(t/18)>floor((t-dt)/18))log.goods.forEach((n,i)=>{
   if(embargo(i))return
   log.goods[i]=min(16,max(0,n+Number(!!log.yards?.[i])+((floor(t/18)+i)%4===0?-3:1)))
  })
  const k=ports.findIndex(q=>distance(q)<22)
  if(log.built&2&&floor(t/15)>floor((t-dt)/15))log.stock=min(8,log.stock+1)
  if(k>=0){
   if(log.pin===k)log.pin=-1
   if(!(log.found&(1<<k))){
    log.found|=1<<k;coin+=4;report(names[k]+' · Découverte +4 écus');save()
   }
   if(k>=3&&k<6&&log.mail===k-3){
    const i=k-3,reward=fee(i)
    log.fame[i]=min(30,log.fame[i]+1);coin+=reward;log.mail=-1
    report(names[k]+' · Courrier livré · +'+reward+' écus');save()
   }
   if(k>=3&&p.load&&!log.cargo){
    const value=p.load*(k+3+Number(log.fame[k-3]>0&&log.goods[k]<4)+floor((log.fame[k-3]||0)/5))
    log.goods[k]=min(16,log.goods[k]+p.load)
    coin+=value;report(names[k]+' · +'+value+' écus');p.load=0;delivery=false;save()
   }
   if(k===1&&(log.built&2)&&log.stock&&p.load<capacity()&&(!p.load||log.cargo===1)){
    const n=min(log.stock,capacity()-p.load)
    p.load+=n;log.stock-=n;log.cargo=1;log.pin=0;report('Sel embarqué · Cap sur les Alizés');save()
   }else if(k===0&&log.cargo===1&&log.built&1){
    log.cargo=2;log.pin=2;report('Salaisons prêtes · Cap sur la Crique');save()
   }else if(k===0&&log.cargo===1){
    coin+=2*p.load;p.load=log.cargo=0;report('Sel vendu brut · Construis le fumoir');save()
   }else if(k===2&&log.cargo===2){
    const value=p.load*(log.built&4?12:9)
    coin+=value;p.load=log.cargo=0;delivery=false;report('Salaisons · +'+value+' écus');save()
   }
  }
  if(t-saved>=5){save();saved=t}
 }
 function chart(){
  letters()
  $('passage').textContent='⚑ Passe des Brumes · '+round(100*(tide()+.143))+' cm / tirant '+round(draft()*100)+' cm'

  const map=$('waters'),[a,b]=weather()
  map.setAttribute('viewBox','0 0 '+W+' '+H)
  let land='',reef=''
  for(let i=0;i<W;i+=5)for(let j=0;j<H;j+=5){
   const d=depth(i,j),cell='M'+i+' '+j+'h5v5h-5z'
   if(d<0)land+=cell
   else if(d<.24)reef+=cell
  }
  map.innerHTML='<path fill="#48afa7" d="'+reef+'"/><path fill="#edc47a" d="'+land+'"/>'+
   '<circle cx="'+a+'" cy="'+b+'" r="'+(ocean?190:76)+'" fill="#343447" opacity=".6" stroke="#fff" stroke-dasharray="6 6"/>'+
   (ocean?[[2710,269],[3260,630],[1880,405]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="54" stroke="#394384" stroke-width="9" fill="none"/>').join(''):'')+
   ports.map(([x,y],i)=>embargo(i)?'<circle cx="'+x+'" cy="'+y+'" r="100" stroke="#ed422c" stroke-dasharray="18 10" stroke-width="10" fill="none"/>':'').join('')+
   fleet.chart()+'<circle cx="1420" cy="335" r="21" stroke="#ffe0a2" stroke-width="5" fill="none"/>'+ports.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="14" fill="'+(log.found&1<<i?'#fb8245':'#fff')+'"/><text x="'+x+'" y="'+(y+48)+'" text-anchor="middle">'+names[i]+'</text>').join('')+
   ports.slice(3).map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="21" fill="none" stroke="'+['#8fdfff','#ffd058','#ef869d'][log.owners[i+3]]+'" stroke-width="6"/>').join('')+
   '<path transform="translate('+p.x+' '+p.y+') scale(1.6) rotate('+p.a*180/Math.PI+')" fill="white" stroke="#153849" stroke-width="3" d="M20 0L-12 11L-6 0L-12 -11Z"/>'
  $('folio').textContent='Carte n° '+seed+' · '+coin+' écus · '+log.stock+'/8 sel · '+log.wins+' victoires'
  const list=$('routes');list.replaceChildren()
  function action(label,fn,disabled=false){
   const b=document.createElement('button');b.textContent=label;b.disabled=disabled;b.onclick=()=>{fn();save();if($('atlas').open)chart()};list.append(b)
  }
  ports.slice(0,3).forEach((q,i)=>{
   const bit=1<<i,cost=[4,3,6][i],work=['Fumoir','Marais salant','Comptoir'][i]
   action((log.pin===i?'✓ ':'⚑ ')+names[i],()=>{log.pin=log.pin===i?-1:i;$('atlas').close();report(log.pin===i?'Compas vers '+names[i]:'Compas automatique')})
   action(work+(log.built&bit?' ✓':log.found&bit?' · '+cost+' écus':' · Explorer'),()=>{
    coin-=cost;log.built|=bit;if(i===1)log.stock=3
   },!!(log.built&bit)||!(log.found&bit)||coin<cost)
  })
  for(const [i,name] of ['Barreur','Gabier'].entries()){
   const bit=1<<i
   action(name+(log.crew&bit?' ✓':' · 5 écus'),()=>{coin-=5;log.crew|=bit},coin<5||!!(log.crew&bit))
  }
 }
 for(const [i,name] of names.entries()){
  if(i<3)continue
  const b=document.createElement('button')
  b.textContent=name+' · '+(i+3)+' écus'
  b.onclick=()=>{log.pin=i;delivery=false;$('atlas').close();save();report('Cap sur '+name)}
  $('east').append(b)
 }
 $('chart').onclick=()=>{chart();$('atlas').showModal()}
 $('resume').onclick=()=>$('atlas').close()
 return {log,ports,names,step,storm}
}
