// Descriptive comparisons. Never infer an independent sample size from these rows.
export function compare(input,expected){
  const rows=input.trim().split(/\r?\n/)
  if(!input.trim()||rows.length!==expected)throw Error('核對預期行數 · Check expected count. Read '+(input.trim()?rows.length:0))
  const groups=new Map()
  let sum=0, wins=0, losses=0
  for(const [i,line] of rows.entries()){
    const cells=line.split(',').map(v=>v.trim())
    const [group,id,a,b]=cells, value=Number(a)-Number(b)
    const where='第 '+(i+1)+' 行 · Row '+(i+1)+' — '
    if(cells.length!==4||!group||!id||![a,b].every(x=>/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(x))||!Number.isFinite(value))throw Error(where+'檢查四欄和數值 · Check four fields and numbers.')
    if(!groups.has(group))groups.set(group,{ids:new Set(),total:0})
    const entry=groups.get(group)
    if(entry.ids.has(id))throw Error(where+'重複編號 · Duplicate case.')
    entry.ids.add(id)
    entry.total+=value
    sum+=value
    if(!Number.isFinite(sum)||!Number.isFinite(entry.total))throw Error(where+'數值過大 · Overflow.')
    if(value>0)wins++
    if(value<0)losses++
  }
  const means=[...groups.values()].map(v=>v.total/v.ids.size)
  const overall=means.reduce((s,m)=>s+m/means.length,0)
  const count=rows.length
  const fmt=n=>String(Number(n.toPrecision(7)))
  return [
    '改善量 = 基準 − 新值 · Gain = baseline − candidate',
    '配對數 · Pairs '+count+'　組別 · Groups '+groups.size,
    '勝 / 和 / 負 · W / T / L　'+[wins,count-wins-losses,losses].join(' / '),
    '每行等重 · Per case　'+fmt(sum/count),
    '每組等重 · Per group　'+fmt(overall),
    ...[...groups.keys()].map((k,i)=>k+'　n = '+groups.get(k).ids.size+'　Gain = '+fmt(means[i]))
  ].join('\n')
}
