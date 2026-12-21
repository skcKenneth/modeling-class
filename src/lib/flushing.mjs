// Two 10 L chambers. The state records grams, time is in minutes.
export function flushing(w,h) {
  if(!Number.isFinite(w)||w<0||w>5||![1,.5,.25,.125].includes(h))throw new RangeError('Outside the classroom settings')
  const k=w/10,d=Math.hypot(.3,k/2),slow=-.3-k/2+d,fast=-.3-k/2-d
  // The two exponentials match the initial mass and its initial derivative.
  function mass(t,m0,v0){
    const c=(v0-fast*m0)/(slow-fast)
    return c*Math.exp(slow*t)+(m0-c)*Math.exp(fast*t)
  }
  const exact=Array.from({length:161},(_,i)=>{
    const t=i/8
    return [t,mass(t,9,-1.8-9*k),mass(t,3,1.8)]
  })
  let x=9,y=3,drained=0
  const euler=[[0,x,y]]
  for(let n=1;n<=20/h;n++){
    const transfer=.3*(x-y),out=k*x
    drained+=h*out
    x-=h*(transfer+out)
    y+=h*transfer
    euler.push([n*h,x,y])
  }
  const last=exact.at(-1)
  const summary=([,a,b])=>({a:a/10,b:b/10,mean:(a+b)/20,pass:Math.max(a,b)<=1})
  return {exact,euler,water:w*20,reference:summary(last),estimate:summary(euler.at(-1)),balance:x+y+drained-12}
}
export function curve(points,column){
  return points.map(p=>(46+23*p[0]).toFixed(2)+','+(256-24*p[column]).toFixed(2)).join(' ')
}
