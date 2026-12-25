'use strict'
{ /* Vases : chaque migration vide une base dans l'autre. Tout est dessiné sur une même grille de petits carrés. */
const M=[
{f:'0008_utilisateurs.sql',n:'Créer utilisateurs',u:'CREATE TABLE utilisateurs (id uuid PRIMARY KEY, nom text);',d:'DROP TABLE utilisateurs;',s:1.4},
{f:'0009_courriel.sql',n:'Ajouter courriel',u:'ALTER TABLE utilisateurs ADD COLUMN courriel text;',d:'ALTER TABLE utilisateurs DROP COLUMN courriel;',s:1.2},
{f:'0010_adresses.sql',n:'Remplir adresses',u:'UPDATE utilisateurs SET adresse = simplifie(nom);',d:'UPDATE utilisateurs SET adresse = NULL;',l:12480,s:2.6},
{f:'0011_commandes.sql',n:'Créer commandes',u:'CREATE TABLE commandes (id uuid PRIMARY KEY, client uuid REFERENCES utilisateurs);',d:'DROP TABLE commandes;',s:1.7},
{f:'0012_index_client.sql',n:'Indexer commandes',u:'CREATE INDEX CONCURRENTLY commandes_client ON commandes (client);',d:'DROP INDEX commandes_client;',l:48210,s:2.2}]
const ver=n=>n?String(n+7).padStart(4,'0'):'0000',C=$('vases'),c=C.getContext('2d'),VERT=[43,190,143],OR=[240,161,28],GRIS=[150,150,150],sec=v=>v.toFixed(1).replace('.',',')+' s'
let n=2,but=5,p=0,sens=0,i=-1,repos=.9,t=0,pouls=9,rq=0,av=0,vu=true,L=0,H=0,D=1,cl=0,ordre=1
const duree=M.map(()=>null),colo=s=>s.replace(/[^\s]+/g,w=>/^[(]?[A-ZÉ]{2,}[;,)]*$/.test(w)?`<b>${w}</b>`:w)
/* ---- la liste ---- */
const puce=()=>'<svg class="puce" viewBox="-3 -3 21 21" aria-hidden="true">'+[0,1,2,3,4,5,6,7,8].map(k=>`<rect x="${k%3*5.5}" y="${(k/3|0)*5.5}" width="4" height="4" rx=".8"/>`).join('')+'<path d="M-2.500 1V-2.500H1M14 -2.500H17.500V1M17.500 14V17.500H14M1 17.500H-2.500V14"/></svg>'
$('liste').innerHTML=`<li class="init"><button data-n="0" title="Revenir au schéma vide">${puce()}<span class="fil"><i></i></span><code>Schéma initial</code></button></li>`+M.map((m,k)=>`<li><button data-n="${k+1}">${puce()}${k<4?'<span class="fil"><i></i></span>':''}<code>${m.f}</code><em></em></button><div class="det"><div><pre></pre><p><b></b><span></span><i class="jau"><i></i></i></p></div></div></li>`).join('')
const LI=[...$('liste').children],met=(e,v)=>{if(e.innerHTML!==v)e.innerHTML=v}
function liste(){LI.forEach((l,k)=>{const f=l.querySelector('.fil i'),b=l.firstElementChild,a=k-1===i&&sens;if(f)f.style.height=(k<n-(sens<0?1:0)?1:k===i?(sens>0?p:1-p):0)*100+'%';l.classList.toggle('ici',k===n);if(k){const m=M[k-1],o=k<=n;l.classList.toggle('fait',o);l.classList.toggle('va',!!a);l.style.setProperty('--c',`rgb(${sens<0?OR:VERT})`);met(l.querySelector('em'),a?(sens>0?'↑ Migration':'↓ Retour'):o?(duree[k-1]?sec(duree[k-1]):'Appliquée'):'En attente');b.setAttribute('aria-label',`${m.f}, ${a?'en cours':o?'appliquée':'en attente'}. ${k===n?'Version actuelle':'Aller à cette version'}`)
  if(a){const s=sens>0?m.u:m.d,q=calme.matches?s.length:Math.ceil(Math.min(1,p*1.7)*s.length);met(l.querySelector('pre'),colo(s.slice(0,q))+'<u></u>');met(l.querySelector('p b'),sens>0?'↑':'↓');met(l.querySelector('p span'),m.l?`<b>${nombre(Math.round(m.l*(sens>0?p:1-p)))}</b> / ${nombre(m.l)} lignes`:sens>0?'Change le schéma':'Rétablit le schéma');l.querySelector('.jau i').style.width=Math.round(p*30)/30*100+'%'}}})}
const DG=$('num');DG.innerHTML='<span><i>0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</i></span>'.repeat(4)
function tete(){const v=ver(n);[...DG.children].forEach((e,k)=>e.firstChild.style.transform=`translateY(${-v[k]*10}%)`);$('version').setAttribute('aria-label','Version '+v);const f=ordre>0;$('compte').textContent=`${n} sur 5 ${n>1?'appliquées':'appliquée'}`;const r=f?5-n:n;$('reste').textContent=f?(r?`${r} ${r>1?'restantes':'restante'}`:'À jour'):r?`${r} à annuler`:'Tout est annulé';$('reste').style.color=sens||(but!==n)?`rgb(${f?VERT:OR})`:'';$('bas').disabled=!n&&!sens;$('haut').disabled=n===5&&!sens}
/* ---- la marche ---- */
function part(){sens=but>n?1:-1;ordre=sens;i=sens>0?n:n-1;p=0;tete();$('dire').textContent=`${sens>0?'Migration':'Retour'} : ${M[i].n}`}
function vise(v){if(v===n&&!sens)return;but=v;if(!sens){repos=0}else{const apres=n+(sens>0?1:-1);ordre=but===apres?sens:but>apres?1:-1}lance()}
function avance(dt){t+=dt;pouls+=dt;if(sens){p=Math.min(1,p+dt/(M[i].s*(calme.matches?.35:1)));if(p>=1){n+=sens;duree[i]=sens>0?M[i].s:null;sens=0;repos=.55;pouls=0;if(n===but)$('dire').textContent=`Version ${ver(n)}`;tete()}}else if(but!==n){repos-=dt;if(repos<=0)part()}cl+=((sens?1:0)-cl)*(1-Math.exp(-dt*7))}
/* ---- le dessin ---- */
const P=4,B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),rgb=(k,a)=>`rgba(${k[0]|0},${k[1]|0},${k[2]|0},${a})`,mix=(a,b,k)=>a.map((v,q)=>v+(b[q]-v)*k),poussiere=[];{const r=hasard(5);for(let q=0;q<150;q++)poussiere.push([r(),r(),r()*6,r()])}
const TETE={x:0,y:0};let actif=VERT
function cylindre(x,niv,k,vif,o){const w=o.w,h=o.h,ry=w*.115,y=o.y,col=mix(GRIS,k,vif),hau=y+h*(1-niv);c.lineWidth=1.25;c.fillStyle='#141414';c.beginPath();c.ellipse(x,y,w/2,ry,0,Math.PI,0);c.lineTo(x+w/2,y+h);c.ellipse(x,y+h,w/2,ry,0,0,Math.PI);c.closePath();c.fill()
  for(let X=Math.ceil((x-w/2+3)/P)*P;X<x+w/2-3;X+=P){const u=(X-x)/(w/2),e=Math.sqrt(1-u*u)*ry,on=calme.matches?0:Math.sin(X*.16+t*3.4)*1.6*(.35+vif);for(let Y=Math.ceil(y/P)*P;Y<y+h+e-2;Y+=P){const s=hau+on-e*.0;if(Y<s)continue;const pr=(Y-s)/h,su=Y<s+P*1.5,b=B[(X/P&3)+(Y/P&3)*4],l=su?1:.42+pr*.75-Math.abs(u)*.12;if(l<b*1.02)continue;c.fillStyle=rgb(col,su?.95:.45+.5*pr);c.fillRect(X,Y,2.6,2.6)}}
  const fl=vif>.02||o.dst?Math.exp(-pouls*3.2)*(o.dst?1:0):0,tr=mix(col,[255,255,255],fl);c.strokeStyle=rgb(tr,.55+.45*Math.max(vif,fl));c.beginPath();c.ellipse(x,y,w/2,ry,0,0,Math.PI*2);c.moveTo(x-w/2,y);c.lineTo(x-w/2,y+h);c.moveTo(x+w/2,y);c.lineTo(x+w/2,y+h);c.stroke();c.beginPath();c.ellipse(x,y+h,w/2,ry,0,0,Math.PI);c.stroke();c.strokeStyle=rgb(tr,.3);c.beginPath();c.ellipse(x,y,w*.27,ry*.5,0,0,Math.PI*2);c.stroke();c.fillStyle=rgb(GRIS,.28);for(let X=Math.ceil((x-w*.42)/P)*P;X<x+w*.42;X+=P)c.fillRect(X,y+h+ry+5,2,1.6)}
