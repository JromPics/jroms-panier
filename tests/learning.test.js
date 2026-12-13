import test from 'node:test'
import assert from 'node:assert/strict'
import { nextWord, rate, sessionStats, DAY, intervals } from '../src/learning.js'
import { defaultState, restore, setLanguagePair } from '../src/model.js'
import { recipes, searchRecipes, scaledIngredients, addRecipe } from '../src/recipes.js'
import {catalog} from '../src/catalog.js'
const products=[{id:'milk'},{id:'apple'}], now=1000000
 test('Kenntnis: zunehmende Wiederholungsintervalle bis 60 Tage',()=>{let p={},time=now;for(const days of intervals){p=rate(p,'milk',true,time);assert.equal(p.milk.due,time+days*DAY);time=p.milk.due}assert.equal(p.milk.level,6);assert.equal(rate(p,'milk',true,time).milk.due,time+60*DAY)})
 test('Fehler setzt Lernstufe zurück und plant Wiederholung in 10 Minuten',()=>{const p=rate(rate({},'milk',true,now),'milk',false,now+DAY);assert.equal(p.milk.level,0);assert.equal(p.milk.lapses,1);assert.equal(p.milk.reviews,2);assert.equal(p.milk.due,now+DAY+600000)})
 test('Fällige Wörter vor neuen; bekannte Wörter nicht vorzeitig wiederholen',()=>{const p=rate({},'milk',false,now);assert.equal(nextWord(products,p,now).id,'apple');assert.equal(nextWord(products,p,now+600000).id,'milk');const all=rate(p,'apple',true,now);assert.equal(nextWord(products,all,now),null)})
 test('Lernstand pro Richtung, Persistenz und Wechsel',()=>{let s=defaultState();s.progress['fr/de']=rate({},'milk',true,now);s=setLanguagePair(s,'de/fr');assert.deepEqual(s.progress['de/fr'],{});s=restore(JSON.parse(JSON.stringify(s)));assert.equal(s.progress['fr/de'].milk.level,1);assert.equal(s.progress['fr/de'].milk.due,now+DAY);assert.equal(s.primary,'de')})
 test('Alte bekannte Wörter bleiben erhalten, werden nicht fälschlich als gefestigt eingestuft',()=>{const s=restore({...defaultState(),known:['milk'],progress:undefined});assert.deepEqual(s.known,['milk']);assert.deepEqual(s.progress['fr/de'],{});assert.equal(sessionStats(products,s.progress['fr/de'],now).fresh,2)})
 test('Statistik unterscheidet neue, fällige und gefestigte Wörter',()=>{let p={};for(let i=0;i<3;i++)p=rate(p,'milk',true,now);assert.deepEqual(sessionStats(products,p,now),{fresh:1,due:0,learning:0,known:1});assert.equal(sessionStats(products,p,now+7*DAY).due,1)})
 test('Desserts eigener Bereich und dreisprachige Suche; 75 Hauptgerichte',()=>{assert.equal(searchRecipes('','main').length,75);assert.equal(searchRecipes('','dessert').length,15);for(const q of ['Milchreis','riz au lait','rice pudding'])assert.ok(searchRecipes(q,'dessert').some(r=>r.id==='dessert-rice-pudding'));assert.equal(searchRecipes('Milchreis','main').length,0)})
 test('Dessertportionen und Zutaten in Einkaufsliste übernehmen',()=>{const r=recipes.find(r=>r.id==='dessert-brownies');assert.equal(scaledIngredients(r,4).find(i=>i.id==='chocolate').qty,200);assert.equal(addRecipe([],r,4,['butter']).length,4);assert.ok(r.ingredients.every(i=>catalog.some(p=>p.id===i.id)))})
