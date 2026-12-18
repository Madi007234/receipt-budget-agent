import {arr,obj,str,num,round,summary,InputError} from '../core/input.js'
export function receipts(input){
 const threshold=input.threshold===undefined?20:num(input.threshold,'threshold',0,1000)
 const current=new Map(),prior=new Map(),caps=new Map()
 for(const item of arr(input.entries,'entries')){
  obj(item,'entry');const category=str(item.category,'category',100);const amount=num(item.amount,'amount')
  const m=item.period==='prior'?prior:item.period==='current'?current:null
  if(!m)throw new InputError('period must be current or prior.')
  m.set(category,(m.get(category)||0)+amount)
 }
 if(input.budgets!==undefined){
  const budgets=obj(input.budgets,'budgets')
  if(Object.keys(budgets).length>100)throw new InputError('Provide budgets for at most 100 categories.')
  for(const [name,amount] of Object.entries(budgets)){
   const category=str(name,'budget category',100)
   if(caps.has(category))throw new InputError('Duplicate budget category: '+category)
   caps.set(category,num(amount,'budget for '+category))
  }
 }
 const categories=new Set([...current.keys(),...caps.keys()])
 const findings=[...categories].sort((a,b)=>(current.get(b)||0)-(current.get(a)||0)).map(category=>{
  const total=round(current.get(category)||0),base=round(prior.get(category)||0)
  const pct=base?round((total-base)/base*100):null
  const changeAlert=pct!==null&&pct>0&&pct>=threshold
  const cap=caps.get(category)
  const remaining=cap===undefined?undefined:round(cap-total)
  const budget=cap===undefined?undefined:{limitKzt:cap,remainingKzt:remaining,state:remaining<0?'over':remaining===0?'at limit':'within'}
  const formatChange=pct===null?' · no comparable baseline':' · '+(pct>=0?'+':'')+pct+'% vs prior'
  const formatBudget=!budget?'':' · cap '+cap+' KZT · '+(remaining<0?Math.abs(remaining)+' KZT over budget':remaining+' KZT remaining')
  return {title:category,detail:total+' KZT'+formatChange+formatBudget,status:changeAlert||budget?.state==='over'?'review':'recorded',spendKzt:total,changePct:pct,changeAlert,...(budget?{budget}:{})}
 })
 const metrics={'Current KZT':round([...current.values()].reduce((a,b)=>a+b,0)),Alerts:findings.filter(f=>f.changeAlert).length}
 if(caps.size){metrics['Categories capped']=caps.size;metrics['Over budget']=findings.filter(f=>f.budget?.state==='over').length}
 return summary('Spending by category',metrics,findings,'Amounts come from supplied entries. A spending change does not by itself prove a tariff change. Budget caps apply to current-period totals, and unlisted categories have no cap.')
}
