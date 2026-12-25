'use strict'
/* Les trois maquettes, bâties en code. Tout ce qui ne bouge pas est fondu en un seul objet par matière ; seules les vitres, les lampes et l'eau savent qu'il fait nuit. */
const Maquettes=(()=>{
const T=globalThis.THREE,C=(h,k=1)=>{const c=new T.Color(h);return k===1?c:c.multiplyScalar(k)}
class Chantier{constructor(){this.lots={}}
  met(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,lot='fixe'){const o=new T.Object3D();o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.updateMatrix();const q=g.index?g.toNonIndexed():g.clone();q.applyMatrix4(o.matrix);const l=this.lots[lot]??={p:[],c:[]},a=q.attributes.position.array,k=C(c);for(const v of a)l.p.push(v);for(let i=0;i<a.length;i+=3)l.c.push(k.r,k.g,k.b);return this}
  bloc(l,h,p,c,x,y,z,rx,ry,rz,lot){return this.met(new T.BoxGeometry(l,h,p),c,x,y,z,rx,ry,rz,lot)}
  tube(a,b,h,n,c,x,y,z,rx,ry,rz,lot){return this.met(new T.CylinderGeometry(a,b,h,n),c,x,y,z,rx,ry,rz,lot)}
  caillou(r,c,x,y,z,g=0,sy=1,d=1,lot){const q=new T.IcosahedronGeometry(r,d),a=q.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),k=1+.16*Math.sin(X*31+Y*57+Z*43+g*9);a.setXYZ(i,X*k,Y*k*sy,Z*k)}return this.met(q,c,x,y,z,0,g,0,lot)}
  dalle(l,p,r,h,c,x,y,z,lot){const s=new T.Shape(),a=l/2,b=p/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-Math.PI/2,0);s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,Math.PI/2);s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,Math.PI/2,Math.PI);s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,Math.PI,Math.PI*1.5);const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:5});return this.met(g,c,x,y,z,-Math.PI/2,0,0,lot)}
  maille(lot,mat,ombre=true){const l=this.lots[lot],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(l.p,3));g.setAttribute('color',new T.Float32BufferAttribute(l.c,3));g.computeVertexNormals();const m=new T.Mesh(g,mat);m.castShadow=ombre;m.receiveShadow=ombre;return m}}
