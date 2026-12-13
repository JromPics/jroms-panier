import test from 'node:test'
import assert from 'node:assert/strict'
import { recipes, scaledIngredients, addRecipe, searchRecipes, portionCount } from '../src/recipes.js'
import { catalog } from '../src/catalog.js'
import { defaultState, restore, addItem, mergeIngredient, toggleItem, itemKey, changeUnit, filterItems, units, setLanguagePair } from '../src/model.js'
import {t} from '../src/i18n.js'
const r=id=>recipes.find(x=>x.id===id)
const ing=(id,qty,unit='piece',done=false)=>({id,qty,unit,done})
test('90 dreisprachige Rezepte, 25 je Hauptkategorie und 15 Desserts, alle Zutaten im Katalog',()=>{
 assert.equal(recipes.length,90);assert.equal(new Set(recipes.map(x=>x.id)).size,90)
 for(const type of ['meat','vegetarian','vegan'])assert.equal(recipes.filter(x=>x.type===type).length,25)
 for(const recipe of recipes){assert.ok(recipe.fr&&recipe.de&&recipe.en&&recipe.minutes>0);assert.ok(recipe.steps.fr&&recipe.steps.de&&recipe.steps.en);assert.equal(new Set(recipe.ingredients.map(i=>i.id)).size,recipe.ingredients.length);for(const i of recipe.ingredients){assert.ok(catalog.some(p=>p.id===i.id),i.id);assert.ok(i.qty>0&&units.includes(i.unit),JSON.stringify(i))}}
})
test('Zu kaufen und Erledigt: Hinzufügen, Abhaken und wiederherstellen',()=>{
 let items=addItem([],'milk');assert.equal(filterItems(items,'open').length,1);items=toggleItem(items,itemKey(items[0]));assert.equal(filterItems(items,'open').length,0);assert.equal(filterItems(items,'done').length,1);items=toggleItem(items,itemKey(items[0]));assert.equal(filterItems(items,'open').length,1)
 assert.equal(t('open','de'),'Zu kaufen');assert.equal(t('done','de'),'Erledigt');assert.equal(t('open','fr'),'À acheter');assert.equal(t('open','en'),'To buy')
})
test('Wiederholtes Hinzufügen erhöht offenen Bedarf, erledigter Bedarf wird ersetzt',()=>{
 let a=addItem(addItem([],'milk'),'milk');assert.equal(a[0].qty,2);a=toggleItem(a,itemKey(a[0]));a=addItem(a,'milk');assert.deepEqual(a,[ing('milk',1)])
})
test('Portionen für 1, 2, 4 und 12 Personen, unveränderte Basisdaten',()=>{
 const recipe=r('bolognese');for(const n of [1,2,4,12]){assert.equal(scaledIngredients(recipe,n).find(i=>i.id==='pasta').qty,100*n);assert.equal(scaledIngredients(recipe,n).find(i=>i.id==='onion').qty,n/2)}assert.equal(recipe.ingredients[0].qty,200);assert.equal(portionCount(-5),1);assert.equal(portionCount(99),12)
})
test('Zutaten zweier Gerichte werden addiert',()=>{
 const a=addRecipe([],r('bolognese'),4);const b=addRecipe(a,r('tomato-pasta'),2);assert.equal(b.filter(i=>i.id==='pasta').length,1);assert.equal(b.find(i=>i.id==='pasta').qty,600);assert.equal(b.find(i=>i.id==='tomatosauce').qty,1200)
})
test('Vorratszutaten werden nicht hinzugefügt',()=>{const a=addRecipe([],r('bolognese'),2,['oil','onion']);assert.ok(!a.some(i=>['oil','onion'].includes(i.id)));assert.equal(a.length,4);assert.deepEqual(addRecipe([],r('bolognese'),2,r('bolognese').ingredients.map(i=>i.id)),[])})
test('Kompatible Mengen: kg/g sowie l/ml inkl. Nachkommastellen',()=>{
 assert.deepEqual(mergeIngredient([ing('pasta',.5,'kg')],ing('pasta',200,'g')),[ing('pasta',.7,'kg')]);assert.deepEqual(mergeIngredient([ing('milk',1,'l')],ing('milk',250,'ml')),[ing('milk',1.25,'l')]);assert.deepEqual(mergeIngredient([ing('pasta',.5,'kg')],ing('pasta',7.5,'g')),[ing('pasta',.5075,'kg')])
})
test('Unvereinbare Einheiten bleiben getrennt und unabhängig abhackbar',()=>{
 const a=mergeIngredient([ing('tomato',2)],ing('tomato',300,'g'));assert.equal(a.length,2);assert.equal(new Set(a.map(itemKey)).size,2);const b=toggleItem(a,itemKey(a[0]));assert.equal(b[0].done,true);assert.equal(b[1].done,false);assert.equal(changeUnit(a,itemKey(a[0]),'kg'),a)
})
test('Einheitenwechsel konvertiert Mengen innerhalb der gleichen Dimension',()=>{const a=[ing('pasta',200,'g')];assert.deepEqual(changeUnit(a,itemKey(a[0]),'kg'),[ing('pasta',.2,'kg')]);assert.deepEqual(changeUnit(a,itemKey(a[0]),'piece'),[ing('pasta',200,'piece')])})
test('Gekaufte Rezeptzutat zählt nicht zum neuen Bedarf',()=>{assert.deepEqual(mergeIngredient([ing('pasta',1,'kg',true)],ing('pasta',200,'g')),[ing('pasta',.2,'kg')])})
test('Rezeptsuche in allen Sprachen, Filter und Favoriten',()=>{for(const q of ['Linsensuppe','lentilles','lentil soup'])assert.ok(searchRecipes(q).some(x=>x.id==='lentil-soup'));assert.equal(searchRecipes('','vegan').length,25);assert.deepEqual(searchRecipes('','all',true,['dal']).map(x=>x.id),['dal']);assert.equal(searchRecipes('','meat',true,['dal']).length,0)})
test('Speichern erhält Bruchteile, Einheiten, erledigte Einträge und Favoriten',()=>{const state={...defaultState(),items:[ing('tomato',.5),ing('tomato',.5075,'kg',true)],favorites:['dal','dal'],theme:'dark'};const a=restore(JSON.parse(JSON.stringify(state)));assert.deepEqual(a.items,state.items);assert.deepEqual(a.favorites,['dal']);assert.equal(a.theme,'dark');assert.equal(restore({...state,theme:'system'}).theme,'light');assert.deepEqual(setLanguagePair(a,'en/de').favorites,['dal'])})
test('Vegane Gerichte verwenden keine eindeutig tierischen Katalogzutaten',()=>{const animal=['milk','eggs','cheese','butter','yogurt','cream','quark','mozzarella','chicken','beef','mince','salmon','tuna','ham','honey'];for(const r of recipes.filter(x=>x.type==='vegan'))assert.ok(r.ingredients.every(i=>!animal.includes(i.id)),r.id)})

test('Alle Gerichte enthalten Desserts, Dessertfilter und gemeinsame Suche/Favoriten',()=>{
 assert.equal(searchRecipes('', 'all').length,90);assert.equal(searchRecipes('', 'dessert').length,15);
 for(const q of ['Apfel-Crumble','Crumble aux pommes','Apple crumble'])assert.ok(searchRecipes(q,'all').some(r=>r.id==='dessert-crumble'));
 assert.deepEqual(searchRecipes('','all',true,['dal','dessert-crumble']).map(r=>r.id).sort(),['dal','dessert-crumble']);
 assert.deepEqual(searchRecipes('','dessert',true,['dal','dessert-crumble']).map(r=>r.id),['dessert-crumble']);
 for(const lang of ['fr','de','en'])assert.equal(t('desserts',lang),'Desserts');
});
