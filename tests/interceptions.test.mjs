import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {screenHit} from '../labs/sillage/rts/ligne.mjs'
const guard=(x,id)=>({id,x,y:0,z:0,vx:0,vy:0,vz:0,hp:3,dome:100,team:1})
test('Égide · première membrane traversée, impact oblique et départ intérieur',()=>{
 const g={events:[],time:22},a=guard(0,0),b=guard(43,1)
 const m={x:150,y:25,z:0,vx:300,vy:0,vz:0,team:0}
 assert.equal(screenHit(g,m,1,[b,a]),true)
 assert.equal(a.dome,69);assert.equal(b.dome,100)
 assert.equal(g.events[0].y,25)
 assert.ok(Math.abs(g.events[0].x+60)<1e-8)
 assert.equal(screenHit(g,m,.5,[a]),false)
})
test('Havres · éviter la surenchère, conserver la dernière cible',()=>{
 const s={sin:Math.sin,t:10}
 runInNewContext(readFileSync(new URL('../labs/havres/escadre.js',import.meta.url),'utf8'),s)
 const o={x:0,y:0,a:0},a={x:0,y:35,hp:1},b={x:30,y:0,hp:5}
 const range=(o,q)=>Math.hypot(q.x-o.x,q.y-o.y),fx=[{q:a,type:'ball',damage:1}]
 assert.equal(s.gunnery(o,[a,b],[],range),a)
 assert.equal(s.gunnery(o,[a,b],fx,range),b)
 assert.equal(s.gunnery(o,[a],fx,range),a)
})