/* Un panneau solaire : douze cellules bleues sous un fin quadrillage. */
function panneau(){const c=document.createElement('canvas');c.width=512;c.height=384;const x=c.getContext('2d'),b=['#1d54b8','#2360c6','#19479f','#2a6bd2','#1f58be','#174296'];for(let j=0;j<3;j++)for(let i=0;i<4;i++){x.fillStyle=b[(i*5+j*7)%6];x.fillRect(i*128,j*128,128,128);x.strokeStyle='#7fb0f03d';x.lineWidth=1.5;x.beginPath();for(let k=1;k<4;k++){x.moveTo(i*128+k*32,j*128);x.lineTo(i*128+k*32,j*128+128);x.moveTo(i*128,j*128+k*32);x.lineTo(i*128+128,j*128+k*32)}x.stroke();x.strokeStyle='#0c2250';x.lineWidth=4;x.strokeRect(i*128,j*128,128,128)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function halo(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#ffcf7acc');g.addColorStop(.3,'#ffb04a55');g.addColorStop(1,'#ff9a2a00');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)}
let PAN,HAL
const mat=o=>new T.MeshLambertMaterial({vertexColors:true,flatShading:true,...o})
/* ---- végétation et petites choses ---- */
const VERTS=['#1f7a4d','#23855a','#1b6b45'],FEUILLES=['#5da32c','#6cb52f','#4e9128']
function sapin(k,x,z,e,i){k.tube(.07*e,.09*e,.4*e,5,'#6b4a33',x,.2*e,z);for(let j=0;j<4;j++)k.tube(0,(.56-j*.11)*e,.62*e,7,VERTS[(i+j)%3],x,(.62+j*.36)*e,z,0,i+j,0)}
function arbre(k,x,z,e,i,y=0){k.tube(.09*e,.13*e,1.5*e,6,'#7b5236',x,y+.75*e,z);k.caillou(.92*e,FEUILLES[i%3],x,y+1.95*e,z,i,1.08)}
const buisson=(k,x,z,r,i,y=0)=>k.caillou(r,FEUILLES[i%3],x,y+r*.72,z,i*1.7,.95)
function touffe(k,x,z,i){for(let j=0;j<4;j++)k.tube(0,.035,.42+.1*Math.sin(i+j),3,j%2?'#5f9e34':'#4a8a2c',x+Math.cos(j*1.6+i)*.1,.2,z+Math.sin(j*1.6+i)*.1,.3*Math.sin(j*1.6+i),0,-.3*Math.cos(j*1.6+i))}
function fleur(k,x,z,i){touffe(k,x,z,i);k.caillou(.085,i%2?'#ffc21f':'#ffa614',x+.05,.46,z,i,1,0);k.caillou(.07,'#ffd23f',x-.11,.36,z+.07,i,1,0)}
function socle(k,herbe='#9ed748'){k.dalle(10,10,.7,.85,'#85583f',0,-1.05,0);k.dalle(10,10,.7,.22,herbe,0,-.21,0)}
function toit(s,k,l,p,x,y,z,a,m){k.bloc(l,.24,p,'#f3f3f1',x,y,z,a);k.bloc(l-.5,.1,p-.5,'#1a2b45',x,y+.15*Math.cos(a),z+.15*Math.sin(a),a);const q=new T.Mesh(new T.PlaneGeometry(l-.62,p-.62),m);q.rotation.x=a-Math.PI/2;q.position.set(x,y+.215*Math.cos(a),z+.215*Math.sin(a));q.receiveShadow=true;s.add(q)}
function nuage(s,x,y,z,e){const k=new Chantier();for(const[a,b,c,r]of[[0,0,0,.55],[.55,-.1,.05,.42],[-.55,-.12,0,.4],[.2,.3,0,.4],[-.25,.22,.12,.36],[.9,-.2,0,.25],[-.88,-.2,.05,.24]])k.caillou(r,'#ffffff',a,b,c,a*3,.82);const m=k.maille('fixe',mat());m.position.set(x,y,z);m.scale.setScalar(e);m.receiveShadow=false;s.add(m);return m}
/* ---- la base commune : lumières, caméra, ciel ---- */
function monde(){PAN??=panneau();HAL??=halo();const s=new T.Scene(),g=new T.Group();s.add(g);const soleil=new T.DirectionalLight('#fff',2.5),ciel=new T.HemisphereLight('#fff','#a59a86',2);soleil.castShadow=true;soleil.shadow.mapSize.set(1024,1024);Object.assign(soleil.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:44});soleil.shadow.bias=-.0006;soleil.shadow.normalBias=.03;s.add(soleil,soleil.target,ciel)
  const cam=new T.PerspectiveCamera(16,1,10,90);const e=.5,d=57;cam.position.set(0,d*Math.sin(e)+1.75,d*Math.cos(e));cam.lookAt(0,1.75,0)
  const m={s,g,soleil,ciel,cam,k:new Chantier(),lampes:[],bornes:[],nuages:[],anime(){},vitre:mat({emissive:C('#ffb648')}),feu:new T.MeshBasicMaterial({vertexColors:true}),panneau:new T.MeshLambertMaterial({map:PAN})};return m}
const borne_=(m,x,z)=>{m.k.tube(.06,.07,.42,6,'#1b2c33',x,.21,z);m.k.tube(.075,.075,.16,6,'#fff3cf',x,.48,z,0,0,0,'feu');m.bornes.push([x,.5,z,1.5])}
function point(m,x,y,z,f,c='#ffb050',d=7){const l=new T.PointLight(c,0,d,1.6);l.position.set(x,y,z);l.force=f;m.g.add(l);m.lampes.push(l)}
function finit(m){m.g.add(m.k.maille('fixe',mat()));if(m.k.lots.vitre)m.g.add(m.k.maille('vitre',m.vitre,false));if(m.k.lots.feu)m.g.add(m.k.maille('feu',m.feu,false));m.halo=new T.SpriteMaterial({map:HAL,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false});for(const[x,y,z,e]of m.bornes){const p=new T.Sprite(m.halo);p.position.set(x,y,z);p.scale.setScalar(e);m.g.add(p)}return m}
/* ---- 1. le parc éolien ---- */
function vent(){const m=monde(),k=m.k;k.dalle(10,10,.7,1.05,'#1d7fa8',0,-1.6,0);k.dalle(9.9,9.9,.68,.05,'#2f9dc6',0,-.56,0);k.dalle(10,7.2,.7,.7,'#8a5c42',0,-.92,-1.4);k.dalle(10,7.2,.7,.22,'#a4dc4c',0,-.22,-1.4)
  for(let i=0;i<17;i++){const x=-4.75+i*.595;k.caillou(.33+.09*Math.sin(i*4),['#8d7d70','#a08f80','#776a60'][i%3],x,-.32+.05*Math.sin(i*3),2.22+.1*Math.sin(i*7),i,.8,0)}
  for(let i=0;i<30;i++)k.bloc(.22+.16*Math.abs(Math.sin(i*5)),.012,.03,'#a9e4f5',-4.4+(i*2.37)%8.8,-.5,2.85+(i*.73)%1.9)
  k.bloc(5.4,.03,.5,'#ecd09a',-1.2,.012,-2.1);k.bloc(.5,.03,2.6,'#ecd09a',-3.65,.012,-.95);k.bloc(3.4,.03,.45,'#ecd09a',2.7,.012,1.15)
  const pins=[[-3.4,-4.3,1.1],[-2.5,-4.5,1.35],[-1.5,-4.35,1],[-.6,-4.5,1.25],[.3,-4.4,1.05],[1.1,-4.5,1.4],[2,-4.35,1.15],[2.9,-4.5,1.35],[3.7,-4.2,1.1],[4.4,-3.6,1.25],[4.35,-2.6,1],[4.5,-1.7,1.15],[4.4,-.7,.85],[3.5,-3.3,1.05],[2.4,-3.5,.9],[-4.4,-4.2,.95],[4.55,.6,.7]];pins.forEach(([x,z,e],i)=>sapin(k,x,z,e,i))
  const mats=(x,z,h,e)=>{k.tube(.5*e,.55*e,.22,14,'#cfd2d2',x,.1,z);k.tube(.12*e,.24*e,h,14,'#f1f2f1',x,h/2,z);for(const y of[.62,.86])k.tube(.23*e,.235*e,.1,14,'#21a08e',x,y,z);k.bloc(.4*e,.4*e,.9*e,'#f4f4f3',x,h+.1,z-.1);k.caillou(.07,'#ff4a34',x,h+.42*e,z-.3,1,1,0,'rouge')
    const r=new Chantier();r.caillou(.26*e,'#f4f4f3',0,0,0,1,1);for(let i=0;i<3;i++){const a=i*2.0944,q=new T.CylinderGeometry(.055*e,.17*e,2.2*e,5);q.scale(1,1,.34);q.translate(0,1.24*e,0);r.met(q,'#f7f7f6',0,0,.05,0,0,a);const b=new T.CylinderGeometry(.03*e,.055*e,.34*e,5);b.scale(1,1,.36);b.translate(0,2.5*e,0);r.met(b,'#e0532c',0,0,.05,0,0,a)}const v=r.maille('fixe',mat());v.position.set(x,h+.1,z+.5*e);m.g.add(v);return v}
  const r1=mats(-1.9,-.5,5.1,1),r2=mats(1.35,-2.7,4.3,.86)
  k.bloc(2.1,1.35,1.5,'#e9e8e5',2.5,.67,.35);k.bloc(.55,1.02,.05,'#1c9a7a',2.45,.51,1.12);k.bloc(.52,.52,.05,'#2c4a6a',1.82,.78,1.12,0,0,0,'vitre');k.bloc(.6,.45,.05,'#2c4a6a',3.12,.8,1.12,0,0,0,'vitre');k.bloc(.05,.5,.7,'#2c4a6a',3.56,.78,.35,0,0,0,'vitre');toit(m.g,k,2.5,1.95,2.5,1.52,.35,.16,m.panneau)
  ;[[-4.3,1.3],[-3.6,1.55],[-3,1.2],[-2.3,1.6],[-1.5,1.35],[-.6,1.6],[.2,1.3],[1.1,1.65],[3.9,1.6]].forEach(([x,z],i)=>fleur(k,x,z,i));[[-4.4,.4],[-.3,.7],[.9,.4],[4.3,1.5],[-2.8,.3],[0,-1.2]].forEach(([x,z],i)=>touffe(k,x,z,i))
  borne_(m,-1.1,1.1);borne_(m,1.45,1.35);borne_(m,3.75,1.25);point(m,2.4,.9,2,9);point(m,-1.1,.8,1.4,4);point(m,1.3,.9,1.4,4)
  m.nuages.push([nuage(m.s,-1.6,6.5,.6,.9),-1.6],[nuage(m.s,1.9,6.9,-.4,.72),1.9]);finit(m);m.rouge=new T.MeshBasicMaterial({color:'#ff4a34'});m.g.add(k.maille('rouge',m.rouge,false))
  m.anime=(t,d,o)=>{r1.rotation.z-=d*o.v*.075;r2.rotation.z-=d*o.v*.088;m.rouge.color.set(o.nuit>.3&&t%1.6<.8?'#ff6a50':'#c23a26')};return m}
/* ---- 2. la maison ---- */
function solaire(){const m=monde(),k=m.k;socle(k);k.dalle(7.6,6.2,.3,.06,'#f0e4cb',.2,.01,0)
  k.bloc(6.4,2.35,4.1,'#8d5b3a',.5,1.2,-1.7);k.bloc(4.3,2.1,.04,'#1b2733',-.45,1.1,.36);for(let i=0;i<4;i++)k.bloc(.94,1.95,.05,'#274466',-2.02+i*1.05,1.08,.39,0,0,0,'vitre');for(let i=0;i<5;i++)k.bloc(.07,2.1,.09,'#1b2126',-2.55+i*1.05,1.1,.4)
  for(let i=0;i<9;i++)k.bloc(.1,2.25,.12,i%2?'#a56a42':'#7a4a2d',1.95+i*.2,1.16,.4);for(let i=0;i<9;i++)k.bloc(.1,2.25,.12,i%2?'#a56a42':'#7a4a2d',3.74,1.16,.1-i*.2);for(let i=0;i<2;i++)k.bloc(.05,1.9,.78,'#274466',3.73,1.1,-2.25-i*.9,0,0,0,'vitre')
  k.bloc(7.4,.3,5.4,'#f6f6f4',.45,2.5,-1.25);for(const x of[-3,3.9])k.bloc(.2,2.4,.2,'#f6f6f4',x,1.2,1.2);k.bloc(6.6,.05,.05,'#ffd487',.4,2.33,.45,0,0,0,'feu')
  k.bloc(5.4,2.1,3.3,'#8d5b3a',.35,3.7,-2);k.bloc(4.6,1.85,.04,'#1b2733',.35,3.62,-.34);for(let i=0;i<5;i++)k.bloc(.8,1.66,.05,'#274466',-1.45+i*.9,3.6,-.31,0,0,0,'vitre');for(let i=0;i<6;i++)k.bloc(.07,1.85,.09,'#1b2126',-1.9+i*.9,3.62,-.3);for(let i=0;i<2;i++)k.bloc(.05,1.6,1,'#274466',3.07,3.6,-1.3-i*1.15,0,0,0,'vitre')
  toit(m.g,k,6.3,4.9,.35,5.35,-1.75,.4,m.panneau)
  for(let i=0;i<13;i++)k.bloc(.05,.75,.05,'#1d2a30',-3.1+i*.59,3,1.35);k.bloc(7.15,.07,.07,'#1d2a30',.45,3.38,1.35);for(let i=0;i<4;i++)k.bloc(.05,.75,.05,'#1d2a30',-3.12,3,1.35-i*.6);k.bloc(.07,.07,1.9,'#1d2a30',-3.12,3.38,.4)
  k.bloc(1,.34,.6,'#d6d4cf',3.3,2.83,.8);buisson(k,3.1,.8,.36,1,2.95);buisson(k,3.55,.8,.3,2,2.95)
  k.dalle(5.2,2.3,.25,.2,'#fbfbfa',-1.75,.02,3.35);k.dalle(4.8,1.9,.18,.05,'#12c6e6',-1.75,.19,3.35,'eau');for(let i=0;i<13;i++)k.bloc(.26,.01,.03,'#b9f6ff',-3.8+(i*1.73)%4.2,.25,2.65+(i*.61)%1.4,0,0,0,'eau')
  for(let i=0;i<3;i++)k.bloc(1.4,.09,.5,'#e9e6de',2,.06,2.4+i*.72);for(let i=0;i<8;i++)buisson(k,3.7+.1*Math.sin(i),4.3-i*.56,.4,i);for(let i=0;i<3;i++)buisson(k,3-i*.62,4.45,.34,i+2)
  arbre(k,4.25,-1.1,1.15,0);arbre(k,3.9,-3.4,1.4,2);arbre(k,-3.9,-2.5,1.3,1);arbre(k,-4.1,-.2,.95,0);for(let i=0;i<5;i++)buisson(k,-4.35,.9+i*.42,.24,i);for(let i=0;i<5;i++)k.bloc(.08,.2,2.6,'#9a6240',4.72,.25+i*.24,-3.2)
  ;[[-4.4,4.4],[-2.6,4.7],[-.4,4.7],[1,4.4],[4.5,.8]].forEach(([x,z],i)=>touffe(k,x,z,i));borne_(m,-4.45,3.2);borne_(m,1.1,2.2);borne_(m,2.95,3.6);m.bornes.push([-.4,1.4,.9,4.6],[.5,3.6,.1,4.2]);point(m,-.3,1.5,1.7,16);point(m,.6,3.6,.9,11);point(m,2.2,.9,2.9,5);point(m,-1.8,1,3.4,8,'#27d6ff',5)
  m.nuages.push([nuage(m.s,-3,6.7,1.2,.6),-3],[nuage(m.s,2.9,6.6,1.6,.8),2.9]);finit(m);m.eau=mat({emissive:C('#0a9ac8')});m.g.add(k.maille('eau',m.eau));return m}
/* ---- 3. l'allée ---- */
function voiture(){const v=new T.Group(),k=new Chantier(),profil=(pts,l,c,lot)=>{const s=new T.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));const g=new T.ExtrudeGeometry(s,{depth:l-.16,bevelEnabled:true,bevelThickness:.08,bevelSize:.05,bevelSegments:2});g.translate(0,0,-(l-.16)/2);k.met(g,c,0,0,0,0,-Math.PI/2,0,lot)}
  profil([[2.02,.34],[2.14,.62],[1.98,.88],[1.1,1.04],[-1.5,1.1],[-2.08,1],[-2.14,.5],[-1.95,.3]],1.9,'#5fd6bd');profil([[1.12,1.04],[.2,1.66],[-.75,1.7],[-1.75,1.12]],1.56,'#172a42');profil([[.3,1.66],[-.7,1.74],[-.98,1.62],[.22,1.6]],1.5,'#1d3553')
  for(const x of[-.78,.78]){k.bloc(.07,.07,1.1,'#5fd6bd',x*.98,1.37,.68,.6);k.bloc(.07,.07,1,'#5fd6bd',x*.98,1.7,-.25,-.04);k.bloc(.07,.07,1.05,'#5fd6bd',x*.98,1.44,-1.25,-.52);k.bloc(.07,.6,.08,'#5fd6bd',x,1.38,-.25)}
  for(const x of[-.92,.92])for(const z of[-1.3,1.32]){k.tube(.43,.43,.26,18,'#171c22',x,.42,z,0,0,Math.PI/2);k.tube(.25,.25,.28,8,'#c9d2d6',x,.42,z,0,0,Math.PI/2)}for(const x of[-1.05,1.05])k.bloc(.22,.14,.1,'#5fd6bd',x,1.16,.72)
  for(const x of[-.62,.62])k.bloc(.46,.13,.12,'#f4ffff',x,.74,2.1,0,0,0,'feu');k.bloc(1.5,.1,.1,'#e8372c',0,.86,-2.13,0,0,0,'feu');k.bloc(1.1,.16,.08,'#1b2a33',0,.46,2.14)
  const c=k.maille('fixe',mat()),f=k.maille('feu',new T.MeshBasicMaterial({vertexColors:true}),false);v.add(c,f);return v}
