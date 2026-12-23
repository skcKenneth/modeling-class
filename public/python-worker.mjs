let ready
async function start(){
 const {loadPyodide}=await import('./engine/pyodide.mjs')
 const indexURL=new URL('./engine/',self.location.href).href
 const py=await loadPyodide({indexURL})
 return py
}
self.onmessage=async({data})=>{
 let out='',py,ns,truncated=false
 const limit=new URL(self.location.href).searchParams.get('output')==='project'?4000000:48000
 try {
  py=await (ready??=start())
  if(/\bnumpy\b/.test(data)){
   const meta=await (await fetch('./engine/origin.json')).json()
   await py.loadPackage(meta.cached?'numpy':meta.base+meta.numpy)
  }
  const add=s=>{
   if(truncated)return
   const space=limit-out.length
   truncated=s.length+1>space
   out+=(s+'\n').slice(0,space)
  }
  py.setStdout({batched:add});py.setStderr({batched:add})
  ns=py.toPy({__name__:'__main__'})
  const r=await py.runPythonAsync(data,{globals:ns})
  r?.destroy?.()
  postMessage({out,truncated})
 } catch(e){postMessage({out,truncated,error:String(e).slice(-2200),loading:!py})}
 finally{ns?.destroy()}
}
