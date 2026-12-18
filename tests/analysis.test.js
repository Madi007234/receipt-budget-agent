import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile,mkdtemp,writeFile,mkdir,symlink,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {run} from '../src/core/registry.js'
const examples=JSON.parse(await readFile(new URL('../examples/fixtures.json',import.meta.url),'utf8'))
test('receipts aggregate current entries and flag percentage increases',()=>{
 const result=run('receipts',examples.receipts)
 assert.equal(result.metrics['Current KZT'],17300)
 assert.equal(result.metrics.Alerts,1)
 assert.match(result.findings[0].detail,/\+28\.81%/)
})
test('receipt categories can use reserved object keys without corrupting totals',()=>{
 const r=run('receipts',{entries:[{amount:23,category:'__proto__',period:'current'}]})
 assert.equal(r.metrics['Current KZT'],23)
})

test('caps mark over, at-limit, within-budget and unused categories independently',()=>{
 const r=run('receipts',examples.receipts)
 const byTitle=new Map(r.findings.map(f=>[f.title,f]))
 assert.equal(r.metrics['Over budget'],1)
 assert.equal(r.metrics.Alerts,1)
 assert.deepEqual(byTitle.get('Electricity').budget,{limitKzt:7000,remainingKzt:-600,state:'over'})
 assert.deepEqual(byTitle.get('Internet').budget,{limitKzt:5500,remainingKzt:0,state:'at limit'})
 assert.deepEqual(byTitle.get('Transport').budget,{limitKzt:5000,remainingKzt:800,state:'within'})
 assert.deepEqual(byTitle.get('Groceries').budget,{limitKzt:10000,remainingKzt:10000,state:'within'})
 assert.equal(byTitle.get('Groceries').spendKzt,0)
})

test('a zero cap is valid and a budget breach is not counted as a spending increase',()=>{
 const input={threshold:0,entries:[{category:'Coffee',period:'prior',amount:1},{category:'Coffee',period:'current',amount:1}]}
 const r=run('receipts',{...input,budgets:{Coffee:0}})
 assert.equal(r.metrics.Alerts,0)
 assert.equal(r.metrics['Over budget'],1)
 assert.equal(r.findings[0].status,'review')
 assert.equal(r.findings[0].budget.remainingKzt,-1)
 const plain=run('receipts',input)
 assert.equal(plain.findings[0].budget,undefined)
})

test('malformed caps and invalid periods are rejected with specific messages',()=>{
 for(const budgets of [[],null,{Coffee:-1},{Coffee:'2000'},{Coffee:100,' Coffee ':200}]){
  assert.throws(()=>run('receipts',{...examples.receipts,budgets}),/budget/i)
 }
 assert.throws(()=>run('receipts',{entries:[{category:'Coffee',period:'next',amount:1}]}),/current or prior/)
})

test('browser accepts optional budget JSON and leaves omitted caps undefined',async()=>{
 const {fields,decode,encode}=await import('../static/fields.js')
 const spec=fields.receipts.find(f=>f.key==='budgets')
 assert.equal(decode(spec,''),undefined)
 assert.deepEqual(decode(spec,encode(spec,{Coffee:0})),{Coffee:0})
 assert.throws(()=>decode(spec,'{'),/invalid JSON/)
})
