import assert from 'node:assert/strict'
import {allTracks,tracks,lessonID,chapterStart,connections} from '../src/lib/electives.mjs'
import {link,byId,url} from '../src/lib/course.mjs'
import projects from '../src/data/electives/projects.mjs'
import {library} from '../src/data/electives/readings.mjs'
import {flushing} from '../src/lib/flushing.mjs'

export function checkElectives(get,pair) {
  const labs=new Set(), refs=new Set(), catalog=[]
  for(const dest of ['index.html','core/index.html','core/unit/15.3/index.html']){
    const page=get(dest)
    assert(page.includes('href="'+url('advanced/')+'"'),dest+' advanced directory')
  }
  const directory=get('advanced/index.html')
  assert(directory.includes(url('cases/flushing/')),'advanced common case')
  for(const t of allTracks){
    assert(directory.includes('href="'+url(t.route)+'"'),t.key)
    assert(get(t.route+'index.html').includes('href="'+url('advanced/')+'"'),t.key+' return')
  }
  for(const [id,targets] of Object.entries(connections)){
    const body=get('core/unit/'+id+'/index.html')
    assert(directory.includes(url('core/unit/'+id+'/')),'missing foundation return '+id)
    for(const k of targets)assert(byId[k]&&body.includes('href="'+link(k)+'"'),id+' → '+k)
  }
  for(const t of tracks){
    const {key,chapters,route}=t
    const page=get(route+'index.html')
    assert.equal(t.goals.length,3)
    for(const goal of t.goals)pair(goal,key+' goal')
    assert.equal(chapters.length,13,key)
    assert.equal(projects[key].length,3,key)
    for(const proj of projects[key]){
      for(const field of ['title','question','baseline','test','evidence'])pair(proj[field],key+' '+field)
      assert(proj.chapters.length&&proj.chapters.every(n=>chapters[n]))
    }
    for(const [n,ch] of chapters.entries()){
      assert.equal(ch.lessons.length,3)
      pair(ch.title,key);pair(ch.prep,key)
      assert.equal(t.needs[n].every(j=>Number(j)<n&&byId[chapterStart(key,j)]),true,key+' prerequisite '+n)
      assert(ch.refs.length&&ch.code.startsWith('p = ')&&/\bassert\b/.test(ch.code),key+' '+n)
      labs.add(ch.code)
      for(const r of ch.refs){
        assert(library[r.key]&&r.page>0&&r.pdf>r.page)
        refs.add(r.key)
      }
      for(const [slot] of ch.lessons.entries()){
        const id=lessonID(key,n,slot+1),lesson=byId[id],body=get(lesson.route+'index.html')
        assert.equal(lesson.group,key)
        assert(page.includes('href="'+link(id)+'"')&&body.includes('data-id="'+id+'"'),id)
        assert(!body.includes('Rao 4e')&&body.includes('id="reading"'),id+' wrong source')
        assert(lesson.related.every(k=>byId[k]),id+' related')
        for(const r of ch.refs)assert(body.includes('PDF '+r.pdf),id+' '+r.key)
      }
    }
    catalog.push({key,path:url(route),lessons:39,experiments:13,projects:3})
  }
  assert.equal(refs.size,8)
  assert.equal(labs.size,52)
  const flushingPage=get('cases/flushing/index.html')
  for(const id of ['ode-06-1','ds-04-1','nm-03-1','pde-11-1','12.3'])assert(flushingPage.includes(link(id)))
  for(const [h,target,first] of [[1,.093675506048,22],[.5,.097981629247,22],[.25,.100103539852,23],[.125,.101156774211,23]]){
    const sample=flushing(2.2,h)
    assert(Math.abs(sample.reference.b-.1022048784983)<1e-12)
    assert(sample.reference.mean<.1&&!sample.reference.pass)
    assert(Math.abs(sample.estimate.b-target)<1e-11)
    const sweep=Array.from({length:51},(_,i)=>flushing(i/10,h))
    assert.equal(sweep.findIndex(s=>s.reference.pass),23)
    assert.equal(sweep.findIndex(s=>s.estimate.pass),first)
    for(const r of sweep)assert(Math.abs(r.balance)<1e-11&&r.euler.every(([,x,y])=>Math.min(x,y)>=0))
  }
  return {tracks:catalog,lessons:156,experiments:labs.size,projects:12,books:refs.size}
}

// Check observable outputs against independent values, not just a successful Python exit.
export function checkExperiment(l,lines) {
  const id=l.id
  assert(lines.join('\n').length<48000,id+' output exceeds the browser limit')
  const rows=lines.map(s=>s.trim().split(/\s+/)),points=rows.filter(a=>a[0]==='xy')
  for(const [k,x,y,z] of rows.filter(a=>a[0]==='xy'||a[0]==='grid')){
    assert(Number.isFinite(+x)&&Number.isFinite(+y)&&(k!=='grid'||Number.isFinite(+z)),id+' non-finite plot')
  }
  if(id==='ode-02-3'){
    const curve=points.filter(a=>a[3]==='exact')
    assert.equal(curve.length,16)
    for(const [,x,y] of curve)assert(Math.abs(+y-2*Math.exp(-x/5))<1e-10)
    assert.equal(Number(curve.find(a=>+a[2]<=.2)[1]),12)
  }
  if(id==='ds-01-3'){
    for(const start of [0,40,90]){
      const curve=points.filter(a=>a[3]==='start'+start)
      assert.equal(curve.length,151)
      assert(Math.abs(+curve[10][2]-(50+(start-50)*.8**10))<1e-8)
    }
  }
  if(id==='nm-02-3'){
    for(const name of ['line','spline','poly']){
      const row=points.find(a=>a[3]===name&&Math.abs(+a[1])<1e-10)
      assert(row&&Math.abs(+row[2]-1)<1e-9,name)
    }
  }
  if(id==='pde-01-3'){
    for(const n of [2,16]){
      const ys=points.filter(a=>a[3]==='N'+n).map(a=>+a[2])
      assert.equal(ys.length,n)
      assert(Math.abs(ys.reduce((a,b)=>a+b,0)-n)<1e-9&&Math.min(...ys)>=0)
    }
  }
  if(id==='nm-03-3'){
    const bisect=rows.find(a=>a[0]==='bisect:'),newton=rows.find(a=>a[0]==='Newton:')
    assert.equal(+bisect.at(-3),29)
    assert.deepEqual(newton.slice(-5,-2).map(Number),[5,4,4])
    assert.equal(newton.at(-1),'True')
  }
  if(id==='pde-12-3'){
    const rate=name=>+rows.find(a=>a[0]===name&&a[1]==='continuum,').at(-1)
    assert(rate('base')>0&&rate('short')<0&&Math.abs(rate('base')-rate('small_dt'))<.001)
  }
}