function dessine(){if(!L)return;c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,L,H);const w=Math.min(84,L*.21),h=w*.72,y=H*.40,x0=L*.17,x1=L*.83,dir=sens||ordre,k=dir>0?VERT:OR;actif=k
  for(const[a,b,f,g]of poussiere){c.fillStyle=`rgba(255,255,255,${.05+.05*Math.sin((calme.matches?0:t)*1.3+f)+.03*g})`;c.fillRect(Math.round(a*L/P)*P,Math.round(b*H/P)*P,2.4,2.4)}
  /* l'arc, et les paquets qui le parcourent */
  const ar=x=>{const u=(x-x0)/(x1-x0);return y-8-(H*.29)*(1-(2*u-1)**2)};for(let X=Math.ceil(x0/P)*P;X<=x1;X+=P){const Y=ar(X),u=(X-x0)/(x1-x0),av_=sens?(dir>0?u<p*7:1-u<p*7):false,ph=(((X-x0)*dir-t*62)/64%1+1)%1,pa=cl>.02&&av_&&ph>.3&&(1-p)*7>(dir>0?1-u:u)*.6;for(let q=-2;q<=2;q++){const Z=Math.round(Y/P)*P+q*P,e=pa?1.12-(1-ph)*.75-Math.abs(q+(ph>.8?.5:0))*.3:-1;if(e>B[(X/P&3)+(Z/P&3)*4]*.62){c.fillStyle=rgb(k,(.45+.55*e)*cl);c.fillRect(X,Z,2.8,2.8)}else if(!q){c.fillStyle=`rgba(255,255,255,${.13+.05*Math.sin(X)})`;c.fillRect(X,Z,1.7,1.7)}}}
  /* les deux bases : à gauche la version d'avant, à droite celle d'après */
  const a=sens?(dir>0?n:n-1):(ordre>0?Math.max(0,n-1):Math.min(n,4)),q=sens?p:ordre>0&&n||(ordre<0&&n<5)?1:0,vide=ordre>0?!n&&!sens:false;let g,d;if(dir>0){g=melange(.9,.3,q);d=melange(.1,.9,q)}else{g=melange(.1,.9,q);d=melange(.9,.3,q)}if(vide){g=.42;d=.08}else if(!a)g=Math.min(g,.42)
  if(sens&&p>.03&&p<.97){const X=dir>0?x1-w*.18:x0+w*.18,niv=dir>0?d:g;for(let Y=Math.round(ar(X)/P)*P;Y<y+h*(1-niv);Y+=P)if(((Y-t*90)/P/3%1+1)%1>.25){c.fillStyle=rgb(k,.75);c.fillRect(Math.round(X/P)*P,Y,2.8,2.8)}}
  cylindre(x0,g,k,dir<0?cl:0,{w,h,y,dst:dir<0});cylindre(x1,d,k,dir>0?cl:0,{w,h,y,dst:dir>0})
  if(sens&&p>.03&&p<.97){const X=dir>0?x1-w*.18:x0+w*.18,niv=dir>0?d:g;for(let Y=Math.ceil((y-6)/P)*P;Y<y+h*(1-niv)+2;Y+=P){c.fillStyle=rgb(k,(((Y-t*90)/P/3%1+1)%1>.3)?.9:.35);c.fillRect(Math.round(X/P)*P,Y,2.8,2.8)}}
  c.textAlign='center';c.font='500 12px Mono,monospace';const nom=v=>v?'v'+ver(v):'vide';c.fillStyle=rgb(dir<0?mix(GRIS,k,cl):GRIS,1);c.fillText(nom(a),x0,H-9);c.fillStyle=rgb(dir>0?mix(GRIS,k,cl):GRIS,1);c.fillText(nom(a+1),x1,H-9);const m=M[sens?i:borne(a,0,4)];c.fillStyle=rgb(mix(GRIS,k,cl),1);c.font=`500 ${L<360?11.5:13}px Mono,monospace`;c.fillText(!n&&!sens&&ordre<0?'Aucune migration':m.n,L/2,H*.54);if(sens){c.fillStyle=rgb(k,.72);c.fillText(Math.round(p*100)+' %',L/2,H*.54+18)}}
