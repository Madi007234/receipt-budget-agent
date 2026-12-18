const number=(value,field)=>{
 if(!/^[0-9]+(?:[.]\d{1,2})?$/.test(value))throw Error(field+' must be a number using a dot as the decimal separator.')
 return Number(value)
}
export function readCsv(input){
 if(typeof input!=='string'||!input.trim()||input.length>130000)throw Error('Provide a CSV file up to 130,000 characters.')
 const data=input.replace(/^\uFEFF/,'');const rows=[]
 let row=[],value='',quoted=false,closed=false
 function push(){row.push(value.trim());value='';closed=false}
 function end(){push();if(row.some(Boolean))rows.push(row);row=[];if(rows.length>301)throw Error('CSV is limited to 300 data rows.')}
 for(let i=0;i<data.length;i++){
  const c=data[i]
  if(quoted){if(c!=='"')value+=c;else if(data[i+1]==='"'){value+='"';i++}else{quoted=false;closed=true}continue}
  if(c===','){push();continue}
  if(c==='\n'||c==='\r'){if(c==='\r'&&data[i+1]==='\n')i++;end();continue}
  if(closed){if(/\s/.test(c))continue;throw Error('Unexpected characters after closing quote.')}
  if(c==='"'){if(value.trim())throw Error('Unexpected quote in CSV.');value='';quoted=true}
  else value+=c
 }
 if(quoted)throw Error('Unclosed quoted CSV field.')
 if(value||row.length||closed)end()
 if(rows.length<2)throw Error('Include a header and at least one row.')
 const [header,...entries]=rows
 const names=header.map(x=>x.toLowerCase())
 if(new Set(names).size!==names.length)throw Error('CSV headers must be unique.')
 return entries.map(r=>{if(r.length!==names.length)throw Error('All CSV rows must use the same columns.');return Object.fromEntries(names.map((n,i)=>[n,r[i]]))})
}
export function parseCsv(type,data){
 const rows=readCsv(data)
 if(type==='receipts')return rows.map(x=>{
  if(!x.category||!['current','prior'].includes(x.period))throw Error('Expected category,period,amount columns. Use current or prior for period.')
  return {category:x.category,period:x.period,amount:number(x.amount,'amount')}
 })
 if(type==='listings')return rows.map(x=>{
  if(!x.title||!x.area)throw Error('Expected title,area,price columns. photoId is optional.')
  return {title:x.title,area:x.area,price:number(x.price,'price'),photoId:x.photoid||''}
 })
 throw Error('Unsupported CSV workflow.')
}
