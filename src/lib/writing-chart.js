// Build a standalone SVG from student input. No markup is parsed from a field.
const number = text => {
  const s = text.trim().replace(/^−/, '-')
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(s)) return NaN
  const n = Number(s)
  if (n === 0 && /[1-9]/.test(s.split(/e/i)[0])) return NaN
  return Number.isFinite(n) ? n : NaN
}
const format = n => String(Number(n.toPrecision(14))).replace(/^-/,'−')
const invalid = (field, message) => { throw Object.assign(new Error(message), {field}) }

function read(form) {
  const field = name => form.elements.namedItem(name).value.trim()
  const kind = field('kind')
  const groups = new Map()
  let columns = 0, count = 0
  for (const [i, line] of form.elements.namedItem('rows').value.split('\n').entries()) {
    if (!line.trim()) continue
    const [label, ...cells] = line.split(/[,，\t]/).map(value => value.trim())
    const values = cells.map(number)
    const at = '第 '+(i+1)+' 行 · Row '+(i+1)+' — '
    if (!label || label.length > 32) invalid('rows', at+'請用 1–32 字的組名。Use a group name of 1–32 characters.')
    if (values.length < 1 || values.length > 2 || values.some(v => !Number.isFinite(v)))
      invalid('rows', at+'組名後填一或兩個數字。Enter one or two numbers after the group.')
    if (kind === 'paired' && values.length !== 2) invalid('rows', at+'配對須有兩個數值。Enter both values of the pair.')
    if (columns && columns !== values.length) invalid('rows', at+'各行的欄數要相同。Use the same number of columns in each row.')
    columns = values.length
    if (!groups.has(label)) groups.set(label, [])
    groups.get(label).push(values)
    if (++count > 100) invalid('rows','每次最多繪 100 行。Plot up to 100 rows at a time.')
  }
  if (!count) invalid('rows','請先填資料列。Enter your data rows first.')
  const x = field('x'), y = field('y'), first = field('first'), second = field('second')
  if (!x) invalid('x','請寫橫軸名稱。Label the horizontal axis.')
  if (!y) invalid('y','請寫縱軸名稱與單位。Label the vertical axis and include units.')
  if (columns === 2 && !first) invalid('first','請為系列一命名。Name the first series.')
  if (columns === 2 && (!second || second === first)) invalid('second','請為系列二取不同的名稱。Give the second series a distinct name.')
  if (columns === 1 && second) invalid('second','只有一列數值，請清空系列二或補資料。Clear series 2 or supply both value columns.')
  const ref = field('reference') ? number(field('reference')) : null
  if (ref !== null && !Number.isFinite(ref)) invalid('reference','參考線須填一個數字或留空。Enter one reference value or leave it blank.')
  return {kind, groups, count, columns, x, y, names:[first,second].filter(Boolean), ref}
}

function scale(values) {
  let low = Math.min(...values), high = Math.max(...values)
  if (low === high) {
    const pad = Math.abs(low) * .2 || 1
    low -= pad
    high += pad
  }
  const ideal = (high - low) / 5
  const power = 10 ** Math.floor(Math.log10(ideal))
  const step = [1,2,2.5,5,10].map(f => power*f).find(s => s >= ideal)
  const a = Math.floor(low / step), b = Math.ceil(high / step)
  if (!(step > 0 && b > a && b-a < 15 && Math.max(Math.abs(a),Math.abs(b)) < 1e12 &&
    Number.isFinite(b*step-a*step))) invalid('rows','數值範圍難以標示，請換單位或以差值作圖。Rescale the units or plot differences to keep the scale legible.')
  const ticks = Array.from({length:b-a+1},(_,i) => (a+i)*step)
  return {ticks, position:n => (b - n/step)/(b-a)}
}

