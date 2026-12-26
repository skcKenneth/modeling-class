import {teamHandoff} from './team-handoff.js'
// Use the exact typed decimals. For example, 0.4 - 0.3 must pass a 0.1 tolerance.
function difference(...values){
  const parts=values.map(value=>{
    const [mantissa,exponent='0']=value.toLowerCase().split('e')
    const digits=BigInt(mantissa.replace('.',''))
    return {digits,places:(mantissa.split('.')[1]?.length||0)-Number(exponent)}
  })
  const scale=Math.max(0,...parts.map(p=>p.places))
  const [a,b,tolerance]=parts.map(p=>p.digits*10n**BigInt(scale-p.places))
  const delta=a>b?a-b:b-a
  const digits=String(delta).padStart(scale+1,'0')
  const text=scale?(digits.slice(0,-scale)+'.'+digits.slice(-scale)).replace(/0+$/,'').replace(/\.$/,''):digits
  return {text,ok:delta<=tolerance}
}

export function mountRerun($,say,download){
  const val=id=>$(id).value.trim()
  const number=s=>typeof s==='string'&&/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d{1,3})?$/.test(s)&&
    Number.isFinite(Number(s))&&(Number(s)!==0||!/[1-9]/.test(s.split(/e/i)[0]))
  const valid=(v,n)=>typeof v==='string'&&v.trim()&&v.length<=n
  const task=()=>({id:val('row-id'),method:val('method'),unit:val('unit'),tolerance:val('tolerance')})
  const reply=()=>({role:val('role'),working:val('working'),observed:val('observed')})
  const taskOk=t=>valid(t.id,160)&&valid(t.method,2500)&&valid(t.unit,80)&&valid(t.tolerance,48)&&number(t.tolerance)&&Number(t.tolerance)>=0
  const replyOk=r=>['self','peer'].includes(r.role)&&valid(r.working,2500)&&valid(r.observed,48)&&number(r.observed)
  const validTask=el=>{
    if(team.brief()&&!team.valid(team.brief())){
      say(el,'請先填妥上方任務書，或取消附上。 · Complete the team brief above or untick it.',true)
      return false
    }
    return taskOk(task())||(say(el,'先填題目、步驟、單位和非負容差。 · Complete the task and enter a nonnegative tolerance.',true),false)
  }
  const validReply=el=>{
    if(!validTask(el))return false
    if(!team.assigned(team.brief(),val('role'),team.checker())){
      say(el,'本題請由 W 獨立核算。若自己重做，請選自測。 · W reviews this row. Choose Self-check when practising alone.',true)
      return false
    }
    return replyOk(reply())||(say(el,'寫下計算過程及一個數值。 · Include working and a numeric result.',true),false)
  }
  const packet=isReply=>{
    const brief=team.brief()
    const format=(brief?'team-':'row-')+(isReply?'reply/1':'task/1')
    return {format,task:task(),...(brief?{brief}:{}),...(isReply?{reply:reply(),...(brief?{checker:team.checker()}:{})}:{})}
  }
  const signature=()=>JSON.stringify({...packet(true),expected:val('expected')})
  let latest='',matched=false,loadedPeer=false
  const invalidate=()=>{
    latest=''
    $('row-log').disabled=true
    for(const id of ['issue-status','task-status','reply-status','load-status','rerun-status'])say($(id),'')
  }
  const comparison=()=>({current:!!latest&&signature()===latest,ok:matched})
  const record=()=>{
    const b=team.brief()
    const identity=b?[b.project+' / '+b.version,'M / P / W    '+b.order.split('').join(' / '),b.question,b.source,'Reviewer    '+(team.checker()||'Self')]:[]
    return [...identity,task().id,task().method,'Unit  '+task().unit,'Tolerance  '+task().tolerance,reply().working,'Recomputed  '+val('observed'),'Original  '+val('expected'),$('rerun-status').textContent,'Action  '+val('action')].join('\n')
  }
  $('rerun').addEventListener('input',e=>{
    if(e.target===$('action')||e.target.type==='file')return
    if((team.brief()&&['row-id','method','unit','tolerance'].some(k=>$(k)===e.target))||
      (loadedPeer&&['working','observed','team-checker'].some(k=>$(k)===e.target))){
      $('role').value='self'
      loadedPeer=false
    }
    if(e.target===$('role'))loadedPeer=false
    invalidate()
  })
  const team=teamHandoff($,say,download,{invalidate,comparison,record,lockReply:()=>{loadedPeer=val('role')==='peer'}})
  $('task-example').onclick=()=>{
    const task={
      id:'15.1 / planetarium.csv / base / Move / sold 12 / absent 0 / v1',
      unit:'points',tolerance:'0',
      method:'售 12 張，每張 9 點，全員出席。10 席，超額者最多 1 人改期，花 6 點，其餘每人退補合共 18 點。列到場、入座、改期、退補人數，查後三項之和，再從總收入減成本求淨分。\nSell 12 tickets at 9 points each. All attend. With 10 seats, rebook one extra person at most for 6 points and compensate each remaining extra person at 18 points total. Record arrivals, seated, rebooked and compensated. Check the last three sum to arrivals. Subtract costs from revenue to find net points.'
    }
    download('planetarium-task.json',JSON.stringify({format:'row-task/1',task},null,2))
  }
  $('issue').onclick=()=>{
    if(!validTask($('issue-status')))return
    download('check-task.json',JSON.stringify(packet(false),null,2))
    say($('issue-status'),'請保留一份題目。 · Keep your own copy.')
  }
  $('reply').onclick=()=>{
    if(!validReply($('reply-status')))return
    download('check-reply.json',JSON.stringify(packet(true),null,2))
    say($('reply-status'),'回覆不含原值及修改紀錄。 · Reply excludes the original value and review notes.')
  }
  for(const isReply of [false,true]){
    $('open-'+(isReply?'reply':'task')).onchange=async function(){
      const file=this.files[0]
      this.value=''
      if(!file)return
      const status=$(isReply?'load-status':'task-status')
      try{
        if(file.size>64000)throw Error()
        const data=JSON.parse(await file.text())
        const b=data.brief
        if(b!==undefined&&!team.valid(b))throw Error()
        if(!taskOk(data.task)||data.format!==(b?'team-':'row-')+(isReply?'reply/1':'task/1'))throw Error()
        if(isReply&&(!replyOk(data.reply)||!team.assigned(b,data.reply.role,data.checker??'')))throw Error()
        if(isReply&&(!team.same(b)||Object.entries(task()).some(([k,v])=>v!==data.task[k]))){
          say(status,'請先載入完全相同版本的題目。 · Load the matching task first.',true)
          return
        }
        if(!isReply&&!team.permission())return
        if(isReply&&(val('working')||val('observed')||val('action'))&&!confirm('先另存舊紀錄。確定取代重算欄位？ · Replace existing rerun fields?'))return
        invalidate()
        if(!isReply){
          team.clear()
          team.setBrief(b)
          const t=data.task
          $('row-id').value=t.id
          for(const key of ['method','unit','tolerance'])$(key).value=t[key]
          $('expected').value=''
        }
        $('action').value=''
        $('role').value=isReply?data.reply.role:'self'
        loadedPeer=val('role')==='peer'
        $('team-checker').value=isReply?data.checker??'':''
        for(const key of ['working','observed'])$(key).value=isReply?data.reply[key]:''
        team.clearChecks()
        team.refresh()
        say(status,isReply?'已載入回覆。回看第 2 步，再核對差距。 · Review the reply in step 2 before comparing.':'已載入題目。請按第 1 步的資料重算。 · Use the inputs in step 1.')
      }catch{say(status,'檔案無效，請確認檔案類別及內容。 · Check the file type and contents.',true)}
    }
  }
  $('compare-row').onclick=()=>{
    const out=$('rerun-status')
    if(!validReply(out))return
    if(!number(val('expected')))return say(out,'請輸入可比較的原值。 · Enter a numeric original value.',true)
    const {text:delta,ok}=difference(val('observed'),val('expected'),val('tolerance'))
    latest=signature()
    matched=ok
    const role=val('role')==='self'?'自測，仍待同伴覆核 · Self-check, peer check pending':'同伴覆核（自行聲明）· Peer check (declared)'
    say(out,role+'\n絕對差 · Absolute difference = '+delta+' '+val('unit')+'\n'+(ok?'在容差內。另核對模型假設。 · Within tolerance. Check the assumptions too.':'超出容差。找出第一個不同的中間值。 · Outside tolerance. Find the first differing intermediate value.'),!ok)
    $('row-log').disabled=false
    team.refresh()
  }
  $('row-log').onclick=()=>{
    if(!latest||signature()!==latest){invalidate();return}
    if(!val('action')){$('action').focus();say($('load-status'),'請記下下一步或待核對處。 · Record an action or a pending check.',true);return}
    download('rerun-log.txt',record(),'text/plain')
  }
}
