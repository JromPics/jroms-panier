import { categories } from './catalog.js'
import { filterItems, searchProducts, itemKey } from './model.js'

// Status und Textsuche bestimmen die verfügbaren Abteilungen; der gewählte
// Abteilungsfilter wirkt erst danach. So bleiben die Zähler nachvollziehbar.
export function shoppingView(items, products, status='open', category='all', query='') {
 const byId = new Map(products.map(p=>[p.id,p]))
 const matchingIds = query.trim() ? new Set(searchProducts(products,query).map(p=>p.id)) : null
 const base = filterItems(items,status).filter(i=>byId.has(i.id)&&(!matchingIds||matchingIds.has(i.id)))
 const counts = Object.fromEntries(Object.keys(categories).map(id=>[id,0]))
 for (const i of base) {const id=byId.get(i.id).category;if(Object.hasOwn(counts,id))counts[id]++}
 const options = Object.keys(categories).filter(id=>counts[id]>0||id===category).map(id=>({id,count:counts[id]}))
 return {total:base.length,options,visible:category==='all'?base:base.filter(i=>byId.get(i.id).category===category)}
}
// Massenaktionen dürfen keine unsichtbaren Artikel in anderen Abteilungen verändern.
export function setVisibleDone(items, visible, done) {
 const keys=new Set(visible.map(itemKey))
 return items.map(i=>keys.has(itemKey(i))?{...i,done}:i)
}
export function removeVisibleDone(items, visible) {
 const keys=new Set(visible.filter(i=>i.done).map(itemKey))
 return items.filter(i=>!keys.has(itemKey(i)))
}
