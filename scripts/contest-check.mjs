import assert from 'node:assert/strict'
import {historyRows,compareHistory,repeatCase,comparePlans} from '../src/lib/decision-lab.mjs'
const raw='period,use,A,B\n1,0,NA,NA\n2,1,0,0\n3,1,1,1\n5,1,0,1'
const r=compareHistory(raw,'any',1,1,20)
assert.deepEqual(r.counts,{A:1,B:2,both:1,any:2,sum:3})
assert.deepEqual(r.omit,[1])
assert.deepEqual(r.gaps,[5])
assert.deepEqual(r.trace,[{id:5,actual:1,full:.5,short:1,base:.2}])
assert.equal(compareHistory(raw,'A',1,1,20).models[0].next,1/3)
assert.throws(()=>historyRows(raw+'\n5,1,0,1'),/Duplicate/)
assert.throws(()=>historyRows(raw+'\n6,1,0,NA'),/Unknown/)
assert.throws(()=>compareHistory('1,1,0,0','any',1,1,20),/two eligible/)
const terms={base:10,hits:2,loss:60,times:3,extra:25,cash:40}
const c=repeatCase(terms)
assert(Math.abs(c.once-.488)<1e-10&&c.wait===5&&c.quote===15&&c.fixedOK&&!c.variableOK)
assert.equal(repeatCase({...terms,hits:3,fee:15}).diff,-9)
assert.equal(repeatCase({...terms,hits:0}).wait,null)
const boxes='A,2,60,10,10\nB,2,100,5,15'
assert.deepEqual(comparePlans(boxes,140).best,{mean:40,max:135,choices:[0,1]})
assert.deepEqual(comparePlans(boxes,130).best,{mean:46,max:100,choices:[1,0]})
assert.equal(comparePlans(boxes,49).best,null)
assert.equal(comparePlans('x,1,100,20,20',100).ties,2)
assert.throws(()=>comparePlans(boxes+'\nA,1,100,0,0',20),/unique/)
// Check the stepwise method against full enumeration, with and without a binding limit.
const split=Array.from({length:40},(_,i)=>'g'+i+',1,'+(i%2?'60,10,10':'100,5,15')).join('\n')
for(const cap of [125,500,570,780,1200,3200]){
 const slow=comparePlans('A,20,60,10,10\nB,20,100,5,15',cap)
 const fast=comparePlans(split,cap)
 assert(fast.pruned)
 for(const key of ['max','mean'])assert.equal(fast.best?.[key],slow.best?.[key])
 assert.equal(fast.minimum,slow.minimum)
}
const separate=Array.from({length:40},(_,i)=>'i'+i+',1,'+(100+i)+',0,10').join('\n')
const result=comparePlans(separate,490)
assert.equal(result.best.mean,390)
assert.deepEqual(result.best.choices,[1,...Array(39).fill(0)])
console.log('Passed: history, trigger, rolling predictions, fixed fee, repeated trials, grouped and 40 separate choices.')
