'use strict'
// Original ink drawings. Each layer starts with its wash colour, then a path.
const washes={s:'#ffda8d',b:'#d69a60',r:'#ff7960',t:'#5bd6ca',a:'#7dc4ed',w:'#fff9e6',g:'#9cc875',p:'#f6acb4',i:'#19515a',n:'none'}
const sketches={
 Sable:['pM17 33C12 28 1 24 4 15Q4 10 9 10Q11 4 16 6Q21 1 25 7Q31 5 32 12Q39 15 34 22Q29 28 23 32L23 36L15 36Z','nM9 10L17 28M16 6L19 27M25 7L21 27M32 12L24 28M15 32L23 32'],
 Bâtir:['sM13 25L14 12L26 12L28 30L12 30Z','rM20 13L20 3Q25 7 31 5L30 11L20 9','sM4 35L6 24L4 23L4 17L8 17V20H12V17L16 16L16 24L14 25L15 28H25L26 25L24 24L24 17L28 17V20H32V17L36 18L36 24L34 25L36 35Z','iM17 35V31Q20 26 23 31V35Z','nM19 18V21M6 25L14 25M27 25H34'],
 Ouvrages:['bM5 32L24 9L29 13L11 37Z','tM12 9Q22 1 29 10L37 17L31 24L25 18L26 16L20 12L16 12Z','wM30 14L25 19L31 24L36 18Z','nM9 32L17 23M21 7L26 9'],
 Éditer:['sM5 35L8 24L26 4Q29 1 36 10L17 31Z','rM23 7L27 3Q31 1 37 10L33 15Z','wM8 24L14 26L17 31L5 35Z','iM5 35L7 29L11 33Z','nM15 25L28 12M21 10L30 18M19 36Q27 31 36 34'],
 Eau:['tM3 32C11 26 8 8 23 6Q34 4 36 16Q25 10 23 19Q20 29 37 29Q24 38 3 32Z','wM13 12Q27 -3 36 16Q31 13 29 18Q25 15 23 20Q20 17 18 21Q19 11 13 12Z','nM10 30Q16 26 16 20M19 26Q22 32 29 31M6 14L4 11M8 7L9 5'],
 add:['sM3 32Q8 31 12 23Q17 16 23 22Q29 24 32 31L37 33Z','rM18 16L26 12L32 20L30 24L24 25Z','bM23 14L29 5L32 7L26 16Z','nM9 10H19M14 5V15M13 28L15 26M20 30H21M5 35H13'],
 dig:['bM13 25L28 8L31 11L16 28Z','rM24 7L29 2Q35 4 37 10L32 15Q24 15 24 7Z','wM28 8L30 6L33 9L31 11Z','rM4 34Q4 23 12 17L23 26Q17 36 4 34Z','nM10 29L16 23M22 35Q29 31 36 34'],
 rake:['bM14 25L28 4Q31 2 32 7L18 27Z','tM4 17L7 14L28 28L25 32Z','nM6 19L3 24M11 22L8 27M16 25L13 30M21 29L18 34M25 32L22 36M29 19L37 23M31 15L37 18'],
 smooth:['bM16 20L24 4L29 6L20 23Z','tM3 19L28 25L34 34L8 30Z','nM4 35Q17 33 28 37'],
 tamp:['sM4 32Q12 28 19 31T36 30L37 35L4 36Z','bM17 10H22L23 24H17Z','rM11 6Q18 4 28 6L28 11L12 12Z','tM8 22L32 21L34 28L7 29Z','nM6 12V18L3 15M6 18L9 15M32 11V17L29 14M32 17L35 14'],
 terrace:['sM3 35L4 26L13 25L14 17L23 16L24 8L35 7L37 34Z','bM25 9L30 12L31 34L36 34L35 7Z','nM6 29L16 29L17 21L26 21L27 14M6 19V6L3 10M6 6L10 10'],
 stamp:['bM7 32L5 26L10 15L28 15L35 25L33 32Q23 38 7 32Z','rM20 3L25 14L37 16L28 24L30 35L19 29L8 35L11 23L3 15L15 13Z','sM20 11L23 18L29 19L24 23L25 28L19 25L14 28L16 21L11 18L18 17Z'],
 tower:['sM7 35L11 15L8 14L7 5L13 5V9H18L18 4L23 4V9L28 8V5L33 6L32 15L29 16L33 35Z','bM27 16L29 34L33 35L29 16Z','nM11 15Q20 17 30 15M10 30H14M24 26H28','iM18 25L18 20Q20 17 22 20V25Z'],
 wall:['sM4 31L4 10L10 9L11 15L17 14V8L23 8V14L29 13L30 8L36 8L37 29Z','nM6 20L35 18M5 25L35 24M13 20V24M27 19V24M20 25V30M8 34L34 32','bM31 19L31 24L36 24V18Z'],
 curve:['sM4 34L5 18Q10 5 35 7L35 20Q15 17 15 34Z','bM4 34L5 23Q12 11 35 13L35 20Q15 17 15 34Z','nM7 19L14 24M17 13L22 19M25 9L27 14M22 34Q28 25 36 26L32 22M36 26L33 30'],
 gate:['sM4 34L6 8L12 7V12H17L17 6L23 6V12H29V7L35 8L36 34H27L26 24C25 14 14 15 14 25L13 35Z','nM8 31L9 23Q10 17 16 15M24 15Q32 17 31 29M8 24L14 24M26 23H31M10 19L14 21M28 18L25 21'],
 stairs:['sM4 34V27L11 26V21L18 20V14H25V7L36 6V33Z','bM16 34V28H22V22H29V15H36V33Z','nM5 27L16 28M11 21L22 22M18 14L29 15M6 17L16 6M10 6H16V12'],
 flag:['sM4 35Q17 23 34 34Z','nM13 31L15 3','rM16 5Q24 2 36 10L29 13L33 20Q24 14 15 18Z','nM21 8L20 13M7 25L4 23M26 30L27 25L31 23'],
 bridge:['aM2 32Q7 28 12 32T22 32T32 32L37 31','bM3 28L4 18Q18 3 36 17L37 27L30 27C27 11 11 15 10 28Z','sM3 19Q17 4 37 17L36 12Q17 0 4 14Z','nM8 12L10 17M16 8L17 12M24 7V12M31 10L30 13'],
 drawbridge:['aM4 34Q8 31 13 34T23 34T35 34','sM4 30V6L10 5L11 31ZM31 31L31 24H37V31Z','bM10 26L28 12L31 16L12 31Z','nM10 8L28 12M16 22L19 25M21 18L24 21M32 20Q35 14 34 7L31 11M34 7L37 10'],
 canal:['sM4 34L4 11L36 10V34L31 34L30 24Q26 15 23 24V34H17L16 24Q12 15 10 24L9 34Z','tM3 8Q9 4 14 8T24 8T36 7V14L3 15Z','nM6 18L34 17M20 24V28'],
 tunnel:['gM3 30Q5 24 10 12Q21 -1 31 14L37 30Z','sM7 31V22Q7 11 19 11Q30 11 32 22L33 31Z','iM12 31V23Q13 15 20 16Q28 16 27 31Z','wM9 36L17 24H22L31 36','nM18 33L19 30M10 18L14 20M25 18L30 15'],
 lock:['tM2 18L16 17V31L3 32ZM24 27L37 25V32H24Z','bM15 32V6L23 6L25 32Z','sM11 7V3L27 3V7Z','nM16 13L23 12M16 19H23M16 25H23M30 11V21L27 17M30 21L34 17M6 23L11 22'],
 switcher:['tM4 25L15 24L16 16L23 15L24 24L36 23L36 32L4 33Z','rM9 10C10 0 31 1 31 10C32 20 8 20 9 10ZM15 10C15 6 25 6 25 10C25 13 15 14 15 10Z','nM20 7L20 14M10 24V32M30 24V32'],
 move:['sM10 20L10 10Q12 6 15 10L16 18V6Q18 2 21 6L21 17L23 8Q26 5 28 9L27 18L30 13Q34 11 34 16L31 28Q29 36 19 36Q13 36 8 29L3 21Q4 16 10 20Z','nM12 23Q18 24 18 30M22 22L27 21'],
 copy:['aM5 6L24 4L27 27L6 29Z','wM13 13L33 10L35 34L15 36Z','tM18 30L19 20L22 19V22H26V18L30 18V29Z','nM7 32H10M29 5L33 4'],
 plans:['wM3 10L13 5L26 10L36 5L37 30L26 35L14 30L4 34Z','nM13 5L14 29M26 10V34','tM7 15Q16 10 19 23T33 21L33 26Q25 37 17 24T7 20Z','rM22 15L27 11L31 16L26 21Z'],
 erase:['pM4 24L21 5Q23 3 26 5L36 14L18 34L11 33Z','wM4 24L11 16L23 28L18 34L11 33Z','nM24 34H36M31 29L34 28M7 13L4 11'],
 orbit:['tM4 13L12 12L15 7L24 7L27 12L36 13L37 32L4 33Z','wM12 22A8 8 0 1 0 28 22A8 8 0 1 0 12 22Z','aM16 22A4 4 0 1 0 24 22A4 4 0 1 0 16 22Z','nM29 17H32M8 9V6M4 8L2 5'],
 bucket:['rM6 14L34 13L30 34Q20 38 11 34Z','aM5 14C4 8 34 7 35 13C36 19 6 20 5 14Z','nM10 13Q16 -6 30 12M10 21Q23 30 32 20M14 30V32'],
 ditch:['sM3 11L12 10L17 25L24 24L29 10L37 11L36 32L3 33Z','tM14 17Q18 14 21 17T27 16L24 24L17 25Z','nM7 16L9 20M31 24L33 19M20 3L20 12L16 8M20 12L24 8'],
 spring:['bM4 33L5 28L12 24L21 27L26 23L36 27L37 34Z','tM17 29Q19 12 6 19Q9 10 18 15Q14 2 22 4L22 16Q33 8 35 19Q24 13 24 29Z','nM7 9L5 6M30 7L33 4M10 31H14M28 29L32 30'],
 river:['tM13 5C38 11 8 13 27 19Q45 26 20 36L4 35C39 23 6 23 11 15Q14 11 20 10L9 5Z','nM6 20L3 15M7 19L8 14M30 12L32 6M32 12L36 9M24 25L17 29'],
 pump:['rM4 9L19 4L32 7L35 12L31 14L28 10L23 11L24 30H13L15 13L6 15Z','bM10 30H28V35H10Z','tM6 18Q13 27 6 28Q0 28 6 18Z','nM14 17H23M14 24H23M20 8H21'],
 weir:['tM3 13Q8 9 15 13L21 13Q25 13 26 23Q28 28 37 25V33L3 34Z','sM13 33L15 18H22L24 33Z','nM4 19H10M27 11L34 17L29 17M34 17L35 12M27 30L32 29M19 23V26']
}
function sketch(id){
 return '<svg class="sketch" aria-hidden="true" viewBox="0 0 40 40">'+sketches[id].map(layer=>'<path fill="'+washes[layer[0]]+'" fill-rule="evenodd" d="'+layer.slice(1)+'"/>').join('')+'</svg>'
}
Object.assign(sketches,{
 undo:['tM3 16L17 4V12Q37 10 35 33Q30 19 17 21V28Z'],
 redo:['sM37 16L23 4V12Q3 10 5 33Q10 19 23 21V28Z'],
 home:['wM5 18Q6 4 20 5C40 4 40 35 20 35Q4 35 5 18Z','rM11 28L17 17L29 10L23 23Z','tM11 28L17 17L23 23Z','nM20 5V9M20 31V35M5 20H9M31 20H35'],
 menu:['sM7 6L31 4L34 34L9 36Z','wM11 6L32 5L34 32L13 34Z','nM16 13L28 12M17 20L28 19M17 27L23 26M5 13H10M5 22H11M6 29H11'],
 beach:['sM2 32Q18 20 38 32Q22 38 2 32Z','bM16 30Q22 21 18 12Q26 19 21 30Z','gM19 14Q10 12 4 20Q3 8 15 10Q11 3 6 4Q16 0 20 9Q27 0 35 6L24 11Q36 9 37 21Q30 14 22 15L29 24Q22 23 19 14Z','nM6 37H17M26 36H33'],
 day:['sM10 20C8 8 28 5 30 18C32 32 12 34 10 20Z','nM19 6L18 2M29 9L34 4M34 19H38M30 29L34 34M21 34V38M10 30L6 35M6 21H2M9 10L5 6'],
 night:['sM23 4Q6 5 6 21Q9 40 31 32L36 24Q18 27 23 4Z','nM31 5V16M26 11H36M12 18V21'],
 cloud:['sM5 17Q2 6 14 5Q24 6 22 17Z','wM8 31Q-2 23 10 18Q17 5 27 17Q37 15 37 26Q34 34 8 31Z'],
 rain:['aM7 24Q-2 15 10 12Q17 0 27 11Q36 9 37 19Q35 26 7 24Z','nM12 28L8 35M21 28L17 37M30 28L27 34'],
 storm:['aM7 23Q-2 14 10 11Q17 0 27 10Q36 8 37 18Q35 25 7 23Z','sM19 15H27L22 24L28 23L14 38L17 28H11Z'],
 adjust:['wM5 10H35M5 20H35M5 31H35','sM9 10A5 5 0 1 1 19 10A5 5 0 1 1 9 10Z','tM22 20A5 5 0 1 1 32 20A5 5 0 1 1 22 20Z','rM11 31A5 5 0 1 1 21 31A5 5 0 1 1 11 31Z'],
 rotate:['tM29 14C19 2 3 16 11 27Q17 34 27 27L31 32C15 45 -2 29 6 13Q17 -2 32 9L37 4L36 20L23 19Z'],
 size:['sM4 29L29 4L36 11L11 36Z','nM10 23L14 27M16 17L21 22M22 11L26 15M28 6L31 9'],
 stopChain:['gM5 21L11 16L17 23L31 6L37 11L18 34Z'],
 collapse:['nM5 13Q14 20 20 27L35 12'],
 personalize:['sM19 4C0 5 -2 34 16 36C26 37 16 25 25 25C44 27 39 3 19 4Z','rM10 17A3 3 0 1 1 16 17A3 3 0 1 1 10 17Z','tM17 11A3 3 0 1 1 23 11A3 3 0 1 1 17 11Z','gM26 15A3 3 0 1 1 32 15A3 3 0 1 1 26 15Z','nM11 27L13 26'],
 tuft:['gM18 34Q14 21 4 15Q13 17 17 21L15 5Q22 10 23 23Q29 12 36 11Q29 19 26 33Z','nM7 34Q20 31 34 34M21 31L20 24'],
 rocks:['bM3 30L7 18L18 11L24 15L30 28L18 34Z','sM7 18L18 11L24 15L20 21L10 22Z','wM20 31L23 23L31 20L37 30L33 35L24 35Z','nM10 23L13 31M26 26L30 24M26 15L28 6M30 16L36 10']
})
const tips={
 Sable:'Ajouter, creuser et modeler le sable.',Bâtir:'Tours, remparts, chemins et décors.',Ouvrages:'Ponts, tunnels, écluses et vannes.',Éditer:'Déplacer, copier, retirer et orienter la vue.',Eau:'Creuser un lit ou déplacer de l’eau.',
 add:'Glisse pour faire monter le sable.',dig:'Glisse pour creuser le terrain.',rake:'Touche pour des cercles ou glisse pour des sillons.',smooth:'Adoucis les pentes ou aplanis le sable.',tamp:'Consolide le sable humide.',terrace:'Forme une falaise ou des terrasses.',stamp:'Imprime un motif ou copie un relief.',
 tower:'Pose une tour. Choisis sa forme dans les réglages.',wall:'Trace une digue. Active le tracé libre pour la dessiner.',curve:'Relie deux points par un rempart courbé.',gate:'Laisse un passage sous une arche.',stairs:'Glisse pour orienter les marches. Appuie sur un escalier posé et glisse pour le tourner.',flag:'Pose un fanion, un rocher ou de la végétation.',
 bridge:'Relie les deux rives sans bloquer l’eau.',drawbridge:'Pars de la charnière et termine sur l’autre rive.',canal:'Transfère de l’eau entre deux bassins.',tunnel:'Traverse une dune en creusant un passage.',lock:'Bloque ou libère le courant avec une vanne.',switcher:'Actionne une écluse, un pont-levis, une source ou une pompe.',
 move:'Touche une pièce puis sa destination.',copy:'Choisis une pièce puis pose sa copie.',plans:'Sélectionne un groupe ou réutilise un plan.',erase:'Touche une construction pour la retirer.',orbit:'Glisse pour tourner et pince pour zoomer.',
 bucket:'Prélève de l’eau puis verse-la ailleurs.',ditch:'Trace une tranchée de profondeur réglable.',spring:'Fais jaillir de l’eau à cet endroit.',river:'Glisse de la source à la mer. Tracé libre dans les réglages.',pump:'Glisse de la prise d’eau à la sortie.',weir:'Trace un barrage qui laisse passer le trop-plein.',
 rotate:'Fais pivoter la prochaine pièce.',adjust:'Ajuste les paramètres de l’outil sélectionné.',stopChain:'Termine ce rempart.',collapse:'Replie ou déploie la palette.',
 quickToggle:'Vue, photo, plages, palette, son, temps et marées.',personalize:'Choisis le sable, l’eau et les rochers de ta plage.',beaches:'Explore les plages et crée une carte.',sky:'Modifie le ciel, la météo et le son.',sea:'Règle les marées, les vagues et l’érosion.',
 undo:'Reviens sur le dernier geste.',redo:'Rétablis le geste annulé.',menu:'Plages, sauvegardes et préférences.',home:'Retrouve la vue d’ensemble.',photo:'Cadre la scène et enregistre une image.',eye:'Descends au ras du sable.',audioToggle:'Active ou coupe les sons du rivage.',freeze:'Suspends ou reprends la simulation.'
}
function paintButton(el,id,label){
 el.innerHTML=sketch(id)
 el.setAttribute('aria-label',label)
}
function quickControls(){
 const compact=matchMedia('(max-width:1024px), (pointer:coarse)')
 const toggle=$('#quickToggle'),panel=$('#quickPanel')
 toggle.innerHTML=sketch('collapse')
 function expand(open){
  toggle.setAttribute('aria-expanded',String(open))
  panel.classList.toggle('expanded',open)
 }
 function layout(){
  expand(false)
  const buttons=[$('#home'),$('#photo')]
  if(compact.matches)$('#shortcuts').append(...buttons)
  else $('#menu').before(...buttons)
 }
 compact.addEventListener('change',layout)
 layout()
 toggle.onclick=()=>expand(!panel.classList.contains('expanded'))
 panel.addEventListener('click',e=>{
  if(e.target.closest('#beaches,#personalize,#home,#photo,#eye,#sea,#sky'))expand(false)
 })
 document.addEventListener('pointerdown',e=>{
  if(!panel.classList.contains('expanded')||panel.contains(e.target)||toggle.contains(e.target))return
  expand(false)
  // Dismissing the panel on the sand must not dig or place a piece.
  if(e.target===canvas){e.preventDefault();e.stopPropagation()}
 },true)
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&panel.classList.contains('expanded')){
   expand(false);toggle.focus();e.stopPropagation()
  }
 })
 document.addEventListener('focusin',e=>{
  if(panel.classList.contains('expanded')&&!panel.contains(e.target)&&!toggle.contains(e.target))expand(false)
 })
}
function notebook(){
 quickControls()
 for(const [id,title] of Object.entries({rotate:'Tourner',adjust:'Réglages',stopChain:'Terminer',collapse:'Masquer les outils',personalize:'Personnaliser'}))paintButton($('#'+id),id,title)
 for(const id of ['undo','redo','home','menu','photo','beaches']){
  const b=$('#'+id)
  paintButton(b,id==='photo'?'orbit':id==='beaches'?'beach':id,b.getAttribute('aria-label'))
 }
 $('#size').firstChild.replaceWith(document.createRange().createContextualFragment(sketch('size')))
 $('#sea svg').outerHTML=sketch('Eau')
 const tip=document.createElement('div')
 tip.id='toolHelp';tip.hidden=true;tip.setAttribute('role','tooltip')
 const name=document.createElement('strong'),text=document.createElement('span')
 tip.append(name,text);document.body.append(tip)
 let timer,active,held,owner
 function hide(){
  clearTimeout(timer);active=null;tip.hidden=true
 }
 function show(b){
  if(b!==active||b.disabled||!b.getClientRects().length)return
  const r=b.getBoundingClientRect()
  name.textContent=b.getAttribute('aria-label')
  text.textContent=tips[b.dataset.family||b.id]
  tip.hidden=false
  tip.style.left=clamp(r.left+r.width/2-tip.offsetWidth/2,8,innerWidth-tip.offsetWidth-8)+'px'
  const top=b.closest('footer')?$('#options').getBoundingClientRect().top||r.top:r.top
  tip.style.top=(top>tip.offsetHeight+12?top-tip.offsetHeight-8:r.bottom+9)+'px'
 }
 function schedule(b,delay,hold=false){
  hide();active=b
  timer=setTimeout(()=>{if(hold)held=b;show(b)},delay)
 }
 for(const b of document.querySelectorAll('footer button,header button,#shortcuts button,#playback button,#sky,#sea')){
  const id=b.dataset.family||b.id
  if(!tips[id])continue
  b.setAttribute('aria-description',tips[id])
  b.removeAttribute('title')
  b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')schedule(b,350)})
  b.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')hide()})
  b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))schedule(b,100)})
  b.addEventListener('blur',hide)
  b.addEventListener('contextmenu',e=>e.preventDefault())
  b.addEventListener('pointerdown',e=>{
   held=null;owner=e.pointerId
   if(e.pointerType==='touch'||e.pointerType==='pen')schedule(b,460,true)
   else hide()
  })
  b.addEventListener('pointercancel',hide)
  b.addEventListener('pointerup',e=>{
   if(owner!==e.pointerId)return
   clearTimeout(timer)
   if(held===b)timer=setTimeout(hide,1800)
  })
  b.addEventListener('click',e=>{
   if(held===b&&e.detail){e.preventDefault();e.stopImmediatePropagation();held=null;return}
   hide()
  },true)
 }
 window.addEventListener('pointerdown',hide,true)
 window.addEventListener('resize',hide)
 window.addEventListener('keydown',e=>{if(e.key==='Escape')hide()})
}
function weatherSketch(mode,elevation){
 const sky=$('#sky'),id=['','cloud','rain','storm'][mode]||(elevation<0?'night':'day')
 if(sky.dataset.icon!==id){sky.querySelector('svg').outerHTML=sketch(id);sky.dataset.icon=id}
}
