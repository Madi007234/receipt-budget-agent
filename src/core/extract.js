import {execFile} from 'node:child_process'
import {stat,realpath} from 'node:fs/promises'
import {extname} from 'node:path'
import {promisify} from 'node:util'
const exec=promisify(execFile)
export async function extract(file,{runner=exec}={}){
 const resolved=await realpath(file),properties=await stat(resolved)
 if(!properties.isFile()||properties.size>12*1024*1024)throw Error('Choose a file no larger than 12 MiB.')
 const ext=extname(resolved).toLowerCase(),pdf=ext==='.pdf'
 if(!pdf&&!['.jpg','.jpeg','.png','.tif','.tiff','.webp'].includes(ext))throw Error('Use PDF, PNG, JPEG, TIFF or WebP.')
 const program=pdf?'pdftotext':'tesseract'
 const args=pdf?['-f','1','-l','20','-layout',resolved,'-']:[resolved,'stdout','--psm','6']
 try{
  const {stdout}=await runner(program,args,{timeout:25000,maxBuffer:512*1024,windowsHide:true})
  if(!stdout.trim())throw Error('No text was extracted. A scanned PDF may need image OCR.')
  return stdout.trim()
 }catch(e){if(e.code==='ENOENT')throw Error('Install '+program+' and make it available on PATH.');throw Error('Text extraction did not finish: '+(e.message?.startsWith('No text')?e.message:'check the file and try a smaller document.'))}
}
