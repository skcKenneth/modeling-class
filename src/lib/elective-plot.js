// Python output is untrusted. Accept only numeric coordinates and plain-text labels.
const palette = ['#7a1e3a', '#14635f', '#244f8a', '#aa530e', '#744d95', '#34753a', '#4b5666']
const strokes = ['', '8 4', '3 3', '10 3 2 3', '5 3', '12 4', '2 4']
const observers = new WeakMap()

function parse(text) {
  const series = new Map(), cells = new Map()
  let count = 0, clipped = false
  for (const line of text.split(/\r?\n/)) {
    const [kind, a, b, label = '', extra] = line.trim().split(/\s+/, 5)
    const x = Number(a), y = Number(b)
    if (extra || !Number.isFinite(x) || !Number.isFinite(y)) continue
    if (kind === 'xy') {
      if (count >= 500) {
        clipped = true
        continue
      }
      count++
      if (!series.has(label)) {
        const i = series.size
        series.set(label, {
          name: label.replace(/^dots:/, '') || 'y',
          dots: label.startsWith('dots:'),
          color: palette[i % palette.length],
          dash: strokes[i % strokes.length],
          points: [],
          show: true,
        })
      }
      series.get(label).points.push({ x, y })
    } else if (kind === 'grid' && label && Number.isFinite(Number(label))) {
      if (![x,y].every(i => Number.isInteger(i) && i >= 0 && i < 40)) {
        clipped = true
        continue
      }
      cells.set(40*y+x, { x, y, value: Number(label) })
    }
  }
  return { series: [...series.values()], cells: [...cells.values()], clipped }
}

function element(parent, tag, text, styles) {
  const node = document.createElement(tag)
  if (text != null) node.textContent = text
  if (styles) Object.assign(node.style, styles)
  parent.append(node)
  return node
}

function graphic(parent, tag, attrs, text) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value)
  if (text != null) node.textContent = text
  parent.append(node)
  return node
}

const row = {display:'flex', flexWrap:'wrap', alignItems:'center', gap:'.35rem .7rem', fontSize:'.86rem'}
const compact = (v, digits = 3) => {
  if (!v) return '0'
  if (Math.abs(v) >= 1e4 || Math.abs(v) < 1e-3) {
    return v.toExponential(digits-1).replace(/\.?0+e/, 'e').replace('e+', 'e')
  }
  return String(Number(v.toPrecision(digits)))
}

// Work in scaled coordinates so that large values of opposite sign stay finite.
function axis(values, divisions, start, end) {
  const scale = Math.max(...values.map(Math.abs)) || 1
  const min = Math.min(...values)/scale, max = Math.max(...values)/scale
  const at = v => min === max ? (start+end)/2 : start+(end-start)*((v-min)/(max-min))
  const ticks = []
  if (min === max) {
    ticks.push([at(min), compact(values[0])])
  } else {
    const raw = (max-min)/divisions
    const base = 10 ** Math.floor(Math.log10(raw)+Math.log10(scale))
    const step = [1, 2, 2.5, 5, 10].map(k => k*(base/scale)).find(s => s >= raw)
    if (step && Number.isFinite(step)) {
      const first = Math.ceil(min/step-1e-10)
      for (let n = 0; n <= divisions+1; n++) {
        const value = (first+n)*step
        if (value > max+1e-10*step) break
        const label = compact(Math.round(first+n)*step*scale, 4)
        if (Number.isFinite(Number(label)) && label !== ticks.at(-1)?.[1]) ticks.push([at(value), label])
      }
    }
    if (ticks.length < 2) {
      ticks.length = 0
      for (const value of [Math.min(...values), Math.max(...values)]) ticks.push([at(value/scale), compact(value, 4)])
    }
  }
  return { ticks, project: value => at(value/scale) }
}

function canvas(parent, width, height, title) {
  const svg = graphic(parent, 'svg', {viewBox:'0 0 '+width+' '+height, role:'img', 'aria-label':title})
  Object.assign(svg.style, {maxHeight:'none', maxWidth:width+'px', font:'12px Consolas, monospace', cursor:'crosshair'})
  return svg
}

function label(svg, x, y, value, anchor = 'middle') {
  graphic(svg, 'text', {x, y, 'text-anchor':anchor, fill:'#40515e'}, value)
}

