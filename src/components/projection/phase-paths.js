// State samples shared by the portrait, the time graph and CSV export.
export function domain(key){
  return ['compete','cycle'].includes(key)?[0,3]:[-4,4]
}
export function velocity(key,q,x,y){
  switch(key){
    case 'orbit': return [y,-q*x]
    case 'spiral': return [-q*x-y,x-q*y]
    case 'saddle': return [-x,q*y]
    case 'still': return [-y*(x-q),x*(x-q)]
    case 'axes': return x*y===0?null:[q/y,q/x]
    case 'compete': return [x*(1-x-q*y),y*(1-y-q*x)]
    case 'cycle': return [x*(1-y),q*y*(x-1)]
    case 'euler': return [y,-x]
    default: throw Error('Unknown model')
  }
}
export function quantity(key,q,x,y){
  if(key==='orbit')return ['Q',q*x*x+y*y]
  if(key==='axes')return ['xy',x*y]
  if(key==='compete')return ['x + y',x+y]
  if(key==='cycle')return ['H',x>0&&y>0?q*(x-Math.log(x))+y-Math.log(y):null]
  return ['r',Math.hypot(x,y)]
}
export function sample(scene,level,x0,y0,substeps=4){
  const key=scene[0],q=scene[5][level],T=scene[8],domainRange=domain(key)
  const [lo,hi]=domainRange,inside=v=>Number.isFinite(v)&&v>=lo-1e-9&&v<=hi+1e-9
  if(!inside(x0)||!inside(y0)||!velocity(key,q,x0,y0))return null
  const numeric=['still','compete','cycle'].includes(key)
  const method=numeric?'RK4':key==='euler'?'Euler':'Exact'
  const cutoff=key==='axes'&&x0*y0<0?-x0*y0/(2*q):Infinity
  const dt=key==='euler'?q:Math.min(0.02,cutoff/100)
  const rows=[]
  let x=x0,y=y0,reason='time'
  const step=h=>{
    const f=(u,v)=>velocity(key,q,u,v)
    const [a,b]=f(x,y),[c,d]=f(x+h*a/2,y+h*b/2)
    const [e,g]=f(x+h*c/2,y+h*d/2),[j,k]=f(x+h*e,y+h*g)
    x+=h*(a+2*c+2*e+j)/6
    y+=h*(b+2*d+2*g+k)/6
  }
  for(let i=0;i<=Math.floor(T/dt+1e-8);i++){
    const t=i*dt
    if(t>=cutoff-1e-10){reason='excluded';break}
    if(i){
      if(numeric){for(let j=0;j<substeps;j++)step(dt/substeps)}
      else if(key==='orbit'){
        const f=Math.sqrt(q),s=Math.sin(f*t),c=Math.cos(f*t)
        x=x0*c+y0*s/f;y=y0*c-f*x0*s
      }else if(key==='spiral'){
        const m=Math.exp(-q*t)
        x=m*(x0*Math.cos(t)-y0*Math.sin(t));y=m*(x0*Math.sin(t)+y0*Math.cos(t))
      }else if(key==='saddle'){
        x=x0*Math.exp(-t);y=y0*Math.exp(q*t)
      }else if(key==='axes'){
        const ratio=Math.sqrt(1+2*q*t/(x0*y0))
        x=x0*ratio;y=y0*ratio
      }else if(key==='euler'){
        const [dx,dy]=velocity(key,q,x,y)
        x+=dt*dx;y+=dt*dy
      }
    }
    if(!inside(x)||!inside(y)){reason='frame';break}
    const [dx,dy]=velocity(key,q,x,y)
    rows.push([t,x,y,dx,dy,quantity(key,q,x,y)[1]])
  }
  return {key,q,x0,y0,dt,rows,reason,method,cutoff,lo,hi}
}
