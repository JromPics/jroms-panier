import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog,categories,languageIndex} from '../src/catalog.js'
import {searchProducts,addItem,restore,defaultState,lesson,languagePairs,resolvePair,setLanguagePair,hasFrench,englishLesson} from '../src/model.js'
test('Produktdaten vollständig und IDs eindeutig',()=>{assert.equal(new Set(catalog.map(p=>p.id)).size,catalog.length);for(const p of catalog){assert.ok(p.fr&&p.de&&p.en&&p.partitive);assert.ok(categories[p.category])}})
test('Dreisprachige Suche, Akzente, Plural und Ligaturen',()=>{for(const q of ['Milch','lait','milk'])assert.ok(searchProducts(catalog,q).some(p=>p.id==='milk'));assert.ok(searchProducts(catalog,'oeufs').some(p=>p.id==='eggs'));assert.ok(searchProducts(catalog,'Äpfel').some(p=>p.id==='apple'));assert.ok(searchProducts(catalog,'pates').some(p=>p.id==='pasta'));assert.deepEqual(searchProducts(catalog,' '),[])})
test('Hinzufügen und erneutes Öffnen',()=>{const a=addItem([],'milk');assert.equal(a[0].qty,1);const b=addItem([{...a[0],done:true}],'milk');assert.equal(b[0].qty,1);assert.equal(b[0].done,false)})
test('Genau drei Sprachpaare: UI, Hauptwort und Übersetzung',()=>{
 assert.deepEqual(languagePairs,['fr/de','de/fr','en/de']);
 const milk=catalog.find(p=>p.id==='milk');
 const expected=[['le lait','die Milch','Produits laitiers et œufs',true],['die Milch','le lait','Milchprodukte & Eier',true],['milk','die Milch','Dairy & eggs',false]];
 for(const [index,pair] of languagePairs.entries()){
  const s=setLanguagePair(defaultState(),pair); const saved=restore(JSON.parse(JSON.stringify(s)));
  assert.equal(`${saved.primary}/${saved.secondary}`,pair);
  assert.deepEqual([milk[saved.primary],milk[saved.secondary],categories.dairy[languageIndex[saved.primary]],hasFrench(saved)],expected[index]);
 }
})
test('Nicht mehr erlaubte Sprachpaare werden migriert',()=>{for(const pair of ['fr/en','de/en','en/fr','en/en','invalid']){assert.deepEqual(resolvePair(pair),{primary:'fr',secondary:'de'});const [primary,secondary]=pair.split('/');assert.equal(restore({...defaultState(),primary,secondary}).primary,'fr')}})
test('Sprachwechsel verändert keine Einkäufe, Mengen oder Lernstände',()=>{const a=defaultState();a.items[0].qty=3;a.items[0].done=true;a.known=['milk'];const b=setLanguagePair(a,'en/de');assert.deepEqual(b.items,a.items);assert.deepEqual(b.known,a.known);assert.equal(a.primary,'fr')})
test('Eigene englisch-deutsche Produkte bleiben nach Neustart erhalten',()=>{const a=setLanguagePair(defaultState(),'en/de');a.custom=[{id:'custom-1',fr:'',de:'die Tasse',en:'cup',category:'home',partitive:''}];a.items=addItem(a.items,'custom-1');const b=restore(a);assert.deepEqual(b.custom,a.custom);assert.ok(b.items.some(i=>i.id==='custom-1'))})
test('Beschädigte Daten abfangen, leere Liste erhalten',()=>{assert.equal(restore(null).primary,'fr');assert.deepEqual(restore({items:[]}).items,[]);const s=restore({primary:'fr',secondary:'fr',items:[{id:'milk',qty:-3},{id:'milk',qty:5},{id:'bad'}]});assert.equal(s.secondary,'de');assert.equal(s.items.length,1);assert.equal(s.items[0].qty,1)})
test('Französische Mengenformen und Umgangssprache',()=>{const p=catalog.find(p=>p.id==='milk');assert.equal(lesson(p).standard,'Il faut que j’achète du lait.');assert.equal(lesson(p).casual,'Faut que je prenne du lait.');assert.equal(lesson({fr:'test'}),null)})

test('Limette: korrekter Lebensmittelbegriff und Beispielsätze',()=>{const p=catalog.find(p=>p.id==='lime');assert.deepEqual([p.fr,p.de,p.en],['le citron vert','die Limette','lime']);assert.equal(lesson(p).standard,'J’ai besoin d’un citron vert.');assert.equal(lesson(p).de,'Ich brauche eine Limette.');assert.equal(englishLesson(p).standard,'I need a lime.');assert.equal(englishLesson(p).de.includes('Limette'),true)})