function allee(){const m=monde(),k=m.k;socle(k);k.dalle(6.8,8,.3,.09,'#dcdcda',-.3,.01,.75);for(let i=0;i<4;i++)k.bloc(6.6,.012,.05,'#a9aaa9',-.3,.105,-.6+i*1.5);k.bloc(.05,.012,5.4,'#a9aaa9',-.3,.105,1.9)
  k.bloc(5.2,3.3,3.7,'#8b5836',.3,1.65,-2.75);for(const x of[-2.33,2.93])for(let i=0;i<13;i++)k.bloc(.1,3.2,.14,i%2?'#a56a42':'#74462a',x,1.62,-1.05-i*.285);for(const x of[-2.05,-1.85,2.45,2.65])k.bloc(.1,3.2,.1,x*10%2?'#a56a42':'#74462a',x,1.62,-.87)
  k.bloc(4,2.75,.08,'#39444b',.3,1.42,-.88);for(let i=0;i<7;i++)k.bloc(4,.05,.05,'#20292e',.3,.3+i*.36,-.83);for(let i=0;i<4;i++)k.bloc(.84,.34,.05,'#24425f',-1.15+i*.97,2.32,-.81,0,0,0,'vitre')
  toit(m.g,k,6.3,4.9,.3,3.75,-2.45,.24,m.panneau);k.bloc(4.4,.05,.05,'#ffd487',.3,3.15,-.7,0,0,0,'feu')
  k.dalle(.8,.7,.15,.12,'#c7cac9',-3.25,.1,-.4);k.bloc(.62,2.2,.5,'#f3f5f4',-3.25,1.25,-.4);k.bloc(.46,.95,.05,'#14262c',-3.25,1.72,-.13);for(let i=0;i<4;i++)k.bloc(.32,.12,.04,'#2be7a0',-3.25,1.42+i*.2,-.1,0,0,0,'charge');const cable=new T.TorusGeometry(.42,.045,5,14,Math.PI);k.met(cable,'#1b2c33',-2.72,.95,-.2,Math.PI,0,.2)
  arbre(k,3.95,-.6,1.45,1);arbre(k,3.6,1.6,1.05,0);arbre(k,-4,-3.3,1.2,2);for(let i=0;i<5;i++)k.bloc(.08,.2,3.1,'#9a6240',4.72,.25+i*.24,-2.6);for(let i=0;i<4;i++)buisson(k,-4.35,-1.6+i*.55,.27,i);[[-4.4,1],[-4.3,2],[-4.5,3],[-4.2,4],[4.3,3],[4.5,4.1],[3.8,4.5],[4.4,.4]].forEach(([x,z],i)=>touffe(k,x,z,i))
  borne_(m,-3.95,1.5);borne_(m,3.5,3);borne_(m,-3.8,4.2);borne_(m,3.6,.2);m.bornes.push([.3,2.4,-.5,4.4]);point(m,.3,2.5,.2,12);point(m,0,.8,4.3,10,'#c9f2ff',5);point(m,3.3,.9,2.7,4);point(m,-3.6,.9,1.9,4);point(m,-3.1,1.7,.4,3,'#2be7a0',3.5)
  m.nuages.push([nuage(m.s,-.2,5.9,1.3,.85),-.2],[nuage(m.s,2.4,5.7,.4,.52),2.4]);finit(m);m.charge=new T.MeshBasicMaterial({vertexColors:true});m.g.add(k.maille('charge',m.charge,false));const v=voiture();v.position.set(-.1,.1,2);m.g.add(v)
  m.anime=(t,d,o)=>{const q=o.loin;v.visible=q<.995;v.position.z=2+q*2.6;v.scale.setScalar(Math.max(.001,1-Math.max(0,q-.35)/.65));m.lampes[1].force=q<.3?10:0;m.charge.color.set(!o.charge?'#1f5a4a':calme.matches||t%1.4<1?'#fff':'#5fae95')};return m}
