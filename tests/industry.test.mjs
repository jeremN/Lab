import {test} from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {readFileSync} from 'node:fs'
const load=name=>readFileSync(new URL('../labs/filon/'+name+'.js',import.meta.url),'utf8')
function workshop(blocks,rock={},rules={},distance=1){
 const g={blocks,stock:{'0,0':[6,2,0,0]},rules}
 const env={g,t:0,near:()=>distance,rock:(x,y)=>rock[[x,y]]??-1,extract:(x,y)=>{delete rock[[x,y]]}}
 return runInNewContext(load('frontier')+'\n'+load('industry')+'\n;({g,produce,transfers,signals,components,schedule})',env)
}
test('électricité insuffisante, reprise après installation et quota',()=>{
 const f=workshop({'0,0':'store','1,0':'belt','2,0':'mill'})
 f.produce()
 assert.equal(f.signals.get('2,0').runs,0)
 f.g.blocks['0,1']='cell'
 f.produce()
 assert.deepEqual(f.g.stock['0,0'],[2,0,0,2])
 assert.equal(f.transfers[0].path.join('|'),'2,0|1,0|0,0')
 assert.equal(f.transfers.length,2)
 f.g.stock['0,0']=[6,3,0,0]
 f.g.rules['2,0']={limit:1}
 f.produce()
 assert.deepEqual(f.g.stock['0,0'],[4,2,0,1])
})
test('ancien réseau de panneaux et pause',()=>{
 const f=workshop({'0,0':'store','1,0':'panel','2,0':'mill','0,1':'cell'})
 f.produce()
 assert.equal(f.g.stock['0,0'][3],1)
 f.g.rules['2,0']={priority:0}
 f.produce()
 assert.equal(f.g.stock['0,0'][3],1)
})
test('la priorité arbitre les conflits, même ressource jamais comptée deux fois',()=>{
 const f=workshop({'0,0':'store','1,0':'drill','0,1':'mill','-1,0':'panel'},{'2,0':0},{'0,1':{priority:2}})
 f.produce()
 assert.deepEqual(f.g.stock['0,0'],[4,1,0,1])
 f.g.blocks['0,1']='drill'
 f.g.blocks['-1,0']='cell'
 f.produce()
 assert.equal(f.transfers.length,1)
 assert.equal(f.g.stock['0,0'][0],5)
})
test('ciblage et prévision sans consommation',()=>{
 const f=workshop({'0,0':'store','1,0':'drill'},{'2,0':0,'3,0':2},{'1,0':{filter:2}})
 const result=f.schedule(f.components()[0])
 assert.equal(result.bin[2],1)
 assert.equal(f.g.stock['0,0'][2],0)
 f.produce()
 assert.equal(f.g.stock['0,0'][2],1)
 f.produce()
 assert.equal(f.g.stock['0,0'][0],6)
})
test('Forage à distance avec relais et entrepôt',()=>{
 const f=workshop({'0,0':'store','1,0':'drill'},{'2,0':2},{'1,0':{remote:true}},50)
 f.produce()
 assert.equal(f.signals.get('1,0').runs,0)
 f.g.blocks['0,1']='relay'
 f.produce()
 assert.equal(f.signals.get('1,0').runs,1)
 assert.equal(f.g.stock['0,0'][2],1)
})
