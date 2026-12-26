import assert from 'node:assert/strict'
import {loadPyodide} from 'pyodide'
import {calendar,solve} from '../src/lib/calendar-lab.mjs'
import {pairCode,assemblyLines,tracePairs} from '../src/lib/calendar-steps.js'

// Use the site's Python runtime to verify the actual line order as well as the output.
const py=await loadPyodide()
py.runPython(`
from contextlib import redirect_stdout
from io import StringIO
import json
import sys

def check_program(code):
    events = []
    def trace(frame, event, arg):
        if event == 'line' and frame.f_code.co_filename == 'board.py':
            events.append(frame.f_lineno)
        return trace
    program = compile(code, 'board.py', 'exec')
    out = StringIO()
    previous = sys.gettrace()
    with redirect_stdout(out):
        try:
            sys.settrace(trace)
            exec(program, {})
        finally:
            sys.settrace(previous)
    rows = [list(map(int, line.split())) for line in out.getvalue().splitlines()]
    return json.dumps([events, rows])
`)
const execute=code=>JSON.parse(py.runPython(`check_program(${JSON.stringify(code)})`))
const ab='A 2 T - 0\nB 1 T+P - 0', abc=ab+'\nC 1 T A+B 0', days='T *\nP 2 4 6'
for(const last of [3,4,5,6,7]){
 const {steps,pairs}=tracePairs(last)
 const [lines,rows]=execute(pairCode(last))
 assert.deepEqual(steps.map(s=>s.line),lines)
 assert.deepEqual(pairs,rows)
 assert.equal(rows.length,solve(calendar(last,ab,days)).count)
 assert.equal(steps.filter(s=>s.mark).length,(last-1)*3)
 if(last===4){
  assert.deepEqual(rows,[[1,4],[2,4],[3,2]])
  assert.equal(steps.map(s=>s.mark).join(''),'T✓×T✓×✓T×')
 }
 const [_,plans]=execute(pairCode(last).replace('        print(a, b)',assemblyLines))
 const reference=solve(calendar(last,abc,days))
 assert.equal(plans.length,reference.count)
 assert.equal(new Set(plans.map(String)).size,plans.length)
 for(const [a,b,c] of plans)assert.ok(c>a+1&&c>b&&c<=last)
 if(last===7){
  assert.equal(plans.length,17)
  assert.deepEqual(plans.filter(([,,c])=>c<=5),[[1,4,5],[2,4,5],[3,2,5]])
 }
}
console.log('D3–D7 Python line traces, A/B pairs and complete A/B/C schedules agree.')
