// Lernstand je Sprachrichtung. Selbsteinschätzung, keine automatische Kompetenzmessung.
export const DAY=86400000
export const intervals=[1,3,7,14,30,60]
const pairs=['fr/de','de/fr','en/de']
export function restoreProgress(raw,ids){
 const result={}; for(const pair of pairs){result[pair]={};for(const [id,p] of Object.entries(raw?.[pair]||{})){if(ids.has(id)&&p&&Number.isFinite(p.due)&&p.due>=0){result[pair][id]={level:Math.max(0,Math.min(intervals.length,Math.floor(Number(p.level)||0))),due:p.due,reviews:Math.max(0,Math.floor(Number(p.reviews)||0)),lapses:Math.max(0,Math.floor(Number(p.lapses)||0))}}}}return result
}
export function rate(progress,id,known,now=Date.now()){
 const old=progress[id]||{level:0,reviews:0,lapses:0};const level=known?Math.min(intervals.length,old.level+1):0
 return {...progress,[id]:{level,due:now+(known?intervals[level-1]*DAY:10*60000),reviews:old.reviews+1,lapses:old.lapses+(known?0:1)}}
}
export function sessionStats(products,progress,now=Date.now()){
 const valid=products.filter(p=>progress[p.id]);return {fresh:products.length-valid.length,due:valid.filter(p=>progress[p.id].due<=now).length,learning:valid.filter(p=>progress[p.id].level<3).length,known:valid.filter(p=>progress[p.id].level>=3).length}
}
export function nextWord(products,progress,now=Date.now(),last=''){
 const due=products.filter(p=>progress[p.id]?.due<=now).sort((a,b)=>progress[a.id].due-progress[b.id].due);const fresh=products.filter(p=>!progress[p.id]);const queue=[...due,...fresh];return queue.find(p=>p.id!==last)||queue[0]||null
}
