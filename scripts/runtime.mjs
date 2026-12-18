import {readFileSync,copyFileSync,mkdirSync,existsSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const lib='node_modules/pyodide/',dest='public/engine/'
mkdirSync(dest,{recursive:true})
for(const f of ['pyodide.mjs','pyodide.asm.mjs','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json']) copyFileSync(lib+f,dest+f)
const {packages}=JSON.parse(readFileSync(lib+'pyodide-lock.json','utf8'))
const ver=JSON.parse(readFileSync(lib+'package.json','utf8')).version
const base='https://cdn.jsdelivr.net/pyodide/v'+ver+'/full/'
for(const key of ['numpy']){
 const f=packages[key],name=f.file_name
 const ok=buf=>createHash('sha256').update(buf).digest('hex')===f.sha256
 if(existsSync(dest+name)&&ok(readFileSync(dest+name))) continue
 let loaded=false
 for(let retry=1;retry<=3;retry++){
 try {const r=await fetch(base+name,{signal:AbortSignal.timeout(35000)})
 if(!r.ok)throw Error(r.status+' '+name)
 const buf=Buffer.from(await r.arrayBuffer())
 if(!ok(buf))throw Error('checksum '+name)
 writeFileSync(dest+name,buf);loaded=true;break}catch(e){console.warn(e.message)}
 }
 if(!loaded)console.warn('Optional wheel will use the pinned Pyodide CDN fallback')
}
writeFileSync(dest+'origin.json',JSON.stringify({base,version:ver,numpy:packages.numpy.file_name,cached:existsSync(dest+packages.numpy.file_name)}))
