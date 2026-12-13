<script setup>
import { computed, ref, watch, onMounted, nextTick } from 'vue'
import { catalog, categories, languageIndex } from './catalog.js'
import { defaultState, restore, searchProducts, languagePairs, setLanguagePair, itemKey, toggleItem, changeUnit, roundQty, units, mergeIngredient, dimension } from './model.js'
import { recipes, scaledIngredients, addRecipe, portionCount } from './recipes.js'
import { cleanRecipe, localDate, addDays, monday, validDate, planNeeds, transferPlan, recipeSearch, validQty, validPrice, tripBudget, archiveCompleted, preserveReplacedPurchases, finishTrip, manualIngredient, cleanPrice, itemCost } from './planning.js'
import { t as translate } from './i18n.js'
import { shoppingView, setVisibleDone } from './shopping.js'
const KEY='mon-panier-v1'
const storageError=ref(false)
function load(){try{return restore(JSON.parse(localStorage.getItem(KEY)))}catch{storageError.value=true;return defaultState()}}
const state=ref(load())
watch(state,s=>{try{localStorage.setItem(KEY,JSON.stringify(s));storageError.value=false}catch{storageError.value=true}document.documentElement.lang=s.primary},{deep:true,immediate:true})
const t=k=>translate(k,state.value.primary)
const tab=ref('list'), query=ref(''), listQuery=ref(''), filter=ref('open'), category=ref('all'), showCustom=ref(false), message=ref(''), undo=ref(null), previousTab=ref('list'), installEvent=ref(null), importInput=ref(null)
const draft=ref({fr:'',de:'',en:'',category:'other',partitive:''})
const products=computed(()=>[...catalog,...state.value.custom])
const byId=computed(()=>Object.fromEntries(products.value.map(p=>[p.id,p])))
const matches=computed(()=>searchProducts(products.value,query.value).slice(0,12))
const completed=computed(()=>state.value.items.filter(i=>i.done).length)
const view=computed(()=>shoppingView(state.value.items,products.value,filter.value,category.value,listQuery.value))
const visible=computed(()=>view.value.visible)
const visibleDone=computed(()=>visible.value.filter(i=>i.done).length)
const filteredList=computed(()=>category.value!=='all'||!!listQuery.value.trim())
const groups=computed(()=>Object.entries(categories).map(([id,c])=>({id,c,items:visible.value.filter(i=>byId.value[i.id].category===id)})).filter(g=>g.items.length))
// Eine zentrale Quelle für beide Sprachumschalter; atomarer Wechsel ohne Zwischenzustand.
const pairs=languagePairs.map(value=>({value,label:value.toUpperCase().replace('/',' / ')}))
const pair=computed(()=>`${state.value.primary}/${state.value.secondary}`)
function selectPair(value){state.value=setLanguagePair(state.value,value);message.value=''}

