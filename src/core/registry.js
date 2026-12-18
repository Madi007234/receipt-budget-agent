import {InputError,obj} from './input.js'
import {receipts} from '../agents/receipts.js'
const rows=[
 ['receipts','Receipt Analyst','Daily life','Compare categorized expenses against a previous period.','▥',receipts]
]
export const agents=rows.map(([id,name,category,description,icon])=>({id,name,category,description,icon}))
export function run(id,input){
 if(id!==agents[0].id)throw new InputError('Unknown workflow.')
 return receipts(obj(input))
}
