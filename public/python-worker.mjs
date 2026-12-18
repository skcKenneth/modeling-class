let ready
async function start(){
 const {loadPyodide}=await import('./engine/pyodide.mjs')
 const indexURL=new URL('./engine/',self.location.href).href
 const py=await loadPyodide({indexURL})
 return py
}
self.onmessage=async({data})=>{
 let out='',py,ns
 try {
  py=await (ready??=start())
  if(/\bnumpy\b/.test(data)){
   const meta=await (await fetch('./engine/origin.json')).json()
   await py.loadPackage(meta.cached?'numpy':meta.base+meta.numpy)
  }
  const add=s=>{if(out.length<48000)out+=s.slice(0,48000)+'\n'}
  py.setStdout({batched:add});py.setStderr({batched:add})
  ns=py.toPy({__name__:'__main__'})
  const r=await py.runPythonAsync(data,{globals:ns})
  r?.destroy?.()
  postMessage({out})
 } catch(e){postMessage({out,error:String(e).slice(-2200),loading:!py})}
 finally{ns?.destroy()}
}
