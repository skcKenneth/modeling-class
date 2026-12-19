const root=document.querySelector('#bank')
const key='modeling:practice:1:'+root.dataset.id
const status=document.querySelector('#status')
const rows=[...root.querySelectorAll('[data-entry]')]
function snapshot(){
 return {lesson:root.dataset.id,version:1,entries:rows.map(row=>({
  id:row.dataset.entry,
  first:row.querySelector('[data-field=first]').value,
  revision:row.querySelector('[data-field=revision]').value,
  usedHint:!row.querySelector('.help span').hidden
 }))}
}
function validate(obj){
 if(obj?.version!==1||obj.lesson!==root.dataset.id||!Array.isArray(obj.entries)||
   obj.entries.length!==rows.length||obj.entries.some((e,i)=>e?.id!==rows[i].dataset.entry||
    typeof e.first!=='string'||typeof e.revision!=='string'||typeof e.usedHint!=='boolean'))
  throw Error('Invalid practice backup')
 return obj
}
function apply(obj){
 for(const [i,row] of rows.entries()){
  const d=obj.entries[i]
  row.querySelector('[data-field=first]').value=d.first
  row.querySelector('[data-field=revision]').value=d.revision
  row.querySelector('.help').open=false
  const recorded=row.querySelector('.observations')
  if(recorded)recorded.open=false
  row.querySelector('.help span').hidden=!d.usedHint
  row.querySelector('.revision').open=!!d.revision
 }
}
function save(){
 try{
  localStorage.setItem(key,JSON.stringify(snapshot()))
  status.textContent='已存於此瀏覽器 · Saved in this browser'
 }catch{status.textContent='未能儲存，請下載備份 · Unable to save. Export a backup.'}
}
try{
 const saved=localStorage.getItem(key)
 if(saved)apply(validate(JSON.parse(saved)))
}catch{status.textContent='未能讀取草稿 · Cannot load the local draft'}
root.addEventListener('input',save)
for(const row of rows)row.querySelector('.help').addEventListener('toggle',e=>{
 if(e.currentTarget.open){row.querySelector('.help span').hidden=false;save()}
})
document.querySelector('#export').onclick=()=>{
 const href=URL.createObjectURL(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}))
 const link=document.createElement('a')
 link.href=href
 link.download=root.dataset.id+'.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(href),1000)
}
document.querySelector('#restore').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 try{
  const data=validate(JSON.parse(await file.text()))
  if(confirm('以備份取代本題組的草稿？ Replace drafts for this problem?')){apply(data);save()}
 }catch{status.textContent='檔案無效或題號不符，保留現有草稿 · Invalid or mismatched backup. Drafts unchanged.'}
 finally{e.target.value=''}
}
