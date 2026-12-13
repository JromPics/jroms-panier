import { catalog, categories } from './catalog.js'
import { extras, restoreExtras } from './planning.js'
import { restoreProgress } from './learning.js'
export const languages = ['fr','de','en']
// Nur diese drei Kombinationen sind erlaubt. Die Reihenfolge bestimmt die UI-Sprache.
export const languagePairs = Object.freeze(['fr/de','de/fr','en/de'])
export function resolvePair(value) {
 const [primary,secondary] = (languagePairs.includes(value) ? value : 'fr/de').split('/')
 return {primary,secondary}
}
export function setLanguagePair(state, value) {
 return {...state,...resolvePair(value)}
}
// Für französische Beispielsätze ist Deutsch in beiden FR-Sprachpaaren die Erklärungssprache.
export const hasFrench = state => state.primary==='fr'||state.secondary==='fr'

export const normalize = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/œ/g,'oe').replace(/ß/g,'ss').replace(/[’']/g,' ').trim()
export function searchProducts(products, query) {
 const terms = normalize(query).split(/\s+/).filter(Boolean)
 return terms.length ? products.filter(p => {const text=normalize([p.fr,p.de,p.en,p.partitive,p.aliases].join(' ')); return terms.every(t=>text.includes(t))}) : []
}
// Mengen derselben Dimension zusammenführen, nie Stück mit Gramm vermischen.
export const units = ['piece','g','kg','ml','l','pack','clove','slice']
export const dimension = unit => ({kg:'g',l:'ml'}[unit]||unit)
export const factor = unit => ['kg','l'].includes(unit)?1000:1
export const itemKey = i => `${i.id}:${dimension(i.unit)}`
export const roundQty = n => Math.round(n*1000000)/1000000
export function mergeIngredient(items, ingredient) {
 const key=itemKey(ingredient), existing=items.find(i=>itemKey(i)===key)
 if(!existing)return [...items,{...ingredient,done:false}]
 // Bereits gekaufte Mengen sind nicht Teil des neuen Einkaufsbedarfs.
 const qty=roundQty((existing.done?0:existing.qty)+ingredient.qty*factor(ingredient.unit)/factor(existing.unit))
 return items.map(i=>itemKey(i)===key?{...i,qty,done:false}:i)
}
export function addItem(items,id) {return mergeIngredient(items,{id,qty:1,unit:'piece'})}
export function toggleItem(items,key){return items.map(i=>itemKey(i)===key?{...i,done:!i.done}:i)}
export function changeUnit(items,key,unit){
 const old=items.find(i=>itemKey(i)===key)
 if(!old||!units.includes(unit))return items
 const same=dimension(old.unit)===dimension(unit)
 const next={...old,unit,qty:same?roundQty(old.qty*factor(old.unit)/factor(unit)):old.qty}
 if(items.some(i=>itemKey(i)!==key&&itemKey(i)===itemKey(next)))return items
 return items.map(i=>itemKey(i)===key?next:i)
}
export const filterItems=(items,status)=>items.filter(i=>status==='all'||(status==='done'?i.done:!i.done))
export function defaultState(){return {primary:'fr',secondary:'de',learn:true,theme:'light',items:['apple','milk','eggs','baguette','pasta'].map(id=>({id,qty:1,unit:'piece',done:false})),custom:[],known:[],progress:{'fr/de':{},'de/fr':{},'en/de':{}},favorites:[],...extras()}}
export function restore(raw){
 const d=defaultState(); if(!raw||typeof raw!=='object')return d
 const custom=Array.isArray(raw.custom)?raw.custom.filter(p=>p&&typeof p.id==='string'&&p.id.startsWith('custom-')&&typeof p.fr==='string'&&typeof p.de==='string'&&typeof p.en==='string'&&[p.fr,p.de,p.en].some(v=>v.trim())&&typeof p.category==='string').map(p=>({...p,category:Object.hasOwn(categories,p.category)?p.category:'other'})):[]
 const ids=new Set([...catalog,...custom].map(p=>p.id)); const seen=new Set()
 const items=Array.isArray(raw.items)?raw.items.filter(i=>i&&ids.has(i.id)).map(i=>({id:i.id,qty:Number.isFinite(Number(i.qty))&&Number(i.qty)>0?Math.max(.000001,Math.min(1000000000,roundQty(Number(i.qty)))):1,unit:units.includes(i.unit)?i.unit:'piece',done:!!i.done})).filter(i=>!seen.has(itemKey(i))&&seen.add(itemKey(i))):d.items
 const {primary,secondary}=resolvePair(`${raw.primary}/${raw.secondary}`)
 return {...restoreExtras(raw,ids),primary,secondary,items,custom,progress:restoreProgress(raw.progress,ids),known:Array.isArray(raw.known)?[...new Set(raw.known.filter(id=>ids.has(id)))]:[],learn:typeof raw.learn==='boolean'?raw.learn:true,theme:raw.theme==='dark'?'dark':'light',favorites:Array.isArray(raw.favorites)?[...new Set(raw.favorites.filter(v=>typeof v==='string'))]:[]}
}
// Standard- und Alltagssatz haben dieselbe Kernaussage; bewusst keine erfundenen Übersetzungen für eigene Produkte.
const examples = {
 lime: ['J’ai besoin d’un citron vert.','Il me faut un citron vert.','Ich brauche eine Limette.','I need a lime.'],
 apple: ['Je vais acheter des pommes.','Je vais prendre des pommes.','Ich werde Äpfel kaufen / mitnehmen.','I’m going to buy / pick up some apples.'],
 milk: ['Il faut que j’achète du lait.','Faut que je prenne du lait.','Ich muss noch Milch kaufen / holen.','I need to buy / pick up some milk.'],
 eggs: ['Il ne reste plus d’œufs.','Y a plus d’œufs.','Es sind keine Eier mehr da.','There are no eggs left.'],
 baguette: ['Je voudrais une baguette, s’il vous plaît.','Je vais prendre une baguette, s’il vous plaît.','Ich hätte gern ein Baguette, bitte.','I’d like a baguette, please.'],
 pasta: ['On pourrait manger des pâtes ce soir.','On se fait des pâtes ce soir ?','Wie wäre es heute Abend mit Nudeln?','How about pasta tonight?'],
 strawberry: ['Ces fraises ont l’air délicieuses.','Elles ont l’air trop bonnes, ces fraises !','Diese Erdbeeren sehen richtig lecker aus!','Those strawberries look really good!'],
 avocado: ['Est-ce que cet avocat est mûr ?','Il est mûr, cet avocat ?','Ist diese Avocado reif?','Is this avocado ripe?'],
 coffee: ['Il ne reste presque plus de café.','Y a presque plus de café.','Es ist kaum noch Kaffee da.','There’s hardly any coffee left.'],
 bread: ['Peux-tu acheter du pain ?','Tu peux prendre du pain ?','Kannst du Brot kaufen / mitbringen?','Can you pick up some bread?'],
 tomato: ['J’ai besoin de tomates pour la salade.','Il me faut des tomates pour la salade.','Ich brauche Tomaten für den Salat.','I need tomatoes for the salad.'],
 potato: ['Nous avons oublié les pommes de terre.','On a oublié les patates.','Wir haben die Kartoffeln vergessen.','We forgot the potatoes.'],
 water: ['Est-ce que tu veux de l’eau ?','Tu veux de l’eau ?','Möchtest du Wasser?','Do you want some water?'],
 cheese: ['Je vais acheter du fromage.','Je vais prendre du fromage.','Ich werde Käse kaufen / mitnehmen.','I’m going to buy / pick up some cheese.'],
 detergent: ['Je dois acheter de la lessive.','Faut que je pense à prendre de la lessive.','Ich muss daran denken, Waschmittel zu holen.','I need to remember to get laundry detergent.']
}
// Mengenformen für die Beispielsätze: bewusst keine Wort-für-Wort-Automatik
// bei unregelmäßigen Pluralen oder nicht zählbaren Lebensmitteln.
const plurals = {
 apple:['Äpfel','apples'], banana:['Bananen','bananas'], tomato:['Tomaten','tomatoes'],
 strawberry:['Erdbeeren','strawberries'], raspberry:['Himbeeren','raspberries'], blueberry:['Heidelbeeren','blueberries'],
 orange:['Orangen','oranges'], pear:['Birnen','pears'], peach:['Pfirsiche','peaches'], potato:['Kartoffeln','potatoes'],
 carrot:['Karotten','carrots'], onion:['Zwiebeln','onions'], pepper:['Paprika','bell peppers'], zucchini:['Zucchini','zucchini'],
 spinach:['Spinat','spinach'], mushroom:['Pilze','mushrooms'], eggs:['Eier','eggs'], yogurt:['Joghurts','yogurts'],
 roll:['Brötchen','bread rolls'], croissant:['Croissants','croissants'], pasta:['Nudeln','pasta'], oats:['Haferflocken','oats'],
 lentils:['Linsen','lentils'], chickpeas:['Kichererbsen','chickpeas'], beans:['Kidneybohnen','kidney beans'], nuts:['Walnüsse','walnuts'],
 almonds:['Mandeln','almonds'], peas:['TK-Erbsen','frozen peas'], fries:['TK-Pommes','frozen fries'],
 sponge:['Schwämme','sponges'], trashbags:['Müllbeutel','trash bags'], tissues:['Taschentücher','tissues']
}
function quantityWords(p){
 const noun=(p.de||'').replace(/^(der|die|das) /i,'');
 const singular=/^un[e]? /i.test(p.partitive);
 const article=singular?({der:'einen ',die:'eine ',das:'ein '}[(p.de||'').split(' ')[0]]||''):'';
 const enArticle=/^[aeiou]/i.test(p.en)?'an ':'a ';
 const plural=plurals[p.id];
 return {de:plural?.[0]||(noun?article+noun:''),en:plural?'some '+plural[1]:p.en?(singular?enArticle:'some ')+p.en:''};
}
export function lesson(p){
 if(!p?.partitive)return null
 if(examples[p.id]){const [standard,casual,de,en]=examples[p.id];return {standard,casual,de,en}}
 const q=quantityWords(p);
 return {standard:`Il faut que j’achète ${p.partitive}.`,casual:`Faut que je prenne ${p.partitive}.`,de:q.de?`Ich muss noch ${q.de} besorgen.`:'Ich muss noch etwas davon holen.',en:q.en?`I need to get ${q.en}.`:'I need to pick some up.'}
}
// Englische Beispiele nur im Sprachpaar EN / DE, ohne französische Einblendungen.
export function englishLesson(p){
 if(!p?.en||!p.partitive)return null
 if(p.id==='lime')return {standard:'I need a lime.',casual:'I’ve got to grab a lime.',de:'Ich brauche eine Limette. / Ich muss noch eine Limette holen.'}
 const q=quantityWords(p);
 return {standard:`I need to buy ${q.en}.`,casual:`I need to pick up ${q.en}.`,de:q.de?`Ich muss noch ${q.de} kaufen / holen.`:'Das muss ich noch kaufen / holen.'}
}
