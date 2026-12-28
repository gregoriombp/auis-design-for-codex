// Screen previews. A sketch is a short list of blocks, drawn in container units so one drawing fits a card, a tile or the full stage.
const esc=v=>String(v).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const many=(n,html)=>Array.from({length:n},(_,i)=>typeof html==='function'?html(i):html).join('')
const word=(label,w)=>label?`<b>${esc(label)}</b>`:`<i class="ln" style="width:${w}%"></i>`
const draw={
  heading:b=>`<div class="sk-h">${word(b.label,34)}</div>`,
  text:b=>`<div class="sk-t">${many(b.count||2,i=>`<i class="ln" style="width:${[88,72,80,56][i%4]}%"></i>`)}</div>`,
  button:b=>`<div class="sk-b ${b.tone||''}">${word(b.label,60)}</div>`,
  field:b=>`<div class="sk-f">${many(b.count||1,`<span><i class="ln" style="width:22%"></i><em></em></span>`)}</div>`,
  tabs:b=>`<div class="sk-tabs">${many(b.count||3,i=>`<i class="${i?'':'on'}"></i>`)}</div>`,
  cards:b=>`<div class="sk-cards n${Math.min(b.count||3,4)}">${many(b.count||3,i=>`<span><i class="c${i%6}"></i><em></em></span>`)}</div>`,
  list:b=>`<div class="sk-list">${many(b.count||4,i=>`<span><i></i><em style="width:${[62,48,70,54][i%4]}%"></em></span>`)}</div>`,
  table:b=>`<div class="sk-table">${many(b.count||4,i=>`<span><i></i><em style="width:${[40,52,34,46][i%4]}%"></em><u></u></span>`)}</div>`,
  stats:b=>`<div class="sk-stats">${many(b.count||3,`<span><i class="ln" style="width:40%"></i><em></em></span>`)}</div>`,
  banner:b=>`<div class="sk-banner ${b.tone||'neutral'}">${word(b.label,46)}</div>`,
  media:b=>`<div class="sk-media ${b.tone||''}">${b.label?`<b>${esc(b.label)}</b>`:''}</div>`,
  empty:b=>`<div class="sk-empty"><i></i>${word(b.label,30)}<i class="ln" style="width:42%"></i></div>`,
  chart:()=>`<div class="sk-chart">${many(7,i=>`<i style="height:${[40,62,48,78,56,88,70][i]}%"></i>`)}</div>`,
  editor:b=>`<div class="sk-editor"><span>${many(4,i=>`<i class="${i?'':'on'}"></i>`)}</span><div><div class="sk-media accent">${b.label?`<b>${esc(b.label)}</b>`:''}</div><p>${many(3,'<i></i>')}</p></div><span>${many(3,'<i class="ln"></i><em></em>')}</span></div>`,
  bar:b=>`<div class="sk-bar">${word(b.label,36)}<i></i><i class="on"></i></div>`
}
const has=(t,re)=>re.test(t)
// With no drawing for a state, the base blocks are adjusted from the state's name.
function forState(s,state){
  const k=s.sketch,own=k.states?.[state]
  if(own)return {blocks:own}
  const t=(state||'').toLowerCase(),base=k.blocks
  if(!t||state===s.states[0]&&!has(t,/load|empty|error|fail/))return {blocks:base}
  if(has(t,/load|skeleton|pending|fetch/))return {blocks:base,loading:true}
  if(has(t,/empty|^no |nothing|zero|blank/)){
    const rest=base.filter(b=>!['cards','list','table','stats','chart','media'].includes(b.kind))
    return {blocks:[...rest.filter(b=>b.kind!=='button'),{kind:'empty',label:state}]}
  }
  if(has(t,/error|fail|invalid|denied|offline|taken|expired|conflict/))return {blocks:[{kind:'banner',tone:'danger',label:state},...base]}
  if(has(t,/unsaved|dirty|pending changes|draft/))return {blocks:[...base,{kind:'bar',label:state}]}
  if(has(t,/success|published|done|saved|complete|sent/))return {blocks:[{kind:'banner',tone:'success',label:state},...base]}
  if(has(t,/read.?only|locked|disabled|permission|view.?only|archived/))return {blocks:[{kind:'banner',tone:'warning',label:state},...base]}
  return {blocks:[{kind:'banner',label:state},...base]}
}
const chrome={
  sidebar:body=>`<div class="sk-side"><i class="logo"></i>${many(4,i=>`<i class="${i?'':'on'}"></i>`)}</div><div class="sk-main">${body}</div>`,
  topbar:body=>`<div class="sk-col"><div class="sk-top"><i class="logo"></i>${many(3,'<i></i>')}<i class="me"></i></div><div class="sk-main">${body}</div></div>`,
  centered:body=>`<div class="sk-main centre"><div class="sk-card">${body}</div></div>`,
  plain:body=>`<div class="sk-main flush">${body}</div>`,
  bare:body=>`<div class="sk-main">${body}</div>`
}
// A map made before sketches existed still gets a card: the screen's name over quiet lines, adjusted by state like any other.
const outline=s=>({frame:'bare',blocks:[{kind:'heading',label:s.title},{kind:'text',count:3}]})
export function preview(s,state,missing=false){
  if(missing)return `<span class="pv gap" aria-hidden="true"><i></i></span>`
  const k=s.sketch||outline(s),{blocks,loading}=forState({...s,sketch:k},state),frame=chrome[k.frame||'sidebar']
  return `<span class="pv${s.sketch?'':' none'}${loading?' loading':''}" aria-hidden="true">${frame(blocks.map(b=>draw[b.kind](b)).join(''))}</span>`
}
