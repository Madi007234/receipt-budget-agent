import {arr,obj,str,num,round,summary} from '../core/input.js'
export function receipts(input){
 const threshold=input.threshold===undefined?20:num(input.threshold,'threshold',0,1000)
 const current=new Map(),prior=new Map()
 for(const item of arr(input.entries,'entries')){
  obj(item,'entry');const category=str(item.category,'category',100);const amount=num(item.amount,'amount');
  const m=item.period==='prior'?prior:item.period==='current'?current:null
  if(!m)str('','period (current or prior)')
  m.set(category,(m.get(category)||0)+amount)
 }
 const findings=[...current].sort((a,b)=>b[1]-a[1]).map(([category,total])=>{
  const base=prior.get(category),pct=base?round((total-base)/base*100):null
  return {title:category,detail:round(total)+' KZT'+(pct===null?' · no comparable baseline':' · '+(pct>=0?'+':'')+pct+'% vs prior'),status:pct!==null&&pct>=threshold?'review':'recorded'}
 })
 return summary('Spending by category',{'Current KZT':round([...current.values()].reduce((a,b)=>a+b,0)),Alerts:findings.filter(f=>f.status==='review').length},findings,'Amounts come from supplied entries. A spending change does not by itself prove a tariff change. OCR is not connected.')
}
