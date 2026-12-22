// Fixed world coordinates keep flashes and shock fronts anchored during camera motion.
export function ordnance(ctx,X,Y,glow,line,ring){
  const events=[]
  function add(type,p,shot){
    const b=shot||p
    const a=Math.atan2(b.vy,b.vx)
    const ion=b.type==='ion'&&type!=='pulse'&&type!=='parry'
    const shield=type==='shield'||type==='parry'||type==='deflect'
    const muzzle=type==='pulse'
    const color=ion||shield?'#409cff':muzzle&&b.type==='rail'?'#8edfff':'#ff972e'
    const light=b.type==='gun'&&(muzzle||type==='graze'||shield)
    events.push({light,x:b.x,y:b.y,a,age:0,life:light?(shield?.14:muzzle?.065:.125):muzzle?.14:ion?.7:shield?.36:.29,
      muzzle,ion,shield,color,target:type==='shield'?p:null})
    if(events.length>36)events.shift()
  }
  function tick(dt){
    for(let i=events.length-1;i>=0;i--)if((events[i].age+=dt)>=events[i].life)events.splice(i,1)
  }
  function draw(scale,detail){
    ctx.save()
    ctx.globalCompositeOperation='lighter'
    for(const e of events){
      const k=e.age/e.life,x=X(e.x),y=Y(e.y),r=scale*(e.light?.56:e.muzzle?1.5:2.2)
      ctx.globalAlpha=(1-k)**2
      glow(x,y,r,e.color)
      if(e.target){
        const p=e.target,a=e.a+Math.PI
        const radius=scale*p.size*1.85
        ctx.save()
        ctx.translate(X(p.x),Y(p.y))
        ctx.rotate(Math.atan2(.84*Math.sin(p.a),Math.cos(p.a)))
        ctx.scale(1,.74)
        const phi=a-p.a,arc=Math.min(Math.PI,.56+5*k)
        const shell=ctx.createRadialGradient(0,0,radius*.32,0,0,radius)
        shell.addColorStop(0,'#2baaff00')
        shell.addColorStop(.79,'#429bff52')
        shell.addColorStop(.98,'#78faffb8')
        shell.addColorStop(1,'#70ffff00')
        ctx.fillStyle=shell;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill()
        ctx.globalAlpha=1-k
        ctx.strokeStyle='#a1faff';ctx.lineWidth=2
        ctx.beginPath();ctx.arc(0,0,radius,phi-arc,phi+arc);ctx.stroke()
        ctx.restore()
      }
      if(e.ion||e.shield){
        const radius=(e.light?.48:e.ion?4.5:2.4)*scale*Math.sqrt(k)
        ctx.globalAlpha=.78*(1-k)
        ring(x,y,radius,0,Math.PI*2,e.color,3)
        if(detail&&e.ion){
          ring(x,y,radius*.92,0,Math.PI*2,'#bdfbff',1)
          for(let j=0;j<20;j++){
            const a=j*2.4+k*.22
            glow(x+radius*Math.cos(a),y+radius*.84*Math.sin(a),scale*(.24+.32*Math.sin(j*4)**2),e.color)
          }
        }
      }else if(detail){
        for(let j=0;j<(e.light?4:e.muzzle?4:11);j++){
          const a=e.a+(e.muzzle?.45:2.6)*Math.sin(j*19+e.x)
          const d=(.25+Math.sin(j*7)**2)*r*Math.sqrt(k)
          const dx=Math.cos(a)*d,dy=.84*Math.sin(a)*d
          line(x+dx*.7,y+dy*.7,x+dx,y+dy,'#ffe9a7',1)
        }
      }
    }
    ctx.restore()
  }
  function beam(state,scale){
    const p=state.player,b=state.beam
    if(!b){
      const t=p.ignition-state.time
      if(t>0&&t<.28)glow(X(p.x+1.4*p.size*Math.cos(p.a)),Y(p.y+1.4*p.size*Math.sin(p.a)),scale*(1-t/.28),'#568aff')
      return
    }
    const x=X(b.ox),y=Y(b.oy),u=X(b.x),v=Y(b.y)
    line(x,y,u,v,'#376fff49',scale*.63)
    line(x,y,u,v,'#519affb0',scale*.25)
    line(x,y,u,v,'#efffff',Math.max(1.4,scale*.075))
    glow(x,y,scale*1.55,'#56aaff')
    glow(u,v,scale*1.25,'#4baeff')
    for(let i=0;i<5;i++){
      const t=(state.time*3+i*.2)%1
      glow(x+(u-x)*t,y+(v-y)*t,scale*.35,'#9bdbff')
    }
  }
  function trace(b,c,scale,detail){
    if(b.trail?.length){
      for(let j=1;j<b.trail.length;j++){
        const a=b.trail[j-1],d=b.trail[j]
        line(X(a.x),Y(a.y),X(d.x),Y(d.y),'#88efffc9',.6+2*j/b.trail.length)
      }
      const a=b.trail.at(-1)
      line(X(a.x),Y(a.y),X(b.x),Y(b.y),'#ffffff',2)
      glow(X(b.x),Y(b.y),scale*.62,'#57dfff')
      return
    }
    if(b.type==='gun'){
      const x=X(b.x),y=Y(b.y)
      const t=Math.min(b.tracer?.043:.011,Math.hypot(b.x-b.ox,b.y-b.oy)/43)
      const u=X(b.x-t*b.vx),v=Y(b.y-t*b.vy)
      if(b.tracer){
        line(u,v,x,y,'#ff762696',3)
        if(detail)glow(x,y,scale*.26,'#ffad41')
      }
      line(u,v,x,y,b.tracer?'#fff5b4':'#ffc980',b.tracer?1.5:1)
      return
    }
    if(b.type==='swarm'){
      const path=b.path
      for(let j=1;j<path.length;j++){
        const a=path[j-1],d=path[j],k=j/path.length
        line(X(a.x),Y(a.y),X(d.x),Y(d.y),k>.67?'#ffc989ab':'#bbc4cd68',.65+k)
      }
      const x=X(b.x),y=Y(b.y),a=Math.atan2(b.vy,b.vx)
      const dx=scale*.52*Math.cos(a),dy=scale*.44*Math.sin(a)
      line(x,y,x-dx,y-dy,'#e1e4eb',Math.max(2,scale*.13))
      glow(x-dx,y-dy,scale*.5,'#ff912e')
      return
    }
    const x=X(b.x),y=Y(b.y),rail=b.type==='rail',ion=b.type==='ion'
    const speed=Math.hypot(b.vx,b.vy)||1
    const length=Math.min(Math.hypot(b.x-b.ox,b.y-b.oy),rail?12:ion?2:4)
    const u=X(b.x-b.vx*length/speed),v=Y(b.y-b.vy*length/speed)
    const tint=b.type==='plasma'?'#44ffcd':ion?'#438bff':rail?'#b4ffff':c
    if(detail&&length>.01){
      const fade=ctx.createLinearGradient(u,v,x,y)
      fade.addColorStop(0,tint+'00')
      fade.addColorStop(.8,tint+'88')
      fade.addColorStop(1,'#ffffff')
      line(u,v,x,y,fade,rail?5:3)
      line((u+x)/2,(v+y)/2,x,y,'#ffffff',rail?2:1)
    }else line(u,v,x,y,tint,2)
    glow(x,y,scale*(ion?1.15:rail?.72:.46),tint)
    if(ion)ring(x,y,scale*.46,0,Math.PI*2,'#96edff',1.5)
  }
  return {add,tick,draw,beam,trace,clear:()=>{events.length=0}}
}
