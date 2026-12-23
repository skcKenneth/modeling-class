// Run from the repository root. --source-only lets editors check lessons before recompiling the packs.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync as read} from 'node:fs'
import {PDFDocument} from 'pdf-lib'
import {base,url,link} from '../../src/lib/course.mjs'
import {available,unitPath} from '../../src/lib/foundation.mjs'
import {
  units,contexts,chapterList,tracks,papers,connections,templates,packLink,unitLink,fromCore,steps,models,exhibits,paperLink,dataset,samplePdf,soloLink,soloBook,outlines
} from '../../src/lib/writing.mjs'

const ids = ['C','R'].flatMap(t=>Array.from({length:24},(_,i)=>t+String(i+1).padStart(2,'0')))
const hash = data=>createHash('sha256').update(data).digest('hex')
const getFile = path=>read('dist/'+path,'utf8')
const page = (get,route)=>get(route.slice(base.length)+'index.html').replaceAll('&amp;','&')
const anchor = (html,href,id)=>assert(html.includes('href="'+href+'"'),id+' missing link to '+href)
const requireText = (text,re,label)=>assert(typeof text==='string' && re.test(text),label)
function validateRefs(list,label){
  assert(Array.isArray(list) && list.length && list.every(id=>ids.includes(id)),label+' invalid writing unit')
  assert.equal(new Set(list).size,list.length,label+' duplicate writing unit')
}

function checkLessonText(html,u){
  const text=html.replace(/<[^>]+>/g,' ').replaceAll('&lt;','<').replaceAll('&gt;','>')
    .replaceAll('&quot;','"').replaceAll('&#39;',"'").replace(/\s+/g,' ')
  const {gap,correct,...learn}=steps[u.id]
  assert(html.includes('data-key="'+correct+'"'),u.id+' incorrect answer key')
  assert(!text.includes(gap),u.id+' teacher note in student lesson')
  for(const [key,content] of Object.entries({...u,context:contexts[u.id],...learn})){
    for(const s of [content].flat(2)){
      assert(text.includes(s.replace(/\s+/g,' ')),u.id+' incomplete or stale '+key+' text')
    }
  }
}

