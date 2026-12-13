import test from 'node:test'
import assert from 'node:assert/strict'
import { defaultState, restore, itemKey } from '../src/model.js'
import { catalog } from '../src/catalog.js'
import { cleanRecipe, planNeeds, transferPlan, recipeSearch, costSummary, budgetSummary, categoryCosts, itemCost, cleanPrice, monday, addDays, validDate, validPrice } from '../src/planning.js'
import { recipes } from '../src/recipes.js'
const ids=new Set(catalog.map(p=>p.id));const own=cleanRecipe({id:'own-test',fr:'Riz',de:'Reisgericht',en:'Rice dish',type:'vegan',ingredients:[{id:'rice',qty:200,unit:'g'}]},ids)
const entry=(id='a',persons=2)=>({id,recipeId:own.id,date:'2026-12-14',meal:'dinner',persons,sent:false})
test('Week dates and invalid calendar dates',()=>{assert.equal(monday('2026-12-13'),'2026-12-07');assert.equal(addDays('2026-12-31',1),'2027-01-01');assert.equal(validDate('2026-02-31'),false)})
test('Own recipe requires valid ingredient IDs and three names',()=>{assert.ok(own);assert.equal(cleanRecipe({...own,fr:''},ids),null);assert.equal(cleanRecipe({...own,ingredients:[{id:'not-a-product',qty:1,unit:'g'}]},ids),null)})
test('Weekly quantities scale and pantry converts kilograms to grams',()=>{const p=planNeeds([entry(),entry('b',4)],[own],[{id:'rice',qty:.25,unit:'kg'}]);assert.equal(p.demand[0].qty,600);assert.equal(p.used[0].qty,250);assert.equal(p.missing[0].qty,350);assert.equal(p.stock.length,0)})
test('Incompatible pantry units stay unchanged',()=>{const p=planNeeds([entry()],[own],[{id:'rice',qty:1,unit:'pack'}]);assert.equal(p.missing[0].qty,200);assert.equal(p.stock[0].qty,1)})
test('Pantry deduction optional and preview does not mutate stock',()=>{const stock=[{id:'rice',qty:500,unit:'g'}];const p=planNeeds([entry()],[own],stock);assert.equal(p.missing.length,0);assert.equal(p.stock[0].qty,300);assert.equal(stock[0].qty,500);assert.equal(planNeeds([entry()],[own],stock,false).missing[0].qty,200)})
test('Transfer marks meals and repeated transfer does not duplicate items',()=>{const s={...defaultState(),items:[],plan:[entry()],pantry:[{id:'rice',qty:50,unit:'g'}]};const first=transferPlan(s,s.plan,[own]);assert.equal(first.items[0].qty,150);assert.ok(first.plan[0].sent);const again=transferPlan(first,first.plan,[own]);assert.deepEqual(again.items,first.items);assert.deepEqual(again.pantry,first.pantry)})
test('Transfer resets already purchased quantity instead of adding it',()=>{const s={...defaultState(),items:[{id:'rice',qty:700,unit:'g',done:true}],plan:[entry()]};assert.equal(transferPlan(s,s.plan,[own]).items[0].qty,200)})
test('Estimated costs convert units and exclude unknown prices',()=>{const items=[{id:'rice',qty:500,unit:'g',done:false},{id:'rice',qty:1,unit:'pack',done:true}];const c=costSummary(items,{[itemKey(items[0])]:{unit:'kg',amount:3}});assert.deepEqual(c,{total:1.5,open:1.5,unknown:1,unknownOpen:0});assert.equal(validPrice(' '),false)})
test('Save and restore own recipes, pantry, plan, prices and budget',()=>{const s={...defaultState(),ownRecipes:[own],plan:[entry()],pantry:[{id:'rice',qty:1,unit:'kg'}],prices:{'rice:g':{unit:'kg',amount:3}},budget:40};const r=restore(JSON.parse(JSON.stringify(s)));assert.equal(r.ownRecipes.length,1);assert.deepEqual(r.plan,s.plan);assert.equal(r.pantry[0].qty,1);assert.equal(r.prices['rice:g'].amount,3);assert.equal(r.budget,40)})
test('All recipes include own and dessert; own filter is exclusive',()=>{const all=[...recipes,own];assert.equal(recipeSearch(all,'').length,91);assert.equal(recipeSearch(all,'','own').length,1);assert.equal(recipeSearch(all,'','dessert').length,15)})

