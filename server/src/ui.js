import { App } from '@modelcontextprotocol/ext-apps'
import { sample } from './example.js'
import { validate, analyse, handoff } from './core.js'
import { icon } from './icons.js'
import { mountCanvas, canvasMarkup } from './canvas.js'
import { mountPicker } from './picker.js'
import { preview } from './sketch.js'
import { loadFonts } from './fonts.js'
import { version } from './version.js'
const site='https://www.auis.design/'
const el=id=>document.getElementById(id)
const esc=v=>String(v).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const btn=(act,label,c='',more='')=>`<button type="button" data-act="${act}" class="${c}" ${more}>${label}</button>`
const tool=(act,i,t,more='')=>btn(act,icon(i),'icon',`title="${esc(t)}" aria-label="${esc(t)}" ${more}`)
const count=(n,one,many=one+'s')=>`${n} ${n===1?one:many}`
const views={golden:['golden','Golden Eye'],states:['states','State Map']}
const colour=i=>`var(--j${i%12})`
const status=p=>({open:'Open',in_review:'In review',resolved:'Resolved',backlog:'Backlog'})[p.status||'open']
const calm=matchMedia('(prefers-reduced-motion:reduce)')
let board,stats,view='golden',demo=true,shown='',state='',journey=-1,peek=null,step=-1,playing=false,walkTimer
let gapsOnly=false,filter='all',selected=new Set(),panel=false,menu=false,full=false,app,connected=false,mode='inline',canExpand=false,canSend=false,timer,canvas,picker,film,filmAt=0,filmOn=true
const embedded=window.parent!==window,root=document.documentElement
const home=embedded?'https://auis-design-mcp.vercel.app':''
const toast=t=>{el('toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>el('toast').textContent='',4500)}
const screen=id=>board.screens.find(s=>s.id===id)
const no=s=>String(board.screens.indexOf(s)+1).padStart(2,'0')
const open=p=>(p.status||'open')==='open'
const missing=id=>stats.gaps.filter(g=>g.screen===id)
const states=s=>[...new Set([...s.states,...s.expected||[]])]
// Inside a host that can expand, the inline frame shows a short film of one journey.
const compact=()=>embedded&&mode==='inline'&&canExpand&&!full&&!!board&&view==='golden'&&!shown
function theme(t){
  root.classList.add('still');root.dataset.theme=t==='dark'?'dark':'light'
  requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('still')))
}
theme(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')

function load(data,isExample=false,v='golden',id=''){
  const b=validate(data)
  halt();board=b;stats=analyse(b);demo=isExample
  view=v==='states'?'states':'golden';panel=v==='review'&&b.pins.length>0
  shown='';state='';journey=-1;peek=null;step=-1;gapsOnly=false;filter='all';filmAt=0;selected.clear()
  if(screen(id))show(id,'',false)
  render()
}
function openText(text){
  if(text.length>262144)throw Error('Open a map smaller than 256 KB.')
  let obj
  try{obj=JSON.parse(text)}catch{throw Error('Choose a JSON map saved as .auis. Scripts cannot be opened.')}
  load(obj)
}

function controls(){
  root.classList.toggle('embedded',embedded);root.classList.toggle('full',embedded&&mode==='fullscreen')
  const lens=Object.keys(views).indexOf(view)
  el('tabs').hidden=!board||compact()
  el('tabs').style.setProperty('--i',lens)
  el('tabs').innerHTML=Object.entries(views).map(([k,[i,t]])=>btn('view',icon(i,17)+`<span>${t}</span>`,'',`aria-pressed="${k===view}" data-v="${k}"`)).join('')
  const pins=board?.pins.filter(open).length
  el('actions').innerHTML=(compact()?btn('expand',icon('expand',17)+'<span>Open canvas</span>','primary'):
    (board?.pins.length?btn('pins',icon('review',17)+`<span>Review Bridge</span>${pins?`<b>${pins}</b>`:''}`,'outline',`aria-pressed="${panel}" title="Review Bridge"`):'')+
    tool('theme',root.dataset.theme==='dark'?'light':'dark','Switch theme')+
    (canExpand?tool('expand',mode==='fullscreen'?'collapse':'expand',mode==='fullscreen'?'Return to chat':'Full screen'):''))+
    btn('menu','<i></i><i></i><i></i>','icon more',`title="More" aria-label="More" aria-expanded="${menu}" aria-controls="menu"`)
  const m=el('menu');m.hidden=!menu
  m.innerHTML=btn('open',icon('open',17)+'Open a map','',`role="menuitem"`)+btn('save',icon('download',17)+'Export .auis','',`role="menuitem" ${board?'':'disabled'}`)+'<hr>'+
    [['/support','Help'],['/demo','MCP checks'],['/privacy','Privacy'],['/terms','Terms'],[site,'auis.design']].map(([u,t])=>`<a role="menuitem" data-act="link" href="${u[0]==='/'?home+u:u}" target="_blank" rel="noreferrer">${t}${icon('outward',15)}</a>`).join('')
}
function heading(){
  if(!board){el('heading').innerHTML=`<div><h1>Auis Design</h1></div><p>${el('area').dataset.view==='opening'?'Opening a map':'No map open'}</p>`;return}
  const {journeys,screens}=board
  const facts=view==='golden'?[count(journeys.length,'journey'),count(screens.length,'screen'),stats.shared.length+' shared',...stats.loops.length?[count(stats.loops.length,'revisit')]:[]]:
    stats.required?[count(screens.length,'screen'),`${stats.covered} of ${stats.required} required states`,stats.gaps.length+' missing']:['No required states declared']
  el('heading').innerHTML=`<div><h1 title="${esc(board.title)}">${esc(board.title)}</h1>${demo?'<span class="tagline">Example</span>':''}</div><p>${facts.join(', ')}</p>`
}
const tile=(s,t,i,on)=>{
  const miss=!s.states.includes(t)
  return btn('cell',preview(s,t,miss)+`<span>${esc(t)}</span>`,'tile'+(miss?' warn':''),`data-v="${s.id}" data-index="${i}" title="${miss?'Required, missing':'Observed'}" aria-pressed="${!!on}"`)
}
function sheet(){
  const list=board.screens.filter(s=>!gapsOnly||missing(s.id).length),r=stats.required,arc=2*Math.PI*18
  const groups=list.map((s,i)=>{
    const n=s.expected?.length,g=missing(s.id).length
    return `<section class="group" style="--k:${i}"><div class="head"><span class="no">${no(s)}</span>${btn('screen',esc(s.title),'link',`data-v="${s.id}"`)}${n?`<small class="${g?'lack':''}">${n-g} of ${n}</small>`:''}</div><div class="tiles">${states(s).map((t,k)=>tile(s,t,k)).join('')||'<span class="muted">No states recorded</span>'}</div></section>`
  }).join('')
  return `<div class="list"><div class="bar">${r?`<svg class="ring" viewBox="0 0 44 44" role="img" aria-label="${stats.covered} of ${r} required states built"><circle cx="22" cy="22" r="18"/><circle cx="22" cy="22" r="18" stroke-dasharray="${arc*stats.covered/r} ${arc}"/></svg><p class="sum"><b>${stats.covered}</b> / ${r} <span>required states built</span></p>`:'<p class="sum"><span>No required states declared</span></p>'}
    <div class="choice" role="group" aria-label="Filter screens">${[['0','All screens'],['1','Missing']].map(([v,t])=>btn('gaps',t+(v==='1'?` <b>${stats.gaps.length}</b>`:''),'',`data-v="${v}" aria-pressed="${gapsOnly===(v==='1')}"`)).join('')}</div></div>
    <div class="groups">${groups||'<p class="blank">No gaps in declared requirements.</p>'}</div></div>`
}
// The journey a screen is shown in: the selected one when it passes through, otherwise the first that does.
const lane=id=>journey>=0&&board.journeys[journey].path.includes(id)?journey:board.journeys.findIndex(j=>j.path.includes(id))
function stage(){
  const s=screen(shown),miss=!s.states.includes(state),j=lane(s.id),path=j<0?[]:board.journeys[j].path,k=path.indexOf(s.id)
  const n=s.expected?.length,after=[...new Set(board.journeys.map(q=>q.path[q.path.indexOf(s.id)+1]).filter((id,i)=>id&&board.journeys[i].path.includes(s.id)))]
  const pins=board.pins.filter(p=>p.screen===s.id&&(!p.state||p.state===state))
  return `<div class="screen"><div class="crumbs">${btn('back',icon('arrow',16)+`<span>${views[view][1]}</span>`,'outline return')}<span class="no">${no(s)}</span><h2>${esc(s.title)}</h2><span class="tag ${miss?'warn':''}">${esc(state)}</span><span class="grow"></span>
      ${j<0?'':`<span class="route"><i style="--c:${colour(j)}"></i>${esc(board.journeys[j].name)}</span><span class="rail" style="--c:${colour(j)}">${path.map((id,i)=>btn('hop','',i===k?'on':'',`data-v="${id}" title="${esc(screen(id).title)}" aria-label="${esc(screen(id).title)}"`)).join('')}</span>
      ${tool('hop','previous','Previous stop',`data-v="${path[k-1]||''}" ${k>0?'':'disabled'}`)}${btn('film',icon(playing?'pause':'play',16)+`<span>${playing?'Pause':'Walk'}</span>`,'primary')}${tool('hop','next','Next stop',`data-v="${path[k+1]||''}" ${k<path.length-1?'':'disabled'}`)}`}</div>
    <div class="view">${miss?`<div class="gapcard"><h3>“${esc(state)}” isn’t built yet</h3><p>Required for ${esc(s.title)}, missing from the map.</p>${btn('ask',icon('send',16)+'Ask Codex to build it','primary')}</div>`:preview(s,state)}</div>
    <aside class="side"><h3>States${n?`<small>${n-missing(s.id).length} of ${n} required</small>`:''}</h3><div class="tiles">${states(s).map((t,i)=>tile(s,t,i,t===state)).join('')||'<span class="muted">No states recorded</span>'}</div>
      ${after.length?`<h3>Leads to</h3>${after.map(id=>btn('hop',`<span class="shot">${preview(screen(id),screen(id).states[0])}</span><span>${esc(screen(id).title)}</span>${icon('arrow',16)}`,'leads',`data-v="${id}"`)).join('')}`:''}
      ${pins.length?`<h3>Review pins<small>${pins.length}</small></h3>${pins.map(p=>`<div class="note"><span><code>${p.id}</code><span class="status ${open(p)?'live':''}">${status(p)}</span></span><p>${esc(p.text)}</p></div>`).join('')}`:''}</aside>
    <div class="under"><p>${esc(s.note||'')}</p>${miss?'':btn('ask',icon('send',16)+'Ask Codex about this state','outline')}</div></div>`
}
function filmMarkup(){
  const j=Math.max(0,journey),q=board.journeys[j],r=stats.required
  return `<div class="film"><div class="view" id="reel"></div><div class="frames">${btn('cycle',`<i style="--c:${colour(j)}"></i><span>${esc(q.name)}</span>${board.journeys.length>1?icon('chevron',16):''}`,'outline',`title="Next journey"`)}
      ${q.path.map((id,i)=>btn('frame',`<span class="shot">${preview(screen(id),screen(id).states[0])}</span><span>${esc(screen(id).title)}</span>`,'stoprow',`data-v="${i}"`)).join('')}</div>
    <div class="under">${r?`<span class="meter wide" aria-hidden="true">${board.screens.flatMap(s=>(s.expected||[]).map(t=>`<i class="${s.states.includes(t)?'':'miss'}"></i>`)).join('')}</span><span>${stats.covered} of ${r} states built</span>`:''}<span class="grow"></span>
      ${tool('reel',filmOn?'pause':'play',filmOn?'Pause':'Play')}${stats.gaps.length?btn('gaps',count(stats.gaps.length,'missing state')+icon('arrow',16),'outline','data-v="1"'):''}</div></div>`
}
function frame(i){
  const q=board.journeys[Math.max(0,journey)],s=screen(q.path[filmAt=i%q.path.length])
  el('reel').innerHTML=preview(s,s.states[0]).replace(/<\/span>$/,`<span class="caption"><span class="no">${no(s)}</span>${esc(s.title)}</span></span>`)
  document.querySelectorAll('.stoprow').forEach((b,k)=>b.setAttribute('aria-pressed',k===filmAt))
}
function review(){
  const at=el('panel');at.classList.toggle('show',panel&&!!board);at.inert=!panel
  if(!panel||!board)return
  const rows=board.pins.filter(p=>filter==='all'||open(p)).map(p=>`<div class="pinrow"><input type="checkbox" aria-label="Select ${p.id}" value="${p.id}" ${selected.has(p.id)?'checked':''} ${open(p)?'':'disabled'}><div class="grow"><div class="line">${btn('locate',esc(screen(p.screen).title),'link',`data-v="${p.id}"`)}${p.state?'<span class="tag">'+esc(p.state)+'</span>':''}</div><p>${esc(p.text)}</p><span class="meta"><code>${p.id}</code><span class="status ${open(p)?'live':''}">${status(p)}</span></span></div></div>`).join('')
  at.innerHTML=`<div class="title"><h2>Review Bridge</h2>${tool('pins','close','Close Review Bridge')}</div><div class="bar" id="inbox">${inbox()}</div>${rows||'<p class="blank">No pins here.</p>'}`
}
const inbox=()=>`<div class="choice" role="group" aria-label="Filter pins">${[['all','All pins'],['open','Open']].map(([v,t])=>btn('filter',t,'',`data-v="${v}" aria-pressed="${filter===v}"`)).join('')}</div>${btn('preview','Preview handoff'+(selected.size?` <b>${selected.size}</b>`:''),'primary',selected.size?'':'disabled')}`
const insets=()=>{
  const wide=el('area').clientWidth>=780
  return {top:78,left:26,right:panel&&wide?372:26,bottom:embedded&&mode==='fullscreen'?108:26}
}
function sync(){
  heading();review()
  if(el('area').dataset.view!=='golden')return
  canvas.paint({lens:peek??journey,step:peek===null?step:-1,focus:''})
  picker.update({journey,step,playing,title:step<0?'':screen(board.journeys[journey].path[step]).title})
}
function render(){
  const prev=document.querySelector('.list')?.scrollTop||0,was=el('area').dataset.view
  canvas?.destroy();picker?.destroy();canvas=picker=null;clearInterval(film)
  const now=compact()?'film':shown?'screen':view
  el('area').dataset.view=now;controls()
  el('content').innerHTML=now==='film'?filmMarkup():now==='screen'?stage():now==='golden'?canvasMarkup+'<div class="picker" id="picker"></div>':sheet()
  if(was===now&&now==='states')document.querySelector('.list').scrollTop=prev
  if(now==='golden'){
    canvas=mountCanvas(el('canvas'),{board,stats,colour,esc,gaps:missing,insets,onSelect:id=>{if(id){halt();show(id)}}})
    picker=mountPicker(el('picker'),{journeys:board.journeys,colour,esc,walk,select:lens,preview:j=>{if(peek!==j){peek=j;sync()}}})
  }
  if(now==='film'){frame(filmAt);if(filmOn&&!calm.matches)film=setInterval(()=>frame(filmAt+1),2000)}
  sync();canvas?.fit(0)
}
function show(id,t='',draw=true){
  const s=screen(id);if(!s)return
  shown=id;state=t&&states(s).includes(t)?t:states(s)[0]||'';step=-1
  if(draw)render()
}
function lens(j){halt();journey=j;peek=null;step=-1;sync();canvas?.fit()}

// Walk a journey one stop at a time: on the map from the picker, as a film from an open screen.
function halt(){clearTimeout(walkTimer);playing=false}
function visit(n){step=n;sync();canvas.centre(board.journeys[journey].path[n],Math.max(.95,Math.min(canvas.zoom,1.25)))}
function tick(){
  clearTimeout(walkTimer)
  if(!playing)return
  if(shown){
    const path=board.journeys[lane(shown)].path,k=path.indexOf(shown)
    if(k>=path.length-1){halt();render();return}
    show(path[k+1]);walkTimer=setTimeout(tick,1700);return
  }
  if(step>=board.journeys[journey].path.length-1){walkTimer=setTimeout(()=>{halt();step=-1;sync();canvas?.fit()},1500);return}
  visit(step+1);walkTimer=setTimeout(tick,1500)
}
function walk(what){
  const last=board.journeys[journey]?.path.length-1
  if(what==='clear')return lens(-1)
  if(what==='play'){if(playing){halt();sync()}else{playing=true;if(step>=last)step=-1;tick()}return}
  halt();visit(what==='next'?Math.min(last,step+1):Math.max(0,step-1))
}

function dialog(title,body,buttons){
  el('dialog').innerHTML=`<div class="stack"><div class="title"><h2>${title}</h2>${tool('dismiss','close','Close')}</div>${body}<div class="pair end">${buttons}</div></div>`
  el('dialog').showModal()
}
const send=()=>btn('copy',icon('copy',16)+'Copy',canSend?'outline':'primary')+(canSend?btn('send',icon('send',16)+'Send','primary'):'')
const brief=(s,note='')=>{
  const miss=!s.states.includes(state)
  return ['Map: '+board.title+' ('+board.slug+')','Screen: '+s.title+' ('+s.id+')','State: '+state+(miss?', required and missing':', observed'),...miss?['Request: build this state.']:[],...note?['Note: '+note]:[]].join('\n')
}
function ask(){
  const s=screen(shown),miss=!s.states.includes(state)
  dialog('Send to the thread',`<div class="about">${preview(s,state,miss)}<div><b>${esc(s.title)}</b><small class="${miss?'lack':''}">${esc(state)}${miss?', required and missing':', observed'}</small></div></div>
    <label for="note">What should change?</label><textarea id="note" maxlength="800" placeholder="Optional"></textarea><textarea readonly rows="4" aria-label="Draft" id="draft">${esc(brief(s))}</textarea><p>Nothing is sent until you press ${canSend?'Send':'Copy'}.</p>`,send())
}
function handoffDraft(){
  const draft=handoff(board,[...selected])
  dialog('Review handoff',`<p>Only the selected feedback is included. This draft does not update the project or post comments.</p><textarea readonly rows="9" aria-label="Review draft" id="draft">${esc(draft)}</textarea>`,send())
}
function save(){
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(board,null,2)],{type:'application/json'}))
  a.href=url;a.download=board.slug+'.auis';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
