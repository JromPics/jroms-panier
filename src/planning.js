import {itemKey, factor, dimension, units, roundQty, mergeIngredient, normalize} from './model.js'
import {recipes, scaledIngredients, portionCount} from './recipes.js'
// Mengen im Vorrat bleiben nach Einheitendimension getrennt. Keine Schätzung von Stückgewichten.
export const extras=()=>({pantry:[],plan:[],ownRecipes:[],prices:{},budget:null,sessionPurchases:[],shoppingHistory:[]})
export const validQty=n=>Number.isFinite(Number(n))&&Number(n)>=.001&&Number(n)<=1000000
export function validIngredient(i,ids){return i&&ids.has(i.id)&&units.includes(i.unit)&&validQty(i.qty)}
export function cleanRecipe(r,ids){
 if(!r||typeof r.id!=='string'||!r.id.startsWith('own-')||!['meat','vegetarian','vegan','dessert'].includes(r.type)||!['fr','de','en'].every(l=>typeof r[l]==='string'&&r[l].trim())||!Array.isArray(r.ingredients)||!r.ingredients.length||!r.ingredients.every(i=>validIngredient(i,ids)))return null
 const names=Object.fromEntries(['fr','de','en'].map(l=>[l,r[l].trim().slice(0,160)]))
 const steps=Object.fromEntries(['fr','de','en'].map(l=>[l,typeof r.steps?.[l]==='string'?r.steps[l].slice(0,10000):'']))
 return {id:r.id,...names,type:r.type,emoji:{meat:'🍲',vegetarian:'🥗',vegan:'🌱',dessert:'🍰'}[r.type],minutes:Math.max(1,Math.min(1440,Math.round(Number(r.minutes)||30))),ingredients:r.ingredients.map(i=>({id:i.id,qty:Number(i.qty),unit:i.unit})),steps}
}
export function restoreExtras(raw,ids){
 const e=extras();if(!raw)return e
 e.pantry=(Array.isArray(raw.pantry)?raw.pantry:[]).filter(i=>validIngredient(i,ids)).reduce((a,i)=>mergeIngredient(a,{id:i.id,qty:Number(i.qty),unit:i.unit}),[])
 const seen=new Set();e.ownRecipes=(Array.isArray(raw.ownRecipes)?raw.ownRecipes:[]).map(r=>cleanRecipe(r,ids)).filter(r=>r&&!seen.has(r.id)&&seen.add(r.id))
 const rid=new Set([...recipes,...e.ownRecipes].map(r=>r.id));const planIds=new Set()
 e.plan=(Array.isArray(raw.plan)?raw.plan:[]).filter(p=>p&&typeof p.id==='string'&&!planIds.has(p.id)&&rid.has(p.recipeId)&&validDate(p.date)&&['breakfast','lunch','dinner','snack'].includes(p.meal)&&planIds.add(p.id)).map(p=>({id:p.id,recipeId:p.recipeId,date:p.date,meal:p.meal,persons:portionCount(p.persons),sent:!!p.sent}))
 for(const [k,v] of Object.entries(raw.prices||{})){if(v&&units.includes(v.unit)&&ids.has(k.slice(0,k.lastIndexOf(':')))&&k.endsWith(':'+dimension(v.unit))&&validPrice(v.amount)){const price=cleanPrice(v);if(price)e.prices[k]=price}}
 if(validPrice(raw.budget))e.budget=Number(raw.budget);
 e.sessionPurchases=restorePurchases(raw.sessionPurchases);
 e.shoppingHistory=(Array.isArray(raw.shoppingHistory)?raw.shoppingHistory:[]).map(restoreReceipt).filter(Boolean).slice(0,30);
 return e
}
export const validPrice=n=>n!==null&&n!==undefined&&String(n).trim()!==''&&Number.isFinite(Number(n))&&Number(n)>=0&&Number(n)<=1000000
export function localDate(d=new Date()){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
export function validDate(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T12:00:00');return !isNaN(d)&&localDate(d)===s}
export function addDays(s,n){const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return localDate(d)}
export function monday(s=localDate()){const d=new Date(s+'T12:00:00');return addDays(s,-((d.getDay()+6)%7))}
export function recipeSearch(all,query,type='all',favoriteOnly=false,favorites=[]){const terms=normalize(query).split(/\s+/).filter(Boolean);return all.filter(r=>(type==='all'||type===r.type||type==='own'&&r.id.startsWith('own-'))&&(!favoriteOnly||favorites.includes(r.id))&&terms.every(t=>normalize([r.fr,r.de,r.en].join(' ')).includes(t)))}
export function planNeeds(entries,all,pantry=[],usePantry=true){
 const byId=new Map(all.map(r=>[r.id,r]));const eligible=entries.filter(p=>!p.sent&&byId.has(p.recipeId));
 const demand=eligible.flatMap(p=>scaledIngredients(byId.get(p.recipeId),p.persons)).reduce(mergeIngredient,[])
 let stock=pantry.map(i=>({...i}));const used=[],missing=[]
 for(const i of demand){const s=usePantry?stock.find(x=>itemKey(x)===itemKey(i)):null;const take=s?Math.min(i.qty*factor(i.unit),s.qty*factor(s.unit)):0
  if(take>0){used.push({...i,qty:roundQty(take/factor(i.unit))});s.qty=roundQty(s.qty-take/factor(s.unit))}
  const rest=roundQty(i.qty-take/factor(i.unit));if(rest>0)missing.push({...i,qty:rest})
 }
 return {entries:eligible.map(p=>p.id),demand,used,missing,stock:stock.filter(i=>i.qty>0)}
}
// Ein Plan wird nur einmal übernommen. Vorräte gelten danach als verplant, nicht erneut verfügbar.
export function transferPlan(state,entries,all,usePantry=true){const n=planNeeds(entries,all,state.pantry,usePantry);const ids=new Set(n.entries);return {...state,items:n.missing.reduce(mergeIngredient,state.items),pantry:n.stock,plan:state.plan.map(p=>ids.has(p.id)?{...p,sent:true}:p)}}
// Alte Preise hatten immer die Bezugsmenge 1. Diese Bedeutung bleibt erhalten.
export function cleanPrice(p){
 if(!p||!units.includes(p.unit)||!validPrice(p.amount))return null
 const qty=p.qty===undefined?1:Number(p.qty)
 if(!validQty(qty))return null
 return {unit:p.unit,amount:Number(p.amount),qty,whole:!!p.whole}
}
export function itemCost(i,raw){
 const p=cleanPrice(raw)
 if(!p||dimension(i.unit)!==dimension(p.unit)||!Number.isFinite(i.qty)||i.qty<=0)return null
 const ratio=i.qty*factor(i.unit)/(p.qty*factor(p.unit))
 // Packungspreise optional auf ganze Gebinde aufrunden.
 const multiplier=p.whole?Math.ceil(ratio-Number.EPSILON*Math.max(1,ratio)*4):ratio
 return Math.round(multiplier*p.amount*100)/100
}
export function costSummary(items,prices){let total=0,open=0,unknown=0,unknownOpen=0;for(const i of items){const cost=itemCost(i,prices[itemKey(i)]);if(cost===null){unknown++;if(!i.done)unknownOpen++;continue}const cents=Math.round(cost*100);total+=cents;if(!i.done)open+=cents}return {total:total/100,open:open/100,unknown,unknownOpen}}

// Budget: geplante Gesamtkosten und bereits abgehakte geschätzte Ausgaben trennen.
export function budgetSummary(items,prices,limit){
 const c=costSummary(items,prices), cents=n=>Math.round(n*100);
 const spent=(cents(c.total)-cents(c.open))/100;
 const b=validPrice(limit)?Number(limit):null;
 return {...c,limit:b,spent, cashRemaining:b===null?null:(cents(b)-cents(spent))/100,projectedRemaining:b===null?null:(cents(b)-cents(c.total))/100};
}

// Kosten nach Abteilung: dieselbe Cent-Rundung wie die Gesamtübersicht.
export function categoryCosts(items,prices,products){
 const lookup=new Map(products.map(p=>[p.id,p.category]));const grouped=new Map();
 for(const i of items){const id=lookup.get(i.id)||'other';if(!grouped.has(id))grouped.set(id,[]);grouped.get(id).push(i)}
 return [...grouped].map(([id,rows])=>({id,...budgetSummary(rows,prices,null)}));
}

// Nur noch benötigte Artikel gehören zum Warenkorb-Budget. Abteilungs- und
// Suchfilter verändern die Gesamtsumme nicht. Erledigte Artikel sind separat.
export function cartBudget(items,prices,limit,products){
 const active=items.filter(i=>!i.done);
 return {count:active.length,...budgetSummary(active,prices,limit),categories:categoryCosts(active,prices,products)};
}
// Preise gehören zu einer Produkt-ID und einer Mengendimension, nicht zu
// einem einzelnen Einkauf. Bei einer eindeutigen gespeicherten Bezugsmenge
// wird diese beim manuellen Hinzufügen vorgeschlagen. Rezeptmengen bleiben exakt.
export function manualIngredient(id,prices){
 const known=Object.entries(prices||{}).filter(([k,p])=>k===itemKey({id,unit:p?.unit})&&cleanPrice(p)).map(([,p])=>cleanPrice(p));
 const preferred=known.find(p=>p.unit==='piece')||(known.length===1?known[0]:null);
 return {id,qty:preferred?.qty??1,unit:preferred?.unit??'piece'};
}

// Preisgedächtnis bleibt separat. Entfernte erledigte Artikel werden als
// Momentaufnahme archiviert, damit Preisänderungen alte Einkäufe nicht verändern.
const cents=n=>Math.round(n*100)
const fromCents=n=>n/100
function restorePurchases(rows){
 return (Array.isArray(rows)?rows:[]).filter(r=>r&&typeof r.category==='string'&&(r.cost===null||typeof r.cost==='number'&&Number.isFinite(r.cost)&&r.cost>=0)).map(r=>({category:r.category,cost:r.cost===null?null:fromCents(cents(r.cost))}));
}
function restoreReceipt(r){
 if(!r||!validDate(r.date)||!Number.isInteger(r.count)||r.count<1||!Number.isInteger(r.unknown)||r.unknown<0||r.unknown>r.count||typeof r.spent!=='number'||!Number.isFinite(r.spent)||r.spent<0)return null;
 const limit=validPrice(r.limit)?Number(r.limit):null;
 return {date:r.date,count:r.count,unknown:r.unknown,spent:r.spent,limit,remaining:limit===null?null:fromCents(cents(limit)-cents(r.spent))};
}
function purchaseRows(items,prices,products){
 const cats=new Map(products.map(p=>[p.id,p.category]));
 return items.filter(i=>i.done).map(i=>({category:cats.get(i.id)||'other',cost:itemCost(i,prices[itemKey(i)])}));
}
// Ein laufender Einkauf umfasst offene, abgehakte und bereits archivierte Artikel.
export function tripBudget(state,products){
 const b=budgetSummary(state.items,state.prices,state.budget), archived=state.sessionPurchases||[];
 const archivedSpent=archived.reduce((sum,r)=>sum+(r.cost===null?0:cents(r.cost)),0);
 const archivedUnknown=archived.filter(r=>r.cost===null).length;
 const spent=fromCents(cents(b.spent)+archivedSpent),total=fromCents(cents(b.total)+archivedSpent);
 const categories=categoryCosts(state.items,state.prices,products);
 for(const row of archived){let c=categories.find(x=>x.id===row.category);if(!c){c={id:row.category,total:0,open:0,unknown:0,unknownOpen:0,spent:0};categories.push(c)}if(row.cost===null)c.unknown++;else{c.total=fromCents(cents(c.total)+cents(row.cost));c.spent=fromCents(cents(c.spent)+cents(row.cost))}}
 return {...b,count:state.items.length+archived.length,spent,total,unknown:b.unknown+archivedUnknown,unknownSpent:b.unknown-b.unknownOpen+archivedUnknown,cashRemaining:b.limit===null?null:fromCents(cents(b.limit)-cents(spent)),projectedRemaining:b.limit===null?null:fromCents(cents(b.limit)-cents(total)),categories};
}
export function archiveCompleted(state,keys,products){
 const removed=state.items.filter(i=>i.done&&keys.has(itemKey(i)));
 return {...state,items:state.items.filter(i=>!i.done||!keys.has(itemKey(i))),sessionPurchases:[...(state.sessionPurchases||[]),...purchaseRows(removed,state.prices,products)]};
}
// Wird ein bereits gekauftes Produkt erneut hinzugefügt, bleibt der alte Kauf erhalten.
export function preserveReplacedPurchases(previous,next,products){
 const reopened=new Set(next.items.filter(i=>!i.done).map(itemKey));
 return {...next,sessionPurchases:[...(previous.sessionPurchases||[]),...purchaseRows(previous.items.filter(i=>reopened.has(itemKey(i))),previous.prices,products)]};
}
export function finishTrip(state,products,date=localDate()){
 if(state.items.some(i=>!i.done))return state;
 const b=tripBudget(state,products);if(!b.count)return state;
 const receipt={date,count:b.count,unknown:b.unknown,spent:b.spent,limit:b.limit,remaining:b.cashRemaining};
 return {...state,items:[],sessionPurchases:[],shoppingHistory:[receipt,...(state.shoppingHistory||[])].slice(0,30)};
}
