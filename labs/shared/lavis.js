// Fixed pigment field shared by both village canvases. No frame readback.
(()=>{
 const choice=document.querySelector('#wash,#paperBorough')
 const surface=document.querySelector('canvas[aria-label="Village en trois dimensions"]')
 if(!choice||!surface)return
 const paper=document.createElement('canvas')
 paper.width=paper.height=384
 const ctx=paper.getContext('2d')
 let seed=714
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let n=6;n<=384;n*=2){
  const tile=document.createElement('canvas');tile.width=tile.height=n
  const t=tile.getContext('2d'),im=t.createImageData(n,n)
  for(let i=0;i<im.data.length;i+=4){
   im.data[i]=random()*255;im.data[i+1]=random()*255;im.data[i+2]=128;im.data[i+3]=255
  }
  t.putImageData(im,0,0);ctx.globalAlpha=n===6?1:.42
  ctx.drawImage(tile,0,0,384,384)
 }
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.style.cssText='position:fixed;width:0;height:0;pointer-events:none'
 svg.innerHTML=`<defs><filter id="lavis" color-interpolation-filters="sRGB" x="0%" y="0%" width="100%" height="100%">
 <feImage href="${paper.toDataURL()}" preserveAspectRatio="none" result="fibres"/>
 <feDisplacementMap in="SourceGraphic" in2="fibres" scale="6" xChannelSelector="R" yChannelSelector="G" result="brush"/>
 <feGaussianBlur in="brush" stdDeviation="1.45" result="diffuse"/>
 <feComposite in="brush" in2="diffuse" operator="arithmetic" k2=".77" k3=".23"/>
 </filter></defs>`
 document.body.append(svg)
 // Grain fixe en surimpression. Les écrans tactiles évitent le filtre SVG.
 const grain=document.createElement('div')
 grain.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:.16;mix-blend-mode:soft-light;filter:grayscale(1)'
 grain.style.backgroundImage='url('+paper.toDataURL()+')'
 surface.after(grain)
 function apply(){
  grain.hidden=!(choice.checked||choice.getAttribute('aria-pressed')==='true')
  if(grain.hidden){surface.style.filter='';return}
  const low=matchMedia('(pointer:coarse)').matches||navigator.hardwareConcurrency<=4
  surface.style.filter=(low?'':'url(#lavis) ')+'saturate(.91) contrast(.89) sepia(.14) brightness(1.07)'
 }
 choice.addEventListener('change',apply);apply()
})()
