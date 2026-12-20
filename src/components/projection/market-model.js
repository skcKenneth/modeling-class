// Teaching experiments. Every view, bookmark and CSV uses the same values.
export const knobs={
 feedback:[['v',.25,.75,.05],['A₀',0,20,1]],
 profit:[['F',0,30,1]],
 flat:[],
 batch:[['c',2,8,1]],
 levy:[['c',1,4,.25]],
 shift:[['v',-4,5,.25],['K',5,9,.25]]
}
export function experiment(scene,state){
 const key=scene[0],q=scene[6][state.level],[x,y]=state.values
 let at,last,columns,axis
 const extra={}
 if(key==='feedback'){
  axis='n';last=12
  columns=['week','hours_A','hours_B','max_error']
  const a=(3+4*q)/(1-q*x),b=4+x*a
  const rows=[[y,0]]
  for(let i=0;i<last;i++){
   const [A,B]=rows[i]
   rows.push([3+q*B,4+x*A])
  }
  at=i=>[i,...rows[i],Math.max(Math.abs(a-rows[i][0]),Math.abs(b-rows[i][1]))]
  Object.assign(extra,{rows,a,b})
 }else if(key==='profit'){
  axis='q';last=200
  columns=['volume','revenue','cost','profit','MR','MC']
  const R=t=>q*t,C=t=>x+t**3/3-5*t*t+30*t,P=t=>R(t)-C(t),MC=t=>(t-5)**2+5
  const low=5-Math.sqrt(q-5),high=10-low
  const best=[0,low,high,10].reduce((a,b)=>P(a)>P(b)?a:b)
  Object.assign(extra,{R,C,P,MC,low,high,best})
  at=i=>{const t=i/20;return [t,R(t),C(t),P(t),q,MC(t)]}
 }else if(key==='flat'){
  axis='h';last=90
  columns=['step','left_value','right_value','central_slope','second_difference']
  const value=z=>z**q,bend=h=>q%2?0:2*h**(q-2)
  at=i=>{
   const h=(10+i)/100
   return [h,value(-h),value(h),(value(h)-value(-h))/(2*h),bend(h)]
  }
  Object.assign(extra,{value,bend})
 }else if(key==='batch'){
  axis='q';last=14
  columns=['before','after','initial_surplus','final_surplus','linear_gain','actual_gain']
  const net=t=>(24-x-t)*t,slope=t=>24-x-2*t
  at=i=>[i,i+q,net(i),net(i+q),q*slope(i),net(i+q)-net(i)]
  Object.assign(extra,{net,slope})
 }else if(key==='levy'){
  axis='τ';last=120
  columns=['fee','volume','buyer_price','seller_price','buyer_burden','seller_burden']
  const D=t=>20-q*(t-8),C=t=>20+x*(t-8)
  at=i=>{const fee=(i-60)/10,t=8-fee/(q+x);return [fee,t,D(t),C(t),D(t)-20,20-C(t)]}
  Object.assign(extra,{D,C})
 }else if(key==='shift'){
  axis='t';last=100
  columns=['phase','free_quantity','sold','price','required','rent']
  const D=(z,t)=>21+t*q-2*z,C=(z,t)=>6+t*x+z
  at=i=>{
   const t=i/100,free=(15+t*(q-x))/3,sold=Math.min(y,free)
   return [t,free,sold,D(sold,t),C(sold,t),Math.max(0,3*(free-y))]
  }
  Object.assign(extra,{D,C})
 }else throw Error('Unknown scenario')
 return {key,q,axis,at,last,columns,...extra}
}
