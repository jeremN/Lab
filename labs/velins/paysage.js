// Géométrie commune aux six vélins. Y vertical, Z vers le lecteur.
const {G,V,kit,noise,clamp,smooth,hex:C}=PW
const {sin,cos,hypot,PI}=Math
const encre=C('#393e54'), craie=C('#fff1cd'), tuile=C('#cf5038')
function paysage(id){
  const b=new PW.Builder(819+id), air=new PW.Builder(711+id), r=b.rng
  const edge=kit.island(9.65,7.6,14+id,.105)
  function mobileStroke(o){o.q=courant.register(o.p);air.stroke(o)}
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
    b.paint(g,{col:([x,y,z])=>color(x,z,y),mat,density:93,len:.45,wid:.136,
      dir:([x,y,z])=>[1,0,.4*noise(x,z)],brush:[0,1,2,7],v:.043,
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
    air.paint(g,{col:()=>C('#209691'),mat,q:([x,y,z])=>[ground(x,z)],len:.49,wid:.124,density:87,brush:[1,2,7],
      dir:([x,y,z])=>[1,0,.25*noise(x,z)],keep:([x,y,z])=>test(x,z)>0,underKeep:([x,y,z])=>test(x,z)>.04})
  }
  function coast(){
    const reef=(x,z)=>hypot(x-4,z+3.7)
    const h=(x,z)=>Math.max(.66-reef(x,z)*.4,.168*z-.426+.103*sin(x*.59))+.057*noise(x,z)
    land(h,(x,z,y)=>V.mix(C('#cc9e68'),C('#ffe9b8'),clamp(.65+.38*noise(x*.42,z*1.6))),28)
    for(let i=0;i<56;i++){
      const a=i*2.4,d=r.range(1,2.35)
      stone(4+d*cos(a),.58-.37*d,-3.7+d*sin(a),r.range(.35,.76))
    }
    tower(4,.59,-3.7,false)
    for(let i=0;i<35;i++){
      const z=5.9-i*.252,x=1.36*sin(i*.225)+i*.079
      for(let j=-1;j<2;j++)stone(x+j*.39,Math.max(h(x+j*.39,z),-.56)+r()*.07,z,.29,C('#9a7761'))
    }
    for(const [x,z] of [[-5,4.2],[-4.3,5.25],[-3.4,5.8],[3.3,5.6],[4.4,5.1],[5.4,4.65]]){
      for(let j=0;j<4;j++)kit.grass(b,{n:56,p:[x+r.gauss()*.38,0,z+r.gauss()*.26],spread:.83,h:r.range(.68,1.25),ground:h,
        keep:(x,z)=>edge(x,z)>.03,col:['#696245','#88965e','#c3ae75','#787c83'].map(C),mat:1,wid:.045,lean:[.36,.1]})
    }
    // Coque, bancs et rames de la barque de pêche.
    ball([-4.4,.15,-1],[1.45,.42,.66],tuile,14)
    ball([-4.4,.31,-1],[1.39,.31,.64],craie,14)
    ball([-4.4,.42,-1],[1.24,.24,.52],encre,14)
    for(const x of [-5,-4.4,-3.8])box([x,.69,-1],[.19,.08,1.02],C('#ce9050'),0,14)
    for(let i=0;i<24;i++){
      const x=r.range(-7,6),z=r.range(4.6,6.6)
      if(edge(x,z)>.06)stone(x,h(x,z),z,r.range(.12,.48))
    }
    for(let i=0;i<4;i++){
      const x=-4+i*.96,y=2.2+i*.34,z=-4+sin(i)
      for(const wing of [-1,1])air.stroke({p:[x+.18*wing,y,z],t:[wing,0,0],face:1,brush:3,c:encre,mat:30,q:[i,wing],len:.42,wid:.09})
    }
    for(let i=0;i<6;i++)ball([-2.7+.51*i,.24,-3.8+.28*sin(i)],[.24,.06,.102],C('#175568'),26,[i])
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
        b.stroke({p:[x+.18*sin(y*2+i)+r.gauss()*.114,y,-.55+r.gauss()*.13],n:[0,.6,.8],t:[r.gauss()*.35,-1,0],c:r.pick((j>47&&i%3===0?['#a57bc4','#e7b6dc','#925cae']:['#467543','#7e9f41','#b6be55']).map(C)),brush:6,face:1,len:.41,wid:.28,mat:4,q:[side,i]})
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
    // Champs de bosses jointives, ombre froide sous les crêtes.
    const bank=(x,z)=>1.24*noise(.51*x,.48*z)+.38*noise(1.37*x,1.31*z)
    for(let i=0;i<15400;i++){
      const x=r.range(-10,10),z=r.range(-7,8)
      if(edge(x,z)<0)continue
      const top=bank(x,z),dx=bank(x+.24,z)-top,dz=bank(x,z+.24)-top
      const light=clamp(.59+.67*dx-.42*dz+.24*top+r.gauss()*.052)
      const colour=V.mix(C('#99afcf'),C('#fffdf3'),light)
      mobileStroke({p:[x,Math.max(.7,h(x,z)) + 2.08+top+r.gauss()*.21,z+1.24],
        n:V.norm([-dx,.25,-dz]),t:V.norm([.22+.56*dx,1,.26+dz]),c:colour,
        len:r.range(.55,1.18),wid:r.range(.33,.63),brush:r.pick([0,2,3,7]),face:1,mat:6})
    }
  }
  function pond(){
    const lake=(x,z)=>1-hypot(x/6.4,(z-.8)/4.3)+.08*noise(x*.6,z*.6)
    const h=(x,z)=>clamp(-lake(x,z)*3,-1,.54)+noise(x,z)*.12
    land(h,(x,z)=>{
      const trail=Math.abs(z-6+.045*x*x+.23*sin(x*.83))+.18*noise(x,z)
      const green=V.mix(C('#52694b'),C('#acb45e'),clamp(.57+.65*noise(x*.4,z*.48)))
      return V.mix(C('#d8b98a'),green,smooth(.23,1.1,trail))
    })
    water(lake,.07,7,h)
    // Érable en plateaux. Les branches restent lisibles entre les bouquets.
    const bark=C('#624339')
    paint(G.tube([[-1.88,.28,-4.63],[-1.56,1.64,-4.6],[-2.15,2.54,-4.45],[-1.8,3.54,-4.6]],u=>.34-.18*u,9),bark)
    const crowns=[]
    for(const [x,y,z] of [[-5,2.92,-4.3],[-3.6,3.44,-5.1],[-1.58,4.33,-4.7],[.37,3.62,-4.6],[1.68,3.25,-4.31]]){
      paint(G.tube([[-2,2.44,-4.5],[(x-2)*.5,y-.73,z],[x,y,z]],u=>.157-.116*u,7),bark)
      for(let i=0;i<6;i++){
        const a=i*2.4
        crowns.push([[x+.71*cos(a),y+r.gauss()*.18,z+.58*sin(a)],[r.range(.73,1.24),r.range(.35,.68),.85]])
      }
    }
    kit.foliage(b,crowns,{deep:C('#71322e'),col:['#8e2929','#e77839'].map(C),len:.21,wid:.1,density:86,mat:1})
    for(let i=0;i<500;i++){
      const x=r.range(-5.4,2.4),z=r.range(-6.3,-2.5)
      b.stroke({p:[x,h(x,z)+.04,z],t:[cos(i),0,sin(i)],len:.15,wid:.086,c:r.pick([tuile,C('#9a4234'),C('#cb752e')]),brush:6})
    }
    for(const [x,z] of [[-5.8,-3.15],[5,-3.27]]){
      const rock=C('#92857d')
      box([x,.72,z],[.86,.42,.86],rock)
      box([x,1.26,z],[.41,.94,.41],rock)
      box([x,1.96,z],[.79,.65,.79],rock)
      box([x,1.96,z+.41],[.38,.36,.065],C('#ffb96a'))
      box([x,2.38,z],[1.26,.19,1.26],rock)
      stone(x,2.54,z,.5,rock)
    }
    for(let i=0;i<36;i++){
      const a=i*2.39
      grasses(7.44*cos(a),5.73*sin(a),h,.72)
    }
    for(let i=0;i<14;i++){
      const a=i*.46
      stone(8*cos(a),.56,6*sin(a),r.range(.34,.88))
    }
    for(let i=0;i<42;i++){
      const a=i*.15,x=6.6*cos(a),z=.8+4.57*sin(a)
      stone(x,h(x,z),z,r.range(.36,.86))
      if(i%3===0)grasses(x,z,h,.9)
    }
    for(let j=0;j<4;j++){
      const q=[j*1.57],d=j===0?1.13:.82
      ball([0,.27,0],[.82*d,.41*d,.49*d],j?C('#f7b73e'):craie,9,q)
      ball([.56*d,.27+.47*d,0],[.39*d,.4*d,.39*d],j?C('#f7b73e'):C('#23685a'),9,q)
      ball([.94*d,.27+.42*d,0],[.26*d,.09*d,.17*d],tuile,9,q)
      ball([.72*d,.27+.63*d,.31*d],[.07,.07,.07],encre,9,q)
    }
    for(let i=0;i<8100;i++){
      const x=r.range(-6.6,6.6),z=r.range(-4,5.3),a=r()*6.28
      if(lake(x,z)<.015)continue
      mobileStroke({p:[x,.28+r()*.06,z],n:[0,1,0],t:[cos(a),0,sin(a)],brush:6,len:r.range(.21,.41),wid:r.range(.13,.25),mat:8,c:r.pick(['#ad4830','#99342d','#b24730','#872632','#e6ac68','#a9312a','#bc6931'].map(C))})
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
    for(let j=0;j<17;j++){
      const x=r.range(-6.8,6.8),z=r.range(1,3.45),t=r.range(.82,2.36)
      for(let l=0;l<3;l++)paint(G.out(G.sheet(8,3,(u,v)=>[x+.48*(1-v)*cos(6.28*u),h(x,z)+t*(.26*l+.52*v),z+.48*(1-v)*sin(6.28*u)]),[x,h(x,z),z]),l===2?C('#c3deef'):C('#244059'))
    }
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
  function shrine(){
    const h=(x,z)=>-1.08+.085*noise(x,z)+.51*smooth(2,5,Math.abs(x))
    land(h,(x,z)=>V.mix(C('#7f6d69'),C('#cda372'),.56+.4*noise(x,z)))
    for(let i=0;i<17;i++)box([0,-.8,6-i*.54],[2.5,.19,.47],C('#ceab82'))
    for(let i of [-1,1]){
      box([i*2.15,1.44,.6],[.51,5.1,.55],tuile,-.035*i)
      box([i*2.23,-.52,.6],[.72,.6,.77],encre)
      tree(i*5,.05,-2.8,3.8,true)
      for(let j=0;j<20;j++)stone(i*r.range(3.4,6.6),-.14,r.range(-4,3),r.range(.3,1.14))
    }
    for(const y of [2.78,3.72])box([0,y,.6],[y>3?6.74:5.76,.36,.63],tuile)
    box([0,4,.6],[6.88,.21,.9],encre)
    box([0,3.28,.93],[.75,.95,.1],C('#e0b14f'))
    for(let i of [-1,1])box([i*3.71,4.12,.6],[.81,.22,.93],encre,i*.32)
    // Sanctuaire miniature qui émerge à marée basse.
    box([4.61,-.17,1.9],[3.3,.96,2.1],tuile)
    for(let i of [-1,1])box([4.61+i*.91,.63,1.9],[2.14,.28,2.73],encre,-i*.34)
    for(let i=-1;i<=1;i++)box([4.61+i*.76,-.15,2.98],[.47,.66,.08],craie)
    for(let i=0;i<9;i++)box([i*.48,-.64,1.9],[.45,.16,1.25],C("#c1a17f"))
    // Strates d'andésite, mousse et petite pagode en surplomb.
    for(let j=0;j<6;j++){
      const rad=2.58-j*.198
      for(let i=0;i<12;i++){
        const a=(i+.28*j)*PI/6
        const x=-4.25+rad*cos(a),z=-2.73+rad*.82*sin(a)
        paint(G.place(G.rock(r,[1.12,.68,.94],9,7),[x,.53+j*.57,z]),
          j===5?C('#7c974a'):r.pick(['#837264','#a38d79','#696166'].map(C)),{density:27})
      }
    }
    for(let j=0;j<3;j++){
      const y=3.48+1.12*j,w=1.47-.22*j
      box([-4.25,y+.53,-2.74],[1.48*w,1.09,1.27*w],craie)
      for(let i=-2;i<=2;i++)box([-4.25+w*i*.36,y+.52,-2.74+w*.65],[.105,1.07,.15],tuile)
      box([-4.25,y+.12,-2.74],[1.83*w,.23,1.56*w],tuile)
      for(let i=0;i<4;i++){
        const roof=G.sheet(12,6,(u,v)=>{
          const a=(u*2-1)*(1-v*.74),z=1-v*.74
          return [w*a,.66*v+.27*a*a,w*z]
        })
        paint(G.place(roof,[-4.25,y+.87,-2.74],i*PI/2),encre)
      }
    }
    paint(G.tube([[-4.25,7,-2.74],[-4.25,8.31,-2.74]],.06),encre)
    for(let j=0;j<610;j++){
      const x=r.gauss()*.31
      air.stroke({p:[-4.1+x,r.range(-.85,3.68),.34+r()*.19],t:[.035,-1,.1],face:1,
        len:r.range(.32,1.28),wid:.106,brush:7,c:r.pick([craie,C('#a5d6d5'),C('#70b1ba')]),mat:31})
    }
    for(let j=0;j<245;j++)air.stroke({p:[-4.1+r.gauss()*.62,0,.92+r.gauss()*.46],t:[1,0,0],len:.32,wid:.12,brush:2,c:craie,mat:32})
    water(edge,0,15,h)
  }
  function apples(){
    const h=(x,z)=>.16*noise(x,z)
    land(h,meadow)
    for(let i of [-1,1]){
      tree(i*5,-.05,-2,4.6)
      for(let j=0;j<16;j++)grasses(i*r.range(2.4,7.8),r.range(-2,4),h,1.14)
    }
    for(let i=0;i<3;i++){
      const X=(i-1)*1.77,d=i===1?1:.64,Z=i===1?0:1.04
      const russet=C('#dc6324')
      ball([X,.69*d,Z],[.78*d,.82*d,1.1*d],russet)
      ball([X,1.76*d,Z+.32],[.96*d,.79*d,.81*d],russet)
      ball([X,1.52*d,Z+1.01*d],[.49*d,.42*d,.53*d],craie)
      ball([X,1.66*d,Z+1.52*d],[.16,.11,.14],encre)
      for(const s of [-1,1]){
        ball([X+s*.49*d,1.98*d,Z+.32+.61*d],[.11,.12,.1],encre)
        box([X+s*.58*d,2.38*d,Z+.26],[.53*d,.58*d,.26],russet,.72)
      }
    }
    for(const s of [-1,1]){
      paint(G.tube([[s*5,0,3.2],[s*4.86,2.1,3.2],[s*4.2,3.5,3.1]],.21),C('#74503e'))
      for(let j=0;j<4;j++)paint(G.tube([[s*4.86,2.1,3.2],[s*(3.25+j*.85),3.12+j*.36,3.14]],.085),C('#74503e'))
    }
    for(let i=0;i<34;i++){
      const x=r.range(-5.3,5.3),y=r.range(1.3,4.8)
      kit.foliage(b,[[[x,y,3.1],[1.14,.95,.68]]],{deep:C('#365537'),col:['#63933a','#d7cc4c'].map(C),len:.36,wid:.18,mat:16,q:[x<0?-1:1,i]})
      ball([x,y+.16,3.77],[.23,.25,.23],tuile,17,[x<0?-1:1,i])
    }
  }
  function lights(){
    const h=(x,z)=>.11*noise(x,z)
    land(h,(x,z)=>V.mix(C('#12364c'),C('#52684e'),.56+.4*noise(x,z)))
    for(const x of [-5,5]){
      tree(x,0,-2.4,4.15)
      box([x,2.46,.3],[.13,5,.13],encre)
    }
    const cord=x=>3.44+.063*x*x
    paint(G.tube(Array.from({length:31},(_,i)=>[i/3-5,cord(i/3-5),.3]),.05),encre)
    for(let i=-3;i<=3;i++){
      const x=i*1.36,y=cord(x)
      for(let j of [0,1])box([x,y-.19-j*1.37,.3],[.77,.16,.66],encre,0,29,[x,y])
      for(let j=0;j<4;j++)ball([x,y-.41-j*.3,.3],[.6,.06,.56],C('#802122'),29,[x,y])
      box([x,y-1.88,.3],[.08,.72,.08],tuile,0,29,[x,y])
      ball([x,y-.88,.3],[.58,.75,.53],C('#ffb54b'),18,[x,y])
    }
    for(let j=0;j<70;j++)grasses(r.range(-7,7),r.range(-3,4),h,1)
    for(let j=0;j<250;j++)air.stroke({p:[r.range(-7,7),r.range(.21,3.9),r.range(-3,4)],t:[1,0,0],face:1,brush:4,c:craie,mat:19,len:.18,wid:.16})
  }
  function river(){
    const h=(x,z)=>Math.min(.2+noise(x,z)*.14,Math.abs(x-.48*sin(z*.7))-.99)
    land(h,(x,z)=>Math.abs(x)<1.12?C('#a78863'):meadow(x,z))
    for(const x of [-5,4,6])tree(x,.1,-3.12,3.9)
    box([-3.7,1.36,0],[4.4,3,3.43],craie)
    for(const j of [-1,1])box([-3.7+j*1.24,3.41,0],[2.86,.24,4.12],tuile,-.48*j)
    for(let i=-1;i<=1;i++)box([-3.7+i*1.36,1.53,1.77],[.72,.92,.16],encre)
    for(let i=0;i<18;i++){
      const a=i*PI/9
      box([.05+1.7*cos(a),1.42+1.7*sin(a),1.94],[.43,.68,.94],C('#92482e'),a,20)
      if(i%3===0)box([.05+.85*cos(a),1.42+.85*sin(a),2.29],[1.7,.14,.12],encre,a,20)
    }
    box([-1,1.42,1.91],[2.61,.39,.39],encre)
    for(let i=0;i<40;i++)grasses(r.pick([-1,1])*r.range(2.1,7),r.range(1.9,5.2),h,.77)
    water((x,z)=>Math.min(edge(x,z)-.06,1.33-Math.abs(x-.48*sin(z*.7))),0,21,h)
    for(let i of [-1,1])box([-.52+i*1.59,1.51,-2.7],[.23,3.5,.4],encre)
    box([-.52,3.36,-2.7],[3.86,.24,.46],encre)
    box([-.52,.46,-2.7],[3.12,1.92,.34],C('#844331'),0,22)
  }
  function glass(){
    const h=(x,z)=>.08*noise(x,z)
    land(h,meadow)
    for(let i=0;i<36;i++){
      const x=r.range(-5.3,5.3),z=r.range(-2,2),y=r.range(.8,4.2)
      paint(G.tube([[x,0,z],[x,y,z]],.06),C('#34774c'))
      kit.foliage(b,[[[x,y,z],[.9,.56,.58]]],{deep:C('#154c39'),col:['#188353','#bccb38'].map(C),len:.47,wid:.22})
      for(let j=0;j<6;j++)ball([x+.24*cos(j),y+.52,z+.24*sin(j)],[.21,.22,.22],i%2?tuile:C('#ffbf3e'))
    }
    const frame=C('#336465')
    for(let j of [-1,1]){
      box([0,5.49,3.12*j],[12.33,.16,.16],frame)
      for(let x of [-6,6])box([x,2.76,3.12*j],[.15,5.5,.15],frame)
    }
    for(let x=-6;x<=6;x+=2){
      box([x,2.76,3.12],[.12,5.5,.16],frame)
      for(let j of [-1,1])paint(G.tube([[x,5.49,3.12*j],[x,7.26,0]],.08),frame)
    }
    for(let y of [.27,2.98,5.49])box([0,y,3.12],[12.32,.19,.16],frame)
    for(let j of [-1,1])for(let x of [-6,6])
      paint(G.tube([[x,5.49,3.12*j],[x,7.26,0]],.12),frame)
    box([0,7.26,0],[12.33,.16,.16],frame)
    for(let i=0;i<6400;i++){
      const x=r.range(-5.9,5.9),y=r.range(.36,5.4)
      mobileStroke({p:[x,y,2.96],n:[0,0,1],t:[.14,1,0],brush:2,c:r.pick(['#b9d1c5','#dce9e9','#8fb8b6'].map(C)),mat:27,len:.52,wid:.27})
    }
  }
  function polar(){
    const h=(x,z)=>.19*noise(x,z)+.49*Math.max(0,z-2.7)
    land(h,(x,z)=>z<2.7?C('#214564'):C('#cddfed'))
    for(let i=0;i<26;i++){
      const x=r.range(-7,7),z=r.range(2.4,5)
      stone(x,h(x,z),z,r.range(.37,1.21),C('#c6d9e7'))
    }
    for(let j=0;j<17;j++){
      const x=r.range(-6.8,6.8),z=r.range(1,3.45),t=r.range(.82,2.36)
      for(let l=0;l<3;l++)paint(G.out(G.sheet(8,3,(u,v)=>[x+.48*(1-v)*cos(6.28*u),h(x,z)+t*(.26*l+.52*v),z+.48*(1-v)*sin(6.28*u)]),[x,h(x,z),z]),l===2?C('#c3deef'):C('#244059'))
    }
    for(let i=0;i<6600;i++){
      const x=r.range(-7.3,7.3),z=r.range(-5,1.8)
      if(edge(x,z)<.06)continue
      const y=1.5+1.29*sin(x*.75)+r.range(0,3)+.48*z
      air.stroke({p:[x,y,z],t:[.2,1,0],face:1,brush:7,len:1.9,wid:.17,c:V.mix(C('#52ffcc'),C('#9971ed'),clamp(y/6)),mat:23})
      mobileStroke({p:[x,4.08+.83*noise(x,z)+r.gauss()*.5,z+2.6],t:[1,0,.2],face:1,brush:3,len:1.1,wid:.52,c:r.pick(['#475578','#8283a2','#bad0e1'].map(C)),mat:24})
    }
  }
  // Vue immergée. Chaque fronde garde son pied tandis que le courant
  // décale la nervure et les lames d'un même mouvement.
  function forest(){
    const boundary=(x,y)=>1-Math.pow((Math.abs(x)/9.63)**6+(Math.abs(y)/8.98)**6,1/6)+.017*noise(x,y)
    const back=G.sheet(84,84,(u,v)=>[22*u-11,10-20*v,-4])
    const haze=([x,y])=>V.mix(C('#0f343c'),C('#b0ddc4'),
      clamp(.5+.053*y-.0054*x*x+.086*noise(.57*x,.34*y)))
    air.paint(back,{col:haze,underK:1,mat:34,density:61,len:.86,wid:.23,v:.028,
      dir:([x])=>[.42-.04*x,1,0],keep:([x,y])=>boundary(x,y)>0,underKeep:([x,y])=>boundary(x,y)>.055})
    // Phoque, silhouette continue de la queue au cou.
    const grey=C('#727f7a'), pearl=C('#d9cdb1')
    const body=G.map(G.ball(24),([x,y,z])=>{
      const w=1.35+.59*x
      return [3.69*x-.67,w*y+.85*x+.59*x*x,z*w*.88]
    })
    paint(body,grey,{mat:35,len:.32,wid:.097,density:139,
      col:([x,y,z],n)=>V.mix(grey,pearl,clamp(.19-.95*n[1]+.15*noise(x*5,y*5)))})
    const fur=(p,r,c)=>ball(p,r,c,35)
    fur([2.31,1.12,0],[1.24,1.21,1.14],C('#87958b'))
    for(const k of [-1,1]){
      const paddle=(p,size,a)=>paint(G.place(G.ball(9,size),p,0,1,0,a),C('#435657'),{mat:35,q:[k,p[0]]})
      paddle([-4.67,.02+k*.38,0],[1.24,.32,.26],-k*.37)
      paddle([.28,-1.34,k*.89],[1.32,.37,.31],.66)
      fur([3.28,1.02,k*.29],[.65,.45,.43],pearl)
      fur([2.87,1.57,k*.89],[.17,.19,.12],C('#132328'))
      fur([2.94,1.64,k*.99],[.052,.05,.035],craie)
      for(let j=0;j<6;j++){
        const a=.83+j*.065
        paint(G.tube([[3.46,a,k*.69],[3.17,a+.04,k*.99],[2.67,a-.18+j*.08,k*1.21]],.015,4),craie,{mat:35,density:10})
      }
    }
    fur([3.83,1.24,0],[.18,.16,.37],C('#283840'))
    for(let i=0;i<160;i++){
      const x=r.range(-.9,.78),a=r.range(-.12,1.44),w=(1.35+.59*x)*Math.sqrt(1-x*x)
      b.stroke({p:[3.69*x-.67,w*sin(a)+.85*x+.59*x*x,w*.88*cos(a)],n:[0,sin(a),cos(a)],t:[1,.11,0],mat:35,brush:4,c:C('#495955'),len:r.range(.08,.27),wid:.112,bias:.05})
    }
    for(let i=0;i<54;i++){
      const side=i%2?1:-1,base=side*r.range(1.21,6.51),phase=r()*6.28
      const top=r.range(4.53,7.36),depth=r.range(1.48,3.8)
      const spine=u=>[base*(1-.52*u)+.62*sin(u*7+phase)+.29*sin(16*u+phase),-6.64+(top+6.64)*u,depth]
      const q=[side,phase,base]
      const tone=r.pick(['#475c24','#294838','#879438','#54652a','#173e34'].map(C))
      paint(G.tube(Array.from({length:26},(_,j)=>spine(j/25)),.048,4),tone,{mat:36,q,density:8})
      for(let j=0;j<86;j++){
        const u=r(),p=spine(u),d=j%2?1:-1
        const l=r.range(.76,1.76)
        air.stroke({p:[p[0]+d*.22*l,p[1]+.32*l,p[2]],t:V.norm([d*.41,.94,.18]),n:[0,.27,1],c:b.vary(tone,.16,.042),
          mat:36,q,face:1,brush:6,len:l,wid:r.range(.14,.37),curve:d*.28})
      }
    }
    for(let j=0;j<59;j++){
      const x=r.range(-6.31,6.31)
      stone(x,-6.76+.025*x*x+r.range(-.42,.3),r.range(1.9,3.9),r.range(.44,1.17),C('#506052'))
    }
    for(let j=0;j<720;j++){
      air.stroke({p:[r.range(-7.23,7.23),r.range(6.76,7.55),2.6],mat:37,c:r.pick([C('#398377'),C('#83c4a4'),craie]),t:[1,0,0],face:1,len:r.range(.64,2),wid:.14,brush:7})
    }
    for(let i=0;i<106;i++)air.stroke({p:[r.range(-6,6),0,1.3],t:[1,0,0],face:1,len:.082,wid:.09,c:craie,mat:38,brush:4})
  }
  function carnet(){
    const n=id-13
    const [low,high,shadow,accent]=[
      ['#102849','#57bec1','#193963','#84d3cc'],
      ['#2d1f24','#9a713a','#552e28','#e97627'],
      ['#34505a','#ffcb95','#4d3e48','#a56341'],
      ['#b84251','#ffe5b8','#5e3945','#f49d61'],
      ['#172f3d','#85a8ae','#1a3944','#c34b25'],
      ['#564984','#071433','#141837','#70ecc6']
    ][n].map(C)
    const edge=([x,y])=>1-(Math.pow(x/9.3,8)+Math.pow(y/9.3,8))**.125+.025*noise(x,y)
    air.paint(G.sheet(86,86,(u,v)=>[22*u-11,11-22*v,-4]),{
      col:p=>V.mix(low,high,clamp(.65+p[1]*.065+.18*noise(.3*p[0],.3*p[1]))),
      density:59,len:.79,wid:.23,dir:()=>[1,.12,0],keep:p=>edge(p)>0,underKeep:p=>edge(p)>.06})
    const dot=(x,y,z,w,h,c,mat=0)=>ball([x,y,z],[w,h,Math.min(w,h)*.47],c,mat)
    const path=(pts,w,c,z=0,mat=0)=>paint(G.tube(pts.map(([x,y])=>[x,y,z]),w,7),c,{density:64,mat})
    function dab(x,y,z,c,len,wid,mat=0,a=0,q){
      air.stroke({p:[x,y,z],c,mat,q,len,wid,t:[cos(a),sin(a),0],face:1,brush:6,curve:.14})
    }
    if(n===0){
      // Rorqual et sillons ventraux
      const axis=t=>[5-10*t,.33+1.93*t*t*t-1.42*t,0]
      paint(G.tube(Array.from({length:42},(_,i)=>axis(i/41)),t=>.14+1.76*Math.pow(sin(PI*t),.55)*(1.36-t),20),shadow,
        {mat:45,col:([x,y])=>V.mix(C('#c4d9ce'),shadow,smooth(-1.38,-.58,y+.1*x))})
      for(const s of [-1,1])path([[-4.8,.78],[-5.65,1+s],[-5.96,1+s*2]],.33,shadow,0,45)
      path([[1.1,-.34],[.51,-1.69],[-1.46,-3.04]],.39,shadow,1.92,45)
      dot(2.94,-.32,1.84,.126,.118,encre,45);dot(2.98,-.28,1.92,.043,.039,craie,45)
      for(let j=0;j<42;j++){
        const s=j%2?1:-1,base=s*r.range(.4,6),phase=r()*6
        for(let i=0;i<80;i++){
          const y=i*.17-6.7
          dab(base+.55*sin(.9*y+phase),y,2.7+j*.026,b.vary(j%3?C('#18645c'):C('#7ba13f'),.12,.04),1.25,.42,36,1.39+.34*sin(y+phase),[s,phase,base])
        }
      }
      for(let j=0;j<135;j++)dab(r.range(-6,6),0,1.3,craie,.09,.1,38)
    }else if(n===1){
      for(let j=0;j<38;j++){
        const a=j*.089
        dot(1.37+1.49*sin(a),-.91+3.46*sin(.75*a),-1,.58+.49*sin(a),.83,b.vary(accent,.12,.02))
      }
      dot(-.14,-1.21,0,1.32,1.88,accent);dot(-.51,-1.53,.61,.92,1.39,craie)
      for(const s of [-1,1]){
        dot(s*.91-.3,2.14,0,.39,.86,accent)
        dot(s*.91-.3,2.14,.28,.2,.55,shadow)
      }
      dot(-.34,.9,.42,1.54,1.26,accent)
      for(const s of [-1,1]){
        dot(s*.74-.34,.98,1,.25,.31,encre);dot(s*.74-.29,1.09,1.16,.08,.08,craie)
        dot(s*.34-.34,.41,1.06,.49,.32,craie)
        dot(s*.52-.31,-.92,1.28,.25,.41,accent)
      }
      dot(-.34,.61,1.25,.19,.15,shadow);dot(-.31,-.77,1.1,.48,.59,shadow)
      path([[-5,-4.24],[-1.42,-3.04],[1.84,-3.16],[5.3,-1.94]],.45,shadow)
      for(let j=0;j<590;j++){
        const s=j%2?1:-1,x=s*r.range(2.4,6.59),y=r.range(3.41,6.63)
        dab(x,y,1.3,b.vary(j%3?C('#79852d'):accent,.21,.03),.86,.42,1,s*.57)
      }
      for(let j=0;j<123;j++){
        const x=r.range(-6.9,6.9),z=2+r()
        for(let i=0;i<29;i++){
          const y=i*.46-6.4
          dab(x+.23*sin(y+x),y,z,b.vary(j%3?shadow:C('#a05431'),.22,.04),1.86,.64,39,1.49+.15*sin(y),[Math.sign(x),x])
        }
      }
    }else{
      for(let j=0;j<280;j++){
        const a=r()*6.28,d=Math.sqrt(r())*1.14
        dab(-3.53+d*cos(a),4.52+d*sin(a),-2.62,craie,.36,.19)
      }
      for(let i=0;i<1700;i++){
        const x=r.range(-7.74,7.74),y=r.range(-7.69,-.8)
        dab(x,y,-2.1,b.vary(n===3?accent:low,.19,.04),r.range(.75,2),.24)
      }
      if(n===2){
        for(const [x,y,z,c] of [[-2.9,1,-1.2,craie],[2.2,-.16,.21,accent]]){
          dot(x,y,z,1.84,.91,c)
          path([[x+.91,y],[x+1.52,y+1.76],[x+2.16,y+1.42]],.43,c,z)
          dot(x+2.04,y+1.49,z,.64,.34,c)
          dot(x+1.79,y+1.62,z+.34,.076,.08,encre)
          path([[x-1.51,y+.4],[x-2.08,y-.17],[x-2.5,y-1.72]],.22,shadow,z)
          for(const s of [-1,1]){
            path([[x+1.48+.12*s,y+1.81],[x+1.36+.24*s,y+2.36]],.105,c,z)
            for(const a of [-1,1])path([[x+a*1.14,y],[x+a*1.31+s*.16,y-1.38],[x+a*1.18+s*.46,y-2.81]],.142,c,z+s*.24)
          }
        }
      }
      if(n===3){
        for(let i=0;i<5;i++){
          path([[-7,-1.2-i*1.38],[7,-.44-i*1.12]],.067,craie,-1.31)
          path([[i*2-4,-.78],[i*3.4-7,-6.5]],.052,shadow,-1.38)
        }
        for(let j=0;j<7;j++){
          const x=j*1.76-5.3,y=1.6-1.01*(j%4)
          dot(x,y+.51,0,.23,.31,shadow)
          dot(x,y+.78,.04,.62,.126,craie)
          box([x,y-.23,0],[.59,.98,.44],j%2?tuile:high)
          path([[x-.43,y-1.66],[x,y-.57],[x+.26,y-1.65]],.108,shadow)
          path([[x-.21,y],[x+1.07,y-1.93]],.047,encre,.42)
          dot(x+.85,y-1.94,.26,.56,.11,craie)
        }
      }
      if(n===4){
        for(let j=0;j<4;j++){
          const y=-2.7+1.74*j,w=4.4-j*.84
          box([0,y,0],[w*1.56,1.72,1.73],accent)
          for(let x=-w*.66;x<w*.7;x+=.71)box([x,y,.94],[.34,1.13,.14],x%2<1?shadow:craie)
          for(let a=0;a<6;a++)paint(G.place(G.box(w*(2.06-.18*a),.16,2.7),[0,y+.61+a*.117,0]),shadow,{density:21})
          for(const s of [-1,1])path([[s*w*.61,y+.93],[s*w,y+.63],[s*w*1.08,y+.95]],.12,shadow,1.32)
        }
        path([[0,3.43],[0,5.63]],.099,shadow);dot(0,4.28,0,.28,.34,craie)
      }
      if(n===5){
        for(let j=0;j<450;j++)dab(r.range(-7,7),r.range(-.7,7.8),-2,craie,.07,.07)
        for(let j=0;j<52;j++){
          const x=r.range(-6.93,6.93),h=r.range(.7,4.16)
          for(let a=0;a<24;a++)dab(x,-5.9+a*h/24,.3,shadow,(1-a/25)*1.58,.3)
        }
      }
      for(let j=0;j<3280;j++){
        const x=r.range(-6.68,6.68),y=r.range(-6.31,6.52),z=r.range(2,3.5)
        if(n===2)dab(x,y*.7,z,b.vary(j%3?C('#c3c6b8'):high,.09,.023),2.1,.54,40,.08,[Math.sign(x),j])
        if(n===3)dab(x,y*.77-1.66,z,b.vary(j%4?C('#529ca3'):craie,.16,.03),1.81,.36,41)
        if(n===4)dab(x,y,z,b.vary(j%3?C('#617d8a'):high,.16,.04),r.range(1.1,3.1),.093,42,1.25)
        if(n===5)dab(x,2.1+1.4*sin(x*.93)+y*.3,z,b.vary(V.mix(accent,C('#9975e4'),.5+.077*y),.14,.03),1.31,.148,43,1.27)
      }
    }
  }
  if(id>=13)carnet()
  else [coast,orchard,hills,pond,snow,lavender,shrine,apples,lights,river,glass,polar,forest][id]()
  if([1,2,5,7].includes(id)){
    for(let i=0;i<9;i++){
      const x=r.range(-6,6),y=r.range(1.4,2.4),z=r.range(1,4)
      for(const wing of [-1,1])air.stroke({p:[x+.09*wing,y,z],t:[wing,0,0],face:1,brush:6,c:i%2?craie:C('#ffae32'),mat:25,q:[i,wing],len:.24,wid:.18})
    }
  }
  for(let i=0;i<172;i++)air.stroke({p:[r.range(-6,6),r.range(-6,6),4.4],face:1,t:[1,.7,0],c:craie,mat:44,len:.17,wid:.074,brush:4})
  return [{b},{b:air,castMesh:false,sky:false}]
}
