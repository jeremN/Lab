'use strict'
{
 const choice=document.querySelector('#paperBorough')
 const surface=document.querySelector('canvas'),paper=document.createElement('div')
 paper.style.cssText='position:fixed;inset:0;pointer-events:none;mix-blend-mode:soft-light;opacity:.34;background:radial-gradient(ellipse at center,transparent 58%,#967a52aa),url('+grain.toDataURL()+')'
 surface.after(paper)
 function wash(){
  paper.hidden=!choice.checked
  surface.style.filter=choice.checked?'saturate(.84) contrast(.91) sepia(.13) brightness(1.05)':''
 }
 try{choice.checked=localStorage.getItem('faubourgs.paper')==='true'}catch{}
 choice.onchange=()=>{wash();try{localStorage.setItem('faubourgs.paper',String(choice.checked))}catch{}}
 wash()
}
