// Run from the site root after scripts/runtime.mjs has prepared public/engine.
// These are synthetic inputs, never student records.
import assert from 'node:assert/strict'
import {resolve,sep} from 'node:path'
import {loadPyodide} from '../public/engine/pyodide.mjs'
import {route} from '../src/lib/inquiry.mjs'
import {explainPython,loopCheck,ribbonCopy} from '../src/lib/python-feedback.mjs'

const py=await loadPyodide({indexURL:resolve('public/engine')+sep})
const run=async(source,after='',unit='')=>{
 const ns=py.toPy({__name__:'__main__'}),out=[]
 py.setStdout({batched:s=>out.push(s)})
 try{
  const result=await py.runPythonAsync(source+'\n'+after+'\n',{globals:ns})
  result?.destroy?.()
  return {out:out.join('\n')}
 }catch(e){
  return {error:explainPython(e,source,{unit})}
 }finally{ns.destroy()}
}
const tasks=route.filter(t=>t.id.startsWith('P'))
assert.equal(tasks.length,7)
for(const t of tasks){
 const example=await run(t.code)
 assert(!example.error&&example.out,t.id+' worked example')
 const failed=await run(t.starter,t.tests,t.id)
 assert.match(failed.error,/[\u4e00-\u9fff].* · [A-Za-z]/,t.id+' starter feedback')
}
const p1=tasks[0],p4=tasks[3]
assert.match((await run(p1.starter,loopCheck,'P1')).error,/# loop =/)
const one=p1.starter.replace('# loop =','loop = 2 * math.pi * radius + join')
assert.match((await run(one,loopCheck)).out,/13\.56637/)
assert.match((await run(one.replace('+ join',''),loopCheck)).error,/one join/)
const rings=one+'\ncount = math.floor(ribbon / loop)\nleft = ribbon - count * loop\nprint(count, left)'
assert.match((await run(rings,p1.tests)).out,/3 11\.30088/)
assert.match((await run(ribbonCopy(rings),p1.tests)).out,/1 6\.43362/)
assert.match(rings,/ribbon = 52/)
assert.equal(ribbonCopy(rings+'\nribbon = 52'),null)
assert.equal(ribbonCopy('ribbon = 520'),null)
assert.match((await run(ribbonCopy(rings.replace('ribbon / loop','52 / loop')),p1.tests)).error,/whole rings/)
const parse=String.raw`def means(text):
    result = []
    for line in text.splitlines()[1:]:
        label, n, field = line.split(",")
        values = field.split()
        if len(values) != int(n) or "NA" in values:
            continue
        result.append(sum(map(float, values))/len(values))
    return result
print(means("id,n,values\nB,3,1 3"))`
assert.equal((await run(parse,p4.tests)).out,'[]')
const ignoresCount=parse.replace('len(values) != int(n) or ','')
assert.equal((await run(ignoresCount)).out,'[2.0]')
assert.match((await run(ignoresCount,p4.tests)).error,/B declares three/)
assert.match((await run(parse.replace('!=','<'),p4.tests)).error,/extra value/)
// Check that a valid implementation also satisfies every test, and that
// common errors trigger the relevant correction rather than a generic hint.
const cases=[
 ['P2',`def choose(a,b,tolerance):
    if abs(a-b) <= tolerance:
        return "tie"
    return "A" if a < b else "B"`, '<=', '<', /gap equals/],
 ['P3',`def corner(n):
    total = 0
    for i in range(n):
        for j in range(n):
            if (i+.5)/n < .5 and (j+.5)/n < .5:
                total += 1
    return total/(n*n)`, '< .5', '<= .5', /boundary/],
 ['P5',`def streak(scores,limit):
    best = current = 0
    for score in scores:
        current = current + 1 if score >= limit else 0
        best = max(best,current)
    return best`, 'return best', 'return current', /comes first/],
 ['P6',`def windows(s,k):
    return [s[:i] + "?"*k + s[i+k:] for i in range(len(s)-k+1)]`, 'k+1', 'k', /three starts/],
 ['P7',`def report(groups):
    wins = ties = losses = 0
    means = []
    for group in groups:
        gains = [old-new for old,new in group]
        means.append(sum(gains)/len(gains))
        for gain in gains:
            wins += gain > 0
            ties += gain == 0
            losses += gain < 0
    assert wins + ties + losses == sum(map(len, groups))
    return [wins,ties,losses,sum(means)/len(groups)]`, 'old-new', 'new-old', /Group means/]
]
for(const [unit,source,from,to,hint] of cases){
 const {tests}=tasks.find(t=>t.id===unit)
 assert.equal((await run(source,tests,unit)).error,undefined,unit+' valid solution')
 assert.match((await run(source.replaceAll(from,to),tests,unit)).error,hint,unit+' common mistake')
}
const mistakes=[
 ['total=1\nprint(total/0)',/Line 2[\s\S]*denominator/],
 ['if True:\nprint(1)',/Indent after a colon/],
 ['if True\n    print(1)',/end if/i],
 ['print(int("NA"))',/header/],
 ['print([3][1])',/indices/],
 ['print(1+"2")',/value and its type/]
]
for(const [program,re] of mistakes)assert.match((await run(program)).error,re,program)
// Pyodide can keep the Node process alive after the assertions complete.
process.stdout.write('P1–P7 examples, starter hints, valid solutions and specific mistakes, P1 transfer, P4 malformed rows, six common errors passed.\n',()=>process.exit(0))
