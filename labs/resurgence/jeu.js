import {level,rotate,trace} from './eau.mjs'
const $=s=>document.querySelector(s),field=$('#river'),choose=$('select'),key='resurgence.v1'
let map,history=[],won=false
for(let i=0;i<12;i++)choose.add(new Option('Vallée '+(i+1),i))
function turn(i,back=false,silent=false){
 if(won&&!back)return
 const b=field.children[i]
 map.board[i]=back?rotate(rotate(rotate(map.board[i]))):rotate(map.board[i])
 if(!back)history.push(i)
 b.turns+=back?-1:1;b.firstChild.style.transform='rotate('+90*b.turns+'deg)'
 if(!silent)draw()
}
function draw(){
 const {path,won:ok}=trace(map);won=ok
 Array.from(field.children).forEach((b,i)=>{
  b.classList.toggle('wet',path.includes(i))
  b.setAttribute('aria-label','Parcelle '+(i+1)+' · '+['nord','est','sud','ouest'].filter((_,j)=>map.board[i]&(1<<j)).join(' et ')+(path.includes(i)?' · eau':''))
 })
 $('output').textContent=(won?'Mer atteinte · ':'')+history.length+' coups'
 $('#next').textContent=won?'Suite →':'Indice'
 $('#undo').disabled=!history.length
 try{localStorage.setItem(key,JSON.stringify([+choose.value,history]))}catch{}
}
function start(id,steps=[]){
 choose.value=id;map=level(id);history=[];field.replaceChildren()
 const {n,board,start,end}=map
 field.style.gridTemplateColumns='repeat('+n+',1fr)'
 $('#spring').style.left=100*(start+.5)/n+'%';$('#sea').style.left=100*(end+.5)/n+'%'
 board.forEach((v,i)=>{
  const b=document.createElement('button')
  b.style.setProperty('--moss',['#9bb376','#8ea66b','#acbb7e','#92ac78'][(i*13+id+Math.floor(i/n))%4])
  let m=v;b.turns=0
  while(![3,5].includes(m)){m=rotate(m);b.turns--}
  const d=m===3?'M50 -1 Q50 50 101 50':'M50 -1 C39 35 62 65 50 101'
  b.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#4c7348"><ellipse cx="17" cy="24" rx="11" ry="8"/><circle fill="#659354" cx="16" cy="19" r="10"/><circle fill="#a5ce71" cx="13" cy="15" r="5"/><path d="M75 85l-6-8 7 3 2-10 3 10 7-5-5 10Z"/></g><g fill="none" stroke="#52684d" stroke-width="31"><path d="'+d+'"/><path class="stream" d="'+d+'" stroke="#c1b082" stroke-width="23"/><path class="spark" d="'+d+'" stroke="#ddc999" stroke-width="3"/></g></svg>'
  b.firstChild.style.transform='rotate('+90*b.turns+'deg)'
  b.onclick=()=>turn(i);field.append(b)
 })
 won=false
 for(const i of steps)if(Number.isInteger(i)&&i>=0&&i<n*n)turn(i,false,true)
 draw()
}
choose.onchange=()=>start(+choose.value)
$('#undo').onclick=()=>turn(history.pop(),true)
$('#restart').onclick=()=>start(+choose.value)
$('#next').onclick=()=>{
 if(won)return start((+choose.value+1)%12)
 const path=trace({...map,board:map.solution}).path
 const i=path.find(i=>map.board[i]!==map.solution[i])
 if(i!=null)turn(i)
}
let save
try{save=JSON.parse(localStorage.getItem(key))}catch{}
if(Array.isArray(save)&&Number.isInteger(save[0])&&save[0]>=0&&save[0]<12&&Array.isArray(save[1])&&save[1].length<2000)start(...save)
else start(0)