const catName=id=>categories[id]?.[languageIndex[state.value.primary]]??id
const flags={fr:'🇫🇷',de:'🇩🇪',en:'🇬🇧'}
const recipeQuery=ref(''), recipeType=ref('all'), favoriteOnly=ref(false), selectedRecipe=ref(null), persons=ref(2), excluded=ref([])
const allRecipes=computed(()=>[...recipes,...state.value.ownRecipes])
const recipeResults=computed(()=>recipeSearch(allRecipes.value,recipeQuery.value,recipeType.value,favoriteOnly.value,state.value.favorites))
const recipeTotal=computed(()=>recipeResults.value.length)
const ingredients=computed(()=>selectedRecipe.value?scaledIngredients(selectedRecipe.value,persons.value):[])
const pending=computed(()=>state.value.items.length-completed.value)
const fmt=n=>new Intl.NumberFormat(state.value.primary,{maximumFractionDigits:6}).format(n)
// Wochenplan, Vorrat und Kosten bleiben Unteransichten der beiden Hauptbereiche.
const recipeMode=ref('browse'), listTools=ref('none'), week=ref(monday()), usePantry=ref(true)
const planDraft=ref({date:localDate(),meal:'dinner'}), recipeDraft=ref(null)
const uid=prefix=>prefix+'-'+(globalThis.crypto?.randomUUID?.()??Date.now()+'-'+Math.random().toString(36).slice(2))
const days=computed(()=>Array.from({length:7},(_,i)=>addDays(week.value,i)))
const weekPlan=computed(()=>state.value.plan.filter(x=>days.value.includes(x.date)))
const needs=computed(()=>planNeeds(weekPlan.value,allRecipes.value,state.value.pantry,usePantry.value))
const recipeById=computed(()=>Object.fromEntries(allRecipes.value.map(r=>[r.id,r])))
const dateLabel=d=>new Intl.DateTimeFormat(state.value.primary,{weekday:'short',day:'numeric',month:'short'}).format(new Date(d+'T12:00:00'))
const pantryDraft=ref({id:'',qty:1,unit:'piece'}), priceDraft=ref(null), priceDialog=ref(null)
// Aktiver Einkauf: offene und erledigte Kosten bis zum expliziten Abschluss.
const budget=computed(()=>tripBudget(state.value,products.value))
const lastTrip=computed(()=>state.value.shoppingHistory[0]||null)
const showHistory=ref(false)
const costs=budget
const budgetCategories=computed(()=>budget.value.categories)
const suggestedIngredient=id=>manualIngredient(id,state.value.prices)
const editingQty=ref(null), showListSearch=ref(false), showDepartments=ref(false)
// Die gewählte Abteilung bleibt auch nach dem Einklappen aktiv.
function selectDepartment(id){category.value=id;showDepartments.value=false}
function toggleQuantity(i){const key=itemKey(i);editingQty.value=editingQty.value===key?null:key}
function toggleListSearch(){showListSearch.value=!showListSearch.value;if(!showListSearch.value)listQuery.value=''}
const money=n=>new Intl.NumberFormat(state.value.primary,{style:'currency',currency:'EUR'}).format(n)
function planRecipe(){if(!selectedRecipe.value||!validDate(planDraft.value.date))return;state.value.plan.push({id:uid('plan'),recipeId:selectedRecipe.value.id,date:planDraft.value.date,meal:planDraft.value.meal,persons:persons.value,sent:false});week.value=monday(planDraft.value.date);selectedRecipe.value=null;recipeMode.value='plan';message.value=t('planned');undo.value=null}
function sendWeek(){if(!needs.value.entries.length||!confirm(t('transferConfirm')))return;state.value=preserveReplacedPurchases(state.value,transferPlan(state.value,weekPlan.value,allRecipes.value,usePantry.value),products.value);undo.value=null;resetList();tab.value='list';message.value=t('recipeAdded')}
function removePlan(id){const entry=state.value.plan.find(x=>x.id===id);if(entry?.sent&&!confirm(t('removeSent')))return;state.value.plan=state.value.plan.filter(x=>x.id!==id);undo.value=null}
function addStock(){const d=pantryDraft.value;if(!byId.value[d.id]||!validQty(d.qty))return;state.value.pantry=mergeIngredient(state.value.pantry,{...d,qty:Number(d.qty)});undo.value=null;pantryDraft.value={id:'',qty:1,unit:'piece'}}
function removeStock(key){state.value.pantry=state.value.pantry.filter(x=>itemKey(x)!==key);undo.value=null}
const priceItem=computed(()=>priceDraft.value?state.value.items.find(i=>itemKey(i)===priceDraft.value.key):null)
const priceUnits=computed(()=>priceItem.value?units.filter(u=>dimension(u)===dimension(priceItem.value.unit)):[])
const draftCost=computed(()=>priceItem.value&&priceDraft.value?itemCost(priceItem.value,priceDraft.value):null)
async function selectPrice(i){
 const saved=cleanPrice(state.value.prices[itemKey(i)])
 priceDraft.value={key:itemKey(i),...(saved||{unit:i.unit,qty:i.qty,amount:'',whole:false})}
 await nextTick(); if(priceDialog.value&&!priceDialog.value.open)priceDialog.value.showModal()
}
function closePrice(){if(priceDialog.value?.open)priceDialog.value.close();priceDraft.value=null}
function priceBasis(kind){
 const i=priceItem.value,p=priceDraft.value;if(!i||!p)return
 if(kind==='needed'){p.qty=i.qty;p.unit=i.unit;p.whole=false}
 else {p.qty=1;p.unit=dimension(i.unit)==='g'?'kg':dimension(i.unit)==='ml'?'l':i.unit;p.whole=false}
}
function savePrice(){const p=priceDraft.value,i=priceItem.value,clean=cleanPrice(p);if(!p||!i||!clean||dimension(clean.unit)!==dimension(i.unit))return;state.value.prices[p.key]=clean;closePrice()}
function clearPrice(){if(priceDraft.value)delete state.value.prices[priceDraft.value.key];closePrice()}
function newRecipe(r=null){recipeDraft.value=r?JSON.parse(JSON.stringify(r)):{id:uid('own'),fr:'',de:'',en:'',type:'vegetarian',minutes:30,ingredients:[{id:'',qty:100,unit:'g'}],steps:{fr:'',de:'',en:''}};selectedRecipe.value=null;recipeMode.value='edit'}
function saveOwn(){const r=cleanRecipe(recipeDraft.value,new Set(products.value.map(p=>p.id)));if(!r){message.value=t('invalidRecipe');return}const index=state.value.ownRecipes.findIndex(x=>x.id===r.id);if(index>=0)state.value.ownRecipes.splice(index,1,r);else state.value.ownRecipes.push(r);recipeDraft.value=null;recipeMode.value='browse';recipeType.value='own';recipeQuery.value='';favoriteOnly.value=false;message.value=''}
function deleteOwn(r){if(state.value.plan.some(x=>x.recipeId===r.id)){message.value=t('recipeInPlan');return}if(!confirm(t('deleteRecipeConfirm')))return;state.value.ownRecipes=state.value.ownRecipes.filter(x=>x.id!==r.id);state.value.favorites=state.value.favorites.filter(x=>x!==r.id);selectedRecipe.value=null;recipeMode.value='browse'}

function openRecipe(r){recipeMode.value='browse';selectedRecipe.value=r;persons.value=2;excluded.value=[];message.value='';window.scrollTo(0,0)}
function favorite(r){const f=state.value.favorites;state.value.favorites=f.includes(r.id)?f.filter(id=>id!==r.id):[...f,r.id]}
function toggleIngredient(id){excluded.value=excluded.value.includes(id)?excluded.value.filter(x=>x!==id):[...excluded.value,id]}
function sendRecipe(){if(!selectedRecipe.value||ingredients.value.every(i=>excluded.value.includes(i.id)))return;snapshot();state.value=preserveReplacedPurchases(state.value,{...state.value,items:addRecipe(state.value.items,selectedRecipe.value,persons.value,excluded.value)},products.value);resetList();tab.value='list';message.value=t('recipeAdded');window.scrollTo(0,0)}
function resetList(){query.value='';showCustom.value=false;filter.value='open';category.value='all';listQuery.value='';listTools.value='none';editingQty.value=null;showListSearch.value=false;showDepartments.value=false}
function toggle(i){snapshot();state.value.items=toggleItem(state.value.items,itemKey(i));message.value=''}
function setAll(done){snapshot();state.value.items=setVisibleDone(state.value.items,visible.value,done);message.value=''}
function unitChange(i,event){const next=changeUnit(state.value.items,itemKey(i),event.target.value);if(next===state.value.items){event.target.value=i.unit;message.value=t('unitConflict');return}snapshot();state.value.items=next;message.value=''}
function setQty(i,event){const n=Number(event.target.value);if(!Number.isFinite(n)||n<=0){event.target.value=i.qty;return}snapshot();i.qty=Math.max(.000001,Math.min(1000000000,roundQty(n)));event.target.value=i.qty}
const qtyStep=i=>({g:50,ml:50,kg:.1,l:.1}[i.unit]||1)

