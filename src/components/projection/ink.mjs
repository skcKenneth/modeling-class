// Coordinates are in the 480 × 310 lesson diagram viewport.
export const lerp=(a,b,k)=>a+(b-a)*k
export const phase=(t,i=0)=>Math.max(0,Math.min(1,t-i))
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export const line=(x1,y1,x2,y2,color='var(--ink)',width=2,dash='')=>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-dasharray="${dash||'none'}"/>`
export const rect=(x,y,w,h,fill='var(--wash)',r=4,stroke='none')=>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`
export const dot=(x,y,r=5,fill='var(--tone)')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
export const path=(d,color='var(--tone)',width=3,fill='none',dash='')=>
  `<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${dash||'none'}" fill="${fill}"/>`
export const poly=(pts,color,width,fill,dash)=>pts.length?path('M'+pts.map(v=>v.join(',')).join(' L'),color,width,fill,dash):''
export const txt=(x,y,str,size=16,color='var(--ink)',anchor='middle',weight=500)=>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}" font-weight="${weight}">${esc(str)}</text>`
export function arrow(x1,y1,x2,y2,color='var(--tone)',width=2){
  const dx=x2-x1,dy=y2-y1,n=Math.hypot(dx,dy)
  if(n<.01)return ''
  const u=dx/n,v=dy/n,l=Math.min(7+width,n*.55),x=x2-u*l,y=y2-v*l
  return line(x1,y1,x,y,color,width)+poly([[x2,y2],[x+v*l*.52,y-u*l*.52],[x-v*l*.52,y+u*l*.52],[x2,y2]],color,1,color)
}
