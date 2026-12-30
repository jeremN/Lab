// Géométrie commune aux six vélins. Y vertical, Z vers le lecteur.
const {G,V,kit,noise,clamp,smooth,hex:C}=PW
const {sin,cos,hypot,PI}=Math
const encre=C('#393e54'), craie=C('#fff1cd'), tuile=C('#cf5038')
function paysage(id){
  const b=new PW.Builder(819+id), air=new PW.Builder(711+id), r=b.rng
  const edge=kit.island(9.65,7.6,14+id,.105)
  function paint(g,c,o={}){
    b.paint(g,{col:()=>c,len:.25,wid:.085,density:88,brush:[1,3,7],...o})
  }
  function box(p,d,c,roll=0,mat=0,q){
    paint(G.place(G.box(...d),p,0,1,0,roll),c,{mat,q})
  }
  function ball(p,d,c,mat=0,q){
    paint(G.place(G.ball(6,d),p),c,{mat,q,len:.18,wid:.08})
  }
  function stone(x,y,z,s,c=C('#998979')){
    paint(G.place(G.rock(r,[s,.62*s,.83*s],8,5),[x,y,z]),c,{density:55})
  }
  function land(h,color,mat=0){
    const g=G.ground(-11,11,-9,9,142,116,h)
    b.paint(g,{col:([x,y,z])=>color(x,z,y),mat,density:80,len:.53,wid:.16,
      dir:([x,y,z])=>[1,0,.4*noise(x,z)],brush:[0,1,2],v:.075,
      keep:([x,y,z])=>edge(x,z)>0,underKeep:([x,y,z])=>edge(x,z)>.047})
  }
  function meadow(x,z){
    return V.mix(C('#608049'),C('#e0cb67'),clamp(.54+noise(x*.42,z*.4)*.64))
  }
  function grasses(x,z,h,s){
    kit.grass(b,{n:68,p:[x,0,z],spread:s,h:s*.84,ground:h,keep:(x,z)=>edge(x,z)>.02,
      col:['#718542','#a7b154','#e6c45f'].map(C),mat:1})
    for(let i=0;i<14;i++){
      const a=x+r.gauss()*s*.47,d=z+r.gauss()*s*.4
      if(edge(a,d)<.04)continue
      b.stroke({p:[a,h(a,d)+r.range(.22,.6)*s,d],n:[0,1,0],t:[1,0,0],len:.15,wid:.12,brush:4,c:r.pick([craie,tuile,C('#f7aa39')]),mat:1})
    }
  }
  function tree(x,y,z,h,red=false){
    const wood=C('#74503e')
    const branches=[]
    for(let i=0;i<8;i++){
      const a=i*2.4,X=x+cos(a)*h*.36,Z=z+sin(a)*h*.29,Y=y+h*r.range(.68,1)
      paint(G.tube([[x,y,z],[x-.1*h,y+.36*h,z],[X*.6+x*.4,Y-.2*h,Z],[X,Y,Z]],u=>h*(.04-.033*u),5),wood,{density:45})
      branches.push([[X,Y,Z],[h*.36,h*.22,h*.3]])
    }
    kit.foliage(b,branches,{deep:red?C('#952b29'):C('#355347'),col:(red?['#a0262a','#ff8d34']:['#427849','#bac459']).map(C),len:.29,wid:.12,mat:1})
  }
  function tower(x,y,z,mill){
    const cone=(base,height,a,d,c)=>paint(G.out(G.sheet(32,5,(u,v)=>[x+cos(u*2*PI)*(a+(d-a)*v),base+y+height*v,z+sin(u*2*PI)*(a+(d-a)*v)]),[x,y+base,z]),c)
    cone(0,3.8,1.08,.67,craie)
    box([x,y+.6,z+1],[.6,1.2,.15],encre)
    if(mill){
      cone(3.75,1,1.07,0,tuile)
      for(let i=0;i<4;i++){
        const a=i*PI/2
        box([x-1.42*sin(a),y+3.45+1.42*cos(a),z+1.12],[.13,2.95,.15],encre,a,5,[x,y+3.45])
        box([x-1.86*sin(a)+.32*cos(a),y+3.45+1.86*cos(a)+.32*sin(a),z+1.11],[.55,1.85,.09],craie,a,5,[x,y+3.45])
      }
      ball([x,y+3.45,z+1.26],[.25,.25,.23],tuile)
    }else{
      cone(1.7,.86,.92,.84,tuile)
      cone(3.74,.23,.96,.96,encre)
      cone(3.96,.79,.57,.57,C('#ffbf43'))
      for(let i=0;i<7;i++)box([x+.58*cos(i*.9),y+4.32,z+.58*sin(i*.9)],[.085,.84,.085],encre)
      cone(4.75,.79,.91,0,tuile)
    }
  }
  function water(test,height,mat,ground){
    const g=G.ground(-11,11,-9,9,130,110,()=>height)
    air.paint(g,{col:()=>C('#209691'),mat,q:([x,y,z])=>[ground(x,z)],len:.65,wid:.16,density:73,brush:[1,2,7],
      dir:([x,y,z])=>[1,0,.25*noise(x,z)],keep:([x,y,z])=>test(x,z)>0,underKeep:([x,y,z])=>test(x,z)>.04})
  }
  function coast(){
    const reef=(x,z)=>hypot(x-4,z+3.7)
    const h=(x,z)=>Math.max(.66-reef(x,z)*.4,.16*z-.62)+.09*noise(x,z)
    land(h,(x,z,y)=>V.mix(C('#c48757'),C('#ffe4a3'),clamp(.54+.5*noise(x,z))))
    for(let i=0;i<56;i++){
      const a=i*2.4,d=r.range(1,2.35)
      stone(4+d*cos(a),.58-.37*d,-3.7+d*sin(a),r.range(.35,.76))
    }
    tower(4,.59,-3.7,false)
    for(let i=0;i<35;i++){
      const z=5.9-i*.252,x=1.36*sin(i*.225)+i*.079
      for(let j=-1;j<2;j++)stone(x+j*.39,Math.max(h(x+j*.39,z),-.56)+r()*.07,z,.29,C('#9a7761'))
    }
    for(let i=0;i<18;i++)grasses(r.range(-6,6),r.range(5.8,7.2),h,.72)
    // Coque, bancs et rames de la barque de pêche.
    ball([-4.4,.15,-1],[1.45,.42,.66],tuile,14)
    ball([-4.4,.31,-1],[1.39,.31,.64],craie,14)
    ball([-4.4,.42,-1],[1.24,.24,.52],encre,14)
    for(const x of [-5,-4.4,-3.8])box([x,.69,-1],[.19,.08,1.02],C('#ce9050'),0,14)
    for(let i=0;i<24;i++){
      const x=r.range(-7,6),z=r.range(4.6,6.6)
      if(edge(x,z)>.06)stone(x,h(x,z),z,r.range(.12,.48))
    }
    water((x,z)=>Math.min(edge(x,z),.94-.18*z+.06*noise(x,z)),0,2,h)
  }
  function orchard(){
    const h=(x,z)=>.16*noise(x,z)
    land(h,meadow)
    for(let i=0;i<8;i++)box([0,h(0,i*.8)+.06,i*.8],[3.3-.1*i,.16,.68],C('#d6b398'),.015*sin(i))
    for(let j=0;j<10;j++)for(let i=-6;i<=6;i++){
      const x=1.38*i+.35*(j%2)
      if(Math.abs(x)<2.1&&j<8||Math.abs(x)>8.7-j*.21)continue
      box([x,j*.67+.29,-1.7],[1.35,.65,1.15],r.pick(['#a55641','#c77954','#ce9063','#d79d70'].map(C)))
    }
    for(let i=0;i<9;i++){
      const x=(i-4)*.47
      box([x,2.57,-1.45],[.46,5.25,.2],C('#31668d'),0,3)
      if(i===7)ball([x,2.2,-1.2],[.16,.16,.16],C('#ffd343'),3)
    }
    tree(0,.1,-4.5,4.35,true)
    for(let i=0;i<95;i++){
      const x=r.range(-6.3,6.3),end=r.range(.15,2.5),side=Math.sign(x)
      for(let j=0;j<76;j++){
        const y=6.9-(6.9-end)*j/76
        b.stroke({p:[x+.18*sin(y*2+i)+r.gauss()*.114,y,-.55+r.gauss()*.13],n:[0,.6,.8],t:[r.gauss()*.35,-1,0],c:r.pick((j>47&&i%3===0?['#a57bc4','#e7b6dc','#925cae']:['#467543','#7e9f41','#b6be55']).map(C)),brush:6,face:1,len:.41,wid:.28,mat:4,q:[side]})
      }
    }
    for(let i=0;i<42;i++)grasses(r.pick([-1,1])*r.range(2,8),r.range(-.7,3),h,1.12)
  }
  function hills(){
    const h=(x,z)=>.48*Math.floor(1.54*(4.1-z*.67+sin(x*.71)*.55-.048*x*x))+.05*noise(x,z)
    land(h,(x,z,y)=>V.mix(C('#698639'),C('#d1d75d'),.5+.45*sin(y*5)))
    tower(1,h(1,-2.4),-2.4,true)
    for(const x of [-5,-3,4,5.7])tree(x,h(x,-3),-3,2.7)
    for(let i=0;i<48;i++){
      const x=r.range(-8,8),z=r.range(-1,6)
      if(edge(x,z)>.1)grasses(x,z,h,.6)
    }
    for(let i=0;i<8700;i++){
      const x=r.range(-10,10),z=r.range(-7,8)
      if(edge(x,z)<0)continue
      air.stroke({p:[x,Math.max(1,h(x,z))+2.3+1.4*noise(x*.44,z*.45)+r.gauss()*.6,z+1.4],n:[0,1,0],t:[1,.3*sin(z),.18],c:r.pick(['#ffffff','#edeaf0','#c0d0e7'].map(C)),len:r.range(.55,1.6),wid:.58,brush:3,face:1,mat:6})
    }
  }
  function pond(){
    const lake=(x,z)=>1-hypot(x/6.4,(z-.8)/4.3)+.08*noise(x*.6,z*.6)
    const h=(x,z)=>clamp(-lake(x,z)*3,-1,.54)+noise(x,z)*.12
    land(h,meadow)
    water(lake,.07,7,h)
    tree(-3,.5,-4.2,4.35,true)
    for(let i=0;i<14;i++){
      const a=i*.46
      stone(8*cos(a),.56,6*sin(a),r.range(.45,1.1))
    }
    for(let i=0;i<42;i++){
      const a=i*.15,x=6.6*cos(a),z=.8+4.57*sin(a)
      stone(x,h(x,z),z,r.range(.36,.86))
      if(i%3===0)grasses(x,z,h,.9)
    }
    for(let j=0;j<4;j++){
      const q=[j*1.57],d=j===0?1:.72
      ball([0,.27,0],[.82*d,.41*d,.49*d],j?C('#f7b73e'):craie,9,q)
      ball([.56*d,.27+.47*d,0],[.39*d,.4*d,.39*d],j?C('#f7b73e'):C('#23685a'),9,q)
      ball([.94*d,.27+.42*d,0],[.26*d,.09*d,.17*d],tuile,9,q)
      ball([.72*d,.27+.63*d,.31*d],[.07,.07,.07],encre,9,q)
    }
    for(let i=0;i<5200;i++){
      const x=r.range(-6.6,6.6),z=r.range(-4,5.3),a=r()*6.28
      if(lake(x,z)<.015)continue
      air.stroke({p:[x,.28+r()*.06,z],n:[0,1,0],t:[cos(a),0,sin(a)],brush:6,len:r.range(.28,.55),wid:.31,mat:8,c:r.pick([tuile,C('#c53626'),C('#ee922a'),C('#a93024'),C('#ffc344')])})
    }
  }
  function snow(){
    const h=(x,z)=>.16*noise(x*.76,z*.56)+Math.max(0,-z*.47)
    land(h,(x,z)=>V.mix(C('#bbcde4'),C('#fffbef'),.65+.35*noise(x,z)))
    for(let i=0;i<30;i++){
      const x=r.range(-8,8),z=r.range(-6.8,-1)
      if(edge(x,z)<.09||Math.abs(x+1)<3)continue
      const y=h(x,z),s=r.range(2,5)
      box([x,y+s*.3,z],[.2,s*.6,.2],encre)
      for(let j=0;j<3;j++){
        const w=s*(.25-j*.038)
        paint(G.out(G.sheet(12,5,(u,v)=>[x+w*cos(2*PI*u)*(1-v),y+s*(.13+.21*j+.51*v),z+w*sin(2*PI*u)*(1-v)]),[x,y,z]),C('#235560'),{col:([x,y,z],n)=>n[0]<-.28?C('#e0edf3'):C('#296065')})
      }
    }
    box([-1,2,-3],[3.6,2.9,2.7],tuile)
    for(let i of [-1,1]){
      box([-1+i,3.8,-3],[2.65,.27,3.36],C('#f4f9fe'),-i*.48)
      box([-1+i,2.45,-1.62],[.74,.84,.12],C('#ffc055'))
      box([-1+i,2.45,-1.52],[.08,.9,.09],encre)
    }
    box([-1,1.75,-1.58],[.72,1.6,.15],encre)
    for(let z of [1.7,2.65])box([0,.19,z],[16,.12,.1],encre)
    for(let x=-8;x<=8;x+=.64)box([x,.11,2.18],[.2,.13,1.45],C('#92563d'))
    for(let j=-1;j<2;j++){
      const x=3.1*j
      box([x,1.12,2.2],[2.94,1.2,1.21],j===1?encre:tuile,0,10)
      box([x,1.78,2.2],[3,.17,1.4],C('#437479'),0,10)
      for(let k=-1;k<=1;k++)box([x+k*.83,1.36,2.83],[.57,.48,.06],C('#ffcf65'),0,10)
      for(let a of [-1,1])ball([x+a,.51,2.78],[.37,.37,.15],encre,10)
    }
    box([4,2.15,2.16],[.49,.89,.49],encre,0,10)
    for(let i=0;i<6600;i++){
      const x=r.range(-9,9),z=r.range(.45,5.4)
      if(edge(x,z)<0)continue
      air.stroke({p:[x,2.3+.65*noise(x,z)+r.gauss()*.44,z],n:[0,1,0],t:[1,.11,0],face:1,c:r.pick([C('#ffffff'),C('#bdcee6'),C('#eef1fc')]),brush:2,len:1.04,wid:.55,mat:11})
    }
  }
  function lavender(){
    const h=(x,z)=>.1*noise(x,z)-.13*z
    land(h,meadow)
    tree(4,.4,-3.3,4)
    for(let i=0;i<7;i++)stone(i-6,.5,-4,.64)
    const fur=C('#cc8550')
    ball([0,.7,1],[1,.85,1.36],fur,12)
    ball([0,1.46,1.86],[.8,.78,.74],fur,12)
    for(const i of [-1,1]){
      ball([i*.35,2.58,1.66],[.26,.94,.24],fur,12)
      ball([i*.35,2.58,1.82],[.14,.72,.13],C('#efaf98'),12)
      ball([i*.42,1.67,2.45],[.105,.135,.11],encre,12)
      ball([i*.19,1.25,2.53],[.25,.25,.19],craie,12)
    }
    ball([0,1.4,2.72],[.12,.09,.08],encre,12)
    for(let i=0;i<8200;i++){
      const z=r.range(-6,7),x=(r.pick([-3,-2,-1,0,1,2,3])+.2*sin(z*.65))*(1.9+.08*z)+r.gauss()*.47
      if(edge(x,z)<.045)continue
      const y=h(x,z),s=r.range(.75,1.36)*(1+1.12*Math.exp(-.15*x*x-.3*(z-3)**2))
      const q=[x,z,y,s]
      for(let j=0;j<2;j++)air.stroke({p:[x,y+j*s*.7,z],n:[1,0,0],t:[0,1,0],face:1,c:j?r.pick(['#553d99','#9872cd','#b48ed3','#776abe'].map(C)):C('#568156'),len:s*(j?.52:1.4),wid:j?.18:.09,brush:j?7:5,mat:13,q})
    }
  }
  ;[coast,orchard,hills,pond,snow,lavender][id]()
  return [{b},{b:air,castMesh:false,sky:false}]
}
