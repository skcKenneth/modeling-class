// The only fields allowed into a shared task are the four row inputs
// and the five fields of the public brief. Notes, history and the paper stay separate.
const shared=['project','version','question','source','order']
const roles=['model','compute','write']
const labels={
  model:'M 建模 · Model',compute:'P 計算 · Compute',write:'W 寫作 · Write',
  summary:'摘要 · Summary',figure:'圖表 · Figure',decision:'建議 · Decision',letter:'信或附件 · Letter'
}
const places=['summary','figure','decision','letter']
const orders=['ABC','BCA','CAB','ACB','CBA','BAC']
const sample={
  project:'借用服務 · Lending',version:'v1',order:'ABC',
  question:'館方要按每百次請求的成功次數判斷服務。每天成功數不能多於請求數。\nThe library evaluates success per hundred requests. Each daily success count must not exceed requests.',
  source:'14.2 · 兩天紀錄 v1，單位為次，沒有缺值。 / Two days v1. Counts with no missing entries.'
}
const sampleMethod='兩天分別有 80、20 次請求，成功 80、8 次。先求總成功數和總請求數，再求每百次請求的成功次數。\nDays 1 and 2 received 80 and 20 requests and served 80 and 8. Sum successes and requests separately. Find successes per hundred requests.'
export function teamHandoff($,say,download,{invalidate,comparison,record,lockReply}){
  const form=$('team'),panel=$('team-sync'),field=id=>$('team-'+id)
  const read=id=>field(id).value.trim()
  const value=id=>$(id).value.trim()
  const pick=ids=>Object.fromEntries(ids.map(k=>[k,read(k)]))
  const include=()=>field('mode').checked
  const brief=()=>include()?pick(shared):null
  const valid=b=>b&&shared.every(k=>k==='order'?orders.includes(b[k]):
    typeof b[k]==='string'&&b[k].trim()&&b[k].length<=field(k).maxLength)
  const same=b=>b?include()&&shared.every(k=>read(k)===b[k]):!include()
  const checker=()=>include()&&value('role')==='peer'?read('checker'):''
  const assigned=(b,role,alias)=>b&&role==='peer'?b.order[2]===alias:alias===''
  const active=()=>comparison().current
  const tick=k=>panel.querySelector('[data-confirm="'+k+'"]')
  const clearChecks=()=>places.forEach(k=>tick(k).checked=false)
  const controls=[form,$('rerun'),panel].flatMap(root=>[...root.querySelectorAll('textarea,select,input[type="text"]')])
  let trail=[]
  const hasWork=()=>include()||trail.length>0||controls.some(el=>el.value.trim()!==el.defaultValue?.trim()&&el.tagName!=='SELECT')
  const permission=()=>!hasWork()||confirm('先另存私人備份。取代現有任務及修訂紀錄？ · Save a private backup first. Replace this task and revision log?')
  const explain=()=>{
    const b=brief()
    const [m,p,w]=read('order')
    for(const [i,who] of [m,p,w].entries()){
      const other=[p,w,m][i]
      form.querySelector('[data-responsibility="'+roles[i]+'"]').textContent=who+' 主責 → '+other+' 覆核 · Lead '+who+', check by '+other
    }
    const heading=b?[b.project,b.version,'P '+p+' → W '+w].join('　'):''
    field('checker-label').hidden=!b||value('role')!=='peer'
    if(field('checker-label').hidden)field('checker').value=''
    field('benchmark').hidden=!(b&&b.project===sample.project&&value('method')===sampleMethod&&value('unit')==='%'&&value('role')==='self'&&value('working')&&value('observed'))
    if(field('benchmark').hidden)field('benchmark').open=false
    say(field('context'),b?heading+'\n已附任務書。 · Brief included.':'單行練習，未附任務書。 · One-row exercise, no brief attached.')
    field('instructions').hidden=!b
    field('instructions').textContent=b?[heading,b.question,b.source,value('row-id'),value('method'),value('unit')+' ± '+value('tolerance')].join('\n'):''
  }
  const summary=()=>{
    const list=[]
    if(!valid(brief()))list.push('任務書 · Brief')
    if(!active())list.push('第 3 步重算 · Compare in step 3')
    else if(!comparison().ok)list.push('差距超過容差 · Resolve discrepancy')
    if(!value('action'))list.push('差異或理由 · Explanation')
    if(!read('revision'))list.push('稿件版本 · Paper version')
    roles.forEach(k=>{if(!read(k))list.push(labels[k])})
    places.forEach(k=>{if(!read(k)||!tick(k).checked)list.push(labels[k])})
    if(read('open'))list.push('其他待辦 · Open questions')
    const checked=places.filter(k=>tick(k).checked&&read(k)).length
    const declared=active()&&include()&&value('role')==='peer'&&checker()===read('order')[2]
    const status=declared?'覆核者自行聲明 · Declared reviewer '+checker():'自測或未核對，仍待同伴覆核 · Peer check pending'
    return [status,'稿件核對 · Paper checks '+checked+' / 4',list.length?'待辦 · To do\n'+list.join('　/　'):'已填各欄。請人再讀完整稿件。 · Fields filled. Have someone read the full paper.'].join('\n')
  }
  function refresh(){
    explain()
    say(field('progress'),summary())
    field('trail').textContent=trail.length?trail.join('\n\n────\n\n'):'尚未保留比較 · No comparisons kept'
  }
  function clear(){
    for(const el of controls){
      if(el.tagName==='SELECT')el.selectedIndex=0
      else el.value=el.defaultValue
    }
    field('mode').checked=false
    lockReply()
    trail=[]
    clearChecks()
    say(field('status'),'')
    say(field('kept'),'')
    invalidate()
  }
  function setBrief(data){
    field('mode').checked=!!data
    if(data)for(const key of shared)field(key).value=data[key]
  }
  function openPanel(){
    const id=location.hash.slice(1)
    if(!['wr-team','wr-team-sync','wr-open-task','wr-team-save'].includes(id))return
    const target=document.getElementById(id)
    target.closest('details').open=true
    requestAnimationFrame(()=>target.scrollIntoView({block:'start'}))
  }
  openPanel()
  window.addEventListener('hashchange',openPanel)
  field('sample').onclick=()=>{
    if(!permission())return
    clear()
    setBrief(sample)
    $('row-id').value='14.2 / two days / per 100 requests / v1'
    $('method').value=sampleMethod
    $('unit').value='%'
    $('tolerance').value='0'
    refresh()
    say(field('status'),'例題已填。請下載第 1 步的題目。 · Example ready. Save the task in step 1.')
    $('rerun').open=true
    $('issue').scrollIntoView({block:'center'})
  }
  field('reset').onclick=()=>{
    if(!permission())return
    clear()
    refresh()
    say(field('status'),'交接欄已清空，全文保留。 · Handoff cleared. Your paper is unchanged.')
  }
  for(const root of [form,panel,$('rerun')])root.addEventListener('input',e=>{
    if(e.target.type==='file')return
    say(field('status'),'')
    say(field('kept'),'')
    if(root===form){
      invalidate()
      $('role').value='self'
    }
    if(root===form||root===$('rerun')||field('revision')===e.target)clearChecks()
    if(root===panel){
      for(const k of places){
        if(e.target===field(k))tick(k).checked=false
        if(e.target===tick(k)&&!read(k)){
          tick(k).checked=false
          field(k).focus()
        }
      }
    }
    refresh()
  })
  field('retain').onclick=()=>{
    if(!active()||!value('action'))return say(field('kept'),'請先完成第 3 步及記下理由。 · Compare and explain in step 3 first.',true)
    if(trail.length>=12)return say(field('kept'),'已保留 12 次比較。請下載紀錄後開始新一輪。 · Save the 12 comparisons and start a new round.',true)
    const text=record()
    if(text!==trail.at(-1))trail.push(text)
    refresh()
    say(field('kept'),'已保留 · Comparisons kept '+trail.length+' / 12')
  }
  field('save').onclick=()=>{
    const data={
      format:'team-private/1',include:include(),trail,
      fields:Object.fromEntries(controls.map(el=>[el.id,el.value])),
      checks:places.filter(k=>tick(k).checked),compared:active()
    }
    download('private-handoff.json',JSON.stringify(data,null,2))
    say(field('status'),'私人備份含工作紀錄，不要當題檔分享。 · Keep this backup private. Share the task separately.')
  }
  field('restore').onchange=async function(){
    const file=this.files[0];this.value=''
    if(!file)return
    try{
      if(file.size>2000000)throw Error()
      const d=JSON.parse(await file.text())
      if(d.format!=='team-private/1'||typeof d.include!=='boolean'||typeof d.compared!=='boolean'||
        !Array.isArray(d.trail)||d.trail.length>12||!d.trail.every(t=>typeof t==='string'&&t.length<=15000)||
        !Array.isArray(d.checks)||!d.checks.every(k=>places.includes(k)))throw Error()
      for(const el of controls){
        const v=d.fields[el.id]
        if(typeof v!=='string'||(el.tagName==='SELECT'?![...el.options].some(o=>o.value===v):v.length>el.maxLength))throw Error()
      }
      if(!permission())return
      clear()
      for(const el of controls)el.value=d.fields[el.id]
      field('mode').checked=d.include
      lockReply()
      trail=d.trail
      if(d.compared)$('compare-row').click()
      if(active()&&comparison().ok)for(const k of d.checks)tick(k).checked=!!read(k)
      refresh()
      say(field('status'),'已還原。請核對版號，另行開啟稿件。 · Restored. Check the version and open the paper separately.')
    }catch{say(field('status'),'只接受這裏下載的私人備份。 · Choose a valid private backup from this panel.',true)}
  }
  field('log').onclick=()=>{
    const b=pick(shared)
    const lines=['交接紀錄 · Handoff log',b.project,b.version,'M / P / W    '+b.order.split('').join(' / '),b.question,b.source,'',summary(),'']
    if(trail.length)lines.push('保留的比較 · Previous comparisons',...trail,'')
    lines.push('本次 · Current',active()?record():'尚未比較 · Pending comparison','')
    lines.push('稿件版本 · Paper version    '+read('revision'))
    for(const k of [...roles,...places])lines.push((places.includes(k)?tick(k).checked?'[x] ':'[ ] ':'')+labels[k]+'    '+(read(k)||'—'))
    lines.push('待辦 · Open questions    '+(read('open')||'—'),'','私人工作紀錄，未經身分驗證。 · Private notes. Identities are unverified.')
    download('handoff-log.txt',lines.join('\n'),'text/plain')
  }
  refresh()
  return {brief,valid,same,checker,assigned,clear,permission,setBrief,refresh,clearChecks}
}