test('Price for current quantity is not multiplied by grams',()=>{assert.equal(itemCost({qty:250,unit:'g'},{qty:250,unit:'g',amount:2.49}),2.49)})
test('Reference amount and kg conversions',()=>{assert.equal(itemCost({qty:250,unit:'g'},{qty:1,unit:'kg',amount:12}),3);assert.equal(itemCost({qty:250,unit:'g'},{qty:500,unit:'g',amount:4}),2)})
test('Whole packages are optional and round up',()=>{assert.equal(itemCost({qty:250,unit:'g'},{qty:500,unit:'g',amount:4,whole:true}),4);assert.equal(itemCost({qty:1.2,unit:'kg'},{qty:500,unit:'g',amount:4,whole:true}),12)})
test('Legacy prices preserve their meaning; new reference survives reload',()=>{assert.equal(itemCost({qty:250,unit:'g'},{unit:'g',amount:.4}),100);const s={...defaultState(),prices:{'rice:g':{unit:'g',qty:500,amount:2.49,whole:true}}};assert.deepEqual(restore(s).prices['rice:g'],s.prices['rice:g'])})
test('Invalid reference prices do not enter totals',()=>{assert.equal(cleanPrice({unit:'g',amount:2,qty:0}),null);assert.equal(itemCost({qty:250,unit:'g'},{unit:'piece',amount:2,qty:1}),null);assert.equal(itemCost({qty:250,unit:'g'},{unit:'g',amount:'',qty:250}),null)})

test('Budget reserves planned costs; checking off moves them to estimated spending',()=>{const items=[{id:'rice',qty:200,unit:'g',done:false}];const prices={'rice:g':{unit:'g',qty:200,amount:1.35}};let b=budgetSummary(items,prices,50);assert.equal(b.projectedRemaining,48.65);assert.equal(b.cashRemaining,50);assert.equal(b.spent,0);b=budgetSummary([{...items[0],done:true}],prices,50);assert.equal(b.projectedRemaining,48.65);assert.equal(b.cashRemaining,48.65);assert.equal(b.spent,1.35);assert.equal(b.open,0)})
test('Budget changes with edited price and handles negative balance',()=>{const items=[{id:'rice',qty:500,unit:'g',done:false}];assert.equal(budgetSummary(items,{'rice:g':{unit:'g',qty:500,amount:6}},5).projectedRemaining,-1);assert.equal(budgetSummary(items,{},5).unknown,1)})
test('Unset budget remains null and cents are stable',()=>{const items=[{id:'rice',qty:1,unit:'pack',done:true},{id:'rice',qty:200,unit:'g',done:false}];const prices={'rice:pack':{unit:'pack',amount:.1},'rice:g':{unit:'g',qty:200,amount:.2}};const b=budgetSummary(items,prices,1);assert.equal(b.spent,.1);assert.equal(b.projectedRemaining,.7);assert.equal(b.cashRemaining,.9);assert.equal(budgetSummary(items,prices,null).projectedRemaining,null)})


test('Department costs include completed, outstanding and unknown prices without double counting',()=>{
 const products=[{id:'a',category:'fruit'},{id:'b',category:'fruit'},{id:'c',category:'dairy'},{id:'d',category:'dairy'}];
 const items=[{id:'a',qty:1,unit:'piece',done:false},{id:'b',qty:1,unit:'piece',done:true},{id:'c',qty:1,unit:'piece',done:false},{id:'d',qty:1,unit:'piece',done:true}];
 const prices={'a:piece':{unit:'piece',amount:2.5},'b:piece':{unit:'piece',amount:1.75},'c:piece':{unit:'piece',amount:3.2}};
 const result=categoryCosts(items,prices,products);const fruit=result.find(c=>c.id==='fruit'),dairy=result.find(c=>c.id==='dairy');
 assert.equal(fruit.total,4.25);assert.equal(fruit.open,2.5);assert.equal(fruit.spent,1.75);assert.equal(dairy.total,3.2);assert.equal(dairy.unknown,1);assert.equal(dairy.unknownOpen,0);
 const sum=costSummary(items,prices);assert.equal(Math.round(result.reduce((n,c)=>n+c.total,0)*100),Math.round(sum.total*100));
})
test('Department costs for empty list and uncategorized products',()=>{assert.deepEqual(categoryCosts([],{},[]),[]);const rows=categoryCosts([{id:'x',qty:1,unit:'piece',done:false}],{},[]);assert.equal(rows[0].id,'other');assert.equal(rows[0].unknown,1)})