function chart(data, availableWidth, referenceTitle) {
  const {groups,kind,x,y,columns,names,ref} = data
  const bars = kind === 'bars'
  const values = [...groups.values()].flat(2)
  if (bars) values.push(0)
  if (ref !== null) values.push(ref)
  const {ticks, position} = scale(values)
  const font = 'Arial, "Microsoft JhengHei", sans-serif'
  const pen = document.createElement('canvas').getContext('2d')
  pen.font = 'bold 16px '+font
  const measure = s => Math.ceil(pen.measureText(s).width)
  const left = Math.max(...ticks.map(t => measure(format(t)))) + 28
  const pitch = bars ? columns*24+12 : columns*19+8
  const bands = [...groups].map(([label,rows])=>({label,rows,width:Math.max(65,rows.length*pitch+20,measure(label)+20)}))
  const base = bands.reduce((sum,g) => sum+g.width,0)
  const key = names.map(name => ({name,width:measure(name)+55}))
  if (ref !== null) {
    const name = referenceTitle+' '+format(ref)
    key.push({name,width:measure(name)+68})
  }
  const width = Math.max(Math.min(620,availableWidth),left+base+20,measure(x)+50,left+measure(y)+30,...key.map(k=>k.width+30))
  const right = width-20
  let kx=20, ky=27
  for (const k of key) {
    if (kx+k.width > width && kx>20) {kx=20;ky+=27}
    k.x=kx
    k.y=ky
    kx+=k.width
  }
  const top=key.length?ky+64:60, bottom=top+290, height=bottom+78
  const py = n => top+position(n)*(bottom-top)
  const ink='#1f2e36', burgundy='#7a1e3a', teal='#126065'
  const element = (tag,attrs={},text) => {
    const node=document.createElementNS('http://www.w3.org/2000/svg',tag)
    for(const [k,v] of Object.entries(attrs)) node.setAttribute(k,String(v))
    if(text !== undefined) node.textContent=text
    return node
  }
  const svg=element('svg',{width,height,viewBox:[0,0,width,height].join(' '),role:'img',
    'font-family':font,'font-size':15,fill:ink})
  const add = (tag,attrs,text) => {
    const node=element(tag,attrs,text)
    svg.append(node)
    return node
  }
  const line = (x1,y1,x2,y2,stroke=ink,extra={}) => add('line',{x1,y1,x2,y2,stroke,...extra})
  const label = (x,y,text,anchor='start',extra={})=>add('text',{x,y,'text-anchor':anchor,...extra},text)
  const dot = (x,y,j) => j===0
    ? add('circle',{cx:x,cy:y,r:5.5,fill:burgundy,stroke:'white','stroke-width':1})
    : add('rect',{x:x-5,y:y-5,width:10,height:10,fill:'white',stroke:teal,'stroke-width':2.5})
  const bar = (x,y,w,h,j) => add('rect',{x:x-w/2,y,width:w,height:h,
    fill:j?'#d8efec':burgundy,stroke:j?teal:burgundy,'stroke-width':j?1.8:0})
  const dash = (x1,x2,y) => {
    line(x1,y,x2,y,'white',{'stroke-dasharray':'8 5','stroke-width':4})
    line(x1,y,x2,y,ink,{'stroke-dasharray':'8 5','stroke-width':1.8})
  }
  add('title',{},y+' / '+x)
  const description = [...groups].flatMap(([group,rows])=>rows.map(row=>[group,...row].join(', ')))
  add('desc',{},[...key.map(k=>k.name),...description].join('\n'))
  add('rect',{width,height,fill:'white'})
  key.forEach((k,j)=>{
    const reference=j===names.length
    if(reference) dash(k.x,k.x+29,k.y-5)
    else if(bars) bar(k.x+8,k.y-13,14,14,j)
    else dot(k.x+8,k.y-5,j)
    label(k.x+(reference?39:23),k.y,k.name)
  })
  label(left,top-25,y,'start',{'font-weight':'bold'})
  for (const tick of ticks) {
    const y=py(tick)
    line(left,y,right,y,tick===0 && bars ? ink : '#d6dee0')
    label(left-11,y+5,format(tick),'end')
  }
  line(left,top,left,bottom)
  if (!bars && ref!==null) dash(left,right,py(ref))
  let cursor=left
  for (const {label:group,rows,width:w} of bands) {
    const band=w*(right-left)/base
    const middle=cursor+band/2
    label(middle,bottom+30,group,'middle')
    const step=Math.min(1.4*pitch,(band-10)/rows.length)
    const offset=columns===2 ? Math.min(bars?17:15,step*.2) : 0
    rows.forEach((values,i)=>{
      const center=middle+step*(i-(rows.length-1)/2)
      if(kind==='paired') line(center-offset,py(values[0]),center+offset,py(values[1]),'#637179',{'stroke-width':1.7})
      values.forEach((value,j)=>{
        const x=center+(j?offset:-offset), y=py(value)
        const mark=bars ? value===0
          ? line(x-10,y,x+10,y,j?teal:burgundy,{'stroke-width':3})
          : bar(x,Math.min(y,py(0)),20,Math.abs(y-py(0)),j)
          : dot(x,y,j)
        mark.append(element('title',{},[group,names[j],String(value)].filter(Boolean).join(' · ')))
      })
    })
    cursor+=band
  }
  if (bars && ref!==null) dash(left,right,py(ref))
  label((left+right)/2,height-14,x,'middle',{'font-weight':'bold'})
  return svg
}

function download(name,type,body) {
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([body],{type}))
  link.download=name
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),20000)
}
for (const container of document.querySelectorAll('[data-chart]')) {
  const form=container.querySelector('form')
  const preview=container.querySelector('[data-chart-preview]')
  const status=container.querySelector('[data-chart-status]')
  const save=container.querySelector('[data-chart-save]')
  const rows=container.querySelector('[data-chart-rows]')
  const field=name=>form.elements.namedItem(name)
  const clear = () => {
    preview.hidden=true
    preview.replaceChildren()
    save.disabled=true
    rows.disabled=!field('rows').value.trim()
    status.textContent=''
    delete status.dataset.error
    form.querySelector('[aria-invalid]')?.removeAttribute('aria-invalid')
  }
  form.addEventListener('input',clear)
  form.addEventListener('submit',event=>{
    event.preventDefault()
    clear()
    try {
      const data=read(form)
      preview.append(chart(data,container.clientWidth-2,container.closest('#wr-figures')?'Reference':'參考線 / Reference'))
      preview.hidden=false
      save.disabled=false
      const rows=data.count, groups=data.groups.size
      status.textContent=rows+' 行 · '+groups+' 組 / '+rows+(rows===1?' row':' rows')+' · '+groups+(groups===1?' group':' groups')
    } catch(e) {
      if (!e.field) throw e
      status.dataset.error=''
      status.textContent=e.message
      field(e.field).setAttribute('aria-invalid','true')
      field(e.field).focus()
    }
  })
  save.addEventListener('click',()=>{
    const svg=preview.querySelector('svg')
    if(svg) download('chart.svg','image/svg+xml;charset=utf-8',new XMLSerializer().serializeToString(svg))
  })
  rows.addEventListener('click',()=>download('chart-rows.txt','text/plain;charset=utf-8',field('rows').value))
  form.querySelector('[data-chart-draw]').disabled=false
}
