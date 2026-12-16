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
 const ports=[home,salt,trade],names=['Alizés','Salines','Crique']
 const valid=(n,lo,hi,d=0)=>Number.isFinite(n)&&n>=lo&&n<=hi?n:d
 const count=(n,hi)=>floor(valid(n,0,hi))
 const log={seed,found:1|count(s.found,7),built:count(s.built,7),crew:count(s.crew,3),stock:count(s.stock,8),cargo:count(s.cargo,2),pin:valid(s.pin,0,2,-1)}
 if(!Number.isInteger(log.pin))log.pin=-1
 if(s.p){
  p.x=valid(s.p.x,14,W-14,164);p.y=valid(s.p.y,14,H-14,213)
  p.a=valid(s.p.a,-1e6,1e6,.64);p.v=valid(s.p.v,0,100)
  p.load=count(s.p.load,capacity());t=valid(s.t,0,1e9)
  full=s.full!==false;delivery=!!s.delivery
  if(!p.load)log.cargo=0
  crates.forEach((q,i)=>{
   const a=s.crates?.[i]
   q.x=valid(a?.x,14,W-14,q.x);q.y=valid(a?.y,14,H-14,q.y)
  })
 }
 const weather=()=>[310+164*cos(t*.033),194+88*sin(t*.054+seed%9)]
 const distance=([u,v])=>hypot(u-p.x,v-p.y)
 const storm=()=>max(0,1-distance(weather())/76)
 let saved=t
 function step(dt){
  const k=ports.findIndex(q=>distance(q)<22)
  if(log.built&2&&floor(t/15)>floor((t-dt)/15))log.stock=min(8,log.stock+1)
  if(k>=0){
   if(log.pin===k)log.pin=-1
   if(!(log.found&(1<<k))){
    log.found|=1<<k;coin+=4;report(names[k]+' · Découverte +4 écus');save()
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
  const map=$('waters'),[a,b]=weather()
  let land='',reef=''
  for(let i=0;i<W;i+=5)for(let j=0;j<H;j+=5){
   const d=depth(i,j),cell='M'+i+' '+j+'h5v5h-5z'
   if(d<0)land+=cell
   else if(d<.24)reef+=cell
  }
  map.innerHTML='<path fill="#48afa7" d="'+reef+'"/><path fill="#edc47a" d="'+land+'"/>'+
   '<circle cx="'+a+'" cy="'+b+'" r="76" fill="#343447" opacity=".6" stroke="#fff" stroke-dasharray="6 6"/>'+
   fleet.chart()+ports.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="10" fill="'+(log.found&1<<i?'#fb8245':'#fff')+'"/><text x="'+x+'" y="'+(y+32)+'" text-anchor="middle">'+names[i]+'</text>').join('')+
   '<path transform="translate('+p.x+' '+p.y+') rotate('+p.a*180/Math.PI+')" fill="white" stroke="#153849" stroke-width="3" d="M20 0L-12 11L-6 0L-12 -11Z"/>'
  $('folio').textContent='Carte n° '+seed+' · '+coin+' écus · '+log.stock+'/8 sel'
  const list=$('routes');list.replaceChildren()
  function action(label,fn,disabled=false){
   const b=document.createElement('button');b.textContent=label;b.disabled=disabled;b.onclick=()=>{fn();save();if($('atlas').open)chart()};list.append(b)
  }
  ports.forEach((q,i)=>{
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
 $('chart').onclick=()=>{chart();$('atlas').showModal()}
 $('resume').onclick=()=>$('atlas').close()
 return {log,ports,names,step,storm}
}
