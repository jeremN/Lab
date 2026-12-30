// node sample.cjs /chemin/vers/Anime-Character-AI-Guide
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {execFileSync}=require('node:child_process')
const engine=path.resolve(process.argv[2],'Face_Lab/Engine')
const {lab}=require(path.join(engine,'face.cjs'))
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'epreuves-'))
for(const name of ['mica','rune']){
 const dir=path.join(temp,name)
 execFileSync(process.execPath,[path.join(engine,'agent.cjs'),path.join(__dirname,name+'.json'),dir])
 const source=path.join(dir,'Fit.json')
 const {parameters:p}=require(source)
 fs.copyFileSync(source,path.join(__dirname,'../../../labs/epreuves',name+'-face-lab.json'))
 const face=lab.surface(p),samples=[]
 // Un demi-visage. Les ordonnées suivent les anneaux du crâne dans etude.py.
 for(let j=0;j<=144;j++){
  const y=j/72-1,t=(y+.146)/.854
  for(let i=0;i<=40;i++){
   const [x,,z]=face.xyz(Math.sin(i*Math.PI/80),Math.min(.62,t))
   if(!Number.isFinite(x+z))throw Error('Surface invalide')
   samples.push(x,z)
  }
 }
 fs.writeFileSync(path.join(__dirname,name+'.f32'),Buffer.from(new Float32Array(samples).buffer))
 console.log(name,dir)
}
