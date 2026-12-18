import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parseCsv} from '../src/connectors/csv.js'
import {extract} from '../src/core/extract.js'
import {mkdtemp,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
test('CSV rejects bad period, unclosed quotes, duplicate header and inconsistent row widths',()=>{
 for(const x of ['category,period,amount\nInternet,other,50','category,period,amount\n"unfinished','category,category,amount\na,b,3','category,period,amount\na,current,2,extra'])
  assert.throws(()=>parseCsv('receipts',x))
})
test('OCR adapter passes path as a literal argument with timeout, never to a shell',async()=>{
 const root=await mkdtemp(join(tmpdir(),'atlas-ocr-'))
 try{
  const file=join(root,'utility receipt.png');await writeFile(file,'fixture')
  const value=await extract(file,{runner:async(command,args,opts)=>{
   assert.equal(command,'tesseract');assert.ok(args[0].endsWith('utility receipt.png'));assert.equal(opts.timeout,25000);return {stdout:'Electricity 7600\n'}
  }})
  assert.equal(value,'Electricity 7600')
 }finally{await rm(root,{recursive:true,force:true})}
})