/* ---- la lumière du moment ---- */
const J={sol:C('#fff6e6'),ci:C('#ffffff'),te:C('#c7bca4'),vi:C('#ffffff'),fe:C('#dfe3e0')},K={sol:C('#ffb08c'),ci:C('#c9a9d8'),te:C('#a97f74'),vi:C('#ffcf90'),fe:C('#ffe2a4')},N={sol:C('#8f97ff'),ci:C('#6a74d8'),te:C('#20264f'),vi:C('#ffb648'),fe:C('#ffd98a')},tmp=new T.Color()
const mele=(c,k,p)=>{c.setRGB(0,0,0);for(const[o,w]of[[J,p.jour],[K,p.crep],[N,p.nuit]]){tmp.copy(o[k]).multiplyScalar(w);c.add(tmp)}}
function eclaire(m,h,p,o){mele(m.soleil.color,'sol',p);mele(m.ciel.color,'ci',p);mele(m.ciel.groundColor,'te',p);m.soleil.intensity=2.7*p.jour+2*p.crep+1.3*p.nuit;m.ciel.intensity=2*p.jour+1.5*p.crep+1.15*p.nuit
  const a=(h-6)/24*6.2832;m.soleil.position.set(-10*Math.cos(a)-3*p.jour,13+2*Math.abs(Math.sin(a)),9);const s=borne(p.nuit+p.crep*.55,0,1);m.vitre.emissiveIntensity=s*1.05;mele(m.feu.color,'fe',p);if(m.eau)m.eau.emissiveIntensity=s*.8+.12;m.halo.opacity=s*.55;for(const l of m.lampes)l.intensity=l.force*s*(l.color.b>.9&&m.eau?.8:1)}
return{T,liste:()=>({vent:vent(),solaire:solaire(),allee:allee()}),eclaire}})()
