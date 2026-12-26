// The existing junior journal owns all fields, including reload and download.
export function checkpoint(){
 const sp=id=>document.getElementById('sp-'+id)
 const entry=k=>document.querySelector('[data-jr="print-'+k+'"]')
 const original=entry('plan'),fields=['a','b','new'].map(entry)
 function reveal(move){
  sp('state').textContent='保留初稿，在另一欄修訂。 · Keep this draft. Revise separately.'
  original.readOnly=true
  sp('edit').hidden=false
  sp('begin').hidden=sp('closed').hidden=true
  sp('retry').hidden=false
  if(move)fields[0].focus()
 }
 sp('unlock').onclick=()=>{
  original.readOnly=false
  sp('edit').hidden=sp('retry').hidden=true
  sp('begin').hidden=sp('closed').hidden=false
  sp('state').textContent='重寫會更新本機紀錄，第二欄保留舊值。 · Edits replace the local draft. The second panel keeps previous entries.'
  clear()
  original.focus()
 }
 sp('begin').onclick=()=>{
  if(!original.value.trim()){sp('state').textContent='先留下你的第一個想法。 · Write your first idea.';original.focus();return}
  reveal(true)
 }
 if(original.value.trim()&&[...fields,entry('revision')].some(f=>f.value))reveal(false)
 const hints=['A 用當天 40 份訂單作分母。 · Use the 40 orders for A.','B 原先收到 60 份訂單，保留這一行。 · Keep the original 60 orders for B.','只改訂單數，交付仍是 48 份。 · Only orders changed. Keep 48 deliveries.']
 function clear(){
  sp('result').textContent=''
  for(const f of fields)f.removeAttribute('aria-invalid')
 }
 for(const f of fields)f.addEventListener('input',clear)
 sp('verify').onclick=()=>{
  clear()
  for(const [i,f] of fields.entries()){
   const v=f.value.normalize('NFKC').trim().replace(/%$/,'').trim()
   if(!/^\d+(?:\.\d+)?$/.test(v)||Number(v)!==[90,80,96][i]){
    f.setAttribute('aria-invalid','true')
    sp('result').textContent=!v?'填寫三個百分比。 · Enter all three rates.':hints[i]
    f.focus()
    return
   }
  }
  sp('result').textContent='三個比例都相符。原來按份數選 B，按比例選 A。更正後兩者都選 B。兩天的訂單不同，仍不能斷定哪台機器較快。 · The three rates match. B delivered more but A had the higher original rate. Both measures now favour B. Different workloads do not establish speed.'
 }
}