/* ---- la flèche en pixels de l'en-tête ---- */
const F=$('fleche');F.innerHTML=Array.from({length:25},(_,k)=>`<rect x="${k%5*6}" y="${(k/5|0)*6}" width="4.400" height="4.400" rx=".8"/>`).join('');const FL=['..#..','.###.','#.#.#','..#..','..#..'].join('')
function fleche(){const o=sens?1:0,f=ordre;[...F.children].forEach((r,k)=>{const y=k/5|0,q=f>0?k:(4-y)*5+k%5,on=FL[q]==='#',ph=calme.matches?1:.55+.45*Math.sin(t*7+(q/5|0)*1.1);r.style.fill=on&&(o||but!==n)?`rgb(${f>0?VERT:OR})`:'#fff';r.style.opacity=on?(o||but!==n?ph:.45):.1})}
function pas(x){rq=0;if(!vu||document.hidden){av=0;return}const dt=av?Math.min(.05,(x-av)/1e3):.016;av=x;avance(dt);dessine();liste();fleche();if(!calme.matches||sens||but!==n)rq=requestAnimationFrame(pas);else av=0}
const lance=()=>{if(!rq&&vu)rq=requestAnimationFrame(pas)}
$('liste').onclick=e=>{const b=e.target.closest('button');if(b)vise(+b.dataset.n)};$('bas').onclick=()=>vise(0);$('haut').onclick=()=>vise(5)
new IntersectionObserver(e=>{vu=e[0].isIntersecting;av=0;lance()}).observe(C);document.addEventListener('visibilitychange',lance);calme.addEventListener('change',lance)
surTaille(C,(l,h)=>{L=l;H=h;D=Math.min(2,devicePixelRatio||1);C.width=l*D;C.height=h*D;dessine();lance()});tete();liste();fleche()
}