// A native slider exposes every displayed sample to touch and keyboard users.
// Pointer coordinates are mapped back to the SVG, including after a resize.
function inspect(parent, svg, points, describe, marker, initial = 0) {
  const controls = element(parent, 'div', null, {...row, justifyContent:'center', margin:'.45rem auto'})
  const slider = element(controls, 'input')
  Object.assign(slider, {type:'range', min:0, max:points.length-1, step:1})
  slider.setAttribute('aria-label', '逐點讀數 · Inspect each sample')
  const output = element(controls, 'output', '', {fontFamily:'Consolas, monospace', lineHeight:'1.5'})
  output.setAttribute('aria-live','off')
  function choose(i) {
    const point = points[i]
    slider.value = i
    output.textContent = describe(point)
    slider.setAttribute('aria-valuetext', output.textContent)
    marker.setAttribute('transform', 'translate('+point.u+' '+point.v+')')
  }
  slider.oninput = () => choose(slider.valueAsNumber)
  function nearest(event) {
    const matrix = svg.getScreenCTM()
    if (!matrix) return
    const {x,y} = new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse())
    let best = Infinity, index = 0
    points.forEach(({u,v}, i) => {
      const distance = (u-x)**2+(v-y)**2
      if (distance < best) {
        best = distance
        index = i
      }
    })
    if (slider.valueAsNumber !== index) choose(index)
  }
  svg.onpointerdown = nearest
  svg.onpointermove = nearest
  choose(initial)
  return choose
}

function drawSeries(parent, series, width) {
  const legend = element(parent, 'div', null, {...row, justifyContent:'center'})
  const body = element(parent, 'div')
  for (const s of series) {
    const key = element(legend, series.length > 1 ? 'button' : 'span', null,
      {display:'inline-flex', alignItems:'center', gap:'.35rem', padding:'.26rem .5rem'})
    const swatch = element(key, 'span', null, {flexShrink:'0', background:s.color})
    if (s.dots) {
      Object.assign(swatch.style,{borderRadius:'50%', width:'.55rem', height:'.55rem'})
    } else {
      Object.assign(swatch.style,{width:'24px',height:'3px'})
      if (s.dash) {
        let offset = 0
        const stops = s.dash.split(' ').map((part,i) => {
          const from = offset
          offset += Number(part)
          return (i%2 ? 'transparent' : s.color)+' '+from+'px '+offset+'px'
        })
        swatch.style.background = 'repeating-linear-gradient(90deg,'+stops.join(',')+')'
      }
    }
    element(key, 'span', s.name, {minWidth:'0', overflowWrap:'anywhere'})
    if (series.length > 1) {
      key.type = 'button'
      key.title = '顯示或隱藏 · Show or hide'
      key.setAttribute('aria-pressed', s.show)
      key.style.textDecoration = s.show ? 'none' : 'line-through'
      key.onclick = () => {
        if (s.show && series.filter(item => item.show).length === 1) return
        s.show = !s.show
        key.setAttribute('aria-pressed', s.show)
        key.style.textDecoration = s.show ? 'none' : 'line-through'
        draw()
      }
    }
  }
  function draw() {
    body.replaceChildren()
    const active = series.filter(s => s.show)
    const points = active.flatMap(s => s.points)
    const height = Math.max(228, Math.min(310, Math.round(width*0.56)))
    const left = 82, top = 24, right = width-36, bottom = height-39
    const xAxis = axis(points.map(p => p.x), Math.max(2,Math.floor((right-left)/84)), left, right)
    const yAxis = axis(points.map(p => p.y), 5, bottom, top)
    const svg = canvas(body, width, height, '數據圖 · Data plot · '+active.map(s=>s.name).join(', '))
    for (const [x,tick] of xAxis.ticks) {
      graphic(svg,'path',{d:'M'+x+' '+top+'V'+bottom, stroke:tick==='0' ? '#9da9ab' : '#dedfd9'})
      label(svg,x,bottom+19,tick)
    }
    for (const [y,tick] of yAxis.ticks) {
      graphic(svg,'path',{d:'M'+left+' '+y+'H'+right, stroke:tick==='0' ? '#9da9ab' : '#dedfd9'})
      label(svg,left-9,y+4,tick,'end')
    }
    graphic(svg, 'path', {d:'M'+left+' '+top+'V'+bottom+'H'+right, stroke:'#687680',fill:'none'})
    label(svg,left,13,'y')
    label(svg,right+18,bottom+4,'x')
    for (const s of active) {
      for (const p of s.points) {
        p.u = xAxis.project(p.x)
        p.v = yAxis.project(p.y)
        p.series = s.name
      }
      if (!s.dots) graphic(svg,'polyline',{
        points:s.points.map(p=>p.u+','+p.v).join(' '), stroke:s.color, 'stroke-width':2.1,
        'stroke-linejoin':'round', 'stroke-dasharray':s.dash || 'none', fill:'none',
      })
      if (s.dots || s.points.length <= 24) {
        for (const p of s.points) graphic(svg,'circle',{cx:p.u,cy:p.v,r:3,fill:s.color})
      }
    }
    const marker = graphic(svg,'g',{'pointer-events':'none'})
    for (const [stroke,r] of [['white',7],['#222d35',5.5]]) graphic(marker,'circle',{r,fill:'none',stroke,'stroke-width':1.5})
    inspect(body,svg,points,p=>p.series+'  ('+compact(p.x,8)+', '+compact(p.y,8)+')',marker)
  }
  draw()
}

