import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {defaultState, restore} from '../src/model.js'
import {t} from '../src/i18n.js'
const app=readFileSync(new URL('../src/App.vue',import.meta.url),'utf8')
test('Nur Einkaufs- und Rezeptnavigation, Einstellungen separat erreichbar',()=>{
 assert.ok(app.includes("[['list','🧺'],['recipes','🍴']]"))
 assert.ok(app.includes('@click="toggleSettings"'))
 assert.ok(!app.includes("tab==='learn'"))
 assert.ok(!app.includes('state.learn'))
 assert.ok(!app.includes('class="lesson"'))
 assert.ok(!app.includes('class="daily"'))
})
test('Einkaufsübersetzungen und die drei Sprachpaare bleiben erhalten',()=>{
 assert.equal(t('list','de'),'Mein Einkauf')
 assert.equal(t('list','fr'),'Mes courses')
 assert.equal(t('list','en'),'My shopping')
 assert.ok(app.includes('label(byId[i.id],state.primary)'))
 assert.ok(app.includes('label(byId[i.id],state.secondary)'))
})
test('Alte Daten bleiben kompatibel, einschließlich Favoriten und Lernarchiv',()=>{
 const s=defaultState();s.known=['apple'];s.favorites=['dessert-crumble'];s.theme='dark';s.items[0].done=true
 const restored=restore(JSON.parse(JSON.stringify(s)))
 assert.deepEqual(restored.items,s.items);assert.deepEqual(restored.known,s.known);assert.deepEqual(restored.favorites,s.favorites);assert.equal(restored.theme,'dark')
})


test('Shopping tools start collapsed and direct price actions remain in each item',()=>{
 assert.ok(app.includes("listTools=ref('none')"));assert.ok(app.includes(`v-if="listTools==='budget'" class="panel budget-card"`));assert.ok(app.includes(`v-if="listTools==='pantry'"`));assert.ok(app.includes('class="item-price compact-price" @click="selectPrice(i)"'));assert.ok(app.includes(`v-if="editingQty===itemKey(i)"`));
})
test('Shopping department cost labels exist in all supported languages',()=>{for(const lang of ['fr','de','en'])for(const k of ['remainingShort','estimatedShort','costByDepartment'])assert.notEqual(t(k,lang),k)})

test('Department picker starts closed, closes on selection and keeps active filter visible',()=>{
 assert.ok(app.includes('showDepartments=ref(false)'))
 assert.ok(app.includes('v-show="showDepartments" id="shopping-departments"'))
 assert.ok(app.includes(':aria-expanded="showDepartments"'))
 assert.ok(app.includes('function selectDepartment(id){category.value=id;showDepartments.value=false}'))
 assert.ok(app.includes('@click="selectDepartment(c.id)"'))
 assert.ok(app.includes('@click="selectDepartment(\'all\')"'))
})
