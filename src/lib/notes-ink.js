// Independent of the lesson journal. Keys refer to physical pages inside a
// lesson, never to mutable page offsets in chapters or entire books.
const pending=new Map()
let database
function openDB(){
 if(!database)database=new Promise((resolve,reject)=>{
  const request=indexedDB.open('mc-lecture-ink',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('pages')
  request.onsuccess=()=>resolve(request.result)
  request.onerror=request.onblocked=()=>reject(request.error)
 })
 return database
}
export async function readInk(scope){
 const records=new Map()
 let failed=false
 try{
  const db=await openDB()
  await new Promise((resolve,reject)=>{
   const store=db.transaction('pages').objectStore('pages')
   const scan=store.openCursor(IDBKeyRange.bound(scope+'|',scope+'|\uffff'))
   scan.onsuccess=()=>{
    const c=scan.result
    if(!c){resolve();return}
    records.set(c.key.slice(scope.length+1),c.value)
    c.continue()
   }
   scan.onerror=()=>reject(scan.error)
  })
 }catch{failed=true}
 for(const [key,value] of pending){
  if(key.startsWith(scope+'|')){records.set(key.slice(scope.length+1),value);failed=true}
 }
 return {records,failed}
}
export async function writeInk(scope,changes,{importing=false}={}){
 const rows=Array.from(changes,([id,value])=>[scope+'|'+id,value])
 if(importing&&[...pending.keys()].some(k=>k.startsWith(scope+'|')))return false
 if(!importing)for(const [key,value] of rows)pending.set(key,value)
 try{
  const db=await openDB()
  await new Promise((resolve,reject)=>{
   const tx=db.transaction('pages','readwrite')
   tx.oncomplete=resolve
   tx.onerror=tx.onabort=()=>reject(tx.error)
   const store=tx.objectStore('pages')
   try{for(const [key,value] of rows)store.put(value,key)}
   catch(error){tx.abort();reject(error)}
  })
  for(const [key,value] of rows)if(pending.get(key)===value)pending.delete(key)
 }catch{return false}
 return ![...pending.keys()].some(k=>k.startsWith(scope+'|'))
}
export function hasUnsaved(){return pending.size>0}
export async function olderRevisions(prefix,rev){
 const db=await openDB()
 const keys=await new Promise((resolve,reject)=>{
  const req=db.transaction('pages').objectStore('pages').getAllKeys(IDBKeyRange.bound(prefix+'|',prefix+'|\uffff'))
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 })
 return [...new Set(keys.map(k=>k.split('|')[3]))].filter(r=>r!==String(rev))
}

export function validateBackup(data,scope,allowed){
 if(data.format!=='mc-ink/1'||scope!==data.scope||!Array.isArray(data.pages))throw Error('identity')
 const imported=new Map()
 for(const pair of data.pages){
  if(!Array.isArray(pair)||pair.length!==2)throw Error('page')
  const [key,strokes]=pair
  if(!allowed.has(key)||imported.has(key)||!Array.isArray(strokes))throw Error('page')
  const clean=[]
  for(const {color,width,marker,points} of strokes){
   if(!/^#[0-9a-f]{6}$/i.test(color)||!Number.isFinite(width)||width<=0||width>40||
    typeof marker!=='boolean'||!Array.isArray(points)||!points.length||
    !points.every(p=>Array.isArray(p)&&p.length===2&&p.every(t=>Number.isFinite(t)&&t>=0&&t<=1)))throw Error('stroke')
   clean.push({color,width,marker,points})
  }
  if(clean.length)imported.set(key,clean)
 }
 if(!imported.size)throw Error('empty')
 return imported
}

export function draw(ctx,stroke,pageWidth){
 const {color,width,marker,points}=stroke
 const w=ctx.canvas.width,h=ctx.canvas.height
 ctx.lineCap=ctx.lineJoin='round'
 ctx.strokeStyle=color
 ctx.lineWidth=width*w/pageWidth
 ctx.globalAlpha=marker?.34:1
 ctx.beginPath()
 const [x,y]=points[0]
 ctx.moveTo(x*w,y*h)
 if(points.length===1)ctx.lineTo(x*w+.01,y*h)
 else for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0]*w,points[i][1]*h)
 ctx.stroke()
 ctx.globalAlpha=1
}

export function hit(stroke,point,w,h,pageWidth){
 const [x,y]=point,r=7+stroke.width*w/pageWidth/2
 let [a,b]=stroke.points[0]
 for(const [c,d] of stroke.points){
  const u=(c-a)*w,v=(d-b)*h,dx=(x-a)*w,dy=(y-b)*h
  const t=Math.max(0,Math.min(1,(dx*u+dy*v)/(u*u+v*v||1)))
  if((dx-u*t)**2+(dy-v*t)**2<=r*r)return true
  a=c;b=d
 }
 return false
}

import {PDFDocument,rgb,LineCapStyle} from 'pdf-lib'
// Keep the original vectors and text searchable. Draw each stroke as one
// path so translucent segments never build up darker patches at their joins.
export async function annotated(bytes,pages,ink){
 const pdf=await PDFDocument.load(bytes,{updateMetadata:false})
 pdf.setSubject('Annotated lecture notes')
 const output=pdf.getPages()
 for(const [i,id] of pages.entries()){
  const page=output[i]
  const {width:w,height:h,x,y}=page.getCropBox()
  for(const s of ink.get(id)||[]){
   const channels=s.color.slice(1).match(/../g).map(v=>parseInt(v,16)/255)
   const coords=s.points.map(([u,v])=>(u*w).toFixed(3)+' '+(v*h).toFixed(3))
   const path='M'+coords.join(' L')+(coords.length===1?' l.01 0':'')
   page.drawSvgPath(path,{x,y:y+h,borderColor:rgb(...channels),borderWidth:s.width,
    borderOpacity:s.marker?.34:1,borderLineCap:LineCapStyle.Round})
  }
 }
 return pdf.save()
}
