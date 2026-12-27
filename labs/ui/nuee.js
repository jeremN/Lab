'use strict'
/* Moteur des scènes de sable : des grains, et rien d'autre. Chaque grain calcule lui-même, sur la carte graphique, sa place et sa lumière.
   Scene(toile,{sommet,grains,donnees,avant}) : `sommet` est le main() du nuanceur, `avant(s,dt)` règle les uniformes, s.redessine() réveille la scène en mouvement réduit. */
const $ = id => document.getElementById(id)
const CALME = matchMedia('(prefers-reduced-motion: reduce)').matches
const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const doux = v => { v = borne(v); return v * v * (3 - 2 * v) }

const OUTILS = `#version 300 es
precision highp float; precision highp int;
uniform vec2 uR; uniform float uT, uD, uN; uniform vec2 uP;
out vec4 vC;
float h1(float n){ uint x=floatBitsToUint(n+1.37); x^=x>>16; x*=0x7feb352du; x^=x>>15; x*=0x846ca68bu; x^=x>>16; return float(x>>8)/16777216.; }
float rang(float i){ return float((uint(i)*3242174889u)>>8)/16777216.; }        // le seuil d'Orbe, exact même au centmillième grain
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float bruit(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return .5*bruit(p)+.27*bruit(p*2.1+3.1)+.14*bruit(p*4.3+7.7)+.09*bruit(p*8.7+1.3); }
vec2 semis(float i){ return vec2(rang(i),float((uint(i)*2447445414u)>>8)/16777216.); }   // couvre l'écran sans grille
vec3 spirale(float i,float n){ float y=1.-2.*(i+.5)/n,r=sqrt(max(0.,1.-y*y)),a=2.399963*i; return vec3(cos(a)*r,y,sin(a)*r); }
void cache(){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; vC=vec4(0.); }
void pose(vec2 px,float t,vec4 c){ gl_Position=vec4(px/uR*2.-1.,0.,1.); gl_PointSize=t*uD; vC=c; }
`
const ROND = `#version 300 es
precision highp float; in vec4 vC; out vec4 o;
void main(){ vec2 q=gl_PointCoord*2.-1.; float d=dot(q,q); if(d>1.) discard; o=vec4(vC.rgb,1.)*vC.a*smoothstep(1.,.55,d); }`

function Scene(toile, { sommet, grains, donnees, lumiere, avant, passes = 1 }) {
  const g = toile.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!g) { toile.parentElement.classList.add('sans'); return { redessine() {}, donne() {} } }
  const fait = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw Error(toile.id + ' ' + g.getShaderInfoLog(x)); return x }
  const p = g.createProgram(); g.attachShader(p, fait(g.VERTEX_SHADER, OUTILS + sommet)); g.attachShader(p, fait(g.FRAGMENT_SHADER, ROND)); g.linkProgram(p)
  if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p))
  g.useProgram(p)
  const lieux = {}, u = n => n in lieux ? lieux[n] : lieux[n] = g.getUniformLocation(p, n)
  const bacs = {}; g.bindVertexArray(g.createVertexArray())
  for (const [n, [taille, v]] of Object.entries(donnees || {})) { const l = g.getAttribLocation(p, n); if (l < 0) continue; g.bindBuffer(g.ARRAY_BUFFER, bacs[n] = g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, v, g.STATIC_DRAW); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, taille, g.FLOAT, false, 0, 0) }
  g.enable(g.BLEND); lumiere ? g.blendFuncSeparate(g.ONE, g.ONE, g.ZERO, g.ONE) : g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA)
  const s = { t: 0, l: 1, h: 1, px: 0, py: 0, vue: false, pose(n, ...v) { v.length > 1 || v[0].length === undefined ? g['uniform' + v.length + 'f'](u(n), ...v) : g.uniform1fv(u(n), v[0]) } }
  s.donne = (n, v, de = 0) => { g.bindBuffer(g.ARRAY_BUFFER, bacs[n]); g.bufferSubData(g.ARRAY_BUFFER, de * 4, v) }   // remplace une partie des données d'un grain
  let d = 1, der = 0, prevu = 0
  const taille = () => { const r = toile.getBoundingClientRect(); d = Math.min(2, devicePixelRatio || 1); s.l = r.width; s.h = r.height; toile.width = Math.max(1, r.width * d); toile.height = Math.max(1, r.height * d) }
  const image = q => {
    prevu = 0; const dt = Math.min(.05, der ? (q - der) / 1000 : .016); der = q; if (!CALME) s.t += dt
    avant?.(s, dt); g.viewport(0, 0, toile.width, toile.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT)
    const n = typeof grains === 'function' ? grains(s) : grains
    g.uniform2f(u('uR'), toile.width / d, toile.height / d); g.uniform1f(u('uT'), s.t); g.uniform1f(u('uD'), d); g.uniform1f(u('uN'), n); g.uniform2f(u('uP'), s.px, s.py)
    for (let k = 0; k < passes; k++) { g.uniform1f(u('uPasse'), k); g.drawArrays(g.POINTS, 0, n) }
    if (s.vue && !CALME) demande()
  }
  const demande = () => prevu ||= requestAnimationFrame(image)
  s.redessine = () => { if (s.vue) demande() }
  s.ro = new ResizeObserver(() => { taille(); if (s.vue) image(performance.now()) }); s.ro.observe(toile)
  s.io = new IntersectionObserver(e => { s.vue = e[e.length - 1].isIntersecting; if (s.vue) { der = 0; demande() } }, { rootMargin: '80px' }); s.io.observe(toile)
  s.image = () => image(performance.now())   // dessine tout de suite, pour les essais
  taille(); return s
}
