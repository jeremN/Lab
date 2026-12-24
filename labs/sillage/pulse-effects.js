// Fixed world coordinates keep flashes and shock fronts anchored during camera motion.
export function ordnance(ctx,X,Y,glow,line,ring){
  const events=[],stages=[]
  function separate(b){
    if(stages.length>=24)stages.shift()
    stages.push({x:b.x-b.vx*.052,y:b.y-b.vy*.052,a:Math.atan2(b.vy,b.vx),
      vx:b.vx*.36,vy:b.vy*.36,spin:Math.sign(b.lane||1)*5,age:0})
  }
  function add(type,p,shot){
    const b=shot||p
    const a=Math.atan2(b.vy,b.vx)
    const ion=b.type==='ion'&&type!=='pulse'&&type!=='parry'
    const shield=type==='shield'||type==='parry'||type==='deflect'
    const muzzle=type==='pulse'
    const color=ion||shield?'#409cff':muzzle&&b.type==='rail'?'#8edfff':'#ff972e'
    const light=b.type==='gun'&&(muzzle||type==='graze'||shield)
    const contact=type==='shield'?Math.atan2(b.y-p.y,b.x-p.x)-p.a:0
    events.push({contact,heavy:type==='hit'&&['rail','swarm','plasma'].includes(b.type),light,x:b.x,y:b.y,a,age:0,life:light?(shield?.14:muzzle?.065:.125):muzzle?.14:ion?.7:shield?.36:.29,
      muzzle,ion,shield,color,target:type==='shield'?p:null})
    if(events.length>36)events.shift()
  }
  function tick(dt){
    for(let i=stages.length-1;i>=0;i--){
      const m=stages[i]
      if((m.age+=dt)>.78){stages.splice(i,1);continue}
      m.a+=dt*m.spin;m.x+=dt*m.vx;m.y+=dt*m.vy
    }
    for(let i=events.length-1;i>=0;i--)if((events[i].age+=dt)>=events[i].life)events.splice(i,1)
  }
  function draw(scale,detail){
    ctx.save()
    for(const m of stages){
      const x=X(m.x),y=Y(m.y),u=Math.cos(m.a)*scale*.26,v=Math.sin(m.a)*scale*.22
      ctx.globalAlpha=1-m.age/.78
      line(x-u,y-v,x,y,'#8190a3',Math.max(2,scale*.14))
      glow(x,y,scale*.32,'#ff7320')
    }
    ctx.globalCompositeOperation='lighter'
    for(const e of events){
      const k=e.age/e.life,x=X(e.x),y=Y(e.y),r=scale*(e.light?.56:e.muzzle?1.5:2.2)
      ctx.globalAlpha=(1-k)**2
      glow(x,y,r,e.color)
      if(e.target){
        const p=e.target
        const radius=scale*p.size*1.85
        ctx.save()
        ctx.translate(X(p.x),Y(p.y))
        ctx.rotate(Math.atan2(.84*Math.sin(p.a),Math.cos(p.a)))
        ctx.scale(1,.74)
        const phi=e.contact,arc=Math.min(Math.PI,.56+5*k)
        const shell=ctx.createRadialGradient(0,0,radius*.32,0,0,radius)
        shell.addColorStop(0,'#2baaff00')
        shell.addColorStop(.79,'#429bff52')
        shell.addColorStop(.98,'#78faffb8')
        shell.addColorStop(1,'#70ffff00')
        // A dent relaxes at the contact while a raised rim travels around both sides.
        function envelope(sweep){
          const n=detail?72:32
          ctx.beginPath()
          for(let j=0;j<=n;j++){
            const t=(2*j/n-1)*sweep,d=Math.abs(t)
            const ripple=.095*Math.exp(-32*(d-3.5*k)**2)
            const dent=(e.light?.08:.27)*Math.exp(-8*d*d-5*k)
            const r=radius*(1-dent+ripple*(1-k))
            ctx.lineTo(r*Math.cos(phi+t),r*Math.sin(phi+t))
          }
        }
        ctx.fillStyle=shell;envelope(Math.PI);ctx.fill()
        ctx.globalAlpha=1-k
        ctx.strokeStyle='#a1faff';ctx.lineWidth=2
        envelope(arc);ctx.stroke()
        if(detail&&!e.light){
          // La couronne lumineuse avance sur la membrane en rotation.
          ctx.rotate(phi)
          const dent=radius*(1-.27*Math.exp(-5*k))
          glow(dent,0,radius*(.42+.41*k),'#56aaff')
          for(let j=0;j<3;j++){
            const t=k-j*.088
            if(t<=0)continue
            const f=Math.sin(t*Math.PI*.92)
            ctx.globalAlpha=(1-k)*(.88-.21*j)
            ctx.lineWidth=j?1:1.8
            ctx.strokeStyle=j?'#4a90ff':'#a3ffff'
            ctx.beginPath()
            ctx.ellipse(radius*Math.cos(t*2.88),0,radius*.14*f,radius*f,0,0,Math.PI*2)
            ctx.stroke()
          }
        }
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
        if(e.heavy){
          const wave=r*Math.sqrt(k)
          ctx.globalAlpha=.72*(1-k)
          ring(x,y,wave,0,Math.PI*2,'#ff893877',Math.max(1,scale*.13*(1-k)))
          for(let j=0;j<9;j++){
            const a=j*2.4+e.a,d=wave*(.31+.51*Math.sin(j*23)**2)
            glow(x+d*Math.cos(a),y+d*.84*Math.sin(a),r*(.15+.19*(1-k)),'#ff651c')
          }
        }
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
  function beam(state,scale,detail){
    const p=state.player,b=state.beam
    if(!b){
      const t=p.ignition-state.time
      if(t>0&&t<.28)glow(X(p.x+1.4*p.size*Math.cos(p.a)),Y(p.y+1.4*p.size*Math.sin(p.a)),scale*(1-t/.28),'#568aff')
      return
    }
    const x=X(b.ox),y=Y(b.oy),u=X(b.x),v=Y(b.y)
    if(detail){
      const len=Math.hypot(u-x,v-y)||1
      ctx.save()
      ctx.globalCompositeOperation='lighter'
      ctx.translate(x,y);ctx.rotate(Math.atan2(v-y,u-x))
      for(const s of [-1,1]){
        ctx.beginPath()
        for(let i=0;i<=36;i++){
          const t=i/36,phase=state.time*27+s*21*t
          const d=scale*Math.sin(t*Math.PI)*(.16*Math.sin(phase)+.053*Math.cos(phase*3.1))
          ctx.lineTo(len*t,d)
        }
        ctx.strokeStyle='#83dfffad';ctx.lineWidth=1.3;ctx.stroke()
      }
      ctx.restore()
    }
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
      const x=X(b.x),y=Y(b.y)
      const r=Math.max(9,scale*.35),len=b.separated?.57:.83
      const color=b.echo?'#ff3e99':b.noise>0?'#ab73ff':b.separated?'#54cbff':'#ff922d'
      ctx.save()
      ctx.translate(x,y);ctx.rotate(Math.atan2(.84*b.vy,b.vx));ctx.scale(r,r)
      ctx.fillStyle='#74879d'
      ctx.beginPath();ctx.moveTo(-.31,0);ctx.lineTo(-.56,-.17);ctx.lineTo(-.48,0);ctx.lineTo(-.56,.17);ctx.fill()
      if(!b.separated){
        ctx.fillStyle='#aa4c23';ctx.fillRect(-len,-.086,.32,.172)
        ctx.fillStyle='#ffd071';ctx.fillRect(-.72,-.09,.043,.18)
      }
      ctx.fillStyle='#f6ffff'
      ctx.beginPath();ctx.moveTo(.12,0);ctx.lineTo(-.09,-.067);ctx.lineTo(-.53,-.067)
      ctx.lineTo(-.53,.067);ctx.lineTo(-.09,.067);ctx.fill()
      ctx.fillStyle='#506078';ctx.fillRect(-.52,.012,.43,.055)
      ctx.fillStyle=color;ctx.fillRect(-.19,-.069,.07,.138)
      ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(-len,-.045)
      ctx.lineTo(-len-(b.separated?.65:.32),0);ctx.lineTo(-len,.045);ctx.fill()
      ctx.restore()
      const heading=Math.atan2(.84*b.vy,b.vx)
      glow(x-r*len*Math.cos(heading),y-r*len*Math.sin(heading),r*.49,color)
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
  return {add,tick,draw,beam,trace,separate,clear:()=>{events.length=stages.length=0}}
}
