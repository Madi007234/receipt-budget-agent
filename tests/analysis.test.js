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
