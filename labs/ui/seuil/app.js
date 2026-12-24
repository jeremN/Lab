'use strict'
{ /* Seuil : on glisse la limite, les écarts qui la dépassent s'allument. */
const NOMS=['Marge opérationnelle','Trésorerie nette','Stocks','Frais de port','Remises','Loyers','Amortissements']
const PILES=[[0,22],[1,10],[2,5],[3,2],[4,1],[11,1]],MAX=22,items=[]
for(const[c,q]of PILES)for(let k=0;k<q;k++)items.push({c,k,v:c===11?1.09:c/10,nom:c===11?NOMS[0]:NOMS[1+(c*3+k)%6]})
const el=items.map(o=>{const d=document.createElement('i');$('tirets').append(d);return d})
let L=0,H=0
const X=c=>26+c/MAX*(L-52)
function regle(){
  const c=+$('limite').value,v=c/10,hors=items.filter(o=>o.v>v+.001),t=nombre(v,1)+' %'
  items.forEach((o,i)=>el[i].classList.toggle('hors',o.v>v+.001))
  $('zone').style.left=$('barre').style.left=$('jeton').style.left=X(c)+'px'
  $('jeton').textContent=t;roule($('compte'),''+hors.length);$('compte').style.color=hors.length?'var(--rouge)':''
  $('limite').setAttribute('aria-valuetext',t+', '+pluriel(hors.length,'chiffre')+' au-delà')
  const w=hors.reduce((a,b)=>b.v>(a?.v??0)?b:a,null)
  $('etat').innerHTML=w?`<span><b class="drapeau">⚑</b> ${w.nom}</span><span>Brouillon <b class="ambre">3,7 %</b></span><span>Source <b>3,66 %</b></span><span>Écart <b class="rouge">${nombre(w.v,2)} %</b></span>`
    :`<span><b class="ok">✓</b> Les ${items.length} sont sous ${t}</span><span>Le plus loin <b>1,09 %</b></span>`
}
surTaille($('scene'),(l,h)=>{L=l;H=h
  items.forEach((o,i)=>{el[i].style.left=X(o.c)+'px';el[i].style.top=H-34-o.k*(H-90)/22+'px'})
  mots([0,5,10,15,20].map(c=>[X(c),H-10,nombre(c/10,c%10?1:0)+' %']))
  $('grille').innerHTML=[0,5,10,15,20].map(c=>`<i style="left:${X(c)}px"></i>`).join('');regle()})
$('limite').addEventListener('input',regle)
}