// With no map to show: the reason, and two ways forward.
function stop(text,failed=true){
  halt();canvas?.destroy();picker?.destroy();clearInterval(film);canvas=picker=board=null;shown='';panel=false
  el('area').dataset.view='blank';controls();heading();review()
  el('content').innerHTML=`<div class="drop">${failed?`<div class="alert" role="alert"><b>This file isn’t an Auis map</b><span>${esc(text)}</span></div>`:''}<div class="zone"><span class="glyph">${icon('open',24)}</span><h2>Drop a map here</h2><p>${esc(failed?'A .auis file under 256 KB. The viewer reads it in this tab.':text)}</p><div class="pair">${btn('choose','Choose a file','primary')}${btn('example','Open the example','outline')}</div></div><a data-act="link" href="${home}/support" target="_blank" rel="noreferrer">How the .auis format works</a></div>`
}
function opening(){
  el('area').dataset.view='opening';controls();heading()
  el('content').innerHTML=`<div class="ghosts" role="status"><p><i></i>Opening Auis Design…</p>${'<span><i></i><i></i></span>'.repeat(5)}</div>`
}
const go=v=>{halt();step=-1;shown='';view=v;full=true;render()}
const actions={
  theme(){theme(root.dataset.theme==='dark'?'light':'dark');controls()},
  async expand(){
    if(compact()){try{await app.requestDisplayMode({mode:'fullscreen'})}catch{}full=true;render();return}
    await app.requestDisplayMode({mode:mode==='fullscreen'?'inline':'fullscreen'})
  },
  async site(){const r=await app.openLink({url:site});if(r.isError)throw Error('Open www.auis.design in your browser.')},
  async link(_,a){if(!embedded){window.open(a.href,'_blank','noreferrer');return}const r=await app.openLink({url:a.href});if(r.isError)throw Error('Open '+a.href+' in your browser.')},
  menu(){menu=!menu;controls()},pins(){panel=!panel;controls();sync();canvas?.resized()},
  view:go,screen(v){halt();show(v)},hop(v){if(v){halt();show(v)}},back(){halt();shown='';render()},
  cell(v,b){halt();show(v,states(screen(v))[Number(b.dataset.index)])},
  film(){
    if(playing){halt();render();return}
    const p=board.journeys[lane(shown)].path,k=p.indexOf(shown)
    if(calm.matches){show(p[k+1]||p[0]);return}
    playing=true
    if(k>=p.length-1)show(p[0]);else render()
    walkTimer=setTimeout(tick,1700)
  },
  journey(v){lens(journey===Number(v)?-1:Number(v))},gaps(v){gapsOnly=!!Number(v);shown='';view='states';full=true;render()},
  cycle(){journey=(Math.max(0,journey)+1)%board.journeys.length;filmAt=0;render()},frame(v){filmOn=false;filmAt=Number(v);render()},reel(){filmOn=!filmOn;render()},
  filter(v){filter=v;review()},locate(v){const p=board.pins.find(p=>p.id===v);halt();show(p.screen,p.state||'')},
  fit(){canvas.fit()},out(){canvas.zoomBy(1/1.3)},in(){canvas.zoomBy(1.3)},actual(){canvas.zoomTo(1)},tidy(){canvas.tidy()},
  open(){el('file').click()},choose(){el('file').click()},example(){load(sample,true)},save,ask,preview:handoffDraft,dismiss(){el('dialog').close()},
  async copy(){try{await navigator.clipboard.writeText(el('draft').value);el('dialog').close();toast('Draft copied')}catch{el('draft').select();el('dialog').querySelector('p').textContent='Use your keyboard to copy the selected draft.'}},
  async send(){if(!connected||!canSend)return;const r=await app.sendMessage({role:'user',content:[{type:'text',text:el('draft').value}]});if(r.isError)throw Error('Chat declined this draft. Copy it instead.');el('dialog').close();toast('Sent to the thread')}
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]')
  if(menu&&b?.dataset.act!=='menu'){menu=false;controls()}
  if(!b)return
  if(b.dataset.act==='site'&&!(connected&&app.getHostCapabilities()?.openLinks))return
  if(b.tagName==='A')e.preventDefault()
  try{await actions[b.dataset.act](b.dataset.v,b)}catch(err){if(el('dialog').open)el('dialog').querySelector('p').textContent=err.message;else toast(err.message)}
})
async function read(file){
  try{if(file.size>262144)throw Error('Open a map smaller than 256 KB.');openText(await file.text())}catch(err){stop(err.message)}
}
document.addEventListener('change',e=>{
  const t=e.target
  if(t.id==='file'&&t.files[0]){read(t.files[0]);t.value=''}
  else if(t.type==='checkbox'){
    if(t.checked&&selected.size>=20){t.checked=false;toast('Select up to 20 pins.');return}
    if(t.checked)selected.add(t.value);else selected.delete(t.value)
    el('inbox').innerHTML=inbox()
  }
})
document.addEventListener('input',e=>{if(e.target.id==='note')el('draft').value=brief(screen(shown),e.target.value.trim())})
addEventListener('dragover',e=>{if(e.dataTransfer?.types.includes('Files'))e.preventDefault()})
addEventListener('drop',e=>{const f=e.dataTransfer?.files[0];if(f){e.preventDefault();read(f)}})
addEventListener('keydown',e=>{
  if(!board||el('dialog').open||e.metaKey||e.ctrlKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return
  if(e.key==='Escape'){if(menu)actions.menu();else if(panel)actions.pins();else if(shown)actions.back();else if(journey>=0&&view==='golden')lens(-1);return}
  if(shown){
    const p=lane(shown)<0?[]:board.journeys[lane(shown)].path,k=p.indexOf(shown),to={ArrowRight:p[k+1],ArrowLeft:p[k-1]}[e.key]
    if(to){e.preventDefault();show(to)}
    return
  }
  if(!canvas)return
  const arrows={ArrowLeft:[70,0],ArrowRight:[-70,0],ArrowUp:[0,70],ArrowDown:[0,-70]}[e.key]
  if(arrows&&step>=0&&arrows[0]){e.preventDefault();walk(arrows[0]<0?'next':'back')}
  else if(arrows){e.preventDefault();canvas.pan(...arrows)}
  else if(e.key==='0')canvas.fit()
  else if(e.key==='+'||e.key==='=')actions.in()
  else if(e.key==='-')actions.out()
})
new ResizeObserver(()=>{canvas?.resized();picker?.size()}).observe(el('area'))
loadFonts(()=>picker?.size())
function context(c){
  const was=compact()
  if(c?.theme&&c.theme!==root.dataset.theme)theme(c.theme)
  if(c?.displayMode){if(c.displayMode==='inline'&&mode==='fullscreen')full=false;mode=c.displayMode}
  if(c?.availableDisplayModes)canExpand=c.availableDisplayModes.includes('fullscreen')&&c.availableDisplayModes.includes('inline')
  if(c?.safeAreaInsets)for(const [k,v] of Object.entries(c.safeAreaInsets))root.style.setProperty('--safe-'+k,v+'px')
  if(board&&was!==compact())render();else{controls();canvas?.resized()}
}
if(!embedded)load(sample,true)
else{
  opening()
  app=new App({name:'Auis Design',version},{availableDisplayModes:['inline','fullscreen']},{autoResize:false})
  app.onhostcontextchanged=context
  app.ontoolinput=async({arguments:args})=>{
    if(!args?.file)return
    try{
      const {contents}=await app.readServerResource({uri:args.file.resourceUri,_meta:{'openai/resource':{representation:'text'}}})
      if(typeof contents?.[0]?.text!=='string')throw Error('This host could not read the chosen file.')
      openText(contents[0].text)
    }catch(err){stop(err.message)}
  }
  app.ontoolresult=({structuredContent:d,_meta:m})=>{
    if(!m?.board)return
    try{full=d?.view==='states'||d?.view==='review'||!!d?.screenId;load(m.board,!!d?.example,d?.view,d?.screenId)}catch(err){stop(err.message)}
  }
  app.connect().then(()=>{connected=true;canSend=!!app.getHostCapabilities()?.message;context(app.getHostContext())}).catch(()=>stop('Could not connect to the host. Open the map in the standalone viewer.',false))
}
