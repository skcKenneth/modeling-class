// Pure state helpers for the two plots, keyboard controls, stepping and export.
export const targets=[[1,1,-2],[1,2,-2],[0,0,1]]
export const knobs={
 units:[],
 balance:[['a',-2,2,1],['b',-2,2,1],['c',-2,2,1]],
 swing:[['θ₀ (rad)',.1,1.4,.05]],
 drag:[['θ₀ (rad)',.1,1.4,.05]],
 pipe:[['a',.5,3.5,.01]],
 channel:[['a',.2,4,.001]]
}
export function powers([a,b,c],stage){
 return [stage?a:0,(stage>1?b:0)+(stage>2?c:0),stage>1?-b:0]
}
export function ratios(key,n,a){
 return key==='pipe'?[a/n,a*n]:[a*a*n,a/n,a*a/n]
}
export function matches(key,n){
 return key==='pipe'?[n]:[1/Math.sqrt(n),n,Math.sqrt(n)]
}
// Dimensionless time. Keep both angular position and signed angular velocity.
export function oscillation(alpha,D,scale,linear=false){
 let theta=alpha,w=0
 const rows=[],peaks=[]
 const f=(x,v)=>-(linear?x:Math.sin(x))-D*Math.abs(v)*v
 const h=scale/400
 for(let j=0;j<=8000;j++){
   if(j%8===0)rows.push([j/400,theta,w,w*w/2+(linear?theta*theta/2:1-Math.cos(theta))])
   const a=w,b=f(theta,a)
   const c=w+h*b/2,d=f(theta+h*a/2,c)
   const e=w+h*d/2,q=f(theta+h*c/2,e)
   const r=w+h*q,s=f(theta+h*e,r)
   theta+=h*(a+2*c+2*e+r)/6
   const before=w
   w+=h*(b+2*d+2*q+s)/6
   if(before>0&&w<=0)peaks.push([(j+before/(before-w))/400,theta])
 }
 return {rows,peaks}
}
export function experiment(scene,state){
 const key=scene[0],q=scene[6][state.level],args=state.values
 let last=300,columns,at,real,ghost
 if(key==='units'){
   last=240;columns=['t_s','d_m','d_cm']
   at=i=>[i/20,i*q/20,5*i*q]
 }else if(key==='balance'){
   last=3;columns=['step','M','L','T']
   at=i=>[i,...powers(args,i)]
 }else if(key==='swing'||key==='drag'){
   const compare=key==='swing',scale=compare?Math.sqrt(10/q):1
   last=compare?300:800
   real=oscillation(args[0],compare?0:q,scale)
   ghost=oscillation(args[0],0,scale,compare)
   columns=[compare?'t_s':'u','angle_rad','reference_rad','dtheta_du','energy_scaled']
   at=i=>[real.rows[i][0],real.rows[i][1],ghost.rows[i][1],real.rows[i][2],real.rows[i][3]]
 }else{
   columns=key==='pipe'?['a','Re_ratio','drop_ratio']:['a','Fr2_ratio','Re_ratio','We_ratio']
   at=(i,a=args[0])=>[a,...ratios(key,q,a)]
 }
 return {key,q,last,columns,at,real,ghost}
}
