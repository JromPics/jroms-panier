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