function drawGrid(parent, cells, width) {
  const cols = Math.max(...cells.map(p=>p.x))+1, rows = Math.max(...cells.map(p=>p.y))+1
  const size = Math.min((width-74)/cols, 340/rows)
  const left = 38, top = 25, bottom = top+size*rows
  const svg = canvas(parent,Math.ceil(74+cols*size),Math.ceil(bottom+33),'數值熱圖 · Heat map (i, j)')
  const values = cells.map(p=>p.value)
  const min = Math.min(...values), max = Math.max(...values)
  const scale = Math.max(Math.abs(min),Math.abs(max)) || 1
  const blocks = graphic(svg, 'g', {'shape-rendering':'crispEdges'})
  for (const p of cells) {
    const fraction = max === min ? 0.5 : (p.value/scale-min/scale)/(max/scale-min/scale)
    p.u = left+(p.x+0.5)*size
    p.v = bottom-(p.y+0.5)*size
    const fill = 'rgb('+[249-233*fraction,235-159*fraction,189-91*fraction].map(Math.round).join(',')+')'
    graphic(blocks,'rect',{x:left+p.x*size,y:bottom-(p.y+1)*size,width:size,height:size,fill})
  }
  const ticks = n => [...new Set([0,Math.floor((n-1)/2),n-1])]
  for (const i of ticks(cols)) label(svg,left+(i+0.5)*size,bottom+17,i)
  for (const j of ticks(rows)) label(svg,left-8,bottom-(j+0.5)*size+4,j,'end')
  label(svg,left+size*cols+15,bottom,'i')
  label(svg,left,15,'j')
  const marker = graphic(svg,'g',{'pointer-events':'none'})
  for (const [stroke,r] of [['white',7],['#222d35',5]]) graphic(marker,'circle',{r,fill:'none',stroke,'stroke-width':2})
  const bar = element(parent,'div',null,{
    display:'grid', gridTemplateColumns:'auto minmax(24px,140px) auto',
    alignItems:'center', justifyContent:'center', gap:'.4rem',
  })
  const low = element(bar,'button','最低 · Min '+compact(min,5))
  element(bar,'span',null,{background:max === min ? '#859b8c' : 'linear-gradient(90deg,#f9ebbd,#104c62)',height:'.7rem'})
  const high = element(bar,'button','最高 · Max '+compact(max,5))
  const choose = inspect(parent,svg,cells,p=>'i = '+p.x+', j = '+p.y+' → '+p.value,marker,values.indexOf(max))
  for (const [key, value] of [[low,min],[high,max]]) {
    key.type = 'button'
    Object.assign(key.style,{fontSize:'.8rem',padding:'.25rem .42rem'})
    key.onclick = () => choose(values.indexOf(value))
  }
}

export function plotExperiment(chart, text) {
  observers.get(chart)?.disconnect()
  chart.replaceChildren()
  chart.hidden = true
  const {series,cells,clipped} = parse(text || '')
  if (!series.length && !cells.length) return
  chart.hidden = false
  let width
  function render() {
    const next = Math.max(246, Math.min(870, chart.clientWidth))
    if (width === next) return
    width = next
    chart.replaceChildren()
    if (series.length) drawSeries(chart, series, width)
    if (cells.length) drawGrid(chart, cells, width)
    if (clipped) element(chart,'small','顯示上限為 500 個數據點及 40 × 40 網格。 · Display limit of 500 points and a 40 × 40 grid.')
  }
  render()
  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(() => { if (chart.clientWidth) render() })
    observer.observe(chart)
    observers.set(chart,observer)
  }
}
