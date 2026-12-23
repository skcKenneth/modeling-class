// Run from the repository root. --source-only lets editors check lessons before recompiling the packs.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync as read} from 'node:fs'
import {PDFDocument} from 'pdf-lib'
import {base,url,link} from '../../src/lib/course.mjs'
import {available,unitPath} from '../../src/lib/foundation.mjs'
import {
  units,contexts,chapterList,tracks,papers,connections,templates,packLink,unitLink,fromCore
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
  for(const [key,content] of Object.entries({...u,context:contexts[u.id]})){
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
  assert.equal(chapterList.length,12)
  for(const ch of chapterList){
    pair(ch.title,ch.code+' title')
    assert.equal(ch.units.length,4,ch.code)
  }
  assert.deepEqual(chapterList.flatMap(ch=>ch.units.map(u=>u.id)),ids)
  for(const u of units){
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
  return {units:units.length,chapters:chapterList.length,core:connections.length,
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
  const items=ch.units.map(u=>({...u,context:contexts[u.id]}))
  const chapter=ch.title
  const selected=items.map(u=>u.id)
  const relevant=papers.filter(p=>p.units.some(id=>selected.includes(id)))
  const manifest=JSON.parse(get('writing/packs/'+ch.code+'.json'))
  assert.equal(manifest.chapter,ch.code)
  assert.deepEqual(manifest.units,selected)
  assert.equal(manifest.sha256,hash(JSON.stringify({items,chapter,papers:relevant})),'Recompile writing pack '+ch.code)
  for(const kind of ['beamer','notes','source']){
    const href=packLink(ch.code,kind)
    anchor(home,href,'writing directory')
    const bytes=asset(href)
    if(kind==='source')continue
    const pages=(await PDFDocument.load(bytes)).getPageCount()
    assert.equal(pages,manifest[kind],href)
    assert.equal(pages,kind==='beamer'?56:12,href)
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
  counts.templates=files.length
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
      lessons.set(u.id,html)
      anchor(home,route,'writing directory')
      assert(home.includes('id="unit-'+u.id+'"'),u.id+' directory entry')
      assert(html.includes('data-unit="'+u.id+'"'),u.id+' wrong writing studio')
      for(const id of ['practice','wr-project','wr-export','wr-import','wr-handoff']){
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