// Verify the official award record is linked for each selected paper. No external network requests.
function checkReadings(pair) {
  const teams = new Set()
  const articles = new Set()
  for(const p of papers){
    requireText(p.label,/\d{4}/,'Reading needs a bibliographic label')
    requireText(p.where,/\d/,p.label+' missing reading location')
    pair(p.title,p.label+' title')
    pair(p.guide,p.label+' guide')
    validateRefs(p.units,p.label)
    requireText(p.href,/^https:\/\//,p.label+' missing paper link')
    for(const href of [p.href,p.doi,p.preprint].filter(Boolean)) assert.equal(new URL(href).protocol,'https:',p.label)
    const contest = /^(IMMC|HiMCM|MCM|ICM) (\d{4}).*· (\d+)$/.exec(p.label)
    if(contest){
      const [,name,year,team] = contest
      const record = new URL(p.award)
      const host = name==='IMMC'?'immchallenge.org':'contest.comap.com'
      assert.equal(record.protocol,'https:',p.label)
      assert.equal(record.hostname.replace(/^www\./,''),host,p.label+' award site')
      assert(record.pathname.includes(year) && /results/i.test(record.pathname),p.label+' award year')
      teams.add(team)
    }else{
      assert.match(p.doi||p.href,/^https:\/\/doi\.org\/10\.\d+\//,p.label+' DOI')
      articles.add(p.doi||p.href)
    }
  }
  for(const team of ['2023001','14632','2318300','2052','2025006','2025017'])assert(teams.has(team),'Missing Outstanding team '+team)
  assert(articles.size>=3,'Missing research readings')
  assert.equal(teams.size+articles.size,papers.length,'Duplicate reading')
  return teams.size
}

function checkSource(){
  let pairs=0
  function pair(v,label) {
    assert(Array.isArray(v) && v.length===2,label)
    requireText(v[0],/\p{Script=Han}/u,label+' missing Chinese')
    requireText(v[1],/[a-zA-Z]/,label+' missing English')
    pairs++
  }
  assert.deepEqual(units.map(u=>u.id),ids)
  assert.deepEqual(Object.keys(contexts).sort(),ids)
  assert.deepEqual(Object.keys(steps).sort(),ids)
  for(const [id,e] of Object.entries(exhibits)){
    assert(ids.includes(id))
    pair(e.title,id+' exhibit')
    assert(e.rows.length>1&&e.rows.every(row=>row.length===e.rows[0].length),id+' malformed table')
  }
  for(const {key} of tracks){
    const paper=models[key]
    pair(paper.brief,key+' example brief')
    assert.deepEqual([...new Set(paper.sections.flatMap(s=>s.units))].sort(),ids.filter(id=>id[0]===key))
    for(const part of paper.sections){
      validateRefs(part.units,part.heading)
      requireText(part.text,/[a-zA-Z]/,part.heading)
      pair(part.note,part.heading)
    }
  }
  assert.equal(chapterList.length,12)
  for(const ch of chapterList){
    pair(ch.checkpoint.title,ch.code+' checkpoint')
    pair(ch.checkpoint.test,ch.code+' review')
    pair(ch.title,ch.code+' title')
    assert.equal(ch.units.length,4,ch.code)
  }
  assert.deepEqual(chapterList.flatMap(ch=>ch.units.map(u=>u.id)),ids)
  for(const u of units){
    const step=steps[u.id]
    for(const k of ['start','quiz','explain','coach','build'])pair(step[k],u.id+' '+k)
    requireText(step.gap,/\p{Script=Han}/u,u.id+' learner review')
    requireText(step.projectFrame,/\[…\]/,u.id+' project frame')
    requireText(step.frame,/\[…\]/,u.id+' sentence frame')
    assert([0,1].includes(step.correct)&&step.options.length===2,u.id+' quiz')
    step.options.forEach(p=>pair(p,u.id+' choice'))
    for(const i of [0,1])assert.notEqual(step.options[0][i],step.options[1][i])
    pair(contexts[u.id],u.id+' audience')
    for(const k of ['title','aim','read','focus','why','task','hint'])pair(u[k],u.id+' '+k)
    for(const k of ['ideas','checks']){
      assert(Array.isArray(u[k]) && u[k].length===3,u.id+' '+k)
      u[k].forEach((p,i)=>pair(p,u.id+' '+k+' '+(i+1)))
    }
    for(const k of ['before','after','model'])requireText(u[k],/[a-zA-Z]/,u.id+' '+k)
    assert.notEqual(u.before.trim(),u.after.trim(),u.id+' unchanged revision')
  }
  assert.equal(connections.length,58)
  assert.deepEqual(connections.map(c=>c.id).sort(),available.map(c=>c.id).sort())
  for(const c of connections){
    pair(c.bridge,c.id+' bridge')
    validateRefs(c.units,c.id)
  }
  assert.equal(connections.find(c=>c.id==='9.5').units[0],'C15')
  const teams = checkReadings(pair)
  return {units:units.length,quizzes:Object.keys(steps).length,exhibits:Object.keys(exhibits).length,chapters:chapterList.length,core:connections.length,
    bridges:connections.flatMap(c=>c.units).length,readings:papers.length,teams,pairs}
}

// A copied file must be current as well as reachable. DOCX and Overleaf packages both use ZIP.
function asset(href){
  assert(href.startsWith(url('writing/')),href)
  const path=href.slice(base.length)
  const bytes=read('dist/'+path)
  assert.equal(hash(bytes),hash(read('public/'+path)),'Stale build of '+path)
  const header=href.endsWith('.pdf')?'%PDF-':'PK\x03\x04'
  assert(bytes.length>1000 && bytes.toString('ascii',0,header.length)===header,'Invalid download '+path)
  return bytes
}

async function checkPack(get,ch,home){
  const items=ch.units.map(u=>({...u,context:contexts[u.id],step:steps[u.id],exhibit:exhibits[u.id]??null}))
  const chapter=ch.title
  const selected=items.map(u=>u.id)
  const relevant=papers.filter(p=>p.units.some(id=>selected.includes(id)))
  const manifest=JSON.parse(get('writing/packs/'+ch.code+'.json'))
  assert.equal(manifest.chapter,ch.code)
  assert.deepEqual(manifest.units,selected)
  assert.equal(manifest.sha256,hash(JSON.stringify({items,chapter,papers:relevant,checkpoint:ch.checkpoint})),'Recompile writing pack '+ch.code)
  for(const kind of ['beamer','notes','source']){
    const href=packLink(ch.code,kind)
    anchor(home,href,'writing directory')
    const bytes=asset(href)
    if(kind==='source')continue
    const pages=(await PDFDocument.load(bytes)).getPageCount()
    assert.equal(pages,manifest[kind],href)
    assert.equal(pages,kind==='beamer'?80:20,href)
  }
  return manifest
}

export async function checkWriting({get=getFile,sourceOnly=false}={}){
  const counts=checkSource()
  if(sourceOnly)return counts
  const home=page(get,url('writing/'))
  const guide=url('writing/course-guide.pdf')
  anchor(home,guide,'course guide')
  counts.guidePages=(await PDFDocument.load(asset(guide))).getPageCount()
  assert(counts.guidePages>0,'Empty course guide')
  for(const [unit,project] of [['R01','extend'],['R01','new'],['R17','results']])anchor(home,unitLink(unit)+'?case='+project,'research entry')
  for(const route of ['','library/','core/'])anchor(page(get,url(route)),url('writing/'),route||'home')
  for(let i=1;i<=5;i++)anchor(home,link('writing-0'+i),'writing directory')
  for(const p of papers){
    for(const href of [p.href,p.award,p.doi,p.preprint].filter(Boolean))anchor(home,href,p.label)
  }
  const files=tracks.flatMap(t=>templates(t.slug).map(f=>f.href))
  assert.equal(new Set(files).size,6)
  for(const href of files){anchor(home,href,'writing directory');asset(href)}
  counts.examples={}
  for(const {key} of tracks){
    const route=paperLink(key)
    const html=page(get,route)
    anchor(home,route,key)
    anchor(home,route+'#portfolio',key)
    anchor(html,dataset(key),key)
    const path=dataset(key).slice(base.length)
    assert.equal(hash(read('dist/'+path)),hash(read('public/'+path)))
    anchor(html,samplePdf(key),key)
    counts.examples[key]=(await PDFDocument.load(asset(samplePdf(key)))).getPageCount()
    for(const [index,part] of models[key].sections.entries()){
      assert(html.includes('id="part-'+(index+1)+'"')&&html.includes(part.heading),part.heading)
      part.units.forEach(id=>anchor(html,unitLink(id),part.heading))
    }
  }
  counts.templates=files.length
  for(const path of ['competition.pdf','research.pdf','papers.zip']){
    const download=url('writing/trial/'+path)
    anchor(home,download,path)
    const bytes=asset(download)
    if(path.endsWith('.pdf'))assert((await PDFDocument.load(bytes)).getPageCount()>1)
  }
  const sheets=url('writing/project-notes.pdf')
  anchor(home,sheets,'project sheets')
  assert.equal((await PDFDocument.load(asset(sheets))).getPageCount(),48)
  const workbook=url('writing/solo-workbook.pdf')
  anchor(home,workbook,'independent workbook')
  counts.independentPages=(await PDFDocument.load(asset(workbook))).getPageCount()
  assert.equal(counts.independentPages,50)
  const search=JSON.parse(get('writing/data/course-index.json'))
  assert.deepEqual(search.map(x=>x.id),ids)
  const worksheet=get('writing/data/attendance-worksheet.csv').trim().split(/\r?\n/).slice(1).map(l=>l.split(','))
  assert.equal(worksheet.length,24)
  assert.equal(new Set(worksheet.map(r=>r.slice(0,3).join('-'))).size,24)
  assert(worksheet.every(r=>r.length===12&&[3,4,5,6,7,9,11].every(i=>r[i]==='')))
  for(const {key} of tracks){
    anchor(home,soloBook(key),'independent directory')
    const book=page(get,soloBook(key))
    assert(book.includes('id="portfolio"')&&!book.includes('id="part-1"'))
    assert.deepEqual(outlines[key].flatMap(([,items])=>items.split(' ')).sort(),ids.filter(id=>id[0]===key))
    for(const id of ids.filter(id=>id[0]===key))anchor(book,soloLink(id),key+' practice')
  }
  counts.slides=counts.notes=0
  const lessons=new Map()
  for(const ch of chapterList){
    const manifest=await checkPack(get,ch,home)
    counts.slides+=manifest.beamer
    counts.notes+=manifest.notes
    for(const [i,u] of ch.units.entries()){
      const route=unitLink(u.id)
      const html=page(get,route)
      checkLessonText(html,u)
      anchor(html,soloLink(u.id),u.id)
      const practice=page(get,soloLink(u.id))
      const i0=ids.indexOf(u.id)
      anchor(practice,sheets+'#page='+(i0+1),u.id)
      assert(practice.includes('id="wr-notebook"')&&practice.includes('data-save="note"'))
      if(u.id[0]==='C')assert(practice.includes('data-project="other"')&&practice.includes('id="wr-other-frame"'))
      anchor(practice,workbook+'#page='+(i0+2+Number(i0>=24)),u.id)
      anchor(practice,soloBook(u.id[0])+'#portfolio',u.id)
      assert(!/data-key=|id="wr-(?:compare|project|explain)"|\/writing\/(?:paper|packs)\//.test(practice),u.id+' answer leak')
      for(const name of ['draft','revision','choice','edit'])assert(practice.includes('data-save="'+name+'"'),u.id+' '+name)
      assert.deepEqual(search[i0].text,[...u.task,...steps[u.id].build])
      assert.equal(search[i0].url,soloLink(u.id))
      lessons.set(u.id,html)
      anchor(home,route,'writing directory')
      assert(home.includes('id="unit-'+u.id+'"'),u.id+' directory entry')
      assert(html.includes('data-unit="'+u.id+'"'),u.id+' wrong writing studio')
      const key=u.id[0]
      anchor(html,paperLink(key)+'#part-'+(1+models[key].sections.findIndex(s=>s.units.includes(u.id))),u.id)
      anchor(html,paperLink(key)+'#portfolio',u.id)
      for(const id of ['wr-explain','wr-frame','wr-starter','wr-project-checks','practice','wr-project','wr-export','wr-import','wr-handoff']){
        assert(html.includes('id="'+id+'"'),u.id+' missing '+id)
      }
      for(const p of papers.filter(p=>p.units.includes(u.id)))anchor(html,p.href,u.id)
      for(const f of templates(ch.track.slug))anchor(html,f.href,u.id)
      for(const kind of ['notes','beamer','source']){
        const fragment=kind==='source'?'':'#page='+(1+i*manifest[kind]/4)
        anchor(html,packLink(ch.code,kind)+fragment,u.id)
      }
    }
  }
  assert(lessons.get('C15').includes('data-primary="9.5"'),'C15 should open the 9.5 exercise by default')
  for(const c of connections){
    const html=page(get,unitPath(c.id))
    assert(html.includes('id="writing"'),c.id+' missing writing bridge')
    for(const id of c.units){
      anchor(html,fromCore(id,c.id),c.id)
      const lesson=lessons.get(id)
      anchor(lesson,unitPath(c.id)+'#writing',id)
      assert(lesson.includes('value="'+c.id+'"'),id+' missing case '+c.id)
    }
  }
  return counts
}

if(import.meta.main){
  const sourceOnly=process.argv.includes('--source-only')
  console.log(sourceOnly?'Writing source checks passed':'Writing release checks passed',await checkWriting({sourceOnly}))
}