const label=(p,lang)=>p?.[lang]?.trim()||'—'
function add(id){snapshot();state.value=preserveReplacedPurchases(state.value,{...state.value,items:mergeIngredient(state.value.items,suggestedIngredient(id))},products.value);resetList();message.value=t('added')}
function snapshot(){undo.value={items:state.value.items.map(i=>({...i})),sessionPurchases:[...state.value.sessionPurchases],shoppingHistory:[...state.value.shoppingHistory]}}
function remove(key){snapshot();state.value.items=state.value.items.filter(i=>itemKey(i)!==key);message.value=t('deleted')}
function completeShopping(){
 if(pending.value||!budget.value.count)return;
 if(budget.value.unknown&&!confirm(t('finishUnknownConfirm')))return;
 snapshot();state.value=finishTrip(state.value,products.value);resetList();message.value=t('tripFinished');
}
function clearCompletedCart(){if(!pending.value){completeShopping();return}snapshot();state.value=archiveCompleted(state.value,new Set(state.value.items.filter(i=>i.done).map(itemKey)),products.value);message.value=t('completedCleared')}
function clearDone(){const keys=new Set(visible.value.filter(i=>i.done).map(itemKey));if(!pending.value&&keys.size===completed.value){completeShopping();return}snapshot();state.value=archiveCompleted(state.value,keys,products.value);message.value=t('completedCleared')}
function restoreUndo(){if(undo.value){Object.assign(state.value,undo.value);undo.value=null;message.value=''}}
function changeQty(i,delta){snapshot();i.qty=Math.max(Math.min(i.qty,qtyStep(i)),Math.min(1000000000,roundQty(i.qty+delta*qtyStep(i))));message.value=''}
function openCustom(){draft.value={fr:state.value.primary==='fr'?query.value:'',de:state.value.primary==='de'?query.value:'',en:state.value.primary==='en'?query.value:'',category:'other',partitive:''};showCustom.value=true}
function saveCustom(){const p=Object.fromEntries(Object.entries(draft.value).map(([k,v])=>[k,v.trim()]));if(!p[state.value.primary]||!p[state.value.secondary])return;const id='custom-'+(globalThis.crypto?.randomUUID?.()??Date.now()+'-'+Math.random().toString(36).slice(2));state.value.custom.push({...p,id,aliases:''});add(id)}
// Navigation merkt sich die Einkaufs- und Rezeptansicht beim Wechsel.
function showTab(v){if(tab.value===v){if(v==='recipes'){selectedRecipe.value=null;recipeMode.value='browse'}return;}tab.value=v;message.value='';window.scrollTo(0,0)}
function toggleSettings(){if(tab.value==='settings'){showTab(previousTab.value)}else{previousTab.value=tab.value;showTab('settings')}}
function exportData(){const blob=new Blob([JSON.stringify({version:1,data:state.value},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='mon-panier-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
async function importData(e){try{const f=e.target.files?.[0];if(!f)return;const data=JSON.parse(await f.text());if(data.version!==1||!Array.isArray(data.data?.items)||!Array.isArray(data.data?.custom))throw Error();if(confirm(t('importConfirm'))){state.value=restore(data.data);undo.value=null;message.value=t('imported')}}catch{message.value=t('importError')}finally{e.target.value=''}}
async function install(){if(!installEvent.value){message.value=t('installHint');return}await installEvent.value.prompt();installEvent.value=null}
onMounted(()=>{window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent.value=e})})
</script>

<template>
<div class="shell notranslate" translate="no" :data-theme="state.theme">
 <header class="hero"><div class="top"><div class="brandlock"><span class="brandmark" aria-hidden="true"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h16l-2 10H6L4 10ZM8 10l4-6 4 6M9 14v3m6-3v3"/></svg></span><div class="brand">mon panier<span>.</span></div></div><div class="headtools"><button class="theme-switch settings-switch" @click="toggleSettings" :aria-label="t(tab==='settings'?'back':'settings')" :title="t(tab==='settings'?'back':'settings')" :aria-pressed="tab==='settings'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="var(--paper)"/><circle cx="15" cy="12" r="2" fill="var(--paper)"/><circle cx="9" cy="18" r="2" fill="var(--paper)"/></svg></button><button class="theme-switch" @click="state.theme=state.theme==='dark'?'light':'dark'" :aria-label="t(state.theme==='dark'?'light':'dark')" :title="t(state.theme==='dark'?'light':'dark')">{{state.theme==='dark'?'☀':'☾'}}</button></div></div><div class="tagline">{{t('focusTagline')}}</div><div class="pair" role="group" :aria-label="t('pair')"><button v-for="p in pairs" :key="p.value" type="button" :class="{selected:pair===p.value}" :aria-pressed="pair===p.value" @click="selectPair(p.value)">{{p.label}}</button></div></header>
 <main>
 <template v-if="tab==='list'">
  <div class="heading"><div><div class="eyebrow muted">{{pending}} {{t('open')}}</div><h1>{{t('list')}}</h1></div><div class="count">{{completed}}<small> / {{state.items.length}}</small></div></div>
  <div class="shopping-tools">
    <button class="tool-summary" :aria-expanded="listTools==='budget'" :class="{selected:listTools==='budget'}" @click="listTools=listTools==='budget'?'none':'budget'"><span><small>{{t('budget')}}</small><strong :class="{'over-budget':budget.projectedRemaining!==null&&budget.projectedRemaining<0}">{{budget.projectedRemaining===null?money(costs.total):money(budget.projectedRemaining)}} <small class="inline-label">{{t(budget.limit===null?'estimatedShort':'remainingShort')}}{{costs.unknown?' · '+t('partialShort'):''}}</small></strong><small v-if="!budget.count&&lastTrip&&lastTrip.remaining!==null" class="previous-trip-caption">{{t('lastTrip')}}: {{money(lastTrip.remaining)}} {{t('remainingShort')}}<template v-if="lastTrip.unknown"> · {{t('partialShort')}}</template></small></span><span class="tool-chevron" aria-hidden="true">{{listTools==='budget'?'⌃':'⌄'}}</span></button>
    <button class="tool-summary" :aria-expanded="listTools==='pantry'" :class="{selected:listTools==='pantry'}" @click="listTools=listTools==='pantry'?'none':'pantry'"><span><small>{{t('pantry')}}</small><strong>{{state.pantry.length}} <small class="inline-label">{{t('products')}}</small></strong></span><span class="tool-chevron" aria-hidden="true">{{listTools==='pantry'?'⌃':'⌄'}}</span></button>
  </div>
  <section v-if="listTools==='pantry'" class="panel planner"><h2>{{t('pantry')}}</h2><p class="muted">{{t('stockHint')}}</p><form class="planner-form" @submit.prevent="addStock"><label>{{t('products')}}<select v-model="pantryDraft.id" required><option value="" disabled>—</option><option v-for="p in products" :key="p.id" :value="p.id">{{label(p,state.primary)}} · {{label(p,state.secondary)}}</option></select></label><div class="planner-fields"><label>{{t('quantity')}}<input type="number" min="0.001" max="1000000" step="any" v-model.number="pantryDraft.qty" required/></label><label>{{t('unit')}}<select v-model="pantryDraft.unit"><option v-for="u in units" :key="u" :value="u">{{t(u)}}</option></select></label></div><button class="primary wide">{{t('add')}}</button></form><div class="planner-row" v-for="i in state.pantry" :key="itemKey(i)"><span>{{label(byId[i.id],state.primary)}} · {{fmt(i.qty)}} {{t(i.unit)}}</span><button class="ghost" @click="removeStock(itemKey(i))">{{t('remove')}}</button></div></section>
  <section v-if="listTools==='budget'" class="panel budget-card" :aria-label="t('budget')">
    <div class="budget-head"><div><small>{{t('tripBudget')}}</small><strong :class="{'over-budget':budget.projectedRemaining!==null&&budget.projectedRemaining<0}">{{budget.limit===null?money(costs.total):money(budget.projectedRemaining)}}</strong><small v-if="budget.limit!==null">{{t('budgetAfterShopping')}}</small></div><button class="ghost" :aria-expanded="listTools==='budget'" @click="listTools='none'">{{t('collapseDetails')}} ⌃</button></div>
    <template v-if="budget.count">
      <div v-if="budget.limit!==null&&budget.limit>0" class="budget-track" role="img" :aria-label="t('estimatedTotal')+': '+money(costs.total)"><b :style="{width:Math.min(100,costs.total/budget.limit*100)+'%'}"/></div>
      <div class="budget-metrics"><div><small>{{t('budgetLimit')}}</small><strong>{{budget.limit===null?'—':money(budget.limit)}}</strong></div><div><small>{{t('spentEstimate')}}</small><strong>{{money(budget.spent)}}</strong></div><div><small>{{t('cartEstimate')}}</small><strong>{{money(budget.open)}}</strong></div></div>
      <p v-if="budget.limit!==null" class="budget-note">{{t('remainingAfterPurchased')}}: <strong>{{money(budget.cashRemaining)}}</strong></p>
      <p v-if="costs.unknown" class="budget-note">{{costs.unknown}} {{t('missingPrices')}} · {{t('partialEstimate')}}</p>
      <p class="muted budget-note">{{t('tripHint')}}</p>
    </template>
    <p v-else class="muted budget-note">{{t('newTripHint')}}</p>
    <div class="budget-edit"><label>{{t('budgetLimit')}} (€)<input type="number" inputmode="decimal" min="0" max="1000000" step="0.01" :value="state.budget??''" @change="state.budget=validPrice($event.target.value)?Number($event.target.value):null"/></label><p v-if="budget.count" class="muted">{{t('tapPriceHint')}}</p></div>
    <div v-if="budgetCategories.length" class="budget-departments"><h2>{{t('costByDepartment')}}</h2><div class="budget-department" v-for="c in budgetCategories" :key="c.id"><div><strong>{{categories[c.id]?.[0]}} {{catName(c.id)}}</strong><small v-if="c.unknown">{{c.unknown}} {{t('missingPrices')}}</small></div><strong>{{money(c.total)}}</strong></div></div>
    <div v-if="lastTrip" class="last-trip"><div><small>{{t('lastTrip')}} · {{dateLabel(lastTrip.date)}}</small><strong>{{lastTrip.remaining===null?money(lastTrip.spent):money(lastTrip.remaining)}} <small>{{t(lastTrip.remaining===null?'spentEstimate':'remainingShort')}}</small></strong><small v-if="lastTrip.unknown">{{lastTrip.unknown}} {{t('missingPrices')}} · {{t('partialEstimate')}}</small></div><button class="ghost" :aria-expanded="showHistory" @click="showHistory=!showHistory">{{t('history')}} {{showHistory?'⌃':'⌄'}}</button></div>
    <div v-if="showHistory" class="trip-history"><div v-for="(r,index) in state.shoppingHistory" :key="index" class="budget-department"><div><strong>{{dateLabel(r.date)}} · {{r.count}} {{t('products')}}</strong><small>{{t('spentEstimate')}}: {{money(r.spent)}}<template v-if="r.unknown"> · {{r.unknown}} {{t('missingPrices')}}</template></small></div><strong>{{r.remaining===null?'—':money(r.remaining)}}</strong></div></div>
  </section>
  <div class="progress" role="progressbar" :aria-valuenow="completed" :aria-valuemax="state.items.length||1" aria-valuemin="0"><i :style="{width:(state.items.length?completed/state.items.length*100:0)+'%'}"/></div>
  <div class="search"><span aria-hidden="true">⌕</span><input v-model="query" :placeholder="t('search')" :aria-label="t('search')" @keydown.enter.prevent="matches.length?add(matches[0].id):openCustom()"/><button v-if="query" @click="query=''" :aria-label="t('clearSearch')">×</button><button v-else @click="openCustom" :aria-label="t('addCustom')">＋</button></div>
  <div class="results" v-if="query.trim()"><button type="button" v-for="p in matches" :key="p.id" class="result resultbutton" @click="add(p.id)" :aria-label="t('add')+' '+label(p,state.primary)"><div><strong :lang="state.primary">{{label(p,state.primary)}}</strong><small :lang="state.secondary">{{label(p,state.secondary)}} · {{catName(p.category)}}</small><small v-if="state.prices[itemKey(suggestedIngredient(p.id))]" class="remembered-price">{{fmt(suggestedIngredient(p.id).qty)}} {{t(suggestedIngredient(p.id).unit)}} · {{money(itemCost(suggestedIngredient(p.id),state.prices[itemKey(suggestedIngredient(p.id))]))}} · {{t('savedPrice')}}</small></div><span class="square plus-symbol" aria-hidden="true">+</span></button><button class="wide ghost" @click="openCustom">＋ {{t('addCustom')}}</button></div>
  <form v-if="showCustom" class="panel custom" @submit.prevent="saveCustom"><h2>{{t('addCustom')}}</h2><p class="muted">{{t('customHint')}}</p><label v-for="lng in [state.primary,state.secondary]" :key="lng">{{flags[lng]}} {{ {fr:'Français',de:'Deutsch',en:'English'}[lng] }}<input v-model.trim="draft[lng]" required/></label><label>{{t('category')}}<select v-model="draft.category"><option v-for="(c,id) in categories" :key="id" :value="id">{{c[0]}} {{catName(id)}}</option></select></label><div class="actions"><button type="button" class="ghost" @click="showCustom=false">{{t('cancel')}}</button><button class="primary">{{t('add')}}</button></div></form>
  <div class="notice" v-if="message||undo" role="status">{{message}} <button class="link" v-if="undo" @click="restoreUndo">{{t('undo')}}</button></div>
  <div class="filters status-filters"><button v-for="f in ['open','done','all']" :key="f" :class="{selected:filter===f}" :aria-pressed="filter===f" @click="filter=f">{{t(f)}} <span>{{f==='open'?pending:f==='done'?completed:state.items.length}}</span></button></div>
  <section class="department-section" :aria-label="t('departments')">
   <div class="department-heading department-toolbar">
    <button type="button" class="department-toggle" :class="{selected:category!=='all'}" :aria-expanded="showDepartments" aria-controls="shopping-departments" @click="showDepartments=!showDepartments">
     <span aria-hidden="true">{{category==='all'?'☷':categories[category][0]}}</span><span class="department-current">{{t('departments')}} · {{category==='all'?t('all'):catName(category)}}</span><strong>{{visible.length}}</strong><span aria-hidden="true">{{showDepartments?'⌃':'⌄'}}</span>
    </button>
    <button v-if="category!=='all'" type="button" class="department-reset" @click="selectDepartment('all')" :aria-label="t('showAll')" :title="t('showAll')">×</button>
    <button type="button" class="department-search" :aria-expanded="showListSearch" :aria-label="t('searchList')" :title="t('searchList')" @click="toggleListSearch"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></button>
   </div>
   <div v-show="showDepartments" id="shopping-departments" class="department-grid compact-departments" role="group" :aria-label="t('category')">
    <button class="department" :class="{selected:category==='all'}" :aria-pressed="category==='all'" @click="selectDepartment('all')"><span class="department-icon" aria-hidden="true">🛒</span><span>{{t('all')}}</span><strong>{{view.total}}</strong></button>
    <button v-for="c in view.options" :key="c.id" class="department" :class="{selected:category===c.id}" :aria-pressed="category===c.id" @click="selectDepartment(c.id)"><span class="department-icon" aria-hidden="true">{{categories[c.id][0]}}</span><span>{{catName(c.id)}}</span><strong>{{c.count}}</strong></button>
   </div>
   <p class="muted department-hint">{{t('departmentHint')}}</p>
  </section>
  <div v-if="showListSearch" class="search list-search"><span aria-hidden="true">⌕</span><input v-model="listQuery" :placeholder="t('searchList')" :aria-label="t('searchList')"/><button v-if="listQuery" @click="listQuery=''" :aria-label="t('clearSearch')">×</button></div>
  <div class="listtools"><button v-if="filter==='open'&&visible.length" class="link" @click="setAll(true)">{{t(filteredList?'markVisible':'markAll')}}</button><button v-if="filter==='done'&&visibleDone" class="link" @click="setAll(false)">{{t(filteredList?'reopenVisible':'reopenAll')}}</button></div>
  <div v-if="filter==='done'&&completed" class="completed-summary"><span>{{t('completedEstimate')}} <strong>{{money(budget.spent)}}</strong><small v-if="budget.unknownSpent">{{budget.unknownSpent}} {{t('missingPrices')}}</small><small v-if="budget.limit!==null">{{t('remainingAfterPurchased')}}: {{money(budget.cashRemaining)}}</small></span><button class="ghost" @click="clearCompletedCart">{{t(pending?'clearAllCompleted':'finishShopping')}} ({{completed}})</button></div>
  <section class="group" v-for="g in groups" :key="g.id"><h2>{{g.c[0]}} {{catName(g.id)}} <small>{{g.items.length}}</small></h2>
   <article v-for="i in g.items" :key="itemKey(i)" class="item" :class="{checked:i.done}">
    <div class="itemtop"><input type="checkbox" :checked="i.done" @change="toggle(i)" :aria-label="label(byId[i.id],state.primary)"/><button class="product productbutton" @click="toggle(i)" :aria-pressed="i.done"><strong :lang="state.primary">{{label(byId[i.id],state.primary)}}</strong><small :lang="state.secondary">{{label(byId[i.id],state.secondary)}}</small></button><button class="icon trash" @click="remove(itemKey(i))" :aria-label="t('remove')+' '+label(byId[i.id],state.primary)"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg></button></div>
    <div class="item-actions-compact"><button class="quantity-summary" :aria-expanded="editingQty===itemKey(i)" :aria-label="t('editQuantity')+' '+label(byId[i.id],state.primary)" @click="toggleQuantity(i)"><strong>{{fmt(i.qty)}} {{t(i.unit)}}</strong><span aria-hidden="true">✎</span></button><button class="item-price compact-price" @click="selectPrice(i)" :aria-label="t('editPrice')+' '+label(byId[i.id],state.primary)"><strong>{{itemCost(i,state.prices[itemKey(i)])===null?t('setPrice'):money(itemCost(i,state.prices[itemKey(i)]))}}</strong><span class="price-edit-label">✎ <span class="price-action-text">{{t('editPrice')}}</span></span></button></div>
    <div v-if="editingQty===itemKey(i)" class="quantity"><button @click="changeQty(i,-1)" :aria-label="t('quantity')+' −'">−</button><input class="qty-input" type="number" min="0.000001" step="any" inputmode="decimal" :value="i.qty" @change="setQty(i,$event)" :aria-label="t('editQuantity')"/><button @click="changeQty(i,1)" :aria-label="t('quantity')+' +'">+</button><select :value="i.unit" @change="unitChange(i,$event)" :aria-label="t('unit')"><option v-for="u in units" :key="u" :value="u">{{t(u)}}</option></select></div>

   </article>
  </section>
  <div v-if="!groups.length" class="empty">{{!listQuery&&category!=='all'&&filter==='open'?'✓':'🧺'}}<p>{{t(listQuery?'empty':category!=='all'&&filter==='open'?'departmentDone':category==='all'?(filter==='done'?'emptyDone':filter==='open'&&state.items.length?'emptyOpen':'empty'):'empty')}}</p><button v-if="category!=='all'||listQuery" class="ghost" @click="category='all';listQuery=''">{{t('showAll')}}</button></div><button v-if="filter==='open'&&!pending&&budget.count" class="primary wide" @click="completeShopping">{{t('finishShopping')}}</button><button v-if="visibleDone&&filter!=='open'&&(filter!=='done'||filteredList)" class="ghost wide" @click="clearDone">{{t(filteredList?'clearVisibleDone':'clearDone')}} ({{visibleDone}})</button>
 </template>
 <template v-else-if="tab==='recipes'">
  <div v-if="!selectedRecipe" class="filters"><button :class="{selected:recipeMode==='browse'}" @click="recipeMode='browse'">{{t('recipes')}}</button><button :class="{selected:recipeMode==='plan'}" @click="recipeMode='plan'">{{t('weekPlan')}}</button><button :class="{selected:recipeMode==='edit'}" @click="newRecipe()">＋ {{t('ownRecipe')}}</button></div>
  <p v-if="message" role="status" class="notice">{{message}}</p>
  <template v-if="recipeMode==='plan'&&!selectedRecipe">
   <div class="heading"><div><h1>{{t('weekPlan')}}</h1><p class="muted">{{t('planHint')}}</p></div></div><div class="planner-row"><button class="ghost" @click="week=addDays(week,-7)">←</button><strong>{{dateLabel(days[0])}} – {{dateLabel(days[6])}}</strong><button class="ghost" @click="week=addDays(week,7)">→</button></div>
   <section v-for="d in days" :key="d" class="panel planner"><h2>{{dateLabel(d)}}</h2><div class="planner-row" v-for="entry in weekPlan.filter(x=>x.date===d)" :key="entry.id"><div><small>{{t(entry.meal)}} · {{entry.persons}} {{t('persons')}}</small><strong>{{recipeById[entry.recipeId]?.[state.primary]}}</strong><small v-if="entry.sent">✓ {{t('transferred')}}</small></div><button class="ghost" @click="removePlan(entry.id)">{{t('remove')}}</button></div><button class="ghost wide" @click="planDraft.date=d;recipeMode='browse'">＋ {{t('chooseRecipe')}}</button></section>
   <section class="panel planner"><h2>{{t('weekShopping')}}</h2><label class="toggle"><span>{{t('useStock')}}</span><input type="checkbox" v-model="usePantry"/></label><p class="muted">{{t('stockReservation')}}</p><p v-if="!needs.entries.length" class="muted">{{t('nothingToTransfer')}}</p><div v-for="i in needs.used" :key="'used'+itemKey(i)" class="planner-row"><span>{{label(byId[i.id],state.primary)}}</span><small>− {{fmt(i.qty)}} {{t(i.unit)}} · {{t('pantry')}}</small></div><div v-for="i in needs.missing" :key="itemKey(i)" class="planner-row"><span>{{label(byId[i.id],state.primary)}}</span><strong>{{fmt(i.qty)}} {{t(i.unit)}}</strong></div><button class="primary wide" :disabled="!needs.entries.length" @click="sendWeek">{{t('transferWeek')}}</button></section>
  </template>
  <template v-else-if="recipeMode==='edit'&&recipeDraft&&!selectedRecipe">
   <form class="panel planner planner-form" @submit.prevent="saveOwn"><h1>{{t('ownRecipe')}}</h1><p class="muted">{{t('ownHint')}}</p><label v-for="lng in ['fr','de','en']" :key="lng">{{flags[lng]}} {{t('recipeName')}}<input v-model.trim="recipeDraft[lng]" required maxlength="160"/></label><div class="planner-fields"><label>{{t('category')}}<select v-model="recipeDraft.type"><option v-for="type in ['meat','vegetarian','vegan','dessert']" :value="type" :key="type">{{t(type)}}</option></select></label><label>{{t('minutes')}}<input type="number" min="1" max="1440" v-model.number="recipeDraft.minutes" required/></label></div><h2>{{t('ingredients')}} · 2 {{t('persons')}}</h2><div class="planner-ingredient" v-for="(i,index) in recipeDraft.ingredients" :key="index"><label>{{t('products')}}<select v-model="i.id" required><option value="" disabled>—</option><option v-for="p in products" :key="p.id" :value="p.id">{{label(p,state.primary)}} · {{label(p,state.secondary)}}</option></select></label><div class="planner-fields"><label>{{t('quantity')}}<input type="number" min="0.001" max="1000000" step="any" required v-model.number="i.qty"/></label><label>{{t('unit')}}<select v-model="i.unit"><option v-for="u in units" :value="u" :key="u">{{t(u)}}</option></select></label></div><button type="button" class="ghost" :disabled="recipeDraft.ingredients.length===1" @click="recipeDraft.ingredients.splice(index,1)">{{t('remove')}}</button></div><button type="button" class="ghost" @click="recipeDraft.ingredients.push({id:'',qty:100,unit:'g'})">＋ {{t('ingredients')}}</button><label v-for="lng in ['fr','de','en']" :key="lng">{{flags[lng]}} {{t('directions')}}<textarea v-model="recipeDraft.steps[lng]" rows="3"/></label><button class="primary wide">{{t('save')}}</button></form>
  </template>
  <template v-else-if="!selectedRecipe">
   <div class="heading"><div><div class="eyebrow muted">{{recipeTotal}} {{t('recipes')}}</div><h1>{{t('recipes')}}</h1><p class="muted">{{t('recipeHint')}}</p></div></div>
   <div class="search recipe-search"><span aria-hidden="true">⌕</span><input v-model="recipeQuery" :placeholder="t('recipeSearch')" :aria-label="t('recipeSearch')"/><button v-if="recipeQuery" @click="recipeQuery=''" :aria-label="t('clearSearch')">×</button></div>
   <div class="filters recipe-filters" role="group" :aria-label="t('recipes')"><button v-for="type in ['all','meat','vegetarian','vegan','dessert','own']" :key="type" :class="{selected:recipeType===type}" :aria-pressed="recipeType===type" @click="recipeType=type">{{t(type==='dessert'?'desserts':type)}}</button></div>
   <label class="toggle favorites-toggle"><span>♡ {{t('favorites')}}</span><input type="checkbox" v-model="favoriteOnly"/></label>
   <div class="recipe-grid"><article v-for="r in recipeResults" :key="r.id" class="recipe-card"><button class="recipe-open" @click="openRecipe(r)"><div class="recipe-art" :data-type="r.type"><span>{{r.emoji}}</span></div><div class="recipe-info"><small>{{t(r.type)}} · {{r.minutes}} {{t('minutes')}}<span v-if="r.type==='dessert'"> · {{t('activeTime')}}</span></small><strong :lang="state.primary">{{r[state.primary]}}</strong><small :lang="state.secondary">{{r[state.secondary]}}</small></div></button><button class="favorite-btn" @click="favorite(r)" :aria-label="t(state.favorites.includes(r.id)?'unfavorite':'favorite')" :aria-pressed="state.favorites.includes(r.id)">{{state.favorites.includes(r.id)?'♥':'♡'}}</button></article></div>
   <div v-if="!recipeResults.length" class="empty">🍽️<p>{{t('empty')}}</p><button class="ghost" @click="recipeQuery='';recipeType='all';favoriteOnly=false">{{t('showAll')}}</button></div>
  </template>
  <template v-else>
   <button class="ghost" @click="selectedRecipe=null">← {{t('back')}}</button>
   <div class="recipe-detail"><div class="recipe-art detail-art" :data-type="selectedRecipe.type">{{selectedRecipe.emoji}}</div><div class="heading"><div><small>{{t(selectedRecipe.type)}} · {{selectedRecipe.minutes}} {{t('minutes')}}<span v-if="selectedRecipe.type==='dessert'"> · {{t('activeTime')}}</span></small><h1>{{selectedRecipe[state.primary]}}</h1><p class="muted">{{selectedRecipe[state.secondary]}}</p></div><button class="ghost heart" @click="favorite(selectedRecipe)" :aria-pressed="state.favorites.includes(selectedRecipe.id)" :aria-label="t(state.favorites.includes(selectedRecipe.id)?'unfavorite':'favorite')">{{state.favorites.includes(selectedRecipe.id)?'♥':'♡'}}</button></div></div>
   <section class="panel portions"><div><h2>{{t('persons')}}</h2><small>{{t('portionHint')}}</small></div><div class="quantity"><button @click="persons=portionCount(persons-1)" :disabled="persons<=1" :aria-label="t('persons')+' −'">−</button><strong>{{persons}}</strong><button @click="persons=portionCount(persons+1)" :disabled="persons>=12" :aria-label="t('persons')+' +'">+</button></div></section>
   <section class="panel planner planner-form"><h2>{{t('addToPlan')}}</h2><p class="muted">{{t('planWholeRecipe')}}</p><div class="planner-fields"><label>{{t('date')}}<input type="date" v-model="planDraft.date" required/></label><label>{{t('meal')}}<select v-model="planDraft.meal"><option v-for="m in ['breakfast','lunch','dinner','snack']" :key="m" :value="m">{{t(m)}}</option></select></label></div><button class="ghost wide" :disabled="!planDraft.date" @click="planRecipe">＋ {{t('addToPlan')}}</button><div v-if="selectedRecipe.id.startsWith('own-')" class="planner-fields"><button class="ghost" @click="newRecipe(selectedRecipe)">{{t('editRecipe')}}</button><button class="ghost" @click="deleteOwn(selectedRecipe)">{{t('remove')}}</button></div></section>
   <section class="panel ingredient-panel"><h2>{{t('ingredients')}} · {{ingredients.length-excluded.length}} / {{ingredients.length}}</h2><p class="muted">{{t('pantryHint')}}</p><button class="link" @click="excluded=excluded.length?[]:ingredients.map(i=>i.id)">{{t(excluded.length?'selectIngredients':'clearIngredients')}}</button><label v-for="i in ingredients" :key="itemKey(i)" class="ingredient"><input type="checkbox" :checked="!excluded.includes(i.id)" @change="toggleIngredient(i.id)"/><span class="ingredient-name"><strong>{{label(byId[i.id],state.primary)}}</strong><small>{{label(byId[i.id],state.secondary)}}</small></span><strong class="ingredient-amount">{{fmt(i.qty)}} {{t(i.unit)}}</strong></label><button class="primary wide add-recipe" @click="sendRecipe" :disabled="ingredients.length===excluded.length">＋ {{t('addIngredients')}} ({{ingredients.length-excluded.length}})</button></section>
   <section class="panel preparation"><h2>{{t('directions')}}</h2><p :lang="state.primary">{{selectedRecipe.steps[state.primary]}}</p><p class="muted" :lang="state.secondary">{{selectedRecipe.steps[state.secondary]}}</p><small>{{t('recipeNote')}}</small></section>
  </template>
 </template>
 <template v-else><button class="ghost" @click="toggleSettings">← {{t('back')}}</button><h1>{{t('settings')}}</h1><div class="panel"><h2>{{t('pair')}}</h2><div class="pair" role="group" :aria-label="t('pair')"><button v-for="p in pairs" :key="p.value" type="button" :class="{selected:pair===p.value}" :aria-pressed="pair===p.value" @click="selectPair(p.value)">{{p.label}}</button></div><p class="muted">{{flags[state.primary]}} {{t('primary')}} · {{flags[state.secondary]}} {{t('secondary')}}</p><label>{{t('theme')}}<select v-model="state.theme"><option v-for="v in ['light','dark']" :key="v" :value="v">{{t(v)}}</option></select></label></div><div class="panel"><p>{{t('storage')}}</p><button class="ghost wide" @click="exportData">{{t('export')}}</button><button class="ghost wide" @click="importInput.click()">{{t('import')}}</button><input ref="importInput" type="file" accept="application/json,.json" hidden @change="importData"/><button class="primary wide" @click="install">{{t('install')}}</button><small>Mon Panier 0.7.4 · {{products.length}} {{t('products')}}</small></div><div class="notice" role="status">{{message}}</div></template>
 <p v-if="storageError" class="notice">{{t('storageError')}}</p>
 </main>
 <dialog ref="priceDialog" class="price-dialog" aria-labelledby="price-title" @close="priceDraft=null" @click.self="closePrice">
    <form v-if="priceDraft && priceItem" @submit.prevent="savePrice" class="planner-form price-form">
      <div class="price-heading"><div><h2 id="price-title">{{t('editPrice')}}</h2><p>{{label(byId[priceItem.id],state.primary)}} · {{fmt(priceItem.qty)}} {{t(priceItem.unit)}}</p></div><button type="button" class="ghost close-price" @click="closePrice" :aria-label="t('cancel')">×</button></div>
      <div class="filters"><button type="button" @click="priceBasis('needed')">{{t('neededPrice')}}</button><button type="button" @click="priceBasis('standard')">{{t('standardPrice')}}</button></div>
      <label>{{t('setPrice')}} (€)<input v-model="priceDraft.amount" inputmode="decimal" type="number" min="0" max="1000000" step="0.01" required/></label>
      <div class="planner-fields"><label>{{t('priceBasisQty')}}<input v-model="priceDraft.qty" inputmode="decimal" type="number" min="0.001" max="1000000" step="any" required/></label><label>{{t('unit')}}<select v-model="priceDraft.unit"><option v-for="u in priceUnits" :key="u" :value="u">{{t(u)}}</option></select></label></div>
      <label class="toggle"><span>{{t('wholePacks')}}</span><input type="checkbox" v-model="priceDraft.whole"/></label>
      <p class="muted price-memory-note">{{t('priceMemoryHint')}}</p>
      <p v-if="draftCost!==null"><strong>{{t('estimatedItem')}}: {{money(draftCost)}}</strong></p>
      <div class="filters"><button type="button" @click="closePrice">{{t('cancel')}}</button><button v-if="state.prices[priceDraft.key]" type="button" @click="clearPrice">{{t('removePrice')}}</button></div>
      <button class="primary wide">{{t('save')}}</button>
    </form>
 </dialog>
 <nav class="nav" aria-label="Navigation"><button v-for="v in [['list','🧺'],['recipes','🍴']]" :key="v[0]" :class="{active:tab===v[0]}" :aria-current="tab===v[0]?'page':undefined" @click="showTab(v[0])"><span aria-hidden="true"><svg v-if="v[0]==='list'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="m8 10 1.5 1.5L12 9m2 2h2m-8 5h8"/></svg><svg v-else-if="v[0]==='recipes'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 3v6a3 3 0 0 0 6 0V3M7 3v18M17 3c-3 3-3 8 0 9h3M20 3v18"/></svg></span>{{t(v[0])}}</button></nav>
</div>
</template>
