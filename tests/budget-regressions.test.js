import {test, before, after} from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {execFileSync} from 'node:child_process'
import {mkdtemp, writeFile, rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {run} from '../src/core/registry.js'
import {makeServer} from '../src/server.js'

const entry = (category, period, amount) => ({category, period, amount})
const project = fileURLToPath(new URL('../', import.meta.url))
const evaluate = input => run('receipts', input)
const customInput = {
 threshold: 15,
 entries: [entry('Связь', 'prior', 1000), entry('Связь', 'current', 900), entry('Связь', 'current', 250)],
 budgets: {'Связь': 1100, 'Транспорт': 3000}
}

test('cap arithmetic uses only current-period expenses and sums split payments', () => {
 const result = evaluate({entries: [
  entry('Utilities', 'prior', 999), entry('Utilities', 'current', 24.15), entry('Utilities', 'current', 75.85)
 ], budgets: {Utilities: 101.01}})
 assert.equal(result.metrics['Current KZT'], 100)
 assert.equal(result.findings[0].spendKzt, 100)
 assert.deepEqual(result.findings[0].budget, {limitKzt: 101.01, remainingKzt: 1.01, state:'within'})
})

test('an increase at the threshold is counted even when within budget', () => {
 const result = evaluate({threshold:20,entries:[entry('Coffee','prior',100),entry('Coffee','current',120)],budgets:{Coffee:150}})
 assert.equal(result.metrics.Alerts, 1)
 assert.equal(result.metrics['Over budget'], 0)
 assert.equal(result.findings[0].changePct, 20)
 assert.equal(result.findings[0].status, 'review')
})

test('a zero prior total has no percentage baseline but can exceed budget', () => {
 const result = evaluate({entries:[entry('Internet','prior',0),entry('Internet','current',12)],budgets:{Internet:10}})
 assert.equal(result.findings[0].changePct, null)
 assert.equal(result.metrics.Alerts, 0)
 assert.equal(result.metrics['Over budget'], 1)
 assert.match(result.findings[0].detail, /no comparable baseline/)
})

test('category caps match trimmed labels without merging different case', () => {
 const result = evaluate({entries:[entry(' Coffee ','current',5),entry('coffee','current',4)],budgets:{' Coffee ':10}})
 const findings = new Map(result.findings.map(f => [f.title,f]))
 assert.equal(findings.get('Coffee').budget.remainingKzt, 5)
 assert.equal(findings.get('coffee').budget, undefined)
 assert.equal(result.metrics['Categories capped'], 1)
})

test('CLI reads a custom file with spaces and produces localized cap results', async () => {
 const dir = await mkdtemp(join(tmpdir(), 'receipt-test-'))
 try {
  const inputFile = join(dir, 'my expense input.json')
  await writeFile(inputFile, JSON.stringify(customInput))
  const output = JSON.parse(execFileSync(process.execPath, ['src/cli.js', inputFile], {cwd: project,encoding: 'utf8'}))
  assert.deepEqual(output, evaluate(customInput))
  assert.equal(output.findings[0].title, 'Связь')
  assert.equal(output.findings[0].budget.remainingKzt, -50)
 } finally { await rm(dir,{recursive:true,force:true}) }
})

let server, url
before(async () => {
 server = makeServer({model:''}).listen(0, '127.0.0.1')
 await once(server,'listening')
 url = 'http://127.0.0.1:'+server.address().port+'/api/run/receipts'
})
after(() => new Promise((resolve,reject) => server.close(error => error ? reject(error) : resolve())))
const post = input => fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input})})

test('HTTP API includes both alert reasons without double counting', async () => {
 const response = await post(customInput)
 assert.equal(response.status, 200)
 const report = await response.json()
 assert.equal(report.metrics.Alerts, 1)
 assert.equal(report.metrics['Over budget'], 1)
 assert.equal(report.findings.filter(f=>f.status==='review').length,1)
 assert.deepEqual(report, evaluate(customInput))
})

test('HTTP API explains invalid cap values and accepts the next valid request', async () => {
 const bad = await post({...customInput,budgets:{'Связь':-1}})
 assert.equal(bad.status, 400)
 assert.match((await bad.json()).error, /budget for Связь/)
 const good = await post({...customInput,budgets:{}})
 assert.equal(good.status, 200)
 assert.equal((await good.json()).findings[0].budget, undefined)
})
