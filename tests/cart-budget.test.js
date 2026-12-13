import test from 'node:test'
import assert from 'node:assert/strict'
import { cartBudget, manualIngredient, itemCost, transferPlan } from '../src/planning.js'
import { defaultState, restore, mergeIngredient, toggleItem, itemKey } from '../src/model.js'
import { catalog } from '../src/catalog.js'
import { t } from '../src/i18n.js'
import { readFileSync } from 'node:fs'
const price={unit:'g',qty:500,amount:1.35,whole:true};
const prices={'pasta:g':price};
const pasta={id:'pasta',qty:200,unit:'g',done:false};
const milk={id:'milk',qty:1,unit:'piece',done:true};
const budget=items=>cartBudget(items,prices,30,catalog);
test('Empty active cart has no old categories, costs or missing prices',()=>{
 const s=budget([{...pasta,done:true},milk]);assert.equal(s.count,0);assert.equal(s.total,0);assert.equal(s.unknown,0);assert.equal(s.projectedRemaining,30);assert.deepEqual(s.categories,[])
});
test('Only open items count, even with completed items in other departments',()=>{
 const s=budget([pasta,milk]);assert.equal(s.count,1);assert.equal(s.total,1.35);assert.equal(s.unknown,0);assert.equal(s.projectedRemaining,28.65);assert.equal(s.categories.length,1);assert.equal(s.categories[0].id,catalog.find(p=>p.id==='pasta').category)
});
test('Toggle, reopen, delete and new purchase recalculate active budget',()=>{
 const a=[pasta,milk],b=toggleItem(a,itemKey(pasta));assert.equal(budget(b).total,0);assert.equal(budget(toggleItem(b,itemKey(pasta))).total,1.35);assert.equal(budget(a.filter(i=>i.id!=='pasta')).count,0);assert.equal(budget(mergeIngredient(b,{id:'pasta',qty:750,unit:'g'})).total,2.7)
});
test('Saved price survives empty cart, reload, language switch and new purchase',()=>{
 const saved=restore(JSON.parse(JSON.stringify({...defaultState(),items:[],prices,primary:'de',secondary:'fr'})));assert.deepEqual(saved.prices,prices);assert.equal(saved.items.length,0);const i=manualIngredient('pasta',saved.prices);assert.deepEqual(i,{id:'pasta',qty:500,unit:'g'});assert.equal(itemCost(i,saved.prices[itemKey(i)]),1.35);assert.equal(budget(mergeIngredient([],i)).total,1.35)
});
test('Price changes replace saved value and recalculate later recipe quantities',()=>{
 const updated={'pasta:g':{...price,amount:1.79}};assert.equal(cartBudget([pasta],updated,30,catalog).total,1.79);assert.equal(itemCost({id:'pasta',qty:1,unit:'kg'},updated['pasta:g']),3.58);assert.equal(cartBudget([pasta],{},30,catalog).unknown,1)
});
test('Manual add avoids guessing weight or volume when reference units conflict',()=>{
 assert.deepEqual(manualIngredient('milk',{}),{id:'milk',qty:1,unit:'piece'});assert.deepEqual(manualIngredient('milk',{'milk:ml':{unit:'l',qty:1,amount:1.19}}),{id:'milk',qty:1,unit:'l'});assert.deepEqual(manualIngredient('pasta',{'pasta:g':price,'pasta:pack':{unit:'pack',qty:1,amount:2}}),{id:'pasta',qty:1,unit:'piece'});assert.deepEqual(manualIngredient('pasta',{'pasta:g':price,'pasta:piece':{unit:'piece',qty:1,amount:2}}),{id:'pasta',qty:1,unit:'piece'})
});
test('Recipe quantities are not replaced with the remembered package size',()=>{
 const r={id:'test',ingredients:[{id:'pasta',qty:200,unit:'g'}]};const entry={id:'x',recipeId:r.id,persons:2,sent:false};const s=transferPlan({...defaultState(),items:[],plan:[entry],prices},[entry],[r]);assert.equal(s.items[0].qty,200);assert.equal(cartBudget(s.items,s.prices,30,catalog).total,1.35)
});
test('UI connects trip budget, completion action and independent price cache',()=>{
 const app=readFileSync(new URL('../src/App.vue',import.meta.url),'utf8');assert.ok(app.includes('tripBudget(state.value,products.value)'));assert.ok(app.includes('v-if="budget.count"'));assert.ok(app.includes('state.value=finishTrip(state.value,products.value)'));assert.ok(app.includes('state.value.prices[p.key]=clean'));assert.ok(app.includes('suggestedIngredient(id)'));for(const lang of ['fr','de','en'])for(const k of ['cartEmpty','cartBudget','savedPrice','priceMemoryHint','finishShopping','clearAllCompleted'])assert.notEqual(t(k,lang),k)
});
