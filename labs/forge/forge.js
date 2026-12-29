import {audit} from '../shared/surface.mjs'
const T=THREE,$=s=>document.getElementById(s),scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.01,100),r=new T.WebGLRenderer({alpha:true,antialias:true}),box=document.querySelector('section'),lamp=new T.DirectionalLight(0xffdfbb,3)
box.prepend(r.domElement);scene.add(lamp,new T.HemisphereLight(0xd0e5ff,0xa09894,1))
let source,model,map,size,seq=0,yaw=-.48,pitch=.38,zoom=1,refs={},drag
function decode(buf){
 const d=new DataView(buf),xyz=[],uv=[],norm=[],ix=[]
 if(d.getUint32(0)!==0x53313232)throw Error('S122 requis')
 let i=4
 while(i<buf.byteLength){
 const base=xyz.length/3,n=d.getUint16(i+1,true),f=d.getUint16(i+3,true);i+=5
 for(let k=0;k<n;k++,i+=13){
 xyz.push(d.getInt16(i,true)/16000,d.getInt16(i+4,true)/16000,-d.getInt16(i+2,true)/16000)
 norm.push(d.getInt8(i+6)/127,d.getInt8(i+8)/127,-d.getInt8(i+7)/127)
 uv.push(d.getUint16(i+9,true)/65535,d.getUint16(i+11,true)/65535)
 }
 for(let k=0;k<f;k++,i+=7)for(let j=0;j<3;j++)ix.push(base+d.getUint16(i+j*2,true))
 }
 return {xyz,uv,norm,ix}
}
function rebuild(){
 if(!source)return
 if(model){scene.remove(model);model.geometry.dispose();model.material.dispose()}
 const g=new T.BufferGeometry(),{xyz,uv,norm,ix}=source,mode=$('pass').selectedIndex
 let index=ix
 if($('lod').selectedIndex){
 const cells=new Map(),remap=uv.filter((_,i)=>!(i%2)).map((_,i)=>{
 const k=xyz.slice(i*3,i*3+3).map(v=>Math.round(v*46)).join(',')
 if(!cells.has(k))cells.set(k,i)
 return cells.get(k)
 })
 index=[]
 for(let i=0;i<ix.length;i+=3){let [a,b,c]=ix.slice(i,i+3).map(v=>remap[v]);if(a!==b&&b!==c&&a!==c)index.push(a,b,c)}
 }
 const pos=mode===3?xyz.map((_,i)=>i%3===2?0:(uv[2*Math.floor(i/3)+i%3]-.5)*3):xyz
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
 let mat
 if(mode===0){
 mat=new T.MeshStandardMaterial({map,metalness:.43,roughness:.5})
 mat.onBeforeCompile=s=>{s.uniforms.fasteners={value:+$("rivets").value/100};s.uniforms.patina={value:+$('wear').value/100};s.fragmentShader='uniform float fasteners,patina;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 m=texture2D(map,vMapUv).rgb;diffuseColor.rgb=mix(vec3(.44,.45,.46),vec3(.69,.66,.59)*(.25+m.r)*(1.-.85*m.g)+m.b*.24,patina);
 vec2 q=vMapUv*48.;
 float aa=1.-smoothstep(.07,.38,length(fwidth(q)));
 vec2 cell=fract(q);
 float seam=1.-smoothstep(.01,.048,abs(cell.y-.5));
 float bolt=1.-smoothstep(.054,.095,length(cell-vec2(.5,.63)));
 diffuseColor.rgb+=fasteners*aa*(.23*bolt+seam*(.12+.05*sin(q.x*75.))-.16*(1.-smoothstep(.016,.052,abs(cell.y-.43))));
`)}
 }else if(mode===2)mat=new T.MeshNormalMaterial()
 else mat=new T.MeshBasicMaterial({wireframe:mode>=3,map:mode===1?map:null,color:mode>=3?0xb7d8e6:0xffffff})
 mat.side=T.DoubleSide;model=new T.Mesh(g,mat);scene.add(model)
 $('metrics').textContent=(index.length/3).toLocaleString('fr')+' triangles · '+Math.round(size/1024)+' Ko source'
 draw()
}
function draw(){
 const a=box.clientWidth/box.clientHeight,h=Math.max(1.75/a,1.05)/zoom
 r.setSize(box.clientWidth,box.clientHeight,false)
 Object.assign(camera,{top:h,bottom:-h,left:-a*h,right:a*h})
 camera.position.set(6*Math.sin(yaw)*Math.cos(pitch),6*Math.sin(pitch),6*Math.cos(yaw)*Math.cos(pitch))
 if($('pass').selectedIndex===3)camera.position.set(0,0,6)
 camera.lookAt(0,0,0);camera.updateProjectionMatrix()
 let t=$('sun').value/100;lamp.position.set(Math.sin(t),.48,Math.cos(t))
 r.domElement.style.opacity=$('alpha').value/100;r.render(scene,camera)
}
const key=()=>$('ship').value+$('angle').selectedIndex
function pose(){
 ;[yaw,pitch]=[[-.48,.38],[0,0],[Math.PI,0],[0,1.57079],[0,-1.57079],[Math.PI/2,0],[-Math.PI/2,0]][$('angle').selectedIndex]
 zoom=1;$('ref').hidden=!refs[key()];if(refs[key()])$('ref').src=refs[key()];draw()
}
async function load(){
 $("sheet").disabled=true
 let n=++seq,path='../sillage/'+$('ship').value
 const [b,m]=await Promise.all([fetch(path+'.bin').then(r=>r.arrayBuffer()),new T.TextureLoader().loadAsync(path+'-service'+(innerWidth<700?'-mobile':'')+'.webp')])
 if(n!==seq)return m.dispose()
 map?.dispose();map=m;map.flipY=false;size=b.byteLength;source=decode(b);rebuild();pose()
 const {flat,collapsed}=audit(source);$("audit").textContent=flat+" triangles plats · "+collapsed+" UV sans aire (source)";$("sheet").disabled=false
}
$('file').onchange=e=>{let f=e.target.files[0];if(!f)return;if(refs[key()])URL.revokeObjectURL(refs[key()]);refs[key()]=URL.createObjectURL(f);pose();e.target.value=''}
$('ship').onchange=load;$('angle').onchange=pose;$('pass').onchange=$('lod').onchange=$("rivets").onchange=$("wear").onchange=rebuild
$('alpha').oninput=$('sun').oninput=onresize=draw
box.onpointerdown=e=>{box.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
box.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.009;pitch=Math.max(-1.57,Math.min(1.57,pitch+(e.clientY-drag[1])*.009));drag=[e.clientX,e.clientY];draw()}
box.onlostpointercapture=()=>drag=null
box.onwheel=e=>{zoom=Math.min(6,Math.max(.4,zoom*Math.exp(-e.deltaY*.001)));draw()}
load()
$('sheet').onclick=()=>{
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 canvas.width=1440;canvas.height=1320;c.fillStyle='#192330';c.fillRect(0,0,1440,1320)
 const saved=[yaw,pitch,zoom],angle=$('angle').selectedIndex,lod=$('lod').selectedIndex,pass=$('pass').selectedIndex
 try{
  $('pass').selectedIndex=0
  for(let j=0;j<2;j++){
   $('lod').selectedIndex=j;rebuild()
   for(let i=1;i<=6;i++){
    $('angle').selectedIndex=i;pose()
    const x=(i-1)%3*480,y=(Math.floor((i-1)/3)*2+j)*330
    const a=box.clientWidth/box.clientHeight,w=Math.min(470,284*a)
    c.drawImage(r.domElement,x+(480-w)/2,y+2,w,w/a)
    c.fillStyle=j?'#97e0fa':'#ffce98';c.font='16px system-ui'
    c.fillText($('angle').options[i].text+' · '+(j?'Mobile':'Source')+' · '+model.geometry.index.count/3+' triangles',x+22,y+310)
   }
  }
  const link=document.createElement('a');link.download=$('ship').value+'-comparatif.png';link.href=canvas.toDataURL();link.click()
 }finally{
  $('pass').selectedIndex=pass;$('lod').selectedIndex=lod;$('angle').selectedIndex=angle
  rebuild();pose();[yaw,pitch,zoom]=saved;draw()
 }
}
