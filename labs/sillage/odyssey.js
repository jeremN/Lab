// Les voix de la Passe. Each row owns its success and fallback routes.
export const chapters={
  convoy:['I · Le rationnement','giant','Escorte','Les serres de Lys manquent d’eau. Fais passer le convoi dans les anneaux. Attends les cargos à chaque feu.','box','sos',31,3],
  box:['II · Contrechamp','wreck','Boîte noire','Le contrôle orbital te confie le registre du cargo. Récupère la boîte avant que les débris ne la dispersent.','divert','evac',22,1],
  sos:['II · Les oubliés','orbit','Sauvetage','Le contrôle orbital ouvre son canal privé. Deux pilotes de ton convoi dérivent encore au-dessus de Lys. Accoste les deux capsules.','evac','divert',26,2],
  divert:['III · Ligne de fuite','well','Interception','Un réservoir abandonné tombe vers Lys. Synchronise ta vitesse, attache le câble et dévie sa course vers le quai.','accord','silence',24,1],
  evac:['III · Dernier ascenseur','flare','Évacuation','La station va perdre son refroidissement. Embarque les trois équipes et rejoins le quai avant la rupture.','refuge','silence',30,3],
  salvage:['Interlude · À ton compte','yard','Remorquage','Une équipe indépendante propose un blindage de départ en échange du retour de son remorqueur.','return','return',24,1]
}
export const endings={
  accord:'Accord de Lys · Le réservoir est sauf. Les équipages prennent ensemble le contrôle des réserves.',
  refuge:'Les serres flottantes · Les équipes rescapées ouvrent un refuge en orbite. La Passe reste fermée.',
  silence:'Silence radio · Lys passe en quarantaine. Le dernier message du contrôle contient une piste vers une autre route.'
}
export function readLog(raw){
  const fresh={node:'convoy',journal:[],bonus:false}
  try{
    const log=JSON.parse(raw)
    if(!Array.isArray(log?.journal)||log.journal.length>4)return fresh
    let state=fresh
    for(const entry of log.journal){
      if(entry.node==='salvage'&&canSalvage(state))state=takeSalvage(state)
      if(!Object.hasOwn(chapters,state.node)||entry.node!==state.node||typeof entry.ok!=='boolean')return fresh
      state=resolveLeg(state,entry.ok)
    }
    return state
  }catch{return fresh}
}
export const canSalvage=log=>['divert','evac'].includes(log.node)&&!log.journal.some(e=>e.node==='salvage')
export const takeSalvage=log=>({...log,node:'salvage',resume:log.node})
export function resolveLeg(log,ok){
  const node=log.node,branch=chapters[node][ok?4:5]
  return {node:branch==='return'?log.resume:branch,bonus:node==='salvage'&&ok,
    journal:[...log.journal,{node,ok}]}
}
export function assignment(log){
  const [,sector,,,,,limit,marks]=chapters[log.node]
  return {sector,limit,marks,chapter:log.node,bonus:log.bonus,seed:497+log.journal.length,traffic:3,kind:'frigate',flight:'inertia'}
}
export function prepareLeg(r,options,p){
  const id=options.chapter
  r.chapter=id
  r.limit=options.limit
  if(options.bonus)p.shield=1
  for(const [i,t] of r.targets.slice(0,-1).entries()){
    t.anchor=id==='divert'?8:i%2?4:1
    t.x=-4+i*4
    if(id==='evac')t.y=t.anchor=i%2?-1:4
  }
}
export function legStep(r,p,time,dt){
  const t=r.next,id=r.chapter
  if(time>r.limit){r.failed='Fenêtre refermée';return}
  if(r.tow){
    const q=r.tow,dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy)||1
    const force=Math.max(0,d-2.6)*6/d
    q.vx+=(dx*force-q.vx*.95)*dt;q.vy+=(dy*force-q.vy*.95)*dt
    p.vx-=dx*force*dt*.16;p.vy-=dy*force*dt*.16
    q.x+=q.vx*dt;q.y+=q.vy*dt
    if(d>7){r.failed='Câble rompu';return}
  }
  if(t.port)return
  const frequency=id==='divert'?.27:.45
  t.y=t.anchor+Math.sin(time*frequency)*1.6
  t.vy=Math.cos(time*frequency)*frequency*1.6
  if(id==='divert'){t.x=-4+.38*time;t.vx=.38}
  const dist=Math.hypot(p.x-t.x,p.y-t.y)
  r.relative=Math.hypot(p.vx-t.vx,p.vy-t.vy)
  const together=!r.convoy||Math.hypot(r.convoy.x-p.x,r.convoy.y-p.y)<4
  if(dist<1.6&&r.relative<1.25&&together){
    r.hold+=dt*p.pulse
    if(r.hold>=.85){
      if(id==='salvage'||id==='divert')r.tow={...t}
      r.index++;r.hold=0
    }
  }else r.hold=0
}
